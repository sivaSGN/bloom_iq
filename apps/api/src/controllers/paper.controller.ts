import type { NextFunction, Request, Response } from 'express';
import * as paperService from '../services/paper.service.js';

export async function getPapers(req: Request, res: Response, next: NextFunction) {
  try {
    const courseId = typeof req.query.courseId === 'string' ? req.query.courseId : undefined;
    const papers = await paperService.listPapers(courseId);
    res.json({ papers });
  } catch (err) {
    next(err);
  }
}

export async function getPaper(req: Request, res: Response, next: NextFunction) {
  try {
    const paper = await paperService.getPaperById(String(req.params.id));
    res.json({ paper });
  } catch (err) {
    next(err);
  }
}

export async function generatePaper(req: Request, res: Response, next: NextFunction) {
  try {
    const paper = await paperService.generatePaper(req.user!.id, req.body);
    res.status(201).json({ paper });
  } catch (err) {
    next(err);
  }
}

export async function changePaperStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const paper = await paperService.updatePaperStatus(
      String(req.params.id),
      req.user!.id,
      req.body.status
    );
    res.json({ paper });
  } catch (err) {
    next(err);
  }
}

export async function removePaper(req: Request, res: Response, next: NextFunction) {
  try {
    await paperService.deletePaper(String(req.params.id));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
