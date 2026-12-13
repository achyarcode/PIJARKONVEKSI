import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { AppError } from '../../lib/app-error';
import { asyncHandler, parseBody, sendData } from '../../lib/http';
import { prisma } from '../../lib/prisma';
import { requireAdmin } from '../../middlewares/require-admin';
import { requireCsrf } from '../../middlewares/require-csrf';

export const userAdminRouter = Router();

userAdminRouter.use(requireAdmin);
userAdminRouter.use(requireCsrf);

const createSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(191),
  password: z.string().min(8).max(200),
  isActive: z.boolean().optional(),
});

const updateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email().max(191).optional(),
  password: z.string().min(8).max(200).optional(),
  isActive: z.boolean().optional(),
});

const adminSelect = {
  id: true,
  name: true,
  email: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

function parseId(value: unknown): number {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'ID admin tidak valid.');
  }

  return id;
}

async function ensureEmailAvailable(email: string, excludeId?: number): Promise<void> {
  const existing = await prisma.admin.findUnique({ where: { email }, select: { id: true } });

  if (existing && existing.id !== excludeId) {
    throw new AppError(409, 'CONFLICT', 'Email sudah digunakan.');
  }
}

async function countOtherActiveAdmins(excludeId: number): Promise<number> {
  return prisma.admin.count({ where: { isActive: true, id: { not: excludeId } } });
}

userAdminRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const admins = await prisma.admin.findMany({
      orderBy: { createdAt: 'asc' },
      select: adminSelect,
    });

    sendData(res, admins);
  }),
);

userAdminRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = parseBody(createSchema, req.body);
    await ensureEmailAvailable(data.email);

    const passwordHash = await bcrypt.hash(data.password, 12);

    const admin = await prisma.admin.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        isActive: data.isActive ?? true,
      },
      select: adminSelect,
    });

    res.status(201);
    sendData(res, admin);
  }),
);

userAdminRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const target = await prisma.admin.findUnique({ where: { id } });

    if (!target) {
      throw new AppError(404, 'NOT_FOUND', 'Akun admin tidak ditemukan.');
    }

    const data = parseBody(updateSchema, req.body);

    if (data.email !== undefined) {
      await ensureEmailAvailable(data.email, id);
    }

    if (data.isActive === false) {
      if (id === req.session.adminId) {
        throw new AppError(409, 'CONFLICT', 'Tidak dapat menonaktifkan akun sendiri.');
      }

      if (target.isActive && (await countOtherActiveAdmins(id)) === 0) {
        throw new AppError(409, 'CONFLICT', 'Minimal harus ada satu admin aktif.');
      }
    }

    const passwordHash =
      data.password !== undefined ? await bcrypt.hash(data.password, 12) : undefined;

    const admin = await prisma.admin.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.email !== undefined ? { email: data.email } : {}),
        ...(passwordHash !== undefined ? { passwordHash } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
      select: adminSelect,
    });

    sendData(res, admin);
  }),
);

userAdminRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const target = await prisma.admin.findUnique({ where: { id } });

    if (!target) {
      throw new AppError(404, 'NOT_FOUND', 'Akun admin tidak ditemukan.');
    }

    if (id === req.session.adminId) {
      throw new AppError(409, 'CONFLICT', 'Tidak dapat menghapus akun sendiri.');
    }

    if (target.isActive && (await countOtherActiveAdmins(id)) === 0) {
      throw new AppError(409, 'CONFLICT', 'Minimal harus ada satu admin aktif.');
    }

    await prisma.admin.delete({ where: { id } });
    res.status(204).end();
  }),
);
