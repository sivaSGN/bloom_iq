import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  addUnitSchema,
  assignFacultySchema,
  createCourseSchema
} from '../validators/course.schema.js';
import * as courseController from '../controllers/course.controller.js';

export const coursesRouter = Router();
coursesRouter.use(requireAuth);

coursesRouter.get('/', courseController.getCourses);
coursesRouter.get('/catalog', courseController.getCourseCatalog);
coursesRouter.post('/', validateBody(createCourseSchema), courseController.createCourse);
coursesRouter.post('/:id/join', courseController.joinCourse);
coursesRouter.post('/:id/units', validateBody(addUnitSchema), courseController.addUnit);
coursesRouter.post(
  '/:id/assignments',
  requireRole(Role.ADMIN, Role.PC),
  validateBody(assignFacultySchema),
  courseController.assignFaculty
);
coursesRouter.delete(
  '/:id',
  requireRole(Role.ADMIN, Role.PC, Role.CC, Role.FACULTY),
  courseController.removeCourse
);
