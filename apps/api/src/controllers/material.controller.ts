import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { HttpError } from '../middleware/errorHandler.js';
import * as materialService from '../services/material.service.js';

const uploadBodySchema = z.object({
  courseId: z.string().uuid(),
  unitId: z.string().uuid().optional(),
  title: z.string().min(2).max(200).optional()
});

export async function getMaterials(req: Request, res: Response, next: NextFunction) {
  try {
    const courseId = typeof req.query.courseId === 'string' ? req.query.courseId : undefined;
    const materials = await materialService.listMaterials(courseId);
    res.json({ materials });
  } catch (err) {
    next(err);
  }
}

export async function uploadMaterial(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) throw new HttpError(400, 'PDF file is required');
    const body = uploadBodySchema.parse(req.body);
    const result = await materialService.uploadAndIndexMaterial({
      courseId: body.courseId,
      unitId: body.unitId,
      uploadedById: req.user!.id,
      title: body.title,
      file: req.file
    });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function removeMaterial(req: Request, res: Response, next: NextFunction) {
  try {
    await materialService.deleteMaterial(String(req.params.id));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
