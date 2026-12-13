import { PatternStatus } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import type { AuthUser } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import { assertCourseAccess, isAdmin, ownCourseFilter } from './access.js';

export async function listPatterns(user: AuthUser, courseId?: string) {
  const courseFilter = await ownCourseFilter(user, courseId);
  return prisma.examPattern.findMany({
    where: {
      ...courseFilter,
      ...(!isAdmin(user) ? { createdById: user.id } : {})
    },
    orderBy: { createdAt: 'desc' },
    include: {
      course: { select: { id: true, code: true, name: true } },
      createdBy: { select: { id: true, name: true } },
      approvedBy: { select: { id: true, name: true } }
    }
  });
}

export async function createPattern(
  user: AuthUser,
  input: {
    courseId: string;
    name: string;
    duration: string;
    instructions?: string;
    sections: Array<{ label: string; count: number; marksEach: number }>;
  }
) {
  await assertCourseAccess(user, input.courseId);
  const totalMarks = input.sections.reduce((sum, s) => sum + s.count * s.marksEach, 0);

  return prisma.examPattern.create({
    data: {
      courseId: input.courseId,
      createdById: user.id,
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
  user: AuthUser,
  patternId: string,
  status: PatternStatus
) {
  const existing = await prisma.examPattern.findUnique({ where: { id: patternId } });
  if (!existing) throw new HttpError(404, 'Exam pattern not found');
  await assertCourseAccess(user, existing.courseId);

  return prisma.examPattern.update({
    where: { id: patternId },
    data: { status, approvedById: user.id },
    include: {
      course: { select: { id: true, code: true, name: true } },
      approvedBy: { select: { id: true, name: true } }
    }
  });
}
