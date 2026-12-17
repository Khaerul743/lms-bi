"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle, Loader2, Send } from "lucide-react";

type OptionKey = "A" | "B" | "C" | "D";

export interface PublicQuizQuestion {
  id: number;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
}

export function QuizRunner({
  courseId,
  quizId,
  questions,
  existingAttempt,
}: {
  courseId: number;
  quizId: number;
  questions: PublicQuizQuestion[];
  existingAttempt: { score: number; completedAt: string } | null;
}) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<number, OptionKey>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    score: number;
    correctCount: number;
    totalQuestions: number;
  } | null>(null);

  if (existingAttempt || result) {
    const finalScore = result ? result.score : existingAttempt!.score;
    return (
      <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Kuis Selesai</h2>
        <p className="mt-2 text-sm text-slate-600">
          Skor akhir Anda untuk kuis ini:
        </p>
        <p className="mt-2 text-4xl font-extrabold text-indigo-600">
          {finalScore} <span className="text-lg font-medium text-slate-400">/ 100</span>
        </p>
        {result && (
          <p className="mt-2 text-xs text-slate-500">
            Benar {result.correctCount} dari {result.totalQuestions} soal
          </p>
        )}
        <div className="mt-6">
          <Link
            href={`/mahasiswa/courses/${courseId}`}
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Kembali ke Mata Kuliah
          </Link>
        </div>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const unanswered = questions.some((q) => !answers[q.id]);
    if (unanswered) {
      setError("Semua soal wajib dijawab sebelum mengumpulkan kuis.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(
        `/api/mahasiswa/courses/${courseId}/quizzes/${quizId}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengumpulkan kuis.");
        setSubmitting(false);
        return;
      }

      setResult({
        score: data.attempt.score,
        correctCount: data.correctCount,
        totalQuestions: data.totalQuestions,
      });
      setSubmitting(false);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Perhatian: Semua soal wajib dijawab dan kuis hanya dapat dikerjakan{" "}
        <strong>1 kali percobaan</strong>.
      </div>

      {questions.map((q, idx) => {
        const opts: { key: OptionKey; text: string }[] = [
          { key: "A", text: q.optionA },
          { key: "B", text: q.optionB },
          { key: "C", text: q.optionC },
          { key: "D", text: q.optionD },
        ];

        return (
          <div
            key={q.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm font-semibold text-slate-900">
              {idx + 1}. {q.questionText}
            </p>
            <div className="mt-3 space-y-2">
              {opts.map((opt) => {
                const selected = answers[q.id] === opt.key;
                return (
                  <label
                    key={opt.key}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition ${
                      selected
                        ? "border-indigo-500 bg-indigo-50 text-indigo-900"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${q.id}`}
                      value={opt.key}
                      checked={selected}
                      onChange={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: opt.key }))
                      }
                      className="h-4 w-4 text-indigo-600"
                    />
                    <span>
                      <strong className="mr-1.5">{opt.key}.</strong>
                      {opt.text}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <span className="text-xs text-slate-500">
          Terjawab: {Object.keys(answers).length} / {questions.length} soal
        </span>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Mengirim...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Kumpulkan Jawaban Kuis
            </>
          )}
        </button>
      </div>
    </form>
  );
}

