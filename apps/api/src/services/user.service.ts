import { Role } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';

export async function listUsers() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      active: true,
      departmentId: true,
      department: { select: { id: true, code: true, name: true } },
      createdAt: true
    }
  });

  return users.map((u) => ({
    ...u,
    department: u.department?.name ?? null
  }));
}

export async function updateUserRole(userId: string, role: Role) {
  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (!existing) throw new HttpError(404, 'User not found');

  return prisma.user.update({
    where: { id: userId },
    data: { role },
    select: { id: true, name: true, email: true, role: true, active: true, departmentId: true }
  });
}

export async function updateUserStatus(userId: string, active: boolean) {
  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (!existing) throw new HttpError(404, 'User not found');

  return prisma.user.update({
    where: { id: userId },
    data: { active },
    select: { id: true, name: true, email: true, role: true, active: true, departmentId: true }
  });
}

export async function listDepartments() {
  return prisma.department.findMany({
    orderBy: { code: 'asc' },
    include: { _count: { select: { courses: true, users: true } } }
  });
}

export async function createDepartment(code: string, name: string) {
  const normalizedCode = code.trim().toUpperCase();
  const exists = await prisma.department.findUnique({ where: { code: normalizedCode } });
  if (exists) throw new HttpError(409, `Department ${normalizedCode} already exists`);

  return prisma.department.create({
    data: { code: normalizedCode, name: name.trim() }
  });
}
