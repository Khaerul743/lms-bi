# LMS Business Intelligence

Aplikasi **Learning Management System (LMS)** sederhana untuk tugas mata kuliah *Business Intelligence*. Dirancang untuk membantu dosen mengelola materi, tugas, dan kuis pilihan ganda, sekaligus memantau performa kelas dan mendeteksi mahasiswa berisiko lebih awal melalui dashboard analitik.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Database & ORM:** MySQL (Laragon) + Prisma ORM (`@prisma/client` v6)
- **Autentikasi:** Cookie session HTTP-only (`jose` JWT + `bcryptjs`)
- **Visualisasi & Ikon:** Recharts + Lucide Icons
- **Penyimpanan File:** Folder lokal server (`uploads/`)

---

## Prasyarat

Pastikan perangkat Anda sudah terpasang:
1. **Node.js** (disarankan v20+ atau v24) dan **npm**
2. **MySQL Server** (misalnya melalui **Laragon**)

---

## Langkah-langkah Menjalankan Project

### 1. Masuk ke Direktori Project & Instal Dependensi
```bash
npm install
```

### 2. Konfigurasi Environment (`.env`)
Salin file `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```
*(Di Windows PowerShell dapat menggunakan `Copy-Item .env.example .env`)*

Sesuaikan isi `.env` dengan konfigurasi MySQL Laragon Anda:
```env
DATABASE_URL="mysql://root:@localhost:3306/project_lms"
AUTH_SECRET="ganti-dengan-secret-minimal-32-karakter-acak"
```

### 3. Nyalakan MySQL di Laragon
1. Buka aplikasi **Laragon**.
2. Klik **Start All** (atau jalankan service **MySQL**).
3. Pastikan MySQL berjalan di port `3306` (atau sesuaikan port/user/password di `DATABASE_URL`).

### 4. Sinkronisasi Skema Database (`Prisma`)
Jalankan perintah berikut untuk membuat database `project_lms` (jika belum ada) dan seluruh tabelnya:
```bash
npx prisma db push
```

### 5. Isi Data Awal (*Seed Data*)
Jalankan skrip seed untuk membuat akun contoh, mata kuliah, materi, tugas, kuis, dan variasi nilai:
```bash
npm run db:seed
```

### 6. Jalankan Server Development
```bash
npm run dev
```
Buka browser dan akses **[http://localhost:3000](http://localhost:3000)**.

---

## Akun Demo Awal

Setelah menjalankan `npm run db:seed`, Anda dapat langsung masuk menggunakan akun berikut:

| Peran | Username | Password |
| --- | --- | --- |
| **Dosen** | `dosen` | `dosen123` |
| **Mahasiswa** | `mhs01` s/d `mhs20` | `mhs123` |

---

## Perintah Lainnya

| Perintah | Keterangan |
| --- | --- |
| `npm run dev` | Menjalankan server development |
| `npm run build` | Membangun aplikasi untuk produksi |
| `npm run start` | Menjalankan hasil build produksi |
| `npm run lint` | Menjalankan pemeriksaan ESLint |
| `npm run db:seed` | Mengisi ulang database dengan data contoh |

---

## Dokumentasi Terkait

- [Project context LMS.md](./docs/Project%20context%20LMS.md) — Konteks proyek, kebutuhan fungsional (`UR-01`–`UR-15`), dan aturan perhitungan.
- [Project_Roadmap.md](./docs/Project_Roadmap.md) — Tahapan pengerjaan bertahap (Fase 1–7).
- [ERD.md](./docs/ERD.md) — Visualisasi Entity Relationship Diagram (ERD).
- [Laporan_Perancangan_LMS.md](./docs/Laporan_Perancangan_LMS.md) — Laporan analisis kebutuhan dan perancangan sistem.
