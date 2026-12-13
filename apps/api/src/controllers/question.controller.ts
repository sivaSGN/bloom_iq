import type { NextFunction, Request, Response } from 'express';
import type { BloomLevel, WorkflowStage } from '@prisma/client';
import * as questionService from '../services/question.service.js';

export async function getQuestions(req: Request, res: Response, next: NextFunction) {
  try {
    const courseId = typeof req.query.courseId === 'string' ? req.query.courseId : undefined;
    const workflowStage =
      typeof req.query.workflowStage === 'string'
        ? (req.query.workflowStage as WorkflowStage)
        : undefined;
    const bloomLevel =
      typeof req.query.bloomLevel === 'string' ? (req.query.bloomLevel as BloomLevel) : undefined;
    const marks = req.query.marks ? Number(req.query.marks) : undefined;

    const questions = await questionService.listQuestions(req.user!, {
      courseId,
      workflowStage,
      bloomLevel,
      marks
    });
    res.json({ questions });
  } catch (err) {
    next(err);
  }
}

export async function generateQuestions(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await questionService.generateQuestionsJob(req.user!, req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function createQuestion(req: Request, res: Response, next: NextFunction) {
  try {
    const question = await questionService.createManualQuestion(req.user!, req.body);
    res.status(201).json({ question });
  } catch (err) {
    next(err);
  }
}

export async function updateQuestion(req: Request, res: Response, next: NextFunction) {
  try {
    const question = await questionService.updateQuestion(req.user!, String(req.params.id), req.body);
    res.json({ question });
  } catch (err) {
    next(err);
  }
}

export async function removeQuestion(req: Request, res: Response, next: NextFunction) {
  try {
    await questionService.deleteQuestion(req.user!, String(req.params.id));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
