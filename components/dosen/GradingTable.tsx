"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Loader2, Check, AlertCircle } from "lucide-react";

export interface StudentSubmissionRow {
  studentId: number;
  studentName: string;
  studentUsername: string;
  submissionId: number | null;
  fileName: string | null;
  submittedAt: string | null;
  isLate: boolean;
  isMissingPastDue: boolean;
  score: number | null;
  feedback: string | null;
}

function SubmissionRowForm({
  courseId,
  assignmentId,
  row,
}: {
  courseId: number;
  assignmentId: number;
  row: StudentSubmissionRow;
}) {
  const router = useRouter();
  const [score, setScore] = useState(
    row.score !== null ? String(row.score) : ""
  );
  const [feedback, setFeedback] = useState(row.feedback ?? "");
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!row.submissionId) return;
    setError(null);
    setSavedOk(false);

    const numScore = Number(score);
    if (score.trim() === "" || Number.isNaN(numScore) || numScore < 0 || numScore > 100) {
      setError("Nilai 0–100");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(
        `/api/dosen/courses/${courseId}/assignments/${assignmentId}/submissions/${row.submissionId}/grade`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            score: numScore,
            feedback: feedback.trim(),
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal");
        setSaving(false);
        return;
      }

      setSaving(false);
      setSavedOk(true);
      router.refresh();
    } catch {
      setError("Error jaringan");
      setSaving(false);
    }
  }

  return (
    <tr className="hover:bg-slate-50">
      <td className="px-4 py-3">
        <p className="font-medium text-slate-900">{row.studentName}</p>
        <p className="font-mono text-xs text-slate-400">
          @{row.studentUsername}
        </p>
      </td>

      <td className="px-4 py-3">
        {row.submissionId ? (
          <div className="space-y-1">
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                row.isLate
                  ? "bg-amber-100 text-amber-800"
                  : "bg-emerald-100 text-emerald-700"
              }`}
            >
              {row.isLate ? "Terlambat" : "Tepat Waktu"}
            </span>
            <p className="text-xs text-slate-500">
              {row.submittedAt
                ? new Date(row.submittedAt).toLocaleString("id-ID", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })
                : "-"}
            </p>
          </div>
        ) : (
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
              row.isMissingPastDue
                ? "bg-red-100 text-red-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {row.isMissingPastDue ? "Belum Dikumpulkan" : "Menunggu"}
          </span>
        )}
      </td>

      <td className="px-4 py-3">
        {row.submissionId && row.fileName ? (
          <a
            href={`/api/submissions/${row.submissionId}/download`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="max-w-[160px] truncate">{row.fileName}</span>
          </a>
        ) : (
          <span className="text-xs text-slate-400">-</span>
        )}
      </td>

      <td className="px-4 py-3" colSpan={2}>
        {row.submissionId ? (
          <form onSubmit={handleSave} className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              min={0}
              max={100}
              step="0.5"
              value={score}
              onChange={(e) => {
                setScore(e.target.value);
                setSavedOk(false);
              }}
              placeholder="0-100"
              className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500"
            />
            <input
              type="text"
              value={feedback}
              onChange={(e) => {
                setFeedback(e.target.value);
                setSavedOk(false);
              }}
              placeholder="Komentar (opsional)"
              className="min-w-[160px] flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              {row.score !== null ? "Ubah" : "Simpan"}
            </button>
            {savedOk && (
              <span className="text-xs font-medium text-emerald-600">
                Tersimpan
              </span>
            )}
            {error && (
              <span className="inline-flex items-center gap-1 text-xs text-red-600">
                <AlertCircle className="h-3 w-3" />
                {error}
              </span>
            )}
          </form>
        ) : (
          <span className="text-xs italic text-slate-400">
            Belum ada jawaban untuk dinilai
          </span>
        )}
      </td>
    </tr>
  );
}

export function GradingTable({
  courseId,
  assignmentId,
  rows,
}: {
  courseId: number;
  assignmentId: number;
  rows: StudentSubmissionRow[];
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Mahasiswa</th>
              <th className="px-4 py-3">Status &amp; Waktu</th>
              <th className="px-4 py-3">File Jawaban</th>
              <th className="px-4 py-3" colSpan={2}>
                Nilai (0–100) &amp; Komentar
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-sm text-slate-500"
                >
                  Belum ada mahasiswa terdaftar di mata kuliah ini.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <SubmissionRowForm
                  key={row.studentId}
                  courseId={courseId}
                  assignmentId={assignmentId}
                  row={row}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

