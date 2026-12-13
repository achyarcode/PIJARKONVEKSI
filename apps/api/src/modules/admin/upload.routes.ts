import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { env } from '../../config/env';
import { AppError } from '../../lib/app-error';
import { asyncHandler, sendData } from '../../lib/http';
import { detectImageMime, getAllowedMimes, saveImage } from '../../lib/storage';
import { requireAdmin } from '../../middlewares/require-admin';
import { requireCsrf } from '../../middlewares/require-csrf';

export const uploadRouter = Router();

uploadRouter.use(requireAdmin);
uploadRouter.use(requireCsrf);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.UPLOAD_MAX_SIZE, files: 1 },
});

function uploadSingle(req: Request, res: Response, next: NextFunction) {
  upload.single('file')(req, res, (error: unknown) => {
    if (error instanceof multer.MulterError) {
      next(
        new AppError(
          422,
          'VALIDATION_ERROR',
          error.code === 'LIMIT_FILE_SIZE' ? 'Ukuran file terlalu besar.' : 'Upload gagal.',
        ),
      );
      return;
    }

    if (error) {
      next(error);
      return;
    }

    next();
  });
}

uploadRouter.post(
  '/',
  uploadSingle,
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError(422, 'VALIDATION_ERROR', 'File wajib diunggah.');
    }

    const detectedMime = detectImageMime(req.file.buffer);
    const allowedMimes = getAllowedMimes();

    if (!detectedMime || !allowedMimes.includes(detectedMime)) {
      throw new AppError(
        422,
        'VALIDATION_ERROR',
        'Format file tidak didukung. Gunakan JPEG, PNG, atau WebP.',
      );
    }

    const saved = await saveImage(req.file.buffer, detectedMime);

    res.status(201);
    sendData(res, { url: saved.url, mime: detectedMime, size: req.file.size });
  }),
);
