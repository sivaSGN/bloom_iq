import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  createDepartmentSchema,
  updateUserRoleSchema,
  updateUserStatusSchema
} from '../validators/user.schema.js';
import * as userController from '../controllers/user.controller.js';

export const usersRouter = Router();
usersRouter.use(requireAuth, requireRole(Role.ADMIN));

usersRouter.get('/', userController.getUsers);
usersRouter.patch('/:id/role', validateBody(updateUserRoleSchema), userController.changeUserRole);
usersRouter.patch(
  '/:id/status',
  validateBody(updateUserStatusSchema),
  userController.changeUserStatus
);

export const departmentsRouter = Router();

// Public: the sign-up page needs this list before the user has a token
departmentsRouter.get('/', userController.getDepartments);

departmentsRouter.use(requireAuth);
departmentsRouter.post(
  '/',
  requireRole(Role.ADMIN),
  validateBody(createDepartmentSchema),
  userController.createDepartment
);