import { describe, it, expect } from 'vitest';
import {
  formatTanggalIndo,
  validasiFormTugas,
  filterDaftarTugas,
} from './taskUtils';

describe('formatTanggalIndo', () => {
  it('memformat tanggal ISO valid ke format tanggal Indonesia (happy path)', () => {
    // Arrange
    const inputTanggal = '2026-12-20';

    // Act
    const hasil = formatTanggalIndo(inputTanggal);

    // Assert
    expect(hasil).toBe('20 Des 2026');
  });

  it('menghapus angka nol di depan tanggal satu digit (edge case)', () => {
    // Arrange
    const inputTanggal = '2026-01-05';

    // Act
    const hasil = formatTanggalIndo(inputTanggal);

    // Assert
    expect(hasil).toBe('5 Jan 2026');
  });

  it('mengembalikan string kosong untuk input kosong atau null (invalid input)', () => {
    // Arrange
    const inputKosong = '';
    const inputNull = null;

    // Act
    const hasilKosong = formatTanggalIndo(inputKosong);
    const hasilNull = formatTanggalIndo(inputNull);

    // Assert
    expect(hasilKosong).toBe('');
    expect(hasilNull).toBe('');
  });

  it('mengembalikan string kosong untuk format salah atau tanggal kalender tidak valid (edge case)', () => {
    // Arrange
    const formatSalah = '20-12-2026';
    const tanggalTidakAda = '2026-02-30';

    // Act
    const hasilFormatSalah = formatTanggalIndo(formatSalah);
    const hasilTanggalTidakAda = formatTanggalIndo(tanggalTidakAda);

    // Assert
    expect(hasilFormatSalah).toBe('');
    expect(hasilTanggalTidakAda).toBe('');
  });
});

describe('validasiFormTugas', () => {
  it('mengembalikan valid: true ketika seluruh field wajib terisi benar (happy path)', () => {
    // Arrange
    const dataValid = {
      judul: 'Implementasi Unit Testing Vitest',
      mataKuliah: 'Pemrograman Web',
      tenggat: '2026-12-25',
    };

    // Act
    const hasil = validasiFormTugas(dataValid);

    // Assert
    expect(hasil.valid).toBe(true);
    expect(hasil.errors).toEqual([]);
  });

  it('mengembalikan valid: false jika judul hanya berisi spasi atau terlalu pendek (edge case)', () => {
    // Arrange
    const dataSpasi = {
      judul: '   ',
      mataKuliah: 'Pemrograman Web',
      tenggat: '2026-12-25',
    };
    const dataPendek = {
      judul: 'AB',
      mataKuliah: 'Pemrograman Web',
      tenggat: '2026-12-25',
    };

    // Act
    const hasilSpasi = validasiFormTugas(dataSpasi);
    const hasilPendek = validasiFormTugas(dataPendek);

    // Assert
    expect(hasilSpasi.valid).toBe(false);
    expect(hasilSpasi.errors).toContain('Nama tugas wajib diisi.');
    expect(hasilPendek.valid).toBe(false);
    expect(hasilPendek.errors).toContain('Nama tugas minimal terdiri dari 3 karakter.');
  });

  it('mengembalikan seluruh pesan error ketika semua field wajib kosong (invalid input)', () => {
    // Arrange
    const dataKosong = {
      judul: '',
      mataKuliah: '',
      tenggat: '',
    };

    // Act
    const hasil = validasiFormTugas(dataKosong);

    // Assert
    expect(hasil.valid).toBe(false);
    expect(hasil.errors).toHaveLength(3);
  });

  it('menangani input null/undefined tanpa melempar error (invalid input)', () => {
    // Arrange
    const inputNull = null;

    // Act
    const hasil = validasiFormTugas(inputNull);

    // Assert
    expect(hasil.valid).toBe(false);
    expect(hasil.errors).toContain('Data formulir tidak valid.');
  });
});

describe('filterDaftarTugas', () => {
  const sampleTugas = [
    {
      id: 1,
      judul: 'Integrasi Prisma PostgreSQL',
      deskripsi: 'Membuat REST API CRUD dengan NestJS dan Prisma',
      mataKuliah: 'Pemrograman Web',
      prioritas: 'High',
      status: 'Completed',
    },
    {
      id: 2,
      judul: 'Desain Wireframe Mobile',
      deskripsi: 'Prototype Figma halaman dashboard',
      mataKuliah: 'Rekayasa Web',
      prioritas: 'Medium',
      status: 'In Progress',
    },
    {
      id: 3,
      judul: 'Optimasi Query Index',
      deskripsi: 'Analisis performa query SQL',
      mataKuliah: 'Basis Data Lanjut',
      prioritas: 'High',
      status: 'Pending',
    },
  ];

  it('menyaring tugas berdasarkan kata kunci (case-insensitive) pada judul dan deskripsi (happy path)', () => {
    // Arrange
    const filter = { kataKunci: 'PRISMA' };

    // Act
    const hasil = filterDaftarTugas(sampleTugas, filter);

    // Assert
    expect(hasil).toHaveLength(1);
    expect(hasil[0].id).toBe(1);
  });

  it('menyaring tugas dengan kombinasi filter mata kuliah dan prioritas (happy path)', () => {
    // Arrange
    const filter = {
      kataKunci: '',
      filterMatkul: 'Basis Data Lanjut',
      filterPrioritas: 'High',
    };

    // Act
    const hasil = filterDaftarTugas(sampleTugas, filter);

    // Assert
    expect(hasil).toHaveLength(1);
    expect(hasil[0].judul).toBe('Optimasi Query Index');
  });

  it('mengembalikan array kosong jika tidak ada tugas yang cocok dengan filter (edge case)', () => {
    // Arrange
    const filter = { kataKunci: 'kata-yang-tidak-ada' };

    // Act
    const hasil = filterDaftarTugas(sampleTugas, filter);

    // Assert
    expect(hasil).toEqual([]);
  });

  it('mengembalikan array kosong jika daftarTugas bukan array (invalid input)', () => {
    // Arrange
    const inputTidakValid = null;

    // Act
    const hasil = filterDaftarTugas(inputTidakValid, { kataKunci: 'test' });

    // Assert
    expect(hasil).toEqual([]);
  });
});
