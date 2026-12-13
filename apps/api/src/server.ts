import { app } from './app';
import { env } from './config/env';
import { prisma } from './lib/prisma';

const server = app.listen(env.PORT, () => {
  console.log(`API berjalan di http://localhost:${env.PORT}`);
});

const sessionCleanup = setInterval(() => {
  void prisma.session
    .deleteMany({ where: { expires: { lt: new Date() } } })
    .catch(() => undefined);
}, 60 * 60 * 1000);
sessionCleanup.unref();

function shutdown(signal: string) {
  console.log(`Menerima ${signal}, menutup server...`);
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
