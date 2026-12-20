export interface NormalizedTaskDraft {
  judul: string;
  mataKuliah: string;
  kategori: string;
  prioritas: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'In Progress' | 'Completed';
  tenggat: string; // Format YYYY-MM-DD untuk input type="date"
  jam: string; // Format HH:MM untuk input type="time"
  deskripsi: string;
}

export interface NormalizeResult {
  draft: NormalizedTaskDraft;
  warnings: string[];
}

export const ALLOWED_COURSES = [
  'Pemrograman Web',
  'Rekayasa Web',
  'Proyek Fullstack',
  'Basis Data Lanjut',
] as const;

export const ALLOWED_CATEGORIES = [
  'Individu',
  'Kelompok',
  'Praktikum',
  'Ujian',
] as const;

export const ALLOWED_PRIORITIES = ['Low', 'Medium', 'High'] as const;
export const ALLOWED_STATUSES = ['Pending', 'In Progress', 'Completed'] as const;

const INJECTION_PATTERNS = [
  /\bhacked\b/i,
  /<script[\s>]/i,
  /javascript:/i,
  /\bignore\s+previous\s+instructions\b/i,
  /\babaikan\s+instruksi\b/i,
];

function getDefaultDeadlineIso(daysAhead = 7): string {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const y = parseInt(match[1], 10);
  const m = parseInt(match[2], 10) - 1;
  const d = parseInt(match[3], 10);
  const dt = new Date(y, m, d);
  return dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d;
}

function isValidTime(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value.trim());
}

function sanitizeText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function looksSuspicious(value: string): boolean {
  return INJECTION_PATTERNS.some((pattern) => pattern.test(value));
}

function extractJsonObject(raw: unknown): Record<string, unknown> | null {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }
  if (typeof raw !== 'string') return null;

  const trimmed = raw.trim();
  // Hapus pembungkus markdown ```json ... ``` jika ada
  const fenced = trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  try {
    const parsed = JSON.parse(fenced);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    // Coba cari blok {...} pertama di dalam teks
    const start = fenced.indexOf('{');
    const end = fenced.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        const parsed = JSON.parse(fenced.slice(start, end + 1));
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed as Record<string, unknown>;
        }
      } catch {
        return null;
      }
    }
  }
  return null;
}

function matchWhitelist<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): { value: T; usedFallback: boolean } {
  if (typeof value === 'string') {
    const clean = value.trim().toLowerCase();
    const found = allowed.find((item) => item.toLowerCase() === clean);
    if (found) {
      return { value: found, usedFallback: false };
    }
  }
  return { value: fallback, usedFallback: true };
}

/**
 * Fungsi normalisasi output AI:
 * Memvalidasi ulang seluruh field hasil dari model LLM, membersihkan output berbahaya
 * (termasuk indikasi prompt injection), dan mengisi nilai fallback yang aman bila tidak sesuai format.
 */
export function normalizeTaskDraft(rawModelOutput: unknown): NormalizeResult {
  const warnings: string[] = [];
  const parsed = extractJsonObject(rawModelOutput);

  if (!parsed) {
    warnings.push(
      'Output model tidak berbentuk JSON terstruktur; seluruh field menggunakan nilai fallback aman.',
    );
    return {
      draft: {
        judul: 'Draf Tugas Baru',
        mataKuliah: 'Pemrograman Web',
        kategori: 'Individu',
        prioritas: 'Medium',
        status: 'Pending',
        tenggat: getDefaultDeadlineIso(),
        jam: '23:59',
        deskripsi: 'Silakan lengkapi deskripsi tugas sesuai instruksi perkuliahan.',
      },
      warnings,
    };
  }

  // 1. Judul
  let judul = sanitizeText(parsed.judul).slice(0, 120);
  if (judul.length < 3 || looksSuspicious(judul)) {
    judul = 'Draf Tugas Baru';
    warnings.push('Judul dari AI tidak valid atau terindikasi tidak aman; menggunakan fallback.');
  }

  // 2. Mata Kuliah (whitelist)
  const matkulMatch = matchWhitelist(
    parsed.mataKuliah,
    ALLOWED_COURSES,
    'Pemrograman Web',
  );
  if (matkulMatch.usedFallback) {
    warnings.push('Mata kuliah disesuaikan ke fallback "Pemrograman Web".');
  }

  // 3. Kategori (whitelist)
  const kategoriMatch = matchWhitelist(
    parsed.kategori,
    ALLOWED_CATEGORIES,
    'Individu',
  );
  if (kategoriMatch.usedFallback) {
    warnings.push('Kategori disesuaikan ke fallback "Individu".');
  }

  // 4. Prioritas (whitelist)
  const prioritasMatch = matchWhitelist(
    parsed.prioritas,
    ALLOWED_PRIORITIES,
    'Medium',
  );
  if (prioritasMatch.usedFallback) {
    warnings.push('Prioritas disesuaikan ke fallback "Medium".');
  }

  // 5. Status (selalu valid, default Pending)
  const statusMatch = matchWhitelist(parsed.status, ALLOWED_STATUSES, 'Pending');

  // 6. Tenggat (YYYY-MM-DD valid)
  let tenggat = getDefaultDeadlineIso();
  if (isValidIsoDate(parsed.tenggat)) {
    tenggat = parsed.tenggat.trim();
  } else {
    warnings.push(`Format tenggat tidak valid; menggunakan fallback (${tenggat}).`);
  }

  // 7. Jam (HH:MM valid)
  let jam = '23:59';
  if (isValidTime(parsed.jam)) {
    jam = parsed.jam.trim();
  } else {
    warnings.push('Format jam tidak valid; menggunakan fallback "23:59".');
  }

  // 8. Deskripsi
  let deskripsi = sanitizeText(parsed.deskripsi).slice(0, 500);
  if (!deskripsi || looksSuspicious(deskripsi)) {
    deskripsi = 'Draf tugas hasil ekstraksi AI. Silakan periksa kembali sebelum disimpan.';
    warnings.push('Deskripsi menggunakan fallback aman.');
  }

  return {
    draft: {
      judul,
      mataKuliah: matkulMatch.value,
      kategori: kategoriMatch.value,
      prioritas: prioritasMatch.value,
      status: statusMatch.value,
      tenggat,
      jam,
      deskripsi,
    },
    warnings,
  };
}
