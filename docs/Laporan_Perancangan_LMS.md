# Laporan Analisis Kebutuhan dan Perancangan Sistem: LMS Business Intelligence

**Mata Kuliah:** Business Intelligence  
**Topik:** Learning Management System (LMS) Sederhana dengan Dashboard Pemantauan Performa Mahasiswa  

---

## Bab 1 — Pendahuluan

### 1.1 Latar Belakang
Dalam proses perkuliahan, dosen sering menghadapi kendala ketika materi pembelajaran, pengumpulan tugas, pelaksanaan kuis, dan rekapitulasi nilai tersebar di berbagai media atau tidak terintegrasi. Kondisi ini menyulitkan dosen untuk memantau perkembangan belajar mahasiswa secara *real-time* dan mendeteksi lebih awal mahasiswa mana yang mulai tertinggal atau berisiko tidak lulus.

Dari sudut pandang **Business Intelligence (BI)**, aktivitas pembelajaran sehari-hari—seperti catatan pembukaan materi, ketepatan waktu pengumpulan tugas, nilai tugas, dan skor kuis—merupakan sumber data operasional yang bernilai tinggi. Apabila data tersebut diolah secara terstruktur menjadi indikator kinerja dan visualisasi dashboard, dosen dapat mengambil keputusan pendampingan akademik secara cepat dan berbasis data (*data-driven decision making*).

Oleh karena itu, dibangun aplikasi **LMS Business Intelligence** yang memusatkan proses pembelajaran sekaligus menyediakan analitik performa kelas untuk mengidentifikasi tugas bermasalah serta mahasiswa berisiko secara otomatis.

### 1.2 Rumusan Masalah
1. Bagaimana menyediakan satu platform terpadu bagi dosen dan mahasiswa untuk mengelola materi, tugas, dan kuis pilihan ganda?
2. Bagaimana mengolah data aktivitas pembelajaran (akses materi, pengumpulan tugas, dan hasil kuis) menjadi metrik dan visualisasi dashboard BI yang informatif bagi dosen?
3. Bagaimana mendeteksi mahasiswa yang masuk kategori berisiko secara otomatis berdasarkan aturan akademik yang terukur?

### 1.3 Tujuan Proyek
1. Membangun aplikasi LMS sederhana dengan pembagian hak akses yang jelas antara **Dosen** dan **Mahasiswa**.
2. Mengotomatiskan perhitungan skor kuis, deteksi keterlambatan tugas, progres akses materi, serta rata-rata nilai per mahasiswa dan per kelas.
3. Menyediakan **Dashboard BI Dosen** yang menampilkan ringkasan kelas, grafik sebaran nilai, grafik rata-rata per mahasiswa, daftar tugas bermasalah, daftar mahasiswa berisiko, serta fitur ekspor rekap kelas dalam format CSV.

### 1.4 Ruang Lingkup
- **Dalam Cakupan (*In-Scope*):** Autentikasi login/logout, pengelolaan mata kuliah dan peserta, pengelolaan & pembacaan materi (termasuk catatan akses), pengelolaan & pengumpulan tugas beserta penilaian, kuis pilihan ganda dengan skor otomatis, rekap nilai mahasiswa, dashboard analitik dosen, pantau progres materi, dan ekspor CSV.
- **Di Luar Cakupan (*Out-of-Scope*):** Pendaftaran akun mandiri, peran admin, sistem pembayaran, chat, forum diskusi, sertifikat, notifikasi, *video conference*, dan aplikasi *mobile*.

---

## Bab 2 — Analisis Pengguna dan Kebutuhan (*User Requirements*)

### 2.1 Pengguna dan Hak Akses
Akun pengguna disiapkan sebagai data awal (*pre-seeded*). Setiap akun hanya memiliki satu peran, tanpa peran admin.

| Peran | Hak Akses (Boleh) | Batasan (Tidak Boleh) |
| --- | --- | --- |
| **Dosen** | Mengelola mata kuliah miliknya, peserta, materi, tugas, kuis, nilai, melihat dashboard BI, dan mengunduh rekap CSV. | Mengakses atau mengubah mata kuliah milik dosen lain. |
| **Mahasiswa** | Mengakses materi, mengumpulkan tugas, mengerjakan kuis, dan melihat rekap nilai milik sendiri pada mata kuliah yang diikuti. | Melihat data mahasiswa lain, mengakses dashboard BI dosen, atau mengakses menu dosen. |

### 2.2 Alur Utama Sistem
```mermaid
flowchart LR
    A["1. Dosen membuat mata kuliah & mendaftarkan mahasiswa"] --> B["2. Dosen mengisi materi, tugas, dan kuis"]
    B --> C["3. Mahasiswa membuka materi, mengumpulkan tugas, & mengerjakan kuis"]
    C --> D["4. Dosen menilai tugas; skor kuis keluar otomatis"]
    D --> E["5. Dosen memantau Dashboard BI untuk deteksi mahasiswa berisiko"]
```

### 2.3 Kebutuhan Fungsional (*User Requirements*)

#### A. Akun dan Mata Kuliah
| Kode | Kebutuhan | Kriteria Diterima | Prioritas |
| --- | --- | --- | --- |
| `UR-01` | Login dan logout | Masuk dengan username dan password; menu mengikuti peran; login salah memunculkan pesan error. | Wajib |
| `UR-02` | Dosen membuat mata kuliah dan mengatur peserta | Nama wajib diisi; mahasiswa bisa ditambah dan dikeluarkan; mahasiswa hanya melihat mata kuliah yang diikutinya. | Wajib |

#### B. Materi Pembelajaran
| Kode | Kebutuhan | Kriteria Diterima | Prioritas |
| --- | --- | --- | --- |
| `UR-03` | Dosen menambah, mengubah, dan menghapus materi | Judul wajib; isi teks; lampiran file opsional dan bisa diganti. | Wajib |
| `UR-04` | Mahasiswa membuka dan mengunduh materi | Materi bisa dibaca, lampiran bisa diunduh, dan pembukaan materi tercatat. | Wajib |

#### C. Tugas dan Penilaian
| Kode | Kebutuhan | Kriteria Diterima | Prioritas |
| --- | --- | --- | --- |
| `UR-05` | Dosen membuat tugas | Ada judul, deskripsi, serta tanggal dan jam tenggat (serta dapat diubah/dihapus dosen). | Wajib |
| `UR-06` | Mahasiswa mengumpulkan jawaban | Satu file per tugas; waktu kumpul tercatat; bisa diganti selama belum dinilai; lewat tenggat tetap diterima dan ditandai terlambat. | Wajib |
| `UR-07` | Dosen menilai jawaban | Bisa mengunduh jawaban, memberi nilai 0–100 dan komentar, serta mengubahnya. | Wajib |

#### D. Kuis Pilihan Ganda
| Kode | Kebutuhan | Kriteria Diterima | Prioritas |
| --- | --- | --- | --- |
| `UR-08` | Dosen membuat kuis pilihan ganda | Tiap soal punya 4 pilihan dan 1 kunci; kuis terlihat mahasiswa jika punya minimal 1 soal; soal terkunci setelah ada yang mengerjakan. | Wajib |
| `UR-09` | Mahasiswa mengerjakan kuis | Semua soal wajib dijawab; hanya 1 kali percobaan; skor langsung tampil. | Wajib |

#### E. Nilai, Dashboard BI, dan Ekspor
| Kode | Kebutuhan | Kriteria Diterima | Prioritas |
| --- | --- | --- | --- |
| `UR-10` | Mahasiswa melihat rekap nilai | Per mata kuliah: nilai tugas, komentar, skor kuis, dan rata-rata milik sendiri. | Wajib |
| `UR-11` | Dosen melihat ringkasan kelas | Per mata kuliah: jumlah mahasiswa, rata-rata kelas, jumlah berisiko, rata-rata progres materi, grafik sebaran nilai dan rata-rata per mahasiswa. | Wajib |
| `UR-12` | Dosen melihat tugas bermasalah | Daftar nama tugas, mahasiswa, dan status terlambat atau belum dikumpulkan. | Wajib |
| `UR-13` | Dosen melihat mahasiswa berisiko | Daftar mengikuti aturan berisiko, beserta rata-rata dan jumlah tugas belum dikumpulkan. | Wajib |
| `UR-14` | Dosen memantau progres materi | Persentase materi yang sudah dibuka tiap mahasiswa. | Tambahan |
| `UR-15` | Dosen mengunduh rekap kelas | File CSV berisi rekap semua mahasiswa. | Tambahan |

### 2.4 Aturan Perhitungan dan Logika Business Intelligence
Seluruh perhitungan analitik dipusatkan pada modul `lib/analytics.ts` dengan aturan sebagai berikut:

1. **Rata-rata Mahasiswa:** Rata-rata sederhana dari seluruh nilai tugas yang sudah dinilai (`score !== null`) dan skor kuis pada mata kuliah tersebut. Jika belum ada nilai sama sekali, ditampilkan kosong (`-`).
2. **Rata-rata Kelas:** Rata-rata dari rata-rata mahasiswa yang sudah memiliki nilai.
3. **Skor Kuis:** $\text{Skor} = \frac{\text{Jumlah Benar}}{\text{Jumlah Soal}} \times 100$.
4. **Belum Dikumpulkan:** Tenggat waktu sudah terlewati (`now > dueDate`) dan belum ada pengumpulan. Tidak dihitung sebagai nilai nol (`0`) dalam rata-rata.
5. **Terlambat:** Waktu pengumpulan melewati tenggat (`submittedAt > dueDate`).
6. **Mahasiswa Berisiko:** Mahasiswa dinyatakan **Berisiko** apabila memenuhi salah satu atau kedua kondisi berikut:
   - Rata-rata nilai di bawah `60` (`averageScore < 60`), **atau**
   - Minimal `2` tugas berstatus belum dikumpulkan (`missingAssignmentCount >= 2`).
7. **Progres Materi:** $\text{Progres} = \frac{\text{Materi Sudah Dibuka}}{\text{Total Materi}} \times 100\%$.
8. **Sebaran Nilai:** Pengelompokan rata-rata nilai mahasiswa ke dalam 4 kategori: `< 60`, `60–69` (`60 sampai < 70`), `70–79` (`70 sampai < 80`), dan `80–100`.

---

## Bab 3 — Perancangan Sistem

### 3.1 Arsitektur Teknologi (*Tech Stack*)
- **Framework Fullstack:** Next.js 16.5.2 (App Router) dengan React 19 dan TypeScript.
- **Styling & Ikon:** Tailwind CSS v4 dan Lucide Icons (`lucide-react`).
- **Visualisasi Grafik BI:** Recharts (`BarChart`, `ResponsiveContainer`, `ReferenceLine`).
- **Basis Data & ORM:** MySQL (Laragon) dengan Prisma ORM v6 (`@prisma/client`).
- **Autentikasi:** Cookie session HTTP-only bertanda tangan JWT (`jose`) dan hashing password menggunakan `bcryptjs`.
- **Penyimpanan Berkas:** Sistem berkas lokal server pada direktori `uploads/` (`uploads/materials/` dan `uploads/submissions/`).

### 3.2 Arsitektur Modul dan Rute Aplikasi
Aplikasi memisahkan antarmuka dan API berdasarkan peran pengguna:

- **Lapisan Utilitas (`lib/`):**
  - `lib/prisma.ts`: Singleton instance `PrismaClient`.
  - `lib/auth.ts`: Manajemen JWT session cookie (`signSessionToken`, `verifySessionToken`, `getCurrentUser`, `requireUser`, `requireRole`).
  - `lib/uploads.ts`: Penyimpanan, pembacaan, dan penghapusan file lokal yang aman dari *path traversal*.
  - `lib/analytics.ts`: Mesin perhitungan analitik BI (`computeCourseAnalytics` untuk dosen dan `computeStudentGrades` untuk mahasiswa).
- **Rute Antarmuka (`app/`):**
  - `/login`: Halaman masuk pengguna.
  - `/dosen`: Dashboard BI dosen (ringkasan kelas, grafik sebaran nilai & rata-rata mahasiswa, mahasiswa berisiko, tugas bermasalah, progres materi, dan tombol ekspor CSV).
  - `/dosen/courses` & `/dosen/courses/[courseId]/**`: Manajemen mata kuliah, peserta, materi, tugas + penilaian, dan kuis + editor soal.
  - `/mahasiswa` & `/mahasiswa/courses/[courseId]/**`: Daftar mata kuliah yang diikuti, pembaca materi, pengumpulan tugas, dan pengerjaan kuis.
  - `/mahasiswa/grades`: Halaman rekap nilai pribadi mahasiswa per mata kuliah.
- **Rute API (`app/api/`):**
  - `/api/auth/login` & `/api/auth/logout`
  - `/api/dosen/courses/**` (CRUD mata kuliah, peserta, materi, tugas, penilaian, kuis, soal, dan ekspor CSV)
  - `/api/mahasiswa/courses/**` (catat buka materi, unggah tugas, kumpul kuis)
  - `/api/materials/[materialId]/download` & `/api/submissions/[submissionId]/download`

### 3.3 Perancangan Basis Data (*Entity Relationship Diagram*)
Basis data `project_lms` terdiri atas 10 tabel utama yang saling berelasi dengan `onDelete: Cascade`:

```mermaid
erDiagram
    User {
        Int id PK
        String name
        String username UK
        String passwordHash
        Role role "DOSEN | MAHASISWA"
        DateTime createdAt
    }

    Course {
        Int id PK
        String name
        Int lecturerId FK
        DateTime createdAt
    }

    Enrollment {
        Int id PK
        Int courseId FK
        Int studentId FK
        DateTime enrolledAt
    }

    Material {
        Int id PK
        Int courseId FK
        String title
        Text content
        String attachmentName
        String attachmentPath
        DateTime createdAt
        DateTime updatedAt
    }

    MaterialAccess {
        Int id PK
        Int materialId FK
        Int studentId FK
        DateTime openedAt
    }

    Assignment {
        Int id PK
        Int courseId FK
        String title
        Text description
        DateTime dueDate
        DateTime createdAt
        DateTime updatedAt
    }

    Submission {
        Int id PK
        Int assignmentId FK
        Int studentId FK
        String fileName
        String filePath
        DateTime submittedAt
        Float score
        Text feedback
        DateTime gradedAt
    }

    Quiz {
        Int id PK
        Int courseId FK
        String title
        DateTime createdAt
        DateTime updatedAt
    }

    QuizQuestion {
        Int id PK
        Int quizId FK
        Text questionText
        String optionA
        String optionB
        String optionC
        String optionD
        QuizOptionKey correctOption "A | B | C | D"
        Int order
    }

    QuizAttempt {
        Int id PK
        Int quizId FK
        Int studentId FK
        Float score
        Text answersJson
        DateTime completedAt
    }

    User ||--o{ Course : "mengampu"
    User ||--o{ Enrollment : "mengikuti"
    Course ||--o{ Enrollment : "peserta"
    Course ||--o{ Material : "materi"
    Course ||--o{ Assignment : "tugas"
    Course ||--o{ Quiz : "kuis"
    Material ||--o{ MaterialAccess : "akses"
    User ||--o{ MaterialAccess : "membuka"
    Assignment ||--o{ Submission : "jawaban"
    User ||--o{ Submission : "mengumpulkan"
    Quiz ||--o{ QuizQuestion : "soal"
    Quiz ||--o{ QuizAttempt : "hasil"
    User ||--o{ QuizAttempt : "mengerjakan"
```

**Constraint Integritas Data:**
- `Enrollment`: unik pada `(courseId, studentId)` agar mahasiswa tidak terdaftar ganda.
- `MaterialAccess`: unik pada `(materialId, studentId)` untuk mencatat status materi sudah dibuka per mahasiswa.
- `Submission`: unik pada `(assignmentId, studentId)` untuk menjamin 1 file jawaban per mahasiswa per tugas.
- `QuizAttempt`: unik pada `(quizId, studentId)` untuk menjamin maksimal 1 kali percobaan kuis.

### 3.4 Perancangan Keamanan dan Kontrol Akses
1. **Proteksi Halaman & API:** Setiap halaman dan endpoint API memverifikasi token JWT dari cookie HTTP-only (`lms_session`) serta mencocokkan peran (`DOSEN` atau `MAHASISWA`).
2. **Isolasi Kepemilikan Dosen:** Seluruh operasi kelola mata kuliah, materi, tugas, penilaian, kuis, dashboard, dan ekspor CSV memeriksa bahwa `course.lecturerId === user.id`.
3. **Isolasi Peserta Mahasiswa:** Mahasiswa hanya dapat membuka mata kuliah, materi, tugas, dan kuis apabila terdaftar pada tabel `Enrollment`.
4. **Proteksi Unduhan Berkas:** File lampiran dan jawaban tugas tidak diletakkan pada folder publik (`public/`), melainkan disimpan di `uploads/` dan dilayani melalui route handler `/api/materials/[materialId]/download` serta `/api/submissions/[submissionId]/download` yang memeriksa hak akses pengguna terlebih dahulu.
5. **Kerahasiaan Kunci Jawaban Kuis:** Halaman pengerjaan kuis mahasiswa hanya menerima teks pertanyaan dan pilihan `A–D` tanpa menyertakan `correctOption`.

### 3.5 Perancangan Antarmuka & Dashboard BI
- **Navigasi Berbasis Peran (`AppShell`):**
  - Menu **Dosen:** *Dashboard BI* dan *Mata Kuliah* (dengan sub-tab *Peserta*, *Materi*, *Tugas*, *Kuis*).
  - Menu **Mahasiswa:** *Mata Kuliah Saya* dan *Rekap Nilai*.
- **Dashboard BI Dosen (`CourseDashboardBI`):**
  - Pemilih mata kuliah aktif di bagian atas.
  - 4 kartu KPI utama: *Jumlah Mahasiswa*, *Rata-rata Kelas*, *Mahasiswa Berisiko*, dan *Rata-rata Progres Materi*.
  - 2 visualisasi Recharts: *Sebaran Nilai Mahasiswa* (4 rentang nilai) dan *Rata-rata Nilai per Mahasiswa* (dilengkapi garis batas risiko nilai 60).
  - Tabel *Mahasiswa Berisiko* beserta alasan risikonya.
  - Tabel *Tugas Bermasalah* dengan filter (*Semua*, *Belum Dikumpulkan*, *Terlambat*) dan tautan langsung ke halaman penilaian.
  - Tabel *Progres Materi & Rekap Mahasiswa* dengan indikator persentase progres serta tombol *Unduh Rekap CSV*.

---

## Bab 4 — Data Contoh (*Seed Data*) dan Verifikasi

### 4.1 Data Awal (*Seed Data*)
Skrip `prisma/seed.ts` menyediakan data fiktif untuk pengujian dan demonstrasi seluruh skenario:
- **Akun Pengguna:**
  - 1 Dosen: `dosen` (password: `dosen123`)
  - 20 Mahasiswa: `mhs01` s/d `mhs20` (password: `mhs123`)
- **Mata Kuliah:**
  - *Business Intelligence* (20 mahasiswa terdaftar, 4 materi, 3 tugas, 2 kuis)
  - *Basis Data* (15 mahasiswa terdaftar, 3 materi, 2 tugas, 1 kuis)
- **Variasi Kasus BI:** Mencakup pengumpulan tepat waktu, pengumpulan terlambat, tugas yang belum dikumpulkan melewati tenggat, tugas yang belum dinilai, kuis yang sudah dikerjakan (soal terkunci) maupun belum dikerjakan (soal masih dapat diedit), serta beberapa mahasiswa yang memenuhi kriteria berisiko (`rata-rata < 60` dan/atau `≥ 2` tugas belum dikumpulkan).

### 4.2 Verifikasi Teknis
Pengujian statis dan kompilasi produksi telah dijalankan pada keseluruhan proyek:
- Pemeriksaan tipe TypeScript (`npx tsc --noEmit`): **Lulus tanpa error**.
- Pemeriksaan linter (`npm run lint`): **Lulus tanpa error maupun warning**.
- Kompilasi produksi (`npm run build`): **Lulus tanpa error** dengan seluruh 20 halaman dan endpoint API terkompilasi.

