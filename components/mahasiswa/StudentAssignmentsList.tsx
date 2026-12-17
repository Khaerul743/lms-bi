"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  Calendar,
  Upload,
  Download,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Clock,
} from "lucide-react";

export interface StudentAssignmentItem {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  submission: {
    id: number;
    fileName: string;
    submittedAt: string;
    score: number | null;
    feedback: string | null;
    isLate: boolean;
  } | null;
}

function AssignmentCard({
  courseId,
  item,
}: {
  courseId: number;
  item: StudentAssignmentItem;
}) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const due = new Date(item.dueDate);
  const isPastDue = new Date() > due;
  const sub = item.submission;
  const isGraded = sub !== null && sub.score !== null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!file) {
      setError("Pilih file jawaban terlebih dahulu.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(
        `/api/mahasiswa/courses/${courseId}/assignments/${item.id}/submit`,
        {
          method: "POST",
          body: formData,
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengunggah jawaban.");
        setUploading(false);
        return;
      }

      setFile(null);
      setUploading(false);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setUploading(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            {item.title}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            Tenggat:{" "}
            {due.toLocaleString("id-ID", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>

        <div>
          {sub ? (
            isGraded ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Dinilai: {sub.score}
              </span>
            ) : sub.isLate ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                <Clock className="h-3.5 w-3.5" />
                Dikumpulkan (Terlambat)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Dikumpulkan
              </span>
            )
          ) : isPastDue ? (
            <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
              Belum Dikumpulkan (Lewat Tenggat)
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              Belum Dikumpulkan
            </span>
          )}
        </div>
      </div>

      {item.description && (
        <p className="mt-3 whitespace-pre-line text-sm text-slate-700">
          {item.description}
        </p>
      )}

      {sub && (
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-medium text-slate-800">
                Jawaban terkumpul: {sub.fileName}
              </p>
              <p className="mt-0.5 text-slate-500">
                Waktu kumpul:{" "}
                {new Date(sub.submittedAt).toLocaleString("id-ID", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
                {sub.isLate ? " (Terlambat)" : ""}
              </p>
            </div>
            <a
              href={`/api/submissions/${sub.id}/download`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 font-medium text-indigo-700 hover:bg-indigo-50"
            >
              <Download className="h-3.5 w-3.5" />
              Unduh File Saya
            </a>
          </div>

          {isGraded && (
            <div className="mt-3 border-t border-slate-200 pt-2.5">
              <p className="font-semibold text-slate-900">
                Nilai: {sub.score} / 100
              </p>
              {sub.feedback && (
                <p className="mt-0.5 text-slate-600">
                  Komentar dosen: {sub.feedback}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {!isGraded && (
        <form onSubmit={handleSubmit} className="mt-4 space-y-2 border-t border-slate-100 pt-3">
          {error && (
            <div className="flex items-center gap-1.5 text-xs text-red-600">
              <AlertCircle className="h-3.5 w-3.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block flex-1 text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
            />
            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Mengunggah...
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" />
                  {sub ? "Ganti File Jawaban" : "Kumpulkan Jawaban"}
                </>
              )}
            </button>
          </div>
          {isPastDue && !sub && (
            <p className="text-xs text-amber-700">
              Tenggat sudah lewat. Pengumpulan tetap diterima dengan status
              terlambat.
            </p>
          )}
        </form>
      )}
    </div>
  );
}

export function StudentAssignmentsList({
  courseId,
  assignments,
}: {
  courseId: number;
  assignments: StudentAssignmentItem[];
}) {
  return (
    <div className="space-y-3">
      <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
        <ClipboardList className="h-4 w-4 text-indigo-600" />
        Tugas ({assignments.length})
      </h2>

      {assignments.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
          Belum ada tugas pada mata kuliah ini.
        </div>
      ) : (
        <div className="space-y-3">
          {assignments.map((item) => (
            <AssignmentCard key={item.id} courseId={courseId} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

