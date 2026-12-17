import Link from "next/link";
import { BookOpen, CheckCircle2, ArrowRight } from "lucide-react";

export interface StudentQuizItem {
  id: number;
  title: string;
  questionCount: number;
  attempt: {
    score: number;
    completedAt: string;
  } | null;
}

export function StudentQuizzesList({
  courseId,
  quizzes,
}: {
  courseId: number;
  quizzes: StudentQuizItem[];
}) {
  return (
    <div className="space-y-3">
      <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
        <BookOpen className="h-4 w-4 text-indigo-600" />
        Kuis Pilihan Ganda ({quizzes.length})
      </h2>

      {quizzes.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
          Belum ada kuis yang tersedia pada mata kuliah ini.
        </div>
      ) : (
        <div className="space-y-3">
          {quizzes.map((quiz) => (
            <div
              key={quiz.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {quiz.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {quiz.questionCount} soal · 1 kali percobaan
                </p>
              </div>

              {quiz.attempt ? (
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Skor: {quiz.attempt.score} / 100
                  </span>
                </div>
              ) : (
                <Link
                  href={`/mahasiswa/courses/${courseId}/quizzes/${quiz.id}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
                >
                  Kerjakan Kuis
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

