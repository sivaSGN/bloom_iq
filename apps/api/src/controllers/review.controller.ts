import type { NextFunction, Request, Response } from 'express';
import type { WorkflowStage } from '@prisma/client';
import * as reviewService from '../services/review.service.js';

export async function getReviewQueue(req: Request, res: Response, next: NextFunction) {
  try {
    const stage =
      typeof req.query.stage === 'string' ? (req.query.stage as WorkflowStage) : undefined;
    const questions = await reviewService.listReviewQueue(req.user!, stage);
    res.json({ questions });
  } catch (err) {
    next(err);
  }
}

export async function getReviewHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const history = await reviewService.getQuestionReviewHistory(
      req.user!,
      String(req.params.questionId)
    );
    res.json({ history });
  } catch (err) {
    next(err);
  }
}

export async function reviewQuestion(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await reviewService.applyReviewDecision({
      questionId: String(req.params.questionId),
      user: req.user!,
      decision: req.body.decision,
      feedback: req.body.feedback
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}
