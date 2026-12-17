import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { QuizRunner } from "@/components/mahasiswa/QuizRunner";
import { ArrowLeft } from "lucide-react";

async function MahasiswaQuizContent({
  params,
}: {
  params: Promise<{ courseId: string; quizId: string }>;
}) {
  const user = await requireRole("MAHASISWA");
  const { courseId: rawCourseId, quizId: rawQuizId } = await params;
  const courseId = Number(rawCourseId);
  const quizId = Number(rawQuizId);

  if (
    !Number.isInteger(courseId) ||
    courseId <= 0 ||
    !Number.isInteger(quizId) ||
    quizId <= 0
  ) {
    notFound();
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      courseId_studentId: {
        courseId,
        studentId: user.id,
      },
    },
  });

  if (!enrollment) {
    notFound();
  }

  const quiz = await prisma.quiz.findFirst({
    where: { id: quizId, courseId },
    include: {
      course: { select: { name: true } },
      questions: {
        select: {
          id: true,
          questionText: true,
          optionA: true,
          optionB: true,
          optionC: true,
          optionD: true,
        },
        orderBy: [{ order: "asc" }, { id: "asc" }],
      },
      attempts: {
        where: { studentId: user.id },
        select: { score: true, completedAt: true },
      },
    },
  });

  if (!quiz || quiz.questions.length === 0) {
    notFound();
  }

  const existingAttempt = quiz.attempts[0]
    ? {
        score: quiz.attempts[0].score,
        completedAt: quiz.attempts[0].completedAt.toISOString(),
      }
    : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href={`/mahasiswa/courses/${courseId}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke {quiz.course.name}
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">{quiz.title}</h1>
      </div>

      <QuizRunner
        courseId={courseId}
        quizId={quizId}
        questions={quiz.questions}
        existingAttempt={existingAttempt}
      />
    </div>
  );
}

export default function MahasiswaQuizPage({
  params,
}: {
  params: Promise<{ courseId: string; quizId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="h-8 w-64 animate-pulse rounded bg-slate-200" />
          <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
        </div>
      }
    >
      <MahasiswaQuizContent params={params} />
    </Suspense>
  );
}

