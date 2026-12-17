# Entity Relationship Diagram (ERD) — LMS Business Intelligence

Visualisasi struktur database MySQL berdasarkan [schema.prisma](../prisma/schema.prisma).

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

    User ||--o{ Course : "mengampu (lecturerId)"
    User ||--o{ Enrollment : "mengikuti (studentId)"
    Course ||--o{ Enrollment : "memiliki peserta"
    Course ||--o{ Material : "memiliki materi"
    Course ||--o{ Assignment : "memiliki tugas"
    Course ||--o{ Quiz : "memiliki kuis"

    Material ||--o{ MaterialAccess : "dicatat aksesnya"
    User ||--o{ MaterialAccess : "membuka materi"

    Assignment ||--o{ Submission : "menerima jawaban"
    User ||--o{ Submission : "mengumpulkan"

    Quiz ||--o{ QuizQuestion : "memiliki soal"
    Quiz ||--o{ QuizAttempt : "dikerjakan"
    User ||--o{ QuizAttempt : "mengerjakan kuis"
```

## Ringkasan Relasi & Constraint Penting

| Tabel | Unique Constraint / Aturan Utama | Keterangan |
| --- | --- | --- |
| `User` | `username` unik | Menyimpan akun `DOSEN` dan `MAHASISWA` |
| `Enrollment` | `(courseId, studentId)` unik | 1 mahasiswa hanya bisa terdaftar 1x per mata kuliah |
| `MaterialAccess` | `(materialId, studentId)` unik | Mencatat pembukaan materi per mahasiswa untuk hitung progres (`UR-04`, `UR-14`) |
| `Submission` | `(assignmentId, studentId)` unik | Maksimal 1 file jawaban per mahasiswa per tugas (`UR-06`) |
| `QuizQuestion` | `correctOption` enum `A\|B\|C\|D` | Setiap soal punya 4 pilihan dan 1 kunci jawaban (`UR-08`) |
| `QuizAttempt` | `(quizId, studentId)` unik | Maksimal 1 kali percobaan per mahasiswa per kuis (`UR-09`) |

Semua relasi foreign key menggunakan `onDelete: Cascade` sehingga penghapusan mata kuliah, materi, tugas, atau kuis otomatis membersihkan data turunannya.

