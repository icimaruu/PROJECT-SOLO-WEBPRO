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

  // Izinkan akses dari Frontend Vite dev (5173) dan preview produksi (4173)
  app.enableCors({
    origin: ['http://localhost:5173', 'http://localhost:4173'],
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  await app.listen(process.env.PORT || 3000);
}
bootstrap();