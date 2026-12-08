import type { NextFunction, Request, Response } from 'express';
import * as dashboardService from '../services/dashboard.service.js';

export async function getStats(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await dashboardService.getDashboardStats();
    res.json(data);
  } catch (err) {
    next(err);
  }
}
