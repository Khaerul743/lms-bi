# Project Roadmap — LMS Business Intelligence

Dokumen ini mencatat rencana dan progres implementasi proyek **LMS Business Intelligence** berdasarkan [Project context LMS.md](./Project%20context%20LMS.md).

## Tech Stack

- **Framework:** Next.js 16.5.2 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Database & ORM:** MySQL (Laragon) + Prisma ORM (`@prisma/client` v6)
- **Penyimpanan File:** Folder lokal di server (`uploads/`) dengan route handler download terproteksi hak akses
- **Autentikasi:** Cookie session HTTP-only (`jose` JWT + `bcryptjs`)
- **UI & Visualisasi:** Lucide Icons + Recharts

---

## Tahapan Pengerjaan

### [x] Fase 1 — Fondasi Database, Seed Data & Autentikasi (`UR-01`)
- Konfigurasi MySQL (`project_lms`) dan skema database di `prisma/schema.prisma` (`User`, `Course`, `Enrollment`, `Material`, `MaterialAccess`, `Assignment`, `Submission`, `Quiz`, `QuizQuestion`, `QuizAttempt`).
- Seed data awal di `prisma/seed.ts`: **1 dosen** (`dosen` / `dosen123`), **20 mahasiswa** (`mhs01`–`mhs20` / `mhs123`), dan **2 mata kuliah** (*Business Intelligence* & *Basis Data*) beserta materi, tugas (terlambat & belum dikumpulkan), kuis, dan nilai bervariasi.
- Sistem autentikasi login/logout (`lib/auth.ts`, `app/api/auth/login/route.ts`, `app/api/auth/logout/route.ts`), halaman login (`app/login/page.tsx`), dan proteksi rute sesuai peran (`app/dosen/layout.tsx`, `app/mahasiswa/layout.tsx`, `components/AppShell.tsx`).

### [x] Fase 2 — Manajemen Mata Kuliah & Peserta (`UR-02`)
- API pengelolaan mata kuliah dan peserta dosen (`app/api/dosen/courses/route.ts`, `app/api/dosen/courses/[courseId]/enrollments/route.ts`) dengan validasi kepemilikan dosen.
- Halaman daftar & pembuatan mata kuliah dosen (`app/dosen/courses/page.tsx`, `components/dosen/CreateCourseForm.tsx`) serta manajemen tambah/keluarkan mahasiswa (`app/dosen/courses/[courseId]/page.tsx`, `components/dosen/EnrollmentManager.tsx`).
- Halaman daftar & detail mata kuliah mahasiswa (`app/mahasiswa/page.tsx`, `app/mahasiswa/courses/[courseId]/page.tsx`) yang hanya menampilkan mata kuliah yang diikuti.

### [x] Fase 3 — Materi Pembelajaran (`UR-03`, `UR-04`)
- Utilitas penyimpanan file lokal (`lib/uploads.ts`) dan endpoint unduh lampiran terproteksi (`app/api/materials/[materialId]/download/route.ts`).
- API tambah, ubah, hapus materi dosen (`app/api/dosen/courses/[courseId]/materials/route.ts`, `app/api/dosen/courses/[courseId]/materials/[materialId]/route.ts`) termasuk ganti/hapus lampiran.
- Halaman kelola materi dosen (`app/dosen/courses/[courseId]/materials/page.tsx`, `components/dosen/MaterialsManager.tsx`).
- Pembaca materi mahasiswa (`components/mahasiswa/StudentMaterialsList.tsx`) dan pencatatan pembukaan materi ke `MaterialAccess` (`app/api/mahasiswa/courses/[courseId]/materials/[materialId]/open/route.ts`).

### [x] Fase 4 — Tugas & Penilaian (`UR-05`, `UR-06`, `UR-07`)
- API buat, ubah, hapus tugas (`app/api/dosen/courses/[courseId]/assignments/route.ts`, `app/api/dosen/courses/[courseId]/assignments/[assignmentId]/route.ts`).
- API pengumpulan jawaban mahasiswa 1 file per tugas (`app/api/mahasiswa/courses/[courseId]/assignments/[assignmentId]/submit/route.ts`) — mencatat waktu kumpul, mengizinkan ganti file selama belum dinilai, dan tetap menerima pengumpulan lewat tenggat dengan status terlambat.
- API penilaian dosen (`app/api/dosen/courses/[courseId]/assignments/[assignmentId]/submissions/[submissionId]/grade/route.ts`) dan unduh jawaban terproteksi (`app/api/submissions/[submissionId]/download/route.ts`).
- Antarmuka kelola tugas & penilaian dosen (`app/dosen/courses/[courseId]/assignments/page.tsx`, `app/dosen/courses/[courseId]/assignments/[assignmentId]/page.tsx`) serta unggah tugas mahasiswa (`components/mahasiswa/StudentAssignmentsList.tsx`).

### [x] Fase 5 — Kuis Pilihan Ganda (`UR-08`, `UR-09`)
- API buat, ubah, hapus kuis dan soal pilihan ganda dengan 4 pilihan (A–D) dan 1 kunci (`app/api/dosen/courses/[courseId]/quizzes/**`), dengan penguncian otomatis setelah ada mahasiswa yang mengerjakan.
- Editor soal dan daftar hasil kuis dosen (`app/dosen/courses/[courseId]/quizzes/page.tsx`, `app/dosen/courses/[courseId]/quizzes/[quizId]/page.tsx`, `components/dosen/QuizQuestionsEditor.tsx`).
- Daftar kuis mahasiswa hanya menampilkan kuis dengan minimal 1 soal (`components/mahasiswa/StudentQuizzesList.tsx`) dan halaman pengerjaan kuis 1 kali percobaan dengan skor otomatis (`app/mahasiswa/courses/[courseId]/quizzes/[quizId]/page.tsx`, `components/mahasiswa/QuizRunner.tsx`, `app/api/mahasiswa/courses/[courseId]/quizzes/[quizId]/submit/route.ts`).

### [x] Fase 6 — Rekap Nilai Mahasiswa & Dashboard BI Dosen (`UR-10`, `UR-11`, `UR-12`, `UR-13`)
- Modul perhitungan analitik terpusat (`lib/analytics.ts`) sesuai aturan rata-rata mahasiswa, rata-rata kelas, status terlambat/belum dikumpulkan, kriteria berisiko (`rata-rata < 60` atau `≥ 2 tugas belum dikumpulkan`), progres materi, dan sebaran nilai (`< 60`, `60–69`, `70–79`, `80–100`).
- Halaman rekap nilai mahasiswa per mata kuliah (`app/mahasiswa/grades/page.tsx`).
- Dashboard BI dosen (`app/dosen/page.tsx`, `components/dosen/CourseDashboardBI.tsx`) dengan kartu ringkasan kelas, grafik Recharts sebaran nilai dan rata-rata per mahasiswa, daftar mahasiswa berisiko, serta daftar tugas bermasalah dengan filter status.

### [x] Fase 7 — Fitur Tambahan (`UR-14`, `UR-15`) & Verifikasi Akhir
- Tabel **Progres Materi & Rekap Mahasiswa** di dashboard BI dosen (`components/dosen/CourseDashboardBI.tsx`) untuk memantau persentase materi yang sudah dibuka tiap mahasiswa (`UR-14`).
- Endpoint ekspor CSV rekap kelas (`app/api/dosen/courses/[courseId]/export/route.ts`) dan tombol **Unduh Rekap CSV** (`UR-15`).
- Verifikasi akhir menyeluruh: `tsc --noEmit`, `npm run lint`, dan `npm run build` lulus tanpa error.

