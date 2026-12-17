"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, Trash2, Loader2, AlertCircle, Users } from "lucide-react";

interface StudentItem {
  id: number;
  name: string;
  username: string;
}

interface EnrolledItem {
  studentId: number;
  name: string;
  username: string;
  enrolledAt: string;
}

export function EnrollmentManager({
  courseId,
  enrolledStudents,
  availableStudents,
}: {
  courseId: number;
  enrolledStudents: EnrolledItem[];
  availableStudents: StudentItem[];
}) {
  const router = useRouter();
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    availableStudents[0] ? String(availableStudents[0].id) : ""
  );
  const [adding, setAdding] = useState(false);
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedStudentId) return;

    setError(null);
    setAdding(true);
    try {
      const res = await fetch(`/api/dosen/courses/${courseId}/enrollments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: Number(selectedStudentId) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menambahkan mahasiswa.");
        setAdding(false);
        return;
      }

      const nextAvailable = availableStudents.filter(
        (s) => String(s.id) !== selectedStudentId
      );
      setSelectedStudentId(
        nextAvailable[0] ? String(nextAvailable[0].id) : ""
      );
      setAdding(false);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setAdding(false);
    }
  }

  async function handleRemove(studentId: number) {
    setError(null);
    setRemovingId(studentId);
    try {
      const res = await fetch(`/api/dosen/courses/${courseId}/enrollments`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengeluarkan mahasiswa.");
        setRemovingId(null);
        return;
      }
      setRemovingId(null);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setRemovingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Form Tambah Mahasiswa */}
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="text-base font-semibold text-slate-900">
          Tambah Peserta Mahasiswa
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Pilih mahasiswa yang belum terdaftar pada mata kuliah ini.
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

        {availableStudents.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            Semua mahasiswa sudah terdaftar di mata kuliah ini.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            >
              {availableStudents.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} (@{student.username})
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={adding || !selectedStudentId}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {adding ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menambahkan...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Tambah Mahasiswa
                </>
              )}
            </button>
          </div>
        )}
      </form>

      {/* Tabel Peserta Terdaftar */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">
              Daftar Peserta ({enrolledStudents.length})
            </h2>
          </div>
        </div>

        {enrolledStudents.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Belum ada mahasiswa terdaftar pada mata kuliah ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">No</th>
                  <th className="px-5 py-3">Nama Mahasiswa</th>
                  <th className="px-5 py-3">Username</th>
                  <th className="px-5 py-3">Terdaftar Sejak</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {enrolledStudents.map((student, idx) => (
                  <tr key={student.studentId} className="hover:bg-slate-50">
                    <td className="px-5 py-3 text-slate-500">{idx + 1}</td>
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {student.name}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-500">
                      @{student.username}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {new Date(student.enrolledAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemove(student.studentId)}
                        disabled={removingId === student.studentId}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                      >
                        {removingId === student.studentId ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                        Keluarkan
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

