import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { submitReviewDecisionSchema } from '../validators/question.schema.js';
import * as reviewController from '../controllers/review.controller.js';

export const reviewsRouter = Router();
reviewsRouter.use(requireAuth);

reviewsRouter.get(
  '/queue',
  requireRole(Role.CC, Role.MC, Role.PC, Role.ADMIN),
  reviewController.getReviewQueue
);
reviewsRouter.get('/:questionId/history', reviewController.getReviewHistory);
reviewsRouter.post(
  '/:questionId',
  requireRole(Role.FACULTY, Role.CC, Role.MC, Role.PC, Role.ADMIN),
  validateBody(submitReviewDecisionSchema),
  reviewController.reviewQuestion
);
