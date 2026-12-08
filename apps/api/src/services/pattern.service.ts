import { PatternStatus } from '@prisma/client';
import { prisma } from '../config/prisma.js';

export async function listPatterns(courseId?: string) {
  return prisma.examPattern.findMany({
    where: courseId ? { courseId } : undefined,
    orderBy: { createdAt: 'desc' },
    include: {
      course: { select: { id: true, code: true, name: true } },
      createdBy: { select: { id: true, name: true } },
      approvedBy: { select: { id: true, name: true } }
    }
  });
}

export async function createPattern(
  userId: string,
  input: {
    courseId: string;
    name: string;
    duration: string;
    instructions?: string;
    sections: Array<{ label: string; count: number; marksEach: number }>;
  }
) {
  const totalMarks = input.sections.reduce((sum, s) => sum + s.count * s.marksEach, 0);

  return prisma.examPattern.create({
    data: {
      courseId: input.courseId,
      createdById: userId,
      name: input.name.trim(),
      totalMarks,
      duration: input.duration.trim(),
      instructions: input.instructions?.trim() || null,
      sections: input.sections,
      status: PatternStatus.PENDING_REVIEW
    },
    include: {
      course: { select: { id: true, code: true, name: true } },
      createdBy: { select: { id: true, name: true } }
    }
  });
}

export async function reviewPattern(
  patternId: string,
  approverId: string,
  status: PatternStatus
) {
  return prisma.examPattern.update({
    where: { id: patternId },
    data: { status, approvedById: approverId },
    include: {
      course: { select: { id: true, code: true, name: true } },
      approvedBy: { select: { id: true, name: true } }
    }
  });
}
