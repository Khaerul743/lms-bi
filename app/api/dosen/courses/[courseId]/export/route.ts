import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { computeCourseAnalytics } from "@/lib/analytics";

type RouteContext = {
  params: Promise<{ courseId: string }>;
};

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOSEN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { courseId: rawCourseId } = await context.params;
  const courseId = Number(rawCourseId);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    return NextResponse.json(
      { error: "ID mata kuliah tidak valid." },
      { status: 400 }
    );
  }

  const analytics = await computeCourseAnalytics(courseId, user.id);
  if (!analytics) {
    return NextResponse.json(
      { error: "Mata kuliah tidak ditemukan atau bukan milik Anda." },
      { status: 404 }
    );
  }

  const headers = [
    "Nama",
    "Username",
    "Rata-rata Nilai",
    "Tugas Dinilai",
    "Kuis Dikerjakan",
    "Tugas Belum Dikumpulkan",
    "Tugas Terlambat",
    "Materi Dibuka",
    "Total Materi",
    "Progres Materi (%)",
    "Status Berisiko",
    "Alasan Risiko",
  ];

  const lines = [headers.map(escapeCsvCell).join(",")];

  for (const s of analytics.students) {
    const row = [
      s.name,
      s.username,
      s.averageScore !== null ? s.averageScore : "",
      s.gradedAssignmentCount,
      s.quizAttemptCount,
      s.missingAssignmentCount,
      s.lateAssignmentCount,
      s.openedMaterialsCount,
      s.totalMaterialsCount,
      s.materialProgressPct,
      s.isAtRisk ? "Berisiko" : "Aman",
      s.riskReasons.join("; "),
    ];
    lines.push(row.map(escapeCsvCell).join(","));
  }

  const csvBody = "\uFEFF" + lines.join("\r\n");
  const slug = analytics.courseName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const fileName = `rekap-${slug || "kelas"}.csv`;

  return new NextResponse(csvBody, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${fileName}"`,
    },
  });
}

