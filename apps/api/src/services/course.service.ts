import { CourseAssignmentRole } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import type { AuthUser } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import { assertCourseAccess, ownCoursesWhere } from './access.js';

export async function listCourses(user: AuthUser) {
  const courses = await prisma.course.findMany({
    where: ownCoursesWhere(user),
    orderBy: { code: 'asc' },
    include: {
      department: { select: { id: true, code: true, name: true } },
      assignments: {
        include: { user: { select: { id: true, name: true, email: true, role: true } } }
      },
      units: { orderBy: { unitNumber: 'asc' } },
      _count: { select: { materials: true, questions: true, papers: true } }
    }
  });

  return courses.map((c) => ({
    ...c,
    department: c.department.name,
    departmentObj: c.department
  }));
}

export async function createCourse(
  userId: string,
  input: {
    code: string;
    name: string;
    departmentId?: string;
    department?: string;
    semester?: string;
    units?: Array<{ unitNumber: number; title: string; description?: string }>;
  }
) {
  const code = input.code.trim().toUpperCase();
  const exists = await prisma.course.findUnique({ where: { code } });
  if (exists) throw new HttpError(409, `Course ${code} already exists`);

  return prisma.$transaction(async (tx) => {
    let departmentId = input.departmentId;

    if (!departmentId) {
      const deptName = input.department?.trim() || 'General Studies';
      const deptCode = deptName
        .replace(/[^A-Za-z0-9]/g, '')
        .slice(0, 6)
        .toUpperCase() || 'GEN';
      const dept = await tx.department.upsert({
        where: { name: deptName },
        update: {},
        create: { code: deptCode, name: deptName }
      });
      departmentId = dept.id;
    }

    const course = await tx.course.create({
      data: {
        code,
        name: input.name.trim(),
        departmentId,
        semester: input.semester?.trim() || null,
        assignments: {
          create: { userId, assignmentRole: CourseAssignmentRole.CC }
        },
        units: input.units?.length ? { create: input.units } : undefined
      },
      include: {
        department: { select: { id: true, code: true, name: true } },
        assignments: {
          include: { user: { select: { id: true, name: true, email: true, role: true } } }
        },
        units: { orderBy: { unitNumber: 'asc' } },
        _count: { select: { materials: true, questions: true, papers: true } }
      }
    });

    return {
      ...course,
      department: course.department.name,
      departmentObj: course.department
    };
  });
}

export async function addCourseUnit(
  user: AuthUser,
  courseId: string,
  input: { unitNumber: number; title: string; description?: string }
) {
  await assertCourseAccess(user, courseId);
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw new HttpError(404, 'Course not found');

  return prisma.unit.create({
    data: {
      courseId,
      unitNumber: input.unitNumber,
      title: input.title.trim(),
      description: input.description?.trim() || null
    }
  });
}

export async function assignFacultyToCourse(
  courseId: string,
  userId: string,
  assignmentRole: CourseAssignmentRole
) {
  return prisma.courseAssignment.upsert({
    where: {
      courseId_userId_assignmentRole: { courseId, userId, assignmentRole }
    },
    update: {},
    create: { courseId, userId, assignmentRole },
    include: {
      user: { select: { id: true, name: true, email: true, role: true } }
    }
  });
}

export async function listCourseCatalog(user: AuthUser) {
  const courses = await prisma.course.findMany({
    orderBy: { code: 'asc' },
    include: {
      department: { select: { id: true, code: true, name: true } },
      assignments: {
        where: { userId: user.id },
        select: { id: true }
      },
      units: { orderBy: { unitNumber: 'asc' } }
    }
  });

  return courses.map((c) => ({
    id: c.id,
    code: c.code,
    name: c.name,
    semester: c.semester,
    department: c.department.name,
    unitCount: c.units.length,
    joined: c.assignments.length > 0
  }));
}

export async function joinCourse(user: AuthUser, courseId: string) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw new HttpError(404, 'Course not found');

  return prisma.courseAssignment.upsert({
    where: {
      courseId_userId_assignmentRole: {
        courseId,
        userId: user.id,
        assignmentRole: CourseAssignmentRole.INSTRUCTOR
      }
    },
    update: {},
    create: {
      courseId,
      userId: user.id,
      assignmentRole: CourseAssignmentRole.INSTRUCTOR
    }
  });
}

export async function deleteCourse(user: AuthUser, courseId: string) {
  await assertCourseAccess(user, courseId);
  await prisma.course.delete({ where: { id: courseId } });
}
