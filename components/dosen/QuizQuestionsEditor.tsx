"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  AlertCircle,
  Check,
  X,
  Lock,
} from "lucide-react";

type OptionKey = "A" | "B" | "C" | "D";

export interface QuizQuestionItem {
  id: number;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: OptionKey;
}

export interface QuizAttemptSummary {
  studentId: number;
  studentName: string;
  studentUsername: string;
  score: number;
  completedAt: string;
}

export function QuizQuestionsEditor({
  courseId,
  quizId,
  isLocked,
  questions,
  attempts,
}: {
  courseId: number;
  quizId: number;
  isLocked: boolean;
  questions: QuizQuestionItem[];
  attempts: QuizAttemptSummary[];
}) {
  const router = useRouter();

  const [questionText, setQuestionText] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [optionD, setOptionD] = useState("");
  const [correctOption, setCorrectOption] = useState<OptionKey>("A");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Omit<QuizQuestionItem, "id">>({
    questionText: "",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    correctOption: "A",
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function handleAddQuestion(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);

    if (
      !questionText.trim() ||
      !optionA.trim() ||
      !optionB.trim() ||
      !optionC.trim() ||
      !optionD.trim()
    ) {
      setCreateError("Pertanyaan dan keempat pilihan (A–D) wajib diisi.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch(
        `/api/dosen/courses/${courseId}/quizzes/${quizId}/questions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            questionText: questionText.trim(),
            optionA: optionA.trim(),
            optionB: optionB.trim(),
            optionC: optionC.trim(),
            optionD: optionD.trim(),
            correctOption,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error || "Gagal menambahkan soal.");
        setCreating(false);
        return;
      }

      setQuestionText("");
      setOptionA("");
      setOptionB("");
      setOptionC("");
      setOptionD("");
      setCorrectOption("A");
      setCreating(false);
      router.refresh();
    } catch {
      setCreateError("Tidak dapat terhubung ke server.");
      setCreating(false);
    }
  }

  function startEdit(q: QuizQuestionItem) {
    setEditingId(q.id);
    setEditForm({
      questionText: q.questionText,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      correctOption: q.correctOption,
    });
    setEditError(null);
  }

  async function handleSaveEdit(questionId: number) {
    setEditError(null);
    if (
      !editForm.questionText.trim() ||
      !editForm.optionA.trim() ||
      !editForm.optionB.trim() ||
      !editForm.optionC.trim() ||
      !editForm.optionD.trim()
    ) {
      setEditError("Semua kolom soal dan pilihan wajib diisi.");
      return;
    }

    setSavingEdit(true);
    try {
      const res = await fetch(
        `/api/dosen/courses/${courseId}/quizzes/${quizId}/questions/${questionId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            questionText: editForm.questionText.trim(),
            optionA: editForm.optionA.trim(),
            optionB: editForm.optionB.trim(),
            optionC: editForm.optionC.trim(),
            optionD: editForm.optionD.trim(),
            correctOption: editForm.correctOption,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setEditError(data.error || "Gagal memperbarui soal.");
        setSavingEdit(false);
        return;
      }

      setEditingId(null);
      setSavingEdit(false);
      router.refresh();
    } catch {
      setEditError("Tidak dapat terhubung ke server.");
      setSavingEdit(false);
    }
  }

  async function handleDelete(questionId: number) {
    setDeletingId(questionId);
    try {
      const res = await fetch(
        `/api/dosen/courses/${courseId}/quizzes/${quizId}/questions/${questionId}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {isLocked ? (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <Lock className="h-5 w-5 shrink-0" />
          <span>
            Soal kuis sudah terkunci karena{" "}
            <strong>{attempts.length} mahasiswa</strong> telah mengerjakan kuis
            ini.
          </span>
        </div>
      ) : (
        <form
          onSubmit={handleAddQuestion}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-base font-semibold text-slate-900">
            Tambah Soal Pilihan Ganda
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Setiap soal wajib memiliki 4 pilihan (A–D) dan 1 kunci jawaban.
          </p>

          {createError && (
            <div
              role="alert"
              className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{createError}</span>
            </div>
          )}

          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Pertanyaan <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={2}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Tulis pertanyaan..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Pilihan A <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={optionA}
                  onChange={(e) => setOptionA(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Pilihan B <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={optionB}
                  onChange={(e) => setOptionB(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Pilihan C <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={optionC}
                  onChange={(e) => setOptionC(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Pilihan D <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={optionD}
                  onChange={(e) => setOptionD(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-slate-700">
                  Kunci Jawaban:
                </label>
                <select
                  value={correctOption}
                  onChange={(e) =>
                    setCorrectOption(e.target.value as OptionKey)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 outline-none focus:border-indigo-500"
                >
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {creating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menambahkan...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Tambah Soal
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Daftar Soal */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Daftar Soal ({questions.length})
        </h2>

        {questions.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada soal. Tambahkan minimal 1 soal agar kuis terlihat oleh
            mahasiswa.
          </div>
        ) : (
          questions.map((q, index) => {
            const isEditing = editingId === q.id;
            const opts: { key: OptionKey; label: string }[] = [
              { key: "A", label: q.optionA },
              { key: "B", label: q.optionB },
              { key: "C", label: q.optionC },
              { key: "D", label: q.optionD },
            ];

            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    {editError && (
                      <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                        {editError}
                      </div>
                    )}
                    <textarea
                      rows={2}
                      value={editForm.questionText}
                      onChange={(e) =>
                        setEditForm({ ...editForm, questionText: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <div className="grid gap-2 sm:grid-cols-2">
                      {(["A", "B", "C", "D"] as OptionKey[]).map((k) => {
                        const field = `option${k}` as
                          | "optionA"
                          | "optionB"
                          | "optionC"
                          | "optionD";
                        return (
                          <input
                            key={k}
                            type="text"
                            value={editForm[field]}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                [field]: e.target.value,
                              })
                            }
                            placeholder={`Pilihan ${k}`}
                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                          />
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-3">
                      <select
                        value={editForm.correctOption}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            correctOption: e.target.value as OptionKey,
                          })
                        }
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                      >
                        <option value="A">Kunci: A</option>
                        <option value="B">Kunci: B</option>
                        <option value="C">Kunci: C</option>
                        <option value="D">Kunci: D</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(q.id)}
                        disabled={savingEdit}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Simpan
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600"
                      >
                        <X className="h-3.5 w-3.5" />
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold text-slate-900">
                        {index + 1}. {q.questionText}
                      </p>
                      {!isLocked && (
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEdit(q)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50"
                          >
                            <Pencil className="h-3 w-3" />
                            Ubah
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(q.id)}
                            disabled={deletingId === q.id}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3 w-3" />
                            Hapus
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {opts.map((opt) => {
                        const isKey = opt.key === q.correctOption;
                        return (
                          <div
                            key={opt.key}
                            className={`rounded-lg border px-3 py-2 text-xs ${
                              isKey
                                ? "border-emerald-300 bg-emerald-50 font-medium text-emerald-800"
                                : "border-slate-200 bg-slate-50 text-slate-700"
                            }`}
                          >
                            <span className="font-bold">{opt.key}.</span>{" "}
                            {opt.label}
                            {isKey && " (Kunci)"}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Hasil Pengerjaan Mahasiswa */}
      {attempts.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Hasil Pengerjaan Mahasiswa ({attempts.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Mahasiswa</th>
                  <th className="px-5 py-3">Waktu Selesai</th>
                  <th className="px-5 py-3 text-right">Skor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {attempts.map((a) => (
                  <tr key={a.studentId} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <span className="font-medium text-slate-900">
                        {a.studentName}
                      </span>{" "}
                      <span className="font-mono text-xs text-slate-400">
                        @{a.studentUsername}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-600">
                      {new Date(a.completedAt).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="px-5 py-3 text-right font-semibold text-slate-900">
                      {a.score}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

