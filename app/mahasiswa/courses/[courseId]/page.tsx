import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { StudentMaterialsList } from "@/components/mahasiswa/StudentMaterialsList";
import { StudentAssignmentsList } from "@/components/mahasiswa/StudentAssignmentsList";
import { StudentQuizzesList } from "@/components/mahasiswa/StudentQuizzesList";
import { ArrowLeft } from "lucide-react";

async function MahasiswaCourseDetailContent({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const user = await requireRole("MAHASISWA");
  const { courseId: rawCourseId } = await params;
  const courseId = Number(rawCourseId);

  if (!Number.isInteger(courseId) || courseId <= 0) {
    notFound();
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      courseId_studentId: {
        courseId,
        studentId: user.id,
      },
    },
    include: {
      course: {
        include: {
          lecturer: { select: { name: true } },
          materials: {
            include: {
              accesses: {
                where: { studentId: user.id },
                select: { openedAt: true },
              },
            },
            orderBy: { createdAt: "asc" },
          },
          assignments: {
            include: {
              submissions: {
                where: { studentId: user.id },
              },
            },
            orderBy: { dueDate: "asc" },
          },
          quizzes: {
            include: {
              _count: { select: { questions: true } },
              attempts: {
                where: { studentId: user.id },
                select: { score: true, completedAt: true },
              },
            },
            orderBy: { createdAt: "asc" },
          },
        },
      },
    },
  });

  if (!enrollment) {
    notFound();
  }

  const { course } = enrollment;
  const materials = course.materials.map((m) => ({
    id: m.id,
    title: m.title,
    content: m.content,
    attachmentName: m.attachmentName,
    openedAt: m.accesses[0]?.openedAt.toISOString() ?? null,
  }));

  const assignments = course.assignments.map((a) => {
    const sub = a.submissions[0] ?? null;
    return {
      id: a.id,
      title: a.title,
      description: a.description,
      dueDate: a.dueDate.toISOString(),
      submission: sub
        ? {
            id: sub.id,
            fileName: sub.fileName,
            submittedAt: sub.submittedAt.toISOString(),
            score: sub.score,
            feedback: sub.feedback,
            isLate: sub.submittedAt > a.dueDate,
          }
        : null,
    };
  });

  // Hanya kuis dengan minimal 1 soal yang terlihat mahasiswa (UR-08)
  const quizzes = course.quizzes
    .filter((q) => q._count.questions >= 1)
    .map((q) => {
      const attempt = q.attempts[0] ?? null;
      return {
        id: q.id,
        title: q.title,
        questionCount: q._count.questions,
        attempt: attempt
          ? {
              score: attempt.score,
              completedAt: attempt.completedAt.toISOString(),
            }
          : null,
      };
    });

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <Link
          href="/mahasiswa"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Mata Kuliah Saya
        </Link>

        <div className="mt-3">
          <h1 className="text-2xl font-bold text-slate-900">{course.name}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Dosen pengampu: {course.lecturer.name}
          </p>
        </div>
      </div>

      <StudentMaterialsList courseId={course.id} materials={materials} />

      <StudentAssignmentsList courseId={course.id} assignments={assignments} />

      <StudentQuizzesList courseId={course.id} quizzes={quizzes} />
    </div>
  );
}

export default function MahasiswaCourseDetailPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-8 w-64 animate-pulse rounded bg-slate-200" />
          <div className="h-40 animate-pulse rounded-xl bg-slate-200" />
        </div>
      }
    >
      <MahasiswaCourseDetailContent params={params} />
    </Suspense>
  );
}
