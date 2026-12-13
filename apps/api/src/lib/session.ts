import session from 'express-session';
import { env } from '../config/env';
import { PrismaSessionStore } from './prisma-session-store';

export const SESSION_COOKIE_NAME = 'pijar.sid';

function resolveSecret(): string {
  if (env.SESSION_SECRET) {
    return env.SESSION_SECRET;
  }

  if (env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET wajib di-set di production.');
  }

  return 'dev-only-insecure-session-secret';
}

const ttlMs = env.SESSION_TTL_HOURS * 60 * 60 * 1000;

export const sessionMiddleware = session({
  name: SESSION_COOKIE_NAME,
  secret: resolveSecret(),
  resave: false,
  saveUninitialized: false,
  rolling: true,
  store: new PrismaSessionStore(ttlMs),
  cookie: {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: ttlMs,
  },
});
