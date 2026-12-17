"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";

export interface QuizSummaryItem {
  id: number;
  title: string;
  questionCount: number;
  attemptCount: number;
}

export function QuizzesManager({
  courseId,
  quizzes,
}: {
  courseId: number;
  quizzes: QuizSummaryItem[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Judul kuis wajib diisi.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch(`/api/dosen/courses/${courseId}/quizzes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal membuat kuis.");
        setCreating(false);
        return;
      }

      setTitle("");
      setCreating(false);
      router.push(`/dosen/courses/${courseId}/quizzes/${data.quiz.id}`);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setCreating(false);
    }
  }

  async function handleDelete(quizId: number) {
    setError(null);
    setDeletingId(quizId);
    try {
      const res = await fetch(
        `/api/dosen/courses/${courseId}/quizzes/${quizId}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menghapus kuis.");
      } else {
        router.refresh();
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Form Buat Kuis */}
      <form
        onSubmit={handleCreate}
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="text-base font-semibold text-slate-900">
          Buat Kuis Pilihan Ganda Baru
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Kuis akan terlihat oleh mahasiswa setelah memiliki minimal 1 soal.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul kuis (contoh: Kuis 3 - ETL & Data Quality)"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {creating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Membuat...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Buat Kuis
              </>
            )}
          </button>
        </div>
      </form>

      {/* Daftar Kuis */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Daftar Kuis ({quizzes.length})
        </h2>

        {quizzes.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada kuis pada mata kuliah ini.
          </div>
        ) : (
          quizzes.map((quiz) => {
            const isVisible = quiz.questionCount >= 1;
            const isLocked = quiz.attemptCount > 0;

            return (
              <div
                key={quiz.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900">
                      {quiz.title}
                    </h3>
                    {isVisible ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        <Eye className="h-3 w-3" />
                        Terlihat Mahasiswa
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        <EyeOff className="h-3 w-3" />
                        Belum Ada Soal
                      </span>
                    )}
                    {isLocked && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                        <Lock className="h-3 w-3" />
                        Soal Terkunci
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {quiz.questionCount} soal · {quiz.attemptCount} mahasiswa
                    sudah mengerjakan
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {!isLocked && (
                    <button
                      type="button"
                      onClick={() => handleDelete(quiz.id)}
                      disabled={deletingId === quiz.id}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                    >
                      {deletingId === quiz.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      Hapus
                    </button>
                  )}

                  <Link
                    href={`/dosen/courses/${courseId}/quizzes/${quiz.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                  >
                    {isLocked ? "Lihat Soal & Hasil" : "Kelola Soal"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

