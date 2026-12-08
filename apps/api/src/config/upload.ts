import fs from 'fs/promises';
import multer from 'multer';
import { env } from './env.js';
import { HttpError } from '../middleware/errorHandler.js';

const storage = multer.diskStorage({
  destination: async (_req, _file, cb) => {
    await fs.mkdir(env.UPLOAD_DIR_ABS, { recursive: true });
    cb(null, env.UPLOAD_DIR_ABS);
  },
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  }
});

export const pdfUpload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const isPdf =
      file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      cb(new HttpError(400, 'Only PDF files are accepted'));
      return;
    }
    cb(null, true);
  }
});
