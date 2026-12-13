import type { NextFunction, Request, Response } from 'express';
import * as dashboardService from '../services/dashboard.service.js';

export async function getStats(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await dashboardService.getDashboardStats(req.user!);
    res.json(data);
  } catch (err) {
    next(err);
  }
}
