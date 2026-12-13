import type { NextFunction, Request, Response } from 'express';
import * as paperService from '../services/paper.service.js';

export async function getPapers(req: Request, res: Response, next: NextFunction) {
  try {
    const courseId = typeof req.query.courseId === 'string' ? req.query.courseId : undefined;
    const papers = await paperService.listPapers(req.user!, courseId);
    res.json({ papers });
  } catch (err) {
    next(err);
  }
}

export async function getPaper(req: Request, res: Response, next: NextFunction) {
  try {
    const paper = await paperService.getPaperById(req.user!, String(req.params.id));
    res.json({ paper });
  } catch (err) {
    next(err);
  }
}

export async function generatePaper(req: Request, res: Response, next: NextFunction) {
  try {
    const paper = await paperService.generatePaper(req.user!, req.body);
    res.status(201).json({ paper });
  } catch (err) {
    next(err);
  }
}

export async function changePaperStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const paper = await paperService.updatePaperStatus(
      req.user!,
      String(req.params.id),
      req.body.status
    );
    res.json({ paper });
  } catch (err) {
    next(err);
  }
}

export async function removePaper(req: Request, res: Response, next: NextFunction) {
  try {
    await paperService.deletePaper(req.user!, String(req.params.id));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
