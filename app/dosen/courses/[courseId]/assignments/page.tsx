import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CourseTabs } from "@/components/dosen/CourseTabs";
import { AssignmentsManager } from "@/components/dosen/AssignmentsManager";
import { ArrowLeft } from "lucide-react";

async function DosenAssignmentsContent({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const user = await requireRole("DOSEN");
  const { courseId: rawCourseId } = await params;
  const courseId = Number(rawCourseId);

  if (!Number.isInteger(courseId) || courseId <= 0) {
    notFound();
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      _count: { select: { enrollments: true } },
      assignments: {
        include: {
          submissions: {
            select: { id: true, score: true },
          },
        },
        orderBy: { dueDate: "asc" },
      },
    },
  });

  if (!course || course.lecturerId !== user.id) {
    notFound();
  }

  const assignments = course.assignments.map((a) => ({
    id: a.id,
    title: a.title,
    description: a.description,
    dueDate: a.dueDate.toISOString(),
    submissionCount: a.submissions.length,
    gradedCount: a.submissions.filter((s) => s.score !== null).length,
    enrolledCount: course._count.enrollments,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <Link
          href="/dosen/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Mata Kuliah
        </Link>

        <div className="mt-3">
          <h1 className="text-2xl font-bold text-slate-900">{course.name}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola tugas dan tenggat pengumpulan mahasiswa.
          </p>
        </div>
      </div>

      <CourseTabs courseId={course.id} active="tugas" />

      <AssignmentsManager courseId={course.id} assignments={assignments} />
    </div>
  );
}

export default function DosenAssignmentsPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-8 w-64 animate-pulse rounded bg-slate-200" />
          <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
        </div>
      }
    >
      <DosenAssignmentsContent params={params} />
    </Suspense>
  );
}

