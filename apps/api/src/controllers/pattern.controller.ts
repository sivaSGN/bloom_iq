import type { NextFunction, Request, Response } from 'express';
import * as patternService from '../services/pattern.service.js';

export async function getPatterns(req: Request, res: Response, next: NextFunction) {
  try {
    const courseId = typeof req.query.courseId === 'string' ? req.query.courseId : undefined;
    const patterns = await patternService.listPatterns(req.user!, courseId);
    res.json({ patterns });
  } catch (err) {
    next(err);
  }
}

export async function createPattern(req: Request, res: Response, next: NextFunction) {
  try {
    const pattern = await patternService.createPattern(req.user!, req.body);
    res.status(201).json({ pattern });
  } catch (err) {
    next(err);
  }
}

export async function reviewPattern(req: Request, res: Response, next: NextFunction) {
  try {
    const pattern = await patternService.reviewPattern(
      req.user!,
      String(req.params.id),
      req.body.status
    );
    res.json({ pattern });
  } catch (err) {
    next(err);
  }
}
