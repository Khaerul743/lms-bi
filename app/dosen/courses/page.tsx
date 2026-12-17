import { Suspense } from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CreateCourseForm } from "@/components/dosen/CreateCourseForm";
import {
  Users,
  FileText,
  ClipboardList,
  BookOpen,
  ArrowRight,
} from "lucide-react";

async function DosenCoursesContent() {
  const user = await requireRole("DOSEN");

  const courses = await prisma.course.findMany({
    where: { lecturerId: user.id },
    include: {
      _count: {
        select: {
          enrollments: true,
          materials: true,
          assignments: true,
          quizzes: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mata Kuliah</h1>
        <p className="mt-1 text-sm text-slate-500">
          Kelola daftar mata kuliah milik Anda dan atur peserta mahasiswa.
        </p>
      </div>

      <CreateCourseForm />

      {courses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Belum ada mata kuliah. Silakan buat mata kuliah baru di atas.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {courses.map((course) => (
            <Link
              key={course.id}
              href={`/dosen/courses/${course.id}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold text-slate-900 group-hover:text-indigo-700">
                    {course.name}
                  </h2>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-indigo-600" />
                    <span>{course._count.enrollments} Mahasiswa</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-indigo-600" />
                    <span>{course._count.materials} Materi</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ClipboardList className="h-4 w-4 text-indigo-600" />
                    <span>{course._count.assignments} Tugas</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-indigo-600" />
                    <span>{course._count.quizzes} Kuis</span>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-xs font-medium text-indigo-600">
                Kelola peserta &amp; pembelajaran →
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DosenCoursesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
          <div className="h-32 animate-pulse rounded-xl bg-slate-200" />
        </div>
      }
    >
      <DosenCoursesContent />
    </Suspense>
  );
}

