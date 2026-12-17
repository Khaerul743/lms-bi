import { PrismaClient, Role, QuizOptionKey } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "fs/promises";
import path from "path";

const prisma = new PrismaClient();

const STUDENT_NAMES = [
  "Alya Putri",
  "Bagus Pratama",
  "Citra Lestari",
  "Dimas Saputra",
  "Eka Wulandari",
  "Fajar Nugroho",
  "Gita Permata",
  "Hadi Kurniawan",
  "Indah Sari",
  "Joko Susanto",
  "Kartika Dewi",
  "Lukman Hakim",
  "Maya Anggraini",
  "Nanda Fauzan",
  "Olivia Maharani",
  "Putra Mahendra",
  "Qori Amalia",
  "Rizky Aditya",
  "Sinta Rahmawati",
  "Zaki Ramadhan",
];

async function ensureSampleFile(relativePath: string, content: string) {
  const fullPath = path.join(process.cwd(), "uploads", relativePath);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, content, "utf-8");
  return relativePath;
}

async function main() {
  console.log("Membersihkan data lama...");
  await prisma.quizAttempt.deleteMany();
  await prisma.quizQuestion.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.materialAccess.deleteMany();
  await prisma.material.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  const dosenPasswordHash = await bcrypt.hash("dosen123", 10);
  const mhsPasswordHash = await bcrypt.hash("mhs123", 10);

  console.log("Membuat akun dosen dan 20 mahasiswa...");
  const dosen = await prisma.user.create({
    data: {
      name: "Dr. Hendra Wijaya, M.Kom.",
      username: "dosen",
      passwordHash: dosenPasswordHash,
      role: Role.DOSEN,
    },
  });

  const students = [];
  for (let i = 0; i < STUDENT_NAMES.length; i++) {
    const num = String(i + 1).padStart(2, "0");
    const student = await prisma.user.create({
      data: {
        name: STUDENT_NAMES[i],
        username: `mhs${num}`,
        passwordHash: mhsPasswordHash,
        role: Role.MAHASISWA,
      },
    });
    students.push(student);
  }

  console.log("Membuat mata kuliah Business Intelligence dan Basis Data...");
  const biCourse = await prisma.course.create({
    data: {
      name: "Business Intelligence",
      lecturerId: dosen.id,
    },
  });

  const dbCourse = await prisma.course.create({
    data: {
      name: "Basis Data",
      lecturerId: dosen.id,
    },
  });

  // Daftarkan 20 mahasiswa ke Business Intelligence, 15 mahasiswa pertama ke Basis Data
  await prisma.enrollment.createMany({
    data: students.map((s) => ({
      courseId: biCourse.id,
      studentId: s.id,
    })),
  });

  await prisma.enrollment.createMany({
    data: students.slice(0, 15).map((s) => ({
      courseId: dbCourse.id,
      studentId: s.id,
    })),
  });

  // Sample attachment files
  const biMat1File = await ensureSampleFile(
    "materials/pengantar-bi.txt",
    "Ringkasan Pengantar Business Intelligence\n\n1. Definisi BI\n2. Siklus Hidup BI\n3. Peran Data Warehouse & Dashboard"
  );
  const biMat2File = await ensureSampleFile(
    "materials/arsitektur-dwh.txt",
    "Arsitektur Data Warehouse\n\n- Staging Area\n- ETL Process (Extract, Transform, Load)\n- Data Mart & Star Schema"
  );
  const dbMat1File = await ensureSampleFile(
    "materials/konsep-erd.txt",
    "Panduan Entity Relationship Diagram (ERD)\n\n- Entitas, Atribut, Relasi\n- Kardinalitas: 1:1, 1:N, M:N"
  );

  console.log("Membuat materi pembelajaran...");
  const biMaterials = await Promise.all([
    prisma.material.create({
      data: {
        courseId: biCourse.id,
        title: "Pertemuan 1: Pengantar Business Intelligence",
        content:
          "Business Intelligence (BI) adalah proses mengubah data mentah menjadi informasi yang bermakna untuk mendukung pengambilan keputusan bisnis. Pada pertemuan ini dibahas konsep dasar BI, perbedaan OLTP dan OLAP, serta studi kasus penggunaan dashboard eksekutif.",
        attachmentName: "pengantar-bi.txt",
        attachmentPath: biMat1File,
      },
    }),
    prisma.material.create({
      data: {
        courseId: biCourse.id,
        title: "Pertemuan 2: Arsitektur Data Warehouse & ETL",
        content:
          "Data Warehouse menyimpan data historis yang terintegrasi dari berbagai sumber. Proses ETL (Extract, Transform, Load) memastikan kualitas data sebelum masuk ke skema bintang (Star Schema) maupun Snowflake Schema.",
        attachmentName: "arsitektur-dwh.txt",
        attachmentPath: biMat2File,
      },
    }),
    prisma.material.create({
      data: {
        courseId: biCourse.id,
        title: "Pertemuan 3: Pemodelan Dimensi & Fakta",
        content:
          "Tabel fakta menyimpan metrik numerik yang dapat diukur, sedangkan tabel dimensi menyimpan konteks deskriptif seperti waktu, produk, pelanggan, dan wilayah.",
      },
    }),
    prisma.material.create({
      data: {
        courseId: biCourse.id,
        title: "Pertemuan 4: Desain KPI & Dashboard Analitik",
        content:
          "KPI (Key Performance Indicator) harus terukur, relevan, dan selaras dengan tujuan organisasi. Visualisasi yang tepat membantu pemangku kepentingan mendeteksi anomali secara cepat.",
      },
    }),
  ]);

  const dbMaterials = await Promise.all([
    prisma.material.create({
      data: {
        courseId: dbCourse.id,
        title: "Pertemuan 1: Konsep Dasar Basis Data & ERD",
        content:
          "Basis data relasional mengelola data dalam bentuk tabel yang saling terhubung. Perancangan dimulai dari pemodelan konseptual menggunakan Entity Relationship Diagram (ERD).",
        attachmentName: "konsep-erd.txt",
        attachmentPath: dbMat1File,
      },
    }),
    prisma.material.create({
      data: {
        courseId: dbCourse.id,
        title: "Pertemuan 2: Normalisasi (1NF, 2NF, 3NF)",
        content:
          "Normalisasi bertujuan mengurangi redundansi data dan mencegah anomali insert, update, maupun delete.",
      },
    }),
    prisma.material.create({
      data: {
        courseId: dbCourse.id,
        title: "Pertemuan 3: Query SQL & Agregasi",
        content:
          "Mempelajari SELECT, JOIN, GROUP BY, HAVING, serta subquery untuk analisis data relasional.",
      },
    }),
  ]);

  // Catat akses materi bervariasi
  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000);
  const daysAhead = (d: number) => new Date(now.getTime() + d * 86400000);

  const biAccessData: { materialId: number; studentId: number; openedAt: Date }[] = [];
  for (let i = 0; i < students.length; i++) {
    // mhs01..mhs10 buka semua 4 materi, mhs11..mhs15 buka 2 materi, mhs16..mhs18 buka 1 materi, mhs19..mhs20 belum buka
    const count = i < 10 ? 4 : i < 15 ? 2 : i < 18 ? 1 : 0;
    for (let m = 0; m < count; m++) {
      biAccessData.push({
        materialId: biMaterials[m].id,
        studentId: students[i].id,
        openedAt: daysAgo(12 - m),
      });
    }
  }
  await prisma.materialAccess.createMany({ data: biAccessData });

  const dbAccessData: { materialId: number; studentId: number; openedAt: Date }[] = [];
  for (let i = 0; i < 15; i++) {
    const count = i < 8 ? 3 : i < 12 ? 2 : 1;
    for (let m = 0; m < count; m++) {
      dbAccessData.push({
        materialId: dbMaterials[m].id,
        studentId: students[i].id,
        openedAt: daysAgo(10 - m),
      });
    }
  }
  await prisma.materialAccess.createMany({ data: dbAccessData });

  console.log("Membuat tugas dan pengumpulan bervariasi...");
  const biAssign1 = await prisma.assignment.create({
    data: {
      courseId: biCourse.id,
      title: "Tugas 1: Analisis Kebutuhan Dashboard",
      description:
        "Identifikasi minimal 5 KPI utama untuk studi kasus perusahaan ritel dan jelaskan sumber datanya dalam format PDF atau TXT.",
      dueDate: daysAgo(10),
    },
  });

  const biAssign2 = await prisma.assignment.create({
    data: {
      courseId: biCourse.id,
      title: "Tugas 2: Rancangan Star Schema",
      description:
        "Buat rancangan Star Schema (1 tabel fakta dan minimal 3 tabel dimensi) untuk data penjualan.",
      dueDate: daysAgo(3),
    },
  });

  const biAssign3 = await prisma.assignment.create({
    data: {
      courseId: biCourse.id,
      title: "Tugas 3: Proposal Mini Project BI",
      description:
        "Susun proposal singkat topik dashboard BI yang akan dibangun pada akhir semester.",
      dueDate: daysAhead(5),
    },
  });

  const dbAssign1 = await prisma.assignment.create({
    data: {
      courseId: dbCourse.id,
      title: "Tugas 1: Studi Kasus ERD Sistem Akademik",
      description:
        "Buat diagram ERD lengkap dengan kardinalitas untuk sistem akademik kampus.",
      dueDate: daysAgo(7),
    },
  });

  await prisma.assignment.create({
    data: {
      courseId: dbCourse.id,
      title: "Tugas 2: Normalisasi Tabel Transaksi",
      description:
        "Lakukan normalisasi dari bentuk tidak normal (UNF) hingga 3NF pada nota penjualan.",
      dueDate: daysAhead(4),
    },
  });

  const sampleSubmissionPath = await ensureSampleFile(
    "submissions/contoh-jawaban.txt",
    "Ini adalah berkas contoh pengumpulan jawaban mahasiswa."
  );

  // Tugas 1 BI (tenggat 10 hari lalu): mhs18, mhs19, mhs20 belum mengumpulkan
  const biScores1 = [
    92, 88, 85, 80, 78, 84, 90, 76, 82, 74, 68, 72, 65, 62, 55, 48, 52,
  ];
  for (let i = 0; i < 17; i++) {
    const isLate = i === 11 || i === 15; // mhs12 & mhs16 terlambat
    await prisma.submission.create({
      data: {
        assignmentId: biAssign1.id,
        studentId: students[i].id,
        fileName: `jawaban_t1_${students[i].username}.txt`,
        filePath: sampleSubmissionPath,
        submittedAt: isLate ? daysAgo(9) : daysAgo(11),
        score: biScores1[i],
        feedback:
          biScores1[i] >= 80
            ? "Analisis KPI sangat baik dan terstruktur."
            : biScores1[i] >= 60
              ? "Cukup baik, lengkapi definisi metriknya."
              : "Perlu perbaikan mendalam pada penentuan KPI.",
        gradedAt: daysAgo(8),
      },
    });
  }

  // Tugas 2 BI (tenggat 3 hari lalu): mhs17, mhs18, mhs19, mhs20 belum mengumpulkan
  const biScores2 = [
    90, 86, 82, 79, 81, 85, 88, 75, 80, 70, 66, 64, 60, 58, 50, 45,
  ];
  for (let i = 0; i < 16; i++) {
    const isLate = i === 13 || i === 14;
    const ungraded = i === 12; // mhs13 sudah kumpul tapi belum dinilai
    await prisma.submission.create({
      data: {
        assignmentId: biAssign2.id,
        studentId: students[i].id,
        fileName: `star_schema_${students[i].username}.txt`,
        filePath: sampleSubmissionPath,
        submittedAt: isLate ? daysAgo(2) : daysAgo(4),
        score: ungraded ? null : biScores2[i],
        feedback: ungraded ? null : "Sudah diperiksa.",
        gradedAt: ungraded ? null : daysAgo(1),
      },
    });
  }

  // Tugas 3 BI (tenggat 5 hari lagi): baru mhs01..mhs03 yang kumpul awal
  for (let i = 0; i < 3; i++) {
    await prisma.submission.create({
      data: {
        assignmentId: biAssign3.id,
        studentId: students[i].id,
        fileName: `proposal_${students[i].username}.txt`,
        filePath: sampleSubmissionPath,
        submittedAt: daysAgo(1),
      },
    });
  }

  // Tugas 1 Basis Data (tenggat 7 hari lalu): mhs15 belum mengumpulkan, mhs13 & mhs14 nilai < 60
  const dbScores1 = [90, 85, 88, 78, 82, 75, 84, 72, 79, 68, 65, 62, 54, 48];
  for (let i = 0; i < 14; i++) {
    await prisma.submission.create({
      data: {
        assignmentId: dbAssign1.id,
        studentId: students[i].id,
        fileName: `erd_${students[i].username}.txt`,
        filePath: sampleSubmissionPath,
        submittedAt: i === 10 ? daysAgo(6) : daysAgo(8),
        score: dbScores1[i],
        feedback: dbScores1[i] >= 70 ? "ERD rapi dan relasi tepat." : "Perbaiki kardinalitas relasi.",
        gradedAt: daysAgo(5),
      },
    });
  }

  console.log("Membuat kuis dan hasil kuis...");
  const biQuiz1 = await prisma.quiz.create({
    data: {
      courseId: biCourse.id,
      title: "Kuis 1: Konsep Data Warehouse & OLAP",
      questions: {
        create: [
          {
            questionText: "Apa karakteristik utama Data Warehouse menurut Bill Inmon?",
            optionA: "Subject-oriented, Integrated, Time-variant, Non-volatile",
            optionB: "Real-time, Volatile, Transactional, Normalized",
            optionC: "Unstructured, Temporary, Distributed, Mutable",
            optionD: "Single-source, Operational, Short-term, Writable",
            correctOption: QuizOptionKey.A,
            order: 1,
          },
          {
            questionText: "Proses mengekstrak, membersihkan, dan memuat data ke Data Warehouse disebut?",
            optionA: "CRUD",
            optionB: "ETL",
            optionC: "OLTP",
            optionD: "ACID",
            correctOption: QuizOptionKey.B,
            order: 2,
          },
          {
            questionText: "Dalam Star Schema, tabel yang menyimpan angka transaksi terukur disebut?",
            optionA: "Tabel Referensi",
            optionB: "Tabel Dimensi",
            optionC: "Tabel Fakta",
            optionD: "Tabel Staging",
            correctOption: QuizOptionKey.C,
            order: 3,
          },
          {
            questionText: "Operasi OLAP untuk melihat data dari tingkat ringkas ke tingkat lebih detail adalah?",
            optionA: "Roll-up",
            optionB: "Slice",
            optionC: "Pivot",
            optionD: "Drill-down",
            correctOption: QuizOptionKey.D,
            order: 4,
          },
        ],
      },
    },
  });

  // Kuis 2 BI belum dikerjakan siapapun (dosen masih bisa ubah/tambah soal)
  await prisma.quiz.create({
    data: {
      courseId: biCourse.id,
      title: "Kuis 2: Visualisasi Data & KPI",
      questions: {
        create: [
          {
            questionText: "Grafik yang paling sesuai untuk melihat tren nilai dari waktu ke waktu adalah?",
            optionA: "Pie Chart",
            optionB: "Line Chart",
            optionC: "Scatter Plot",
            optionD: "Radar Chart",
            correctOption: QuizOptionKey.B,
            order: 1,
          },
          {
            questionText: "Kepanjangan dari KPI dalam konteks Business Intelligence adalah?",
            optionA: "Key Process Integration",
            optionB: "Key Performance Indicator",
            optionC: "Knowledge Performance Index",
            optionD: "Key Predictive Insight",
            correctOption: QuizOptionKey.B,
            order: 2,
          },
        ],
      },
    },
  });

  const dbQuiz1 = await prisma.quiz.create({
    data: {
      courseId: dbCourse.id,
      title: "Kuis 1: Normalisasi & ERD",
      questions: {
        create: [
          {
            questionText: "Bentuk normal pertama (1NF) mensyaratkan setiap kolom bernilai?",
            optionA: "Duplikat",
            optionB: "Atomik",
            optionC: "Null",
            optionD: "Komposit",
            correctOption: QuizOptionKey.B,
            order: 1,
          },
          {
            questionText: "Kunci yang menghubungkan satu tabel dengan primary key di tabel lain disebut?",
            optionA: "Candidate Key",
            optionB: "Super Key",
            optionC: "Foreign Key",
            optionD: "Alternate Key",
            correctOption: QuizOptionKey.C,
            order: 2,
          },
        ],
      },
    },
  });

  // Hasil kuis BI 1 (skor 25, 50, 75, 100) untuk 17 mahasiswa pertama
  const biQuizScores = [
    100, 100, 75, 75, 100, 75, 100, 75, 75, 75, 75, 50, 75, 50, 50, 25, 50,
  ];
  for (let i = 0; i < 17; i++) {
    await prisma.quizAttempt.create({
      data: {
        quizId: biQuiz1.id,
        studentId: students[i].id,
        score: biQuizScores[i],
        answersJson: JSON.stringify({ note: "seeded" }),
        completedAt: daysAgo(6),
      },
    });
  }

  // Hasil kuis Basis Data 1 untuk 14 mahasiswa pertama
  const dbQuizScores = [100, 100, 100, 50, 100, 50, 100, 50, 100, 50, 50, 50, 50, 0];
  for (let i = 0; i < 14; i++) {
    await prisma.quizAttempt.create({
      data: {
        quizId: dbQuiz1.id,
        studentId: students[i].id,
        score: dbQuizScores[i],
        answersJson: JSON.stringify({ note: "seeded" }),
        completedAt: daysAgo(4),
      },
    });
  }

  console.log("Seed selesai!");
  console.log("Akun Dosen   -> username: dosen | password: dosen123");
  console.log("Akun Mhs     -> username: mhs01..mhs20 | password: mhs123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

