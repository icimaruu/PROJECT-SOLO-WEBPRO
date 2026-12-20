# TaskFlow - Fullstack Manajemen Tugas Kuliah (BAB 10 & BAB 12)

## Informasi Proyek

- **Nama Proyek**: TaskFlow - Fullstack Manajemen Tugas Kuliah (React + Vite + NestJS + PostgreSQL + Prisma ORM)
- **Deskripsi**: Aplikasi fullstack manajemen tugas perkuliahan (*Task Management*) untuk mengelola daftar tugas, mata kuliah, prioritas, tenggat waktu, dan progres penyelesaian. Backend menggunakan NestJS + PostgreSQL + Prisma ORM, sedangkan frontend menggunakan React + Vite yang telah dilengkapi **Unit Testing (Vitest)** dan **Optimisasi Performa**.
- **Pengembang**: Farizqy Akhram Nugraha (NIM: 103022400132)
- **Entitas Utama**: `Task` (`id`, `judul`, `deskripsi`, `mataKuliah`, `kategori`, `prioritas`, `tenggat`, `jam`, `status`, `createdAt`, `updatedAt`)

---

## Ringkasan Daftar API (Backend NestJS + Prisma)

| No | Method | Full URL Endpoint | Deskripsi | Kategori |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **POST** | `http://localhost:3000/tasks` | Menambahkan data tugas kuliah baru | CRUD - Create |
| 2 | **GET** | `http://localhost:3000/tasks` | Mengambil seluruh daftar tugas kuliah | CRUD - Read All |
| 3 | **GET** | `http://localhost:3000/tasks?mataKuliah=Pemrograman%20Web` | Filter tugas berdasarkan mata kuliah | Query Lanjutan - Where |
| 4 | **GET** | `http://localhost:3000/tasks?prioritas=High` | Filter tugas berdasarkan tingkat prioritas | Query Lanjutan - Where |
| 5 | **GET** | `http://localhost:3000/tasks/stats/count` | Statistik jumlah tugas berdasarkan status | Query Lanjutan - Count |
| 6 | **GET** | `http://localhost:3000/tasks/:id` | Mengambil detail 1 tugas berdasarkan ID | CRUD - Read One |
| 7 | **PATCH** | `http://localhost:3000/tasks/:id` | Memperbarui data atau status tugas | CRUD - Update |
| 8 | **DELETE** | `http://localhost:3000/tasks/:id` | Menghapus tugas berdasarkan ID | CRUD - Delete |

---

## BAB 12: Unit Testing (Vitest)

Logika bisnis murni diekstrak ke dalam file `frontend/src/utils/taskUtils.js` dan diuji pada `frontend/src/utils/taskUtils.test.js` menggunakan **Vitest** dengan pola **Arrange-Act-Assert (AAA)** (total **12 test case**, 4 test per fungsi).

### Kontrak 3 Fungsi Murni yang Diuji

1. **`formatTanggalIndo(isoDate)`**
   - **Seharusnya**: Mengubah tanggal ISO valid (`YYYY-MM-DD`, misal `"2026-12-20"`) menjadi format Indonesia ringkas (`"20 Des 2026"`), serta menghapus nol di depan tanggal satu digit (`"2026-01-05"` -> `"5 Jan 2026"`).
   - **Tidak seharusnya**: Melempar error atau menghasilkan `"NaN undefined"` saat diberi input kosong, `null`, format salah (`"20-12-2026"`), atau tanggal kalender tidak valid (`"2026-02-30"`). Untuk kasus tersebut, fungsi harus mengembalikan string kosong `""`.

2. **`validasiFormTugas(formData)`**
   - **Seharusnya**: Mengembalikan `{ valid: true, errors: [] }` ketika `judul` (minimal 3 karakter), `mataKuliah`, dan `tenggat` terisi dengan benar.
   - **Tidak seharusnya**: Meloloskan form dengan input kosong, hanya berisi spasi, judul < 3 karakter, atau input `null`/`undefined`.

3. **`filterDaftarTugas(daftarTugas, { kataKunci, filterMatkul, filterPrioritas })`**
   - **Seharusnya**: Menyaring daftar tugas berdasarkan kata kunci (case-insensitive pada judul & deskripsi), mata kuliah, dan prioritas tanpa mengubah array aslinya.
   - **Tidak seharusnya**: Melempar error ketika `daftarTugas` bukan array (`null`/`undefined`) atau tidak ada data yang cocok; harus mengembalikan array kosong `[]`.

### Cara Menjalankan Unit Test
```bash
cd frontend
npm test
```
Hasil: **1 test file passed, 12 tests passed (100% hijau)**.

---

## BAB 12: Optimisasi Performa Frontend

### Optimisasi yang Diterapkan

1. **Debouncing Input Pencarian (`frontend/src/hooks/useDebounce.js`)**
   - Menunda eksekusi filtering pencarian selama `300ms` setelah pengguna berhenti mengetik, sehingga React tidak menjalankan komputasi filter dan render ulang di setiap ketikan tombol.
2. **Menghindari Render Ulang Berlebihan di React (`useMemo`, `useCallback`, `React.memo`)**
   - Membungkus komputasi `tugasTerfilter`, `tugasDitampilkan`, `tugasDashboard`, dan `hitungRingkasanTugas` dengan `useMemo`.
   - Menstabilkan referensi fungsi handler (`handleToggleStatus`, `handleHapusTugas`, `handleLihatDetail`, `resetFilter`) dengan `useCallback`.
   - Membungkus komponen `KartuTugas`, `DaftarTugas`, dan `RingkasanTugas` dengan `React.memo` serta memastikan `key={tugas.id}` unik dan stabil.
3. **Pagination / "Muat Lebih Banyak" (Load More) pada Tabel Tugas**
   - Membatasi tampilan awal menjadi `5` baris tugas per halaman dengan tombol **"Muat Lebih Banyak"** di `frontend/src/App.jsx`, sehingga jumlah elemen DOM tetap ringan meski jumlah tugas bertambah banyak.
4. **Menghapus Render-Blocking Resource Duplikat (`frontend/index.html`)**
   - Menghapus `<link>` CDN `bootstrap-icons` yang duplikat (karena sudah di-bundle secara lokal di `src/main.jsx`), mengubah pemuatan Google Fonts menjadi non-blocking (`preload` + `media="print" onload`), serta menambahkan `<meta name="description">`.

### Hasil Audit Performa (Chrome DevTools Lighthouse)

| Kategori Lighthouse | Desktop | Mobile | Keterangan Dampak |
| :--- | :---: | :---: | :--- |
| **Performance** | **100 / 100** | **88 / 100** | Penghapusan CDN CSS duplikat, font non-blocking (`preload`), debounce, memoization, & Load More |
| **Accessibility** | **91 / 100** | **89 / 100** | Struktur semantik HTML dan label form yang jelas |
| **Best Practices** | **100 / 100** | **100 / 100** | Tidak ada console error & konfigurasi CORS bersih |
| **SEO** | **92 / 100** | **91 / 100** | Penambahan `<meta name="description">` dan struktur heading yang tepat |

---

## Cara Menjalankan Aplikasi (Fullstack)

### 1. Konfigurasi Database PostgreSQL & Prisma
Pastikan service PostgreSQL aktif di port `5432`, lalu sesuaikan file `.env`:
```env
DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5432/db_student?schema=public"
```
Jalankan migrasi Prisma:
```bash
npx prisma migrate dev
```

### 2. Menjalankan Backend (NestJS - Port 3000)
```bash
npm install
npm run start:dev
```

### 3. Menjalankan Frontend (React + Vite - Port 5173)
```bash
cd frontend
npm install
npm run dev
```

### 4. Build & Preview Produksi (untuk Audit Lighthouse)
```bash
cd frontend
npm run build
npm run preview
```

---

## Dokumentasi Screenshot

Seluruh screenshot tersimpan di folder [`docs/screenshots/`](docs/screenshots/README.md):

### 1. Hasil Unit Test Vitest (12/12 Passed)
![Hasil Unit Test Vitest](docs/screenshots/image.png)

### 2. Tampilan Desktop & Audit Lighthouse Desktop (Performance: 100)
![Tampilan Desktop dan Audit Lighthouse Desktop](docs/screenshots/image-1.png)

### 3. Audit Lighthouse Mobile (Performance: 88)
![Audit Lighthouse Mobile](docs/screenshots/image-2.png)
