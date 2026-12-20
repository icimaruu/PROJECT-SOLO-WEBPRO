import { BadRequestException } from '@nestjs/common';

export interface ParseTaskDto {
  text: string;
}

export const MIN_TEXT_LENGTH = 5;
export const MAX_TEXT_LENGTH = 1000;

/**
 * Validasi input teks bebas sebelum dikirim ke provider AI.
 */
export function validateParseTaskInput(body: unknown): ParseTaskDto {
  if (!body || typeof body !== 'object') {
    throw new BadRequestException('Body request harus berupa objek JSON yang valid.');
  }

  const rawText = (body as Record<string, unknown>).text;
  if (typeof rawText !== 'string') {
    throw new BadRequestException('Field "text" wajib diisi dan harus berupa teks (string).');
  }

  const trimmed = rawText.trim();
  if (trimmed.length < MIN_TEXT_LENGTH) {
    throw new BadRequestException(
      `Teks tugas terlalu pendek (minimal ${MIN_TEXT_LENGTH} karakter).`,
    );
  }

  if (trimmed.length > MAX_TEXT_LENGTH) {
    throw new BadRequestException(
      `Teks tugas terlalu panjang (maksimal ${MAX_TEXT_LENGTH} karakter).`,
    );
  }

  return { text: trimmed };
}
