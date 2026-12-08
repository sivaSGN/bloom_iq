import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  createQuestionSchema,
  generateQuestionsSchema,
  updateQuestionSchema
} from '../validators/question.schema.js';
import * as questionController from '../controllers/question.controller.js';

export const questionsRouter = Router();
questionsRouter.use(requireAuth);

questionsRouter.get('/', questionController.getQuestions);
questionsRouter.post(
  '/generate',
  validateBody(generateQuestionsSchema),
  questionController.generateQuestions
);
questionsRouter.post('/', validateBody(createQuestionSchema), questionController.createQuestion);
questionsRouter.patch('/:id', validateBody(updateQuestionSchema), questionController.updateQuestion);
questionsRouter.delete('/:id', questionController.removeQuestion);
