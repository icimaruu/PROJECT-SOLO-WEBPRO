import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

let cachedServer: ((req: unknown, res: unknown) => void) | null = null;

async function getServer() {
  if (cachedServer) {
    return cachedServer;
  }

  const app = await NestFactory.create(AppModule);

  const rawOrigins =
    process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:4173';
  const allowedOrigins = rawOrigins
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  await app.init();
  cachedServer = app.getHttpAdapter().getInstance();
  return cachedServer;
}

export default async function handler(req: unknown, res: unknown) {
  const server = await getServer();
  return server(req, res);
}
