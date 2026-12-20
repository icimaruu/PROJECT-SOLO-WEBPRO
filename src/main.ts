import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

// Muat file .env secara otomatis (Node 20.12+)
try {
  process.loadEnvFile?.();
} catch {
  // Abaikan jika file .env tidak ada (misal di environment produksi)
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Konfigurasi CORS dinamis melalui environment variable CORS_ORIGINS (comma-separated)
  // Fallback ke localhost dev (5173) & preview (4173) untuk pengembangan lokal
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

  const port = Number(process.env.PORT) || 3000;
  await app.listen(port, '0.0.0.0');
}
bootstrap();