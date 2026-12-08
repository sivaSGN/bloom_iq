import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { createPatternSchema, reviewPatternSchema } from '../validators/paper.schema.js';
import * as patternController from '../controllers/pattern.controller.js';

export const patternsRouter = Router();
patternsRouter.use(requireAuth);

patternsRouter.get('/', patternController.getPatterns);
patternsRouter.post('/', validateBody(createPatternSchema), patternController.createPattern);
patternsRouter.patch(
  '/:id/review',
  requireRole(Role.MC, Role.PC, Role.ADMIN),
  validateBody(reviewPatternSchema),
  patternController.reviewPattern
);
