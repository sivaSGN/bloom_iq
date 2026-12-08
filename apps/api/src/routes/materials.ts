import { Router } from 'express';
import { pdfUpload } from '../config/upload.js';
import { requireAuth } from '../middleware/auth.js';
import * as materialController from '../controllers/material.controller.js';

export const materialsRouter = Router();
materialsRouter.use(requireAuth);

materialsRouter.get('/', materialController.getMaterials);
materialsRouter.post('/', pdfUpload.single('file'), materialController.uploadMaterial);
materialsRouter.delete('/:id', materialController.removeMaterial);
