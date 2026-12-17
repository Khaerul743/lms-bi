import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EnrollmentManager } from "@/components/dosen/EnrollmentManager";
import { CourseTabs } from "@/components/dosen/CourseTabs";
import { ArrowLeft, Users, FileText, ClipboardList, BookOpen } from "lucide-react";

async function DosenCourseDetailContent({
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
      enrollments: {
        include: {
          student: {
            select: { id: true, name: true, username: true },
          },
        },
        orderBy: {
          student: { name: "asc" },
        },
      },
      _count: {
        select: {
          materials: true,
          assignments: true,
          quizzes: true,
        },
      },
    },
  });

  if (!course || course.lecturerId !== user.id) {
    notFound();
  }

  const enrolledIds = new Set(course.enrollments.map((e) => e.studentId));
  const allStudents = await prisma.user.findMany({
    where: { role: "MAHASISWA" },
    select: { id: true, name: true, username: true },
    orderBy: { name: "asc" },
  });

  const availableStudents = allStudents.filter((s) => !enrolledIds.has(s.id));
  const enrolledStudents = course.enrollments.map((e) => ({
    studentId: e.studentId,
    name: e.student.name,
    username: e.student.username,
    enrolledAt: e.enrolledAt.toISOString(),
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

        <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{course.name}</h1>
            <p className="mt-1 text-sm text-slate-500">
              Pengaturan peserta dan pengelolaan pembelajaran mata kuliah.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5">
              <Users className="h-3.5 w-3.5 text-indigo-600" />
              {enrolledStudents.length} Peserta
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5">
              <FileText className="h-3.5 w-3.5 text-indigo-600" />
              {course._count.materials} Materi
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5">
              <ClipboardList className="h-3.5 w-3.5 text-indigo-600" />
              {course._count.assignments} Tugas
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5">
              <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
              {course._count.quizzes} Kuis
            </span>
          </div>
        </div>
      </div>

      <CourseTabs courseId={course.id} active="peserta" />

      <EnrollmentManager
        courseId={course.id}
        enrolledStudents={enrolledStudents}
        availableStudents={availableStudents}
      />
    </div>
  );
}

export default function DosenCourseDetailPage({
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
      <DosenCourseDetailContent params={params} />
    </Suspense>
  );
}

