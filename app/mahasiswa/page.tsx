import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { BookOpen, FileText, ClipboardList, ArrowRight } from "lucide-react";

async function MahasiswaHomeContent() {
  const user = await requireRole("MAHASISWA");

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: user.id },
    include: {
      course: {
        include: {
          lecturer: { select: { name: true } },
          _count: {
            select: {
              materials: true,
              assignments: true,
              quizzes: true,
            },
          },
        },
      },
    },
    orderBy: { enrolledAt: "asc" },
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mata Kuliah Saya</h1>
        <p className="mt-1 text-sm text-slate-500">
          Selamat datang, {user.name}. Berikut mata kuliah yang Anda ikuti.
        </p>
      </div>

      {enrollments.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Anda belum terdaftar di mata kuliah mana pun.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {enrollments.map(({ course }) => (
            <Link
              key={course.id}
              href={`/mahasiswa/courses/${course.id}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold text-slate-900 group-hover:text-indigo-700">
                    {course.name}
                  </h2>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  Dosen: {course.lecturer.name}
                </p>
                <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-indigo-600" />
                    {course._count.materials} Materi
                  </span>
                  <span className="flex items-center gap-1.5">
                    <ClipboardList className="h-4 w-4 text-indigo-600" />
                    {course._count.assignments} Tugas
                  </span>
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="h-4 w-4 text-indigo-600" />
                    {course._count.quizzes} Kuis
                  </span>
                </div>
              </div>
              <p className="mt-4 text-xs font-medium text-indigo-600">
                Buka mata kuliah →
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MahasiswaHomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="h-36 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-36 animate-pulse rounded-xl bg-slate-200" />
          </div>
        </div>
      }
    >
      <MahasiswaHomeContent />
    </Suspense>
  );
}
