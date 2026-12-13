import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { AppError } from '../../lib/app-error';
import { generateCsrfToken } from '../../lib/csrf';
import { asyncHandler, sendData } from '../../lib/http';
import { prisma } from '../../lib/prisma';
import { SESSION_COOKIE_NAME } from '../../lib/session';
import { requireAdmin } from '../../middlewares/require-admin';

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().trim().email().max(191),
  password: z.string().min(1).max(200),
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Terlalu banyak percobaan login. Coba lagi nanti.',
      details: [],
    },
  },
});

authRouter.post(
  '/login',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(422, 'VALIDATION_ERROR', 'Email atau password tidak valid.', parsed.error.issues);
    }

    const { email, password } = parsed.data;
    const admin = await prisma.admin.findUnique({ where: { email } });
    const passwordValid = admin?.isActive
      ? await bcrypt.compare(password, admin.passwordHash)
      : false;

    if (!admin || !passwordValid) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Email atau password salah.');
    }

    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });

    req.session.adminId = admin.id;
    req.session.csrfToken = generateCsrfToken();

    await new Promise<void>((resolve, reject) => {
      req.session.save((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });

    sendData(res, {
      admin: { id: admin.id, name: admin.name, email: admin.email },
      csrfToken: req.session.csrfToken,
    });
  }),
);

authRouter.post(
  '/logout',
  asyncHandler(async (req, res) => {
    await new Promise<void>((resolve, reject) => {
      req.session.destroy((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });

    res.clearCookie(SESSION_COOKIE_NAME);
    res.status(204).end();
  }),
);

authRouter.get(
  '/me',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const adminId = req.session.adminId;
    const admin = adminId
      ? await prisma.admin.findUnique({
          where: { id: adminId },
          select: { id: true, name: true, email: true },
        })
      : null;

    if (!admin) {
      throw new AppError(401, 'UNAUTHORIZED', 'Sesi tidak valid.');
    }

    if (!req.session.csrfToken) {
      req.session.csrfToken = generateCsrfToken();
    }

    sendData(res, { admin, csrfToken: req.session.csrfToken });
  }),
);
