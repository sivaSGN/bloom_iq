import { Router } from 'express';
import { Role } from '@prisma/client';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { generatePaperSchema, updatePaperStatusSchema } from '../validators/paper.schema.js';
import * as paperController from '../controllers/paper.controller.js';

export const papersRouter = Router();
papersRouter.use(requireAuth);

papersRouter.get('/', paperController.getPapers);
papersRouter.get('/:id', paperController.getPaper);
papersRouter.post('/generate', validateBody(generatePaperSchema), paperController.generatePaper);
papersRouter.patch(
  '/:id/status',
  requireRole(Role.PC, Role.ADMIN),
  validateBody(updatePaperStatusSchema),
  paperController.changePaperStatus
);
papersRouter.delete('/:id', paperController.removePaper);
