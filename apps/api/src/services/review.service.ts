import { ReviewDecision, ReviewStage, Role, WorkflowStage } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';

export async function listReviewQueue(userRole: Role, stageFilter?: WorkflowStage) {
  let targetStage = stageFilter;
  if (!targetStage) {
    if (userRole === Role.MC) targetStage = WorkflowStage.PENDING_MC;
    else if (userRole === Role.PC) targetStage = WorkflowStage.PENDING_PC;
  }

  return prisma.question.findMany({
    where: targetStage ? { workflowStage: targetStage } : undefined,
    orderBy: { createdAt: 'desc' },
    include: {
      course: { select: { id: true, code: true, name: true } },
      unit: { select: { id: true, unitNumber: true, title: true } },
      createdBy: { select: { id: true, name: true, role: true } },
      reviews: {
        orderBy: { createdAt: 'desc' },
        include: { reviewer: { select: { id: true, name: true, role: true } } }
      }
    }
  });
}

export async function getQuestionReviewHistory(questionId: string) {
  const question = await prisma.question.findUnique({ where: { id: questionId } });
  if (!question) throw new HttpError(404, 'Question not found');

  return prisma.questionReview.findMany({
    where: { questionId },
    orderBy: { createdAt: 'asc' },
    include: { reviewer: { select: { id: true, name: true, role: true } } }
  });
}

export async function applyReviewDecision(input: {
  questionId: string;
  reviewerId: string;
  reviewerRole: Role;
  decision: ReviewDecision;
  feedback?: string;
}) {
  const question = await prisma.question.findUnique({ where: { id: input.questionId } });
  if (!question) throw new HttpError(404, 'Question not found');

  let reviewStage: ReviewStage;
  let nextWorkflowStage: WorkflowStage;

  // Enforce CC -> MC -> PC transition rules
  if (question.workflowStage === WorkflowStage.DRAFT || question.workflowStage === WorkflowStage.REJECTED) {
    if (!([Role.CC, Role.FACULTY, Role.ADMIN] as Role[]).includes(input.reviewerRole)) {
      throw new HttpError(403, 'Only Course Coordinator / Faculty / Admin can submit drafts for MC review');
    }
    if (input.decision !== ReviewDecision.SUBMITTED) {
      throw new HttpError(400, 'Draft or rejected questions must be SUBMITTED to MC review');
    }
    reviewStage = ReviewStage.CC_SUBMIT;
    nextWorkflowStage = WorkflowStage.PENDING_MC;
  } else if (question.workflowStage === WorkflowStage.PENDING_MC) {
    if (!([Role.MC, Role.ADMIN] as Role[]).includes(input.reviewerRole)) {
      throw new HttpError(403, 'Only Module Coordinator (MC) or Admin can review at MC stage');
    }
    reviewStage = ReviewStage.MC_REVIEW;
    if (input.decision === ReviewDecision.APPROVED) {
      nextWorkflowStage = WorkflowStage.PENDING_PC;
    } else if (input.decision === ReviewDecision.REJECTED) {
      nextWorkflowStage = WorkflowStage.REJECTED;
    } else if (input.decision === ReviewDecision.REVISION_REQUESTED) {
      nextWorkflowStage = WorkflowStage.DRAFT;
    } else {
      throw new HttpError(400, 'Invalid decision at MC stage');
    }
  } else if (question.workflowStage === WorkflowStage.PENDING_PC) {
    if (!([Role.PC, Role.ADMIN] as Role[]).includes(input.reviewerRole)) {
      throw new HttpError(403, 'Only Program Coordinator (PC) or Admin can perform final PC approval');
    }
    reviewStage = ReviewStage.PC_REVIEW;
    if (input.decision === ReviewDecision.APPROVED) {
      nextWorkflowStage = WorkflowStage.APPROVED;
    } else if (input.decision === ReviewDecision.REJECTED) {
      nextWorkflowStage = WorkflowStage.REJECTED;
    } else if (input.decision === ReviewDecision.REVISION_REQUESTED) {
      nextWorkflowStage = WorkflowStage.PENDING_MC;
    } else {
      throw new HttpError(400, 'Invalid decision at PC stage');
    }
  } else {
    throw new HttpError(400, 'Approved questions cannot be reviewed again');
  }

  return prisma.$transaction(async (tx) => {
    const review = await tx.questionReview.create({
      data: {
        questionId: question.id,
        reviewerId: input.reviewerId,
        stage: reviewStage,
        decision: input.decision,
        feedback: input.feedback?.trim() || null
      },
      include: { reviewer: { select: { id: true, name: true, role: true } } }
    });

    const updatedQuestion = await tx.question.update({
      where: { id: question.id },
      data: { workflowStage: nextWorkflowStage },
      include: {
        course: { select: { id: true, code: true, name: true } },
        unit: { select: { id: true, unitNumber: true, title: true } },
        createdBy: { select: { id: true, name: true, role: true } },
        reviews: {
          orderBy: { createdAt: 'desc' },
          include: { reviewer: { select: { id: true, name: true, role: true } } }
        }
      }
    });

    return { question: updatedQuestion, review };
  });
}
