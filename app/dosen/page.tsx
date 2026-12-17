import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { computeCourseAnalytics } from "@/lib/analytics";
import { CourseDashboardBI } from "@/components/dosen/CourseDashboardBI";
import { BookOpen } from "lucide-react";

async function DosenDashboardContent({
  searchParams,
}: {
  searchParams: Promise<{ courseId?: string }>;
}) {
  const user = await requireRole("DOSEN");
  const { courseId: rawCourseId } = await searchParams;

  const courses = await prisma.course.findMany({
    where: { lecturerId: user.id },
    select: { id: true, name: true },
    orderBy: { createdAt: "asc" },
  });

  if (courses.length === 0) {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Dashboard BI Dosen
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Selamat datang, {user.name}.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-600">
            Anda belum memiliki mata kuliah. Buat mata kuliah terlebih dahulu
            untuk melihat analitik kelas.
          </p>
          <Link
            href="/dosen/courses"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <BookOpen className="h-4 w-4" />
            Kelola Mata Kuliah
          </Link>
        </div>
      </div>
    );
  }

  const requestedId = Number(rawCourseId);
  const selectedCourse =
    courses.find((c) => c.id === requestedId) ?? courses[0];
  const analytics = await computeCourseAnalytics(selectedCourse.id, user.id);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Dashboard BI Dosen
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pemantauan performa kelas dan deteksi dini mahasiswa berisiko.
          </p>
        </div>

        <Link
          href={`/dosen/courses/${selectedCourse.id}`}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <BookOpen className="h-4 w-4 text-indigo-600" />
          Kelola {selectedCourse.name}
        </Link>
      </div>

      {/* Pilihan Mata Kuliah */}
      <div className="flex flex-wrap gap-2">
        {courses.map((course) => {
          const isActive = course.id === selectedCourse.id;
          return (
            <Link
              key={course.id}
              href={`/dosen?courseId=${course.id}`}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {course.name}
            </Link>
          );
        })}
      </div>

      {analytics && <CourseDashboardBI analytics={analytics} />}
    </div>
  );
}

export default function DosenHomePage({
  searchParams,
}: {
  searchParams: Promise<{ courseId?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-8 w-56 animate-pulse rounded bg-slate-200" />
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="h-28 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-28 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-28 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-28 animate-pulse rounded-xl bg-slate-200" />
          </div>
          <div className="h-72 animate-pulse rounded-xl bg-slate-200" />
        </div>
      }
    >
      <DosenDashboardContent searchParams={searchParams} />
    </Suspense>
  );
}
