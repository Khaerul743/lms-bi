import { Suspense } from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { computeStudentGrades } from "@/lib/analytics";
import { Award, ClipboardList, BookOpen } from "lucide-react";

function AssignmentStatusBadge({
  status,
}: {
  status:
    | "DINILAI"
    | "TERLAMBAT"
    | "DIKUMPULKAN"
    | "BELUM_DIKUMPULKAN"
    | "MENUNGGU";
}) {
  switch (status) {
    case "DINILAI":
      return (
        <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
          Sudah Dinilai
        </span>
      );
    case "TERLAMBAT":
      return (
        <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
          Terlambat (Menunggu Nilai)
        </span>
      );
    case "DIKUMPULKAN":
      return (
        <span className="inline-flex rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
          Dikumpulkan
        </span>
      );
    case "BELUM_DIKUMPULKAN":
      return (
        <span className="inline-flex rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
          Belum Dikumpulkan
        </span>
      );
    default:
      return (
        <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
          Menunggu
        </span>
      );
  }
}

async function MahasiswaGradesContent() {
  const user = await requireRole("MAHASISWA");
  const courses = await computeStudentGrades(user.id);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Rekap Nilai Saya</h1>
        <p className="mt-1 text-sm text-slate-500">
          Ringkasan nilai tugas, komentar dosen, skor kuis, dan rata-rata per
          mata kuliah.
        </p>
      </div>

      {courses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Anda belum terdaftar di mata kuliah mana pun.
        </div>
      ) : (
        <div className="space-y-6">
          {courses.map((course) => (
            <div
              key={course.courseId}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="flex flex-col justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center">
                <div>
                  <Link
                    href={`/mahasiswa/courses/${course.courseId}`}
                    className="text-lg font-semibold text-slate-900 hover:text-indigo-700"
                  >
                    {course.courseName}
                  </Link>
                  <p className="text-xs text-slate-500">
                    Dosen: {course.lecturerName}
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-indigo-200 bg-white px-4 py-2">
                  <Award className="h-4 w-4 text-indigo-600" />
                  <span className="text-xs font-medium text-slate-600">
                    Rata-rata:
                  </span>
                  <span className="text-base font-bold text-indigo-700">
                    {course.averageScore !== null ? course.averageScore : "-"}
                  </span>
                </div>
              </div>

              <div className="grid gap-6 p-5 lg:grid-cols-2">
                {/* Tabel Tugas */}
                <div>
                  <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <ClipboardList className="h-4 w-4 text-indigo-600" />
                    Nilai Tugas
                  </h2>
                  {course.assignments.length === 0 ? (
                    <p className="text-xs text-slate-500">Belum ada tugas.</p>
                  ) : (
                    <div className="overflow-x-auto rounded-lg border border-slate-200">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-500">
                          <tr>
                            <th className="px-3 py-2">Tugas</th>
                            <th className="px-3 py-2">Status</th>
                            <th className="px-3 py-2 text-right">Nilai</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {course.assignments.map((a) => (
                            <tr key={a.id}>
                              <td className="px-3 py-2.5">
                                <p className="font-medium text-slate-900">
                                  {a.title}
                                </p>
                                {a.feedback && (
                                  <p className="mt-0.5 text-slate-500">
                                    Komentar: {a.feedback}
                                  </p>
                                )}
                              </td>
                              <td className="px-3 py-2.5">
                                <AssignmentStatusBadge status={a.status} />
                              </td>
                              <td className="px-3 py-2.5 text-right font-semibold text-slate-900">
                                {a.score !== null ? a.score : "-"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Tabel Kuis */}
                <div>
                  <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <BookOpen className="h-4 w-4 text-indigo-600" />
                    Skor Kuis
                  </h2>
                  {course.quizzes.length === 0 ? (
                    <p className="text-xs text-slate-500">Belum ada kuis.</p>
                  ) : (
                    <div className="overflow-x-auto rounded-lg border border-slate-200">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-500">
                          <tr>
                            <th className="px-3 py-2">Kuis</th>
                            <th className="px-3 py-2">Status</th>
                            <th className="px-3 py-2 text-right">Skor</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {course.quizzes.map((q) => (
                            <tr key={q.id}>
                              <td className="px-3 py-2.5 font-medium text-slate-900">
                                {q.title}
                              </td>
                              <td className="px-3 py-2.5">
                                {q.score !== null ? (
                                  <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                                    Selesai
                                  </span>
                                ) : (
                                  <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                    Belum Dikerjakan
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-2.5 text-right font-semibold text-slate-900">
                                {q.score !== null ? q.score : "-"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MahasiswaGradesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
          <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
        </div>
      }
    >
      <MahasiswaGradesContent />
    </Suspense>
  );
}

