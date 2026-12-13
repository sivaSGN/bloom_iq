import bcrypt from 'bcryptjs';
import { CourseAssignmentRole, Role } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { signToken } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: { department: { select: { id: true, code: true, name: true } } }
  });

  if (!user || !user.active) {
    throw new HttpError(401, 'Invalid email or password');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new HttpError(401, 'Invalid email or password');
  }

  const authUser = { id: user.id, email: user.email, name: user.name, role: user.role };
  const token = signToken(authUser);

  return {
    token,
    user: {
      ...authUser,
      department: user.department?.name ?? null,
      departmentId: user.departmentId
    }
  };
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  departmentId?: string;
}) {
  const email = input.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new HttpError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        name: input.name.trim(),
        email,
        passwordHash,
        role: Role.FACULTY,
        departmentId: input.departmentId ?? null
      },
      include: { department: { select: { id: true, code: true, name: true } } }
    });

    if (input.departmentId) {
      const deptCourses = await tx.course.findMany({
        where: { departmentId: input.departmentId },
        select: { id: true }
      });
      if (deptCourses.length > 0) {
        await tx.courseAssignment.createMany({
          data: deptCourses.map((c) => ({
            courseId: c.id,
            userId: created.id,
            assignmentRole: CourseAssignmentRole.INSTRUCTOR
          })),
          skipDuplicates: true
        });
      }
    }

    return created;
  });

  const authUser = { id: user.id, email: user.email, name: user.name, role: user.role };
  const token = signToken(authUser);

  return {
    token,
    user: {
      ...authUser,
      department: user.department?.name ?? null,
      departmentId: user.departmentId
    }
  };
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      active: true,
      departmentId: true,
      department: { select: { id: true, code: true, name: true } }
    }
  });

  if (!user || !user.active) {
    throw new HttpError(401, 'Account is unavailable');
  }

  return {
    ...user,
    department: user.department?.name ?? null
  };
}
