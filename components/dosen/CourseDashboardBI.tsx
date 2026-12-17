"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts";
import {
  Users,
  TrendingUp,
  AlertTriangle,
  BookOpenCheck,
  Clock,
  XCircle,
  Download,
} from "lucide-react";
import type { CourseAnalyticsResult } from "@/lib/analytics";

const BUCKET_COLORS = ["#ef4444", "#f59e0b", "#3b82f6", "#10b981"];

const emptySubscribe = () => () => {};

export function CourseDashboardBI({
  analytics,
}: {
  analytics: CourseAnalyticsResult;
}) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [problemFilter, setProblemFilter] = useState<
    "ALL" | "BELUM_DIKUMPULKAN" | "TERLAMBAT"
  >("ALL");

  const studentChartData = analytics.students.map((s) => ({
    name: s.name.split(" ")[0],
    fullName: s.name,
    average: s.averageScore ?? 0,
    hasGrade: s.averageScore !== null,
    isAtRisk: s.isAtRisk,
  }));

  const filteredProblems = analytics.problematicAssignments.filter((item) => {
    if (problemFilter === "ALL") return true;
    return item.status === problemFilter;
  });

  return (
    <div className="space-y-6">
      {/* Aksi Ekspor Rekap CSV (UR-15) */}
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Ringkasan Kelas: {analytics.courseName}
          </p>
          <p className="text-xs text-slate-500">
            Unduh rekap performa seluruh mahasiswa dalam format CSV.
          </p>
        </div>
        <a
          href={`/api/dosen/courses/${analytics.courseId}/export`}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
        >
          <Download className="h-3.5 w-3.5" />
          Unduh Rekap CSV
        </a>
      </div>

      {/* 4 Kartu Ringkasan Kelas (UR-11) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Jumlah Mahasiswa
            </span>
            <Users className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {analytics.studentCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Peserta terdaftar</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Rata-rata Kelas
            </span>
            <TrendingUp className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {analytics.classAverage !== null ? analytics.classAverage : "-"}
          </p>
          <p className="mt-1 text-xs text-slate-500">Skala nilai 0–100</p>
        </div>

        <div
          className={`rounded-xl border p-5 shadow-sm ${
            analytics.atRiskCount > 0
              ? "border-red-200 bg-red-50/50"
              : "border-slate-200 bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">
              Mahasiswa Berisiko
            </span>
            <AlertTriangle
              className={`h-4 w-4 ${
                analytics.atRiskCount > 0 ? "text-red-600" : "text-slate-400"
              }`}
            />
          </div>
          <p
            className={`mt-2 text-2xl font-bold ${
              analytics.atRiskCount > 0 ? "text-red-700" : "text-slate-900"
            }`}
          >
            {analytics.atRiskCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Rata-rata &lt; 60 atau ≥ 2 tugas kosong
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Rata-rata Progres Materi
            </span>
            <BookOpenCheck className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {analytics.avgMaterialProgressPct}%
          </p>
          <p className="mt-1 text-xs text-slate-500">Materi telah dibuka</p>
        </div>
      </div>

      {/* Grafik Sebaran Nilai & Rata-rata per Mahasiswa (UR-11) */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Sebaran Nilai Mahasiswa
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Distribusi rata-rata nilai mahasiswa per kategori rentang nilai.
          </p>
          <div className="mt-4 h-64 w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.gradeDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(value) => [`${value} mahasiswa`, "Jumlah"]}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {analytics.gradeDistribution.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={BUCKET_COLORS[index % BUCKET_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full animate-pulse rounded-lg bg-slate-100" />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Rata-rata Nilai per Mahasiswa
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Garis putus-putus menandai batas risiko nilai 60.
          </p>
          <div className="mt-4 h-64 w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studentChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(value, _name, props) => {
                      const payload = props?.payload as
                        | { fullName?: string; hasGrade?: boolean }
                        | undefined;
                      if (!payload?.hasGrade) {
                        return ["Belum ada nilai", payload?.fullName ?? ""];
                      }
                      return [`${value}`, payload?.fullName ?? "Rata-rata"];
                    }}
                  />
                  <ReferenceLine
                    y={60}
                    stroke="#ef4444"
                    strokeDasharray="4 4"
                  />
                  <Bar dataKey="average" radius={[4, 4, 0, 0]}>
                    {studentChartData.map((entry, idx) => (
                      <Cell
                        key={`stu-${idx}`}
                        fill={
                          !entry.hasGrade
                            ? "#cbd5e1"
                            : entry.isAtRisk
                              ? "#ef4444"
                              : "#4f46e5"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full animate-pulse rounded-lg bg-slate-100" />
            )}
          </div>
        </div>
      </div>

      {/* Daftar Mahasiswa Berisiko (UR-13) */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <h2 className="text-base font-semibold text-slate-900">
              Mahasiswa Berisiko ({analytics.atRiskStudents.length})
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Aturan: Rata-rata &lt; 60 atau ≥ 2 tugas belum dikumpulkan
          </span>
        </div>

        {analytics.atRiskStudents.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">
            Tidak ada mahasiswa yang masuk kategori berisiko pada mata kuliah
            ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Mahasiswa</th>
                  <th className="px-5 py-3 text-right">Rata-rata</th>
                  <th className="px-5 py-3 text-right">
                    Tugas Belum Dikumpulkan
                  </th>
                  <th className="px-5 py-3">Alasan Risiko</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {analytics.atRiskStudents.map((s) => (
                  <tr key={s.studentId} className="hover:bg-red-50/30">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-900">{s.name}</p>
                      <p className="font-mono text-xs text-slate-400">
                        @{s.username}
                      </p>
                    </td>
                    <td className="px-5 py-3 text-right font-semibold text-slate-900">
                      {s.averageScore !== null ? s.averageScore : "-"}
                    </td>
                    <td className="px-5 py-3 text-right font-semibold text-red-700">
                      {s.missingAssignmentCount}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {s.riskReasons.map((reason) => (
                          <span
                            key={reason}
                            className="inline-flex rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700"
                          >
                            {reason}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Daftar Tugas Bermasalah (UR-12) */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Tugas Bermasalah ({filteredProblems.length})
            </h2>
            <p className="text-xs text-slate-500">
              Daftar pengumpulan terlambat atau tugas yang belum dikumpulkan
              setelah tenggat.
            </p>
          </div>

          <div className="flex gap-1.5 text-xs">
            {(
              [
                { key: "ALL", label: "Semua" },
                { key: "BELUM_DIKUMPULKAN", label: "Belum Dikumpulkan" },
                { key: "TERLAMBAT", label: "Terlambat" },
              ] as const
            ).map((btn) => (
              <button
                key={btn.key}
                type="button"
                onClick={() => setProblemFilter(btn.key)}
                className={`rounded-lg px-3 py-1.5 font-medium transition ${
                  problemFilter === btn.key
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {filteredProblems.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">
            Tidak ada tugas bermasalah untuk filter ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Nama Tugas</th>
                  <th className="px-5 py-3">Mahasiswa</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredProblems.map((item) => (
                  <tr
                    key={`${item.assignmentId}-${item.studentId}`}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {item.assignmentTitle}
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-slate-800">{item.studentName}</span>{" "}
                      <span className="font-mono text-xs text-slate-400">
                        @{item.studentUsername}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      {item.status === "BELUM_DIKUMPULKAN" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
                          <XCircle className="h-3.5 w-3.5" />
                          Belum Dikumpulkan
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                          <Clock className="h-3.5 w-3.5" />
                          Terlambat
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/dosen/courses/${analytics.courseId}/assignments/${item.assignmentId}`}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        Lihat Tugas →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* Progres Materi & Rekap Mahasiswa (UR-14) */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <BookOpenCheck className="h-4 w-4 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">
              Progres Materi &amp; Rekap Mahasiswa ({analytics.students.length})
            </h2>
          </div>
        </div>

        {analytics.students.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">
            Belum ada mahasiswa terdaftar pada mata kuliah ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Mahasiswa</th>
                  <th className="px-5 py-3">Progres Materi</th>
                  <th className="px-5 py-3 text-right">Rata-rata</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {analytics.students.map((s) => (
                  <tr key={s.studentId} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-900">{s.name}</p>
                      <p className="font-mono text-xs text-slate-400">
                        @{s.username}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-indigo-600"
                            style={{ width: `${s.materialProgressPct}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-slate-700">
                          {s.materialProgressPct}% ({s.openedMaterialsCount}/
                          {s.totalMaterialsCount})
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right font-semibold text-slate-900">
                      {s.averageScore !== null ? s.averageScore : "-"}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {s.isAtRisk ? (
                        <span className="inline-flex rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
                          Berisiko
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          Aman
                        </span>
                      )}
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

