import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { createChatSessionSchema, sendChatMessageSchema } from '../validators/paper.schema.js';
import * as kaiController from '../controllers/kai.controller.js';

export const kaiRouter = Router();
kaiRouter.use(requireAuth);

kaiRouter.get('/sessions', kaiController.getSessions);
kaiRouter.post('/sessions', validateBody(createChatSessionSchema), kaiController.createSession);
kaiRouter.get('/sessions/:id', kaiController.getSession);
kaiRouter.post(
  '/sessions/:id/messages',
  validateBody(sendChatMessageSchema),
  kaiController.postMessage
);
