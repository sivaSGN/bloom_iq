import { z } from 'zod';
import { PaperStatus, PatternStatus } from '@prisma/client';

export const createPatternSchema = z.object({
  courseId: z.string().uuid(),
  name: z.string().min(2).max(160),
  duration: z.string().min(1).max(60),
  instructions: z.string().max(1000).optional(),
  sections: z
    .array(
      z.object({
        label: z.string().min(1),
        count: z.coerce.number().int().min(1).max(30),
        marksEach: z.coerce.number().int().min(1).max(30)
      })
    )
    .min(1)
});

export const reviewPatternSchema = z.object({
  status: z.enum([PatternStatus.APPROVED, PatternStatus.REJECTED])
});

export const generatePaperSchema = z.object({
  courseId: z.string().uuid(),
  patternId: z.string().uuid(),
  title: z.string().min(2).max(200),
  examName: z.string().min(2).max(160),
  semester: z.string().min(1).max(60),
  academicYear: z.string().min(2).max(30),
  headerText: z.string().max(1000).optional(),
  instructions: z.string().max(1000).optional(),
  selectedQuestionIds: z.array(z.string().uuid()).optional()
});

export const updatePaperStatusSchema = z.object({
  status: z.nativeEnum(PaperStatus)
});

export const createChatSessionSchema = z.object({
  courseId: z.string().uuid(),
  title: z.string().min(1).max(160).optional()
});

export const sendChatMessageSchema = z.object({
  message: z.string().min(1).max(4000)
});
