import type { NextFunction, Request, Response } from 'express';
import * as kaiService from '../services/kai.service.js';

export async function getSessions(req: Request, res: Response, next: NextFunction) {
  try {
    const sessions = await kaiService.listChatSessions(req.user!.id);
    res.json({ sessions });
  } catch (err) {
    next(err);
  }
}

export async function createSession(req: Request, res: Response, next: NextFunction) {
  try {
    const session = await kaiService.createChatSession(
      req.user!.id,
      req.body.courseId,
      req.body.title
    );
    res.status(201).json({ session });
  } catch (err) {
    next(err);
  }
}

export async function getSession(req: Request, res: Response, next: NextFunction) {
  try {
    const session = await kaiService.getChatSession(String(req.params.id), req.user!.id);
    res.json({ session });
  } catch (err) {
    next(err);
  }
}

export async function postMessage(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await kaiService.sendChatMessage(
      String(req.params.id),
      req.user!.id,
      req.body.message
    );
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}
