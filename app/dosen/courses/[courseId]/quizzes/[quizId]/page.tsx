import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { QuizQuestionsEditor } from "@/components/dosen/QuizQuestionsEditor";
import { ArrowLeft } from "lucide-react";

async function DosenQuizDetailContent({
  params,
}: {
  params: Promise<{ courseId: string; quizId: string }>;
}) {
  const user = await requireRole("DOSEN");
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

  const quiz = await prisma.quiz.findFirst({
    where: {
      id: quizId,
      courseId,
      course: { lecturerId: user.id },
    },
    include: {
      course: { select: { name: true } },
      questions: {
        orderBy: [{ order: "asc" }, { id: "asc" }],
      },
      attempts: {
        include: {
          student: { select: { id: true, name: true, username: true } },
        },
        orderBy: { completedAt: "desc" },
      },
    },
  });

  if (!quiz) {
    notFound();
  }

  const questions = quiz.questions.map((q) => ({
    id: q.id,
    questionText: q.questionText,
    optionA: q.optionA,
    optionB: q.optionB,
    optionC: q.optionC,
    optionD: q.optionD,
    correctOption: q.correctOption,
  }));

  const attempts = quiz.attempts.map((a) => ({
    studentId: a.student.id,
    studentName: a.student.name,
    studentUsername: a.student.username,
    score: a.score,
    completedAt: a.completedAt.toISOString(),
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <Link
          href={`/dosen/courses/${courseId}/quizzes`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Kuis
        </Link>

        <div className="mt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            {quiz.course.name}
          </p>
          <h1 className="mt-0.5 text-2xl font-bold text-slate-900">
            {quiz.title}
          </h1>
        </div>
      </div>

      <QuizQuestionsEditor
        courseId={courseId}
        quizId={quizId}
        isLocked={attempts.length > 0}
        questions={questions}
        attempts={attempts}
      />
    </div>
  );
}

export default function DosenQuizDetailPage({
  params,
}: {
  params: Promise<{ courseId: string; quizId: string }>;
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
      <DosenQuizDetailContent params={params} />
    </Suspense>
  );
}

