import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { sessionMiddleware } from './lib/session';
import { storageDir } from './lib/storage';
import { dashboardRouter } from './modules/admin/dashboard.routes';
import { categoryAdminRouter } from './modules/admin/category-admin.routes';
import { contentAdminRouter } from './modules/admin/content-admin.routes';
import { galleryAdminRouter } from './modules/admin/gallery-admin.routes';
import { productAdminRouter } from './modules/admin/product-admin.routes';
import { settingsAdminRouter } from './modules/admin/settings-admin.routes';
import { uploadRouter } from './modules/admin/upload.routes';
import { userAdminRouter } from './modules/admin/user-admin.routes';
import { authRouter } from './modules/auth/auth.routes';
import { categoryRouter } from './modules/categories/category.routes';
import { contentRouter } from './modules/content/content.routes';
import { galleryRouter } from './modules/gallery/gallery.routes';
import { productRouter } from './modules/products/product.routes';
import { settingsRouter } from './modules/settings/settings.routes';
import { errorHandler } from './middlewares/error-handler';
import { notFound } from './middlewares/not-found';
import { healthRouter } from './routes/health';

export const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);

const allowedOrigins = env.WEB_ORIGIN.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : true,
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(sessionMiddleware);

app.use('/uploads', express.static(storageDir));

app.use('/api/health', healthRouter);
app.use('/api/admin/auth', authRouter);
app.use('/api/admin/dashboard', dashboardRouter);
app.use('/api/admin/products', productAdminRouter);
app.use('/api/admin/categories', categoryAdminRouter);
app.use('/api/admin/gallery', galleryAdminRouter);
app.use('/api/admin/content', contentAdminRouter);
app.use('/api/admin/settings', settingsAdminRouter);
app.use('/api/admin/users', userAdminRouter);
app.use('/api/admin/uploads', uploadRouter);
app.use('/api/products', productRouter);
app.use('/api/categories', categoryRouter);
app.use('/api/content', contentRouter);
app.use('/api/gallery', galleryRouter);
app.use('/api/business-settings', settingsRouter);

app.use(notFound);
app.use(errorHandler);
