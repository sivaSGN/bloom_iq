import { z } from 'zod';
import { BloomLevel, QuestionType, ReviewDecision } from '@prisma/client';

export const generateQuestionsSchema = z.object({
  courseId: z.string().uuid(),
  unitId: z.string().uuid().optional(),
  marks: z.coerce.number().int().min(1).max(30),
  questionType: z.nativeEnum(QuestionType),
  bloomLevel: z.nativeEnum(BloomLevel),
  count: z.coerce.number().int().min(1).max(15),
  instructions: z.string().max(1000).optional()
});

export const createQuestionSchema = z.object({
  courseId: z.string().uuid(),
  unitId: z.string().uuid().optional(),
  text: z.string().min(5),
  answerKey: z.string().optional(),
  marks: z.coerce.number().int().min(1).max(30),
  questionType: z.nativeEnum(QuestionType),
  bloomLevel: z.nativeEnum(BloomLevel),
  submitForReview: z.boolean().optional()
});

export const updateQuestionSchema = z.object({
  text: z.string().min(5).optional(),
  answerKey: z.string().optional(),
  marks: z.coerce.number().int().min(1).max(30).optional(),
  questionType: z.nativeEnum(QuestionType).optional(),
  bloomLevel: z.nativeEnum(BloomLevel).optional()
});

export const submitReviewDecisionSchema = z.object({
  decision: z.nativeEnum(ReviewDecision),
  feedback: z.string().max(1000).optional()
});
