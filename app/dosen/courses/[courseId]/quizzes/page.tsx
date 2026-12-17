import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CourseTabs } from "@/components/dosen/CourseTabs";
import { QuizzesManager } from "@/components/dosen/QuizzesManager";
import { ArrowLeft } from "lucide-react";

async function DosenQuizzesContent({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const user = await requireRole("DOSEN");
  const { courseId: rawCourseId } = await params;
  const courseId = Number(rawCourseId);

  if (!Number.isInteger(courseId) || courseId <= 0) {
    notFound();
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      quizzes: {
        include: {
          _count: {
            select: { questions: true, attempts: true },
          },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!course || course.lecturerId !== user.id) {
    notFound();
  }

  const quizzes = course.quizzes.map((q) => ({
    id: q.id,
    title: q.title,
    questionCount: q._count.questions,
    attemptCount: q._count.attempts,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <Link
          href="/dosen/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Mata Kuliah
        </Link>

        <div className="mt-3">
          <h1 className="text-2xl font-bold text-slate-900">{course.name}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola kuis pilihan ganda dan pantau hasil pengerjaan mahasiswa.
          </p>
        </div>
      </div>

      <CourseTabs courseId={course.id} active="kuis" />

      <QuizzesManager courseId={course.id} quizzes={quizzes} />
    </div>
  );
}

export default function DosenQuizzesPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-8 w-64 animate-pulse rounded bg-slate-200" />
          <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
        </div>
      }
    >
      <DosenQuizzesContent params={params} />
    </Suspense>
  );
}

