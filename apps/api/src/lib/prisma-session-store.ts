import session from 'express-session';
import type { SessionData } from 'express-session';
import { prisma } from './prisma';

const DEFAULT_TTL_MS = 8 * 60 * 60 * 1000;

export class PrismaSessionStore extends session.Store {
  constructor(private readonly ttlMs: number = DEFAULT_TTL_MS) {
    super();
  }

  private expiresAt(sessionData: SessionData): Date {
    const expires = sessionData.cookie?.expires;
    if (expires) {
      return new Date(expires);
    }
    return new Date(Date.now() + this.ttlMs);
  }

  override get(
    sid: string,
    callback: (err: unknown, sessionData?: SessionData | null) => void,
  ): void {
    prisma.session
      .findUnique({ where: { sid } })
      .then(async (record) => {
        if (!record) {
          callback(null, null);
          return;
        }

        if (record.expires.getTime() <= Date.now()) {
          await prisma.session.deleteMany({ where: { sid } });
          callback(null, null);
          return;
        }

        try {
          callback(null, JSON.parse(record.data) as SessionData);
        } catch {
          callback(null, null);
        }
      })
      .catch((error: unknown) => callback(error));
  }

  override set(
    sid: string,
    sessionData: SessionData,
    callback?: (err?: unknown) => void,
  ): void {
    const data = JSON.stringify(sessionData);
    const expires = this.expiresAt(sessionData);

    prisma.session
      .upsert({
        where: { sid },
        update: { data, expires },
        create: { sid, data, expires },
      })
      .then(() => callback?.())
      .catch((error: unknown) => callback?.(error));
  }

  override destroy(sid: string, callback?: (err?: unknown) => void): void {
    prisma.session
      .deleteMany({ where: { sid } })
      .then(() => callback?.())
      .catch((error: unknown) => callback?.(error));
  }

  override touch(sid: string, sessionData: SessionData, callback?: () => void): void {
    prisma.session
      .updateMany({
        where: { sid },
        data: { expires: this.expiresAt(sessionData) },
      })
      .then(() => callback?.())
      .catch(() => callback?.());
  }
}
