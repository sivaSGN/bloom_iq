import { z } from 'zod';
import { Role } from '@prisma/client';

export const updateUserRoleSchema = z.object({
  role: z.nativeEnum(Role)
});

export const updateUserStatusSchema = z.object({
  active: z.boolean()
});

export const createDepartmentSchema = z.object({
  code: z.string().min(2).max(20),
  name: z.string().min(2).max(160)
});
