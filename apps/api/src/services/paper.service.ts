import { PaperStatus, WorkflowStage } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import type { AuthUser } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import { assertCourseAccess, isAdmin, ownCourseFilter } from './access.js';

interface PatternSection {
  label: string;
  count: number;
  marksEach: number;
}

function computeValidation(
  patternTotal: number,
  sections: PatternSection[],
  items: Array<{
    sectionLabel: string;
    marks: number;
    question: { bloomLevel: string; unit?: { unitNumber: number; title: string } | null };
  }>
) {
  const actualTotal = items.reduce((sum, i) => sum + i.marks, 0);
  const bloomDistribution: Record<string, number> = {};
  const unitDistribution: Record<string, number> = {};

  for (const item of items) {
    bloomDistribution[item.question.bloomLevel] =
      (bloomDistribution[item.question.bloomLevel] || 0) + item.marks;
    const unitKey = item.question.unit ? `Unit ${item.question.unit.unitNumber}` : 'Unassigned';
    unitDistribution[unitKey] = (unitDistribution[unitKey] || 0) + item.marks;
  }

  const sectionChecks = sections.map((sec) => {
    const matched = items.filter((i) => i.sectionLabel === sec.label);
    const expectedMarks = sec.count * sec.marksEach;
    const actualMarks = matched.reduce((s, i) => s + i.marks, 0);
    return {
      label: sec.label,
      expectedCount: sec.count,
      actualCount: matched.length,
      expectedMarks,
      actualMarks,
      passed: matched.length === sec.count && actualMarks === expectedMarks
    };
  });

  return {
    passed: actualTotal === patternTotal && sectionChecks.every((s) => s.passed),
    expectedTotalMarks: patternTotal,
    actualTotalMarks: actualTotal,
    sectionChecks,
    bloomDistribution,
    unitDistribution
  };
}

export async function listPapers(user: AuthUser, courseId?: string) {
  const courseFilter = await ownCourseFilter(user, courseId);
  return prisma.questionPaper.findMany({
    where: {
      ...courseFilter,
      ...(!isAdmin(user) ? { createdById: user.id } : {})
    },
    orderBy: { createdAt: 'desc' },
    include: {
      course: { select: { id: true, code: true, name: true } },
      pattern: { select: { id: true, name: true, duration: true, totalMarks: true } },
      createdBy: { select: { id: true, name: true } },
      _count: { select: { items: true } }
    }
  });
}

export async function getPaperById(user: AuthUser, paperId: string) {
  const paper = await prisma.questionPaper.findUnique({
    where: { id: paperId },
    include: {
      course: {
        select: {
          id: true,
          code: true,
          name: true,
          department: { select: { name: true } }
        }
      },
      pattern: true,
      createdBy: { select: { id: true, name: true } },
      approvedBy: { select: { id: true, name: true } },
      items: {
        orderBy: { orderIndex: 'asc' },
        include: {
          question: {
            include: {
              unit: { select: { id: true, unitNumber: true, title: true } }
            }
          }
        }
      }
    }
  });

  if (!paper) throw new HttpError(404, 'Question paper not found');
  await assertCourseAccess(user, paper.courseId);
  if (!isAdmin(user) && paper.createdById !== user.id) {
    throw new HttpError(403, 'You do not have access to this question paper');
  }
  return {
    ...paper,
    course: {
      id: paper.course.id,
      code: paper.course.code,
      name: paper.course.name,
      department: paper.course.department.name
    }
  };
}

export async function generatePaper(
  user: AuthUser,
  input: {
    courseId: string;
    patternId: string;
    title: string;
    examName: string;
    semester: string;
    academicYear: string;
    headerText?: string;
    instructions?: string;
    selectedQuestionIds?: string[];
  }
) {
  await assertCourseAccess(user, input.courseId);
  const pattern = await prisma.examPattern.findUnique({ where: { id: input.patternId } });
  if (!pattern) throw new HttpError(404, 'Exam pattern not found');
  if (pattern.courseId !== input.courseId) {
    throw new HttpError(400, 'Selected pattern does not belong to this course');
  }

  const sections = pattern.sections as unknown as PatternSection[];
  const approvedQuestions = await prisma.question.findMany({
    where: {
      courseId: input.courseId,
      workflowStage: WorkflowStage.APPROVED,
      ...(!isAdmin(user) ? { createdById: user.id } : {}),
      ...(input.selectedQuestionIds?.length ? { id: { in: input.selectedQuestionIds } } : {})
    },
    include: { unit: { select: { unitNumber: true, title: true } } }
  });

  const usedIds = new Set<string>();
  const pickedItems: Array<{
    questionId: string;
    sectionLabel: string;
    orderIndex: number;
    marks: number;
    question: (typeof approvedQuestions)[number];
  }> = [];

  let orderIndex = 1;
  for (const sec of sections) {
    const candidates = approvedQuestions.filter(
      (q) => q.marks === sec.marksEach && !usedIds.has(q.id)
    );
    for (const q of candidates.slice(0, sec.count)) {
      usedIds.add(q.id);
      pickedItems.push({
        questionId: q.id,
        sectionLabel: sec.label,
        orderIndex: orderIndex++,
        marks: q.marks,
        question: q
      });
    }
  }

  if (pickedItems.length === 0) {
    throw new HttpError(
      400,
      'No PC-approved questions match the marks distribution of the selected pattern.'
    );
  }

  const validation = computeValidation(pattern.totalMarks, sections, pickedItems);

  return prisma.$transaction(async (tx) => {
    return tx.questionPaper.create({
      data: {
        courseId: input.courseId,
        patternId: pattern.id,
        createdById: user.id,
        title: input.title.trim(),
        examName: input.examName.trim(),
        semester: input.semester.trim(),
        academicYear: input.academicYear.trim(),
        headerText: input.headerText?.trim() || null,
        instructions: input.instructions?.trim() || pattern.instructions || null,
        totalMarks: validation.actualTotalMarks,
        status: validation.passed ? PaperStatus.VALIDATED : PaperStatus.DRAFT,
        validation,
        items: {
          create: pickedItems.map((i) => ({
            questionId: i.questionId,
            sectionLabel: i.sectionLabel,
            orderIndex: i.orderIndex,
            marks: i.marks
          }))
        }
      },
      include: {
        course: { select: { id: true, code: true, name: true } },
        pattern: true,
        items: { orderBy: { orderIndex: 'asc' }, include: { question: true } }
      }
    });
  });
}

export async function updatePaperStatus(user: AuthUser, paperId: string, status: PaperStatus) {
  const existing = await prisma.questionPaper.findUnique({ where: { id: paperId } });
  if (!existing) throw new HttpError(404, 'Question paper not found');
  await assertCourseAccess(user, existing.courseId);

  return prisma.questionPaper.update({
    where: { id: paperId },
    data: {
      status,
      ...(status === PaperStatus.APPROVED || status === PaperStatus.PUBLISHED
        ? { approvedById: user.id }
        : {})
    }
  });
}

export async function deletePaper(user: AuthUser, paperId: string) {
  const existing = await prisma.questionPaper.findUnique({ where: { id: paperId } });
  if (!existing) throw new HttpError(404, 'Question paper not found');
  await assertCourseAccess(user, existing.courseId);
  if (!isAdmin(user) && existing.createdById !== user.id) {
    throw new HttpError(403, 'You do not have permission to delete this question paper');
  }
  await prisma.questionPaper.delete({ where: { id: paperId } });
}
