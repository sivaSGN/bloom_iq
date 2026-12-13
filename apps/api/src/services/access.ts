import { Prisma, Role } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import type { AuthUser } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';

export function isAdmin(user: AuthUser): boolean {
  return user.role === Role.ADMIN;
}

export function ownCoursesWhere(user: AuthUser): Prisma.CourseWhereInput {
  if (isAdmin(user)) {
    return {};
  }
  return { assignments: { some: { userId: user.id } } };
}

export async function assertCourseAccess(user: AuthUser, courseId: string): Promise<void> {
  if (isAdmin(user)) {
    return;
  }

  const assignment = await prisma.courseAssignment.findFirst({
    where: { courseId, userId: user.id },
    select: { id: true }
  });

  if (!assignment) {
    throw new HttpError(403, 'You do not have access to this course');
  }
}

export async function ownCourseFilter(
  user: AuthUser,
  courseId?: string
): Promise<{ courseId?: string; course?: Prisma.CourseWhereInput }> {
  if (courseId) {
    await assertCourseAccess(user, courseId);
    return { courseId };
  }

  if (isAdmin(user)) {
    return {};
  }

  return { course: ownCoursesWhere(user) };
}
