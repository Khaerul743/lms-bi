# Project context dan user requirement LMS

Dec 16, 2026 · @lutfi

## Project context

Project ini adalah LMS sederhana untuk tugas mata kuliah Business Intelligence. Cakupannya hanya proses pembelajaran: materi, tugas, kuis, nilai, dan pemantauan performa mahasiswa.

**Masalah yang diselesaikan:** dosen perlu satu tempat untuk mengelola pembelajaran dan mengetahui lebih awal mahasiswa mana yang tertinggal.

**Nilai BI:** data tugas, kuis, dan akses materi diolah menjadi dashboard untuk mengambil keputusan, misalnya siapa yang perlu didampingi.

**Arahan untuk AI agent:** bangun hanya fungsionalitas di dokumen ini. Tech stack ditentukan pemilik project, jadi tanyakan sebelum memilih. Jika ada hal yang belum diatur, tanyakan, jangan berasumsi.

## Pengguna dan hak akses

| Peran | Boleh | Tidak boleh |
| --- | --- | --- |
| Dosen | Mengelola mata kuliah miliknya, peserta, materi, tugas, kuis, nilai, dan melihat dashboard | Mengakses mata kuliah dosen lain |
| Mahasiswa | Mengakses materi, mengumpulkan tugas, mengerjakan kuis, melihat nilai sendiri | Melihat data mahasiswa lain, dashboard, atau menu dosen |

Akun sudah disiapkan sebagai data awal. Satu akun hanya punya satu peran, dan tidak ada peran admin.

## Alur utama

1. Dosen membuat mata kuliah lalu mendaftarkan mahasiswa.
2. Dosen mengisi materi, tugas, dan kuis.
3. Mahasiswa membuka materi, mengumpulkan tugas, dan mengerjakan kuis.
4. Dosen menilai tugas; skor kuis keluar otomatis.
5. Dosen memantau dashboard untuk menemukan mahasiswa berisiko.

## Kebutuhan fungsional

Prioritas Wajib dikerjakan lebih dulu; Tambahan menyusul.

### Akun dan mata kuliah

| Kode | Kebutuhan | Kriteria diterima | Prioritas |
| --- | --- | --- | --- |
| UR-01 | Login dan logout | Masuk dengan username dan password; menu mengikuti peran; login salah memunculkan pesan error | Wajib |
| UR-02 | Dosen membuat mata kuliah dan mengatur peserta | Nama wajib diisi; mahasiswa bisa ditambah dan dikeluarkan; mahasiswa hanya melihat mata kuliah yang diikutinya | Wajib |

### Materi

| Kode | Kebutuhan | Kriteria diterima | Prioritas |
| --- | --- | --- | --- |
| UR-03 | Dosen menambah, mengubah, dan menghapus materi | Judul wajib; isi teks; lampiran file opsional dan bisa diganti | Wajib |
| UR-04 | Mahasiswa membuka dan mengunduh materi | Materi bisa dibaca, lampiran bisa diunduh, dan pembukaan materi tercatat | Wajib |

### Tugas

| Kode | Kebutuhan | Kriteria diterima | Prioritas |
| --- | --- | --- | --- |
| UR-05 | Dosen membuat tugas | Ada judul, deskripsi, serta tanggal dan jam tenggat | Wajib |
| UR-06 | Mahasiswa mengumpulkan jawaban | Satu file per tugas; waktu kumpul tercatat; bisa diganti selama belum dinilai; lewat tenggat tetap diterima dan ditandai terlambat | Wajib |
| UR-07 | Dosen menilai jawaban | Bisa mengunduh jawaban, memberi nilai 0–100 dan komentar, serta mengubahnya | Wajib |

### Kuis

| Kode | Kebutuhan | Kriteria diterima | Prioritas |
| --- | --- | --- | --- |
| UR-08 | Dosen membuat kuis pilihan ganda | Tiap soal punya 4 pilihan dan 1 kunci; kuis terlihat mahasiswa jika punya minimal 1 soal; soal terkunci setelah ada yang mengerjakan | Wajib |
| UR-09 | Mahasiswa mengerjakan kuis | Semua soal wajib dijawab; hanya 1 kali percobaan; skor langsung tampil | Wajib |

### Nilai dan dashboard

| Kode | Kebutuhan | Kriteria diterima | Prioritas |
| --- | --- | --- | --- |
| UR-10 | Mahasiswa melihat rekap nilai | Per mata kuliah: nilai tugas, komentar, skor kuis, dan rata-rata milik sendiri | Wajib |
| UR-11 | Dosen melihat ringkasan kelas | Per mata kuliah: jumlah mahasiswa, rata-rata kelas, jumlah berisiko, rata-rata progres materi, grafik sebaran nilai dan rata-rata per mahasiswa | Wajib |
| UR-12 | Dosen melihat tugas bermasalah | Daftar nama tugas, mahasiswa, dan status terlambat atau belum dikumpulkan | Wajib |
| UR-13 | Dosen melihat mahasiswa berisiko | Daftar mengikuti aturan berisiko, beserta rata-rata dan jumlah tugas belum dikumpulkan | Wajib |
| UR-14 | Dosen memantau progres materi | Persentase materi yang sudah dibuka tiap mahasiswa | Tambahan |
| UR-15 | Dosen mengunduh rekap kelas | File CSV berisi rekap semua mahasiswa | Tambahan |

## Aturan perhitungan

- **Rata-rata mahasiswa:** rata-rata sederhana dari nilai tugas yang sudah dinilai dan skor kuis, per mata kuliah. Jika belum ada nilai, tampilkan kosong.
- **Rata-rata kelas:** rata-rata dari rata-rata mahasiswa yang sudah punya nilai.
- **Skor kuis:** jumlah benar ÷ jumlah soal × 100.
- **Belum dikumpulkan:** tenggat sudah lewat dan tidak ada jawaban. Tidak dihitung sebagai nol dalam rata-rata.
- **Terlambat:** waktu kumpul melewati tenggat.
- **Berisiko:** rata-rata di bawah 60, atau minimal 2 tugas belum dikumpulkan.
- **Progres materi:** materi yang sudah dibuka ÷ total materi × 100%.
- **Sebaran nilai:** di bawah 60, 60 sampai di bawah 70, 70 sampai di bawah 80, dan 80–100.

## Data yang dikelola

| Data | Isi utama | Relasi |
| --- | --- | --- |
| Pengguna | Nama, username, password, peran | Dosen mengampu mata kuliah; mahasiswa mengikutinya |
| Mata kuliah | Nama | Punya materi, tugas, kuis, dan peserta |
| Materi | Judul, isi, lampiran, catatan dibuka | Milik satu mata kuliah |
| Tugas | Judul, deskripsi, tenggat | Milik satu mata kuliah |
| Pengumpulan | File, waktu kumpul, nilai, komentar | Satu per mahasiswa per tugas |
| Kuis dan soal | Judul, pertanyaan, pilihan, kunci | Milik satu mata kuliah |
| Hasil kuis | Skor, waktu pengerjaan | Satu per mahasiswa per kuis |

## Data contoh

Sediakan 1 dosen, 20 mahasiswa, dan 2 mata kuliah (Business Intelligence dan Basis Data). Isi materi, tugas, kuis, serta nilai yang bervariasi, termasuk tugas terlambat, belum dikumpulkan, dan beberapa mahasiswa berisiko. Semua data fiktif.

## Di luar scope

Pendaftaran akun mandiri, peran admin, pembayaran, chat, forum, sertifikat, notifikasi, video conference, dan aplikasi mobile.
