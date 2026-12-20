/**
 * Modul fungsi JavaScript murni (pure functions) untuk logika bisnis TaskFlow.
 * Diekstrak dari komponen React agar mudah diuji (unit testing) dengan Vitest.
 */

const NAMA_BULAN = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

/**
 * 1. Format Tanggal ISO (YYYY-MM-DD) ke format Indonesia ringkas (contoh: "15 Des 2026").
 * Kontrak:
 * - Seharusnya: Mengubah string tanggal valid "YYYY-MM-DD" menjadi "<hari> <Bulan> <tahun>".
 * - Tidak seharusnya: Melempar error atau menghasilkan "NaN undefined" jika input kosong/tidak valid;
 *   kembalikan string kosong ("") untuk input kosong atau format salah.
 */
export function formatTanggalIndo(isoDate) {
  if (typeof isoDate !== 'string' || !isoDate.trim()) {
    return '';
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    return '';
  }

  const tahun = parseInt(match[1], 10);
  const bulanIndex = parseInt(match[2], 10) - 1;
  const tanggal = parseInt(match[3], 10);

  if (bulanIndex < 0 || bulanIndex > 11 || tanggal < 1 || tanggal > 31) {
    return '';
  }

  // Validasi tanggal kalender nyata (misal menolak 30 Feb)
  const dateObj = new Date(tahun, bulanIndex, tanggal);
  if (
    dateObj.getFullYear() !== tahun ||
    dateObj.getMonth() !== bulanIndex ||
    dateObj.getDate() !== tanggal
  ) {
    return '';
  }

  return `${tanggal} ${NAMA_BULAN[bulanIndex]} ${tahun}`;
}

/**
 * 2. Validasi Form Tambah Tugas.
 * Kontrak:
 * - Seharusnya: Mengembalikan { valid: true, errors: [] } jika judul (min 3 karakter),
 *   mataKuliah, dan tenggat terisi dengan benar.
 * - Tidak seharusnya: Meloloskan input kosong, hanya spasi, atau judul terlalu pendek (< 3 karakter).
 */
export function validasiFormTugas(formData) {
  if (!formData || typeof formData !== 'object') {
    return {
      valid: false,
      errors: ['Data formulir tidak valid.'],
    };
  }

  const errors = [];
  const judul = typeof formData.judul === 'string' ? formData.judul.trim() : '';
  const mataKuliah =
    typeof formData.mataKuliah === 'string' ? formData.mataKuliah.trim() : '';
  const tenggat =
    typeof formData.tenggat === 'string' ? formData.tenggat.trim() : '';

  if (!judul) {
    errors.push('Nama tugas wajib diisi.');
  } else if (judul.length < 3) {
    errors.push('Nama tugas minimal terdiri dari 3 karakter.');
  }

  if (!mataKuliah) {
    errors.push('Mata kuliah wajib dipilih.');
  }

  if (!tenggat) {
    errors.push('Tenggat waktu wajib diisi.');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * 3. Filter dan Pencarian Daftar Tugas.
 * Kontrak:
 * - Seharusnya: Menyaring array tugas berdasarkan kataKunci (case-insensitive pada judul/deskripsi),
 *   filterMatkul, dan filterPrioritas tanpa memodifikasi array asli.
 * - Tidak seharusnya: Error jika daftarTugas bukan array, ada field kosong/null, atau filter tidak diisi.
 */
export function filterDaftarTugas(
  daftarTugas,
  { kataKunci = '', filterMatkul = 'Semua', filterPrioritas = 'Semua' } = {}
) {
  if (!Array.isArray(daftarTugas)) {
    return [];
  }

  const keyword = typeof kataKunci === 'string' ? kataKunci.trim().toLowerCase() : '';

  return daftarTugas.filter((item) => {
    if (!item || typeof item !== 'object') return false;

    const judul = typeof item.judul === 'string' ? item.judul.toLowerCase() : '';
    const deskripsi =
      typeof item.deskripsi === 'string' ? item.deskripsi.toLowerCase() : '';

    const cocokCari =
      keyword === '' || judul.includes(keyword) || deskripsi.includes(keyword);
    const cocokMatkul =
      filterMatkul === 'Semua' || !filterMatkul || item.mataKuliah === filterMatkul;
    const cocokPrioritas =
      filterPrioritas === 'Semua' ||
      !filterPrioritas ||
      item.prioritas === filterPrioritas;

    return cocokCari && cocokMatkul && cocokPrioritas;
  });
}

/**
 * Helper tambahan: Hitung ringkasan statistik tugas.
 */
export function hitungRingkasanTugas(daftarTugas) {
  if (!Array.isArray(daftarTugas) || daftarTugas.length === 0) {
    return {
      totalTugas: 0,
      sedangBerjalan: 0,
      tugasSelesai: 0,
      prioritasTinggi: 0,
      persentaseSelesai: 0,
    };
  }

  const totalTugas = daftarTugas.length;
  const sedangBerjalan = daftarTugas.filter((t) => t.status === 'In Progress').length;
  const tugasSelesai = daftarTugas.filter((t) => t.status === 'Completed').length;
  const prioritasTinggi = daftarTugas.filter(
    (t) => t.prioritas === 'High' && t.status !== 'Completed'
  ).length;
  const persentaseSelesai = Math.round((tugasSelesai / totalTugas) * 100);

  return {
    totalTugas,
    sedangBerjalan,
    tugasSelesai,
    prioritasTinggi,
    persentaseSelesai,
  };
}
