import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  GradingTable,
  type StudentSubmissionRow,
} from "@/components/dosen/GradingTable";
import { ArrowLeft, Calendar } from "lucide-react";

async function DosenAssignmentGradingContent({
  params,
}: {
  params: Promise<{ courseId: string; assignmentId: string }>;
}) {
  const user = await requireRole("DOSEN");
  const { courseId: rawCourseId, assignmentId: rawAssignmentId } =
    await params;
  const courseId = Number(rawCourseId);
  const assignmentId = Number(rawAssignmentId);

  if (
    !Number.isInteger(courseId) ||
    courseId <= 0 ||
    !Number.isInteger(assignmentId) ||
    assignmentId <= 0
  ) {
    notFound();
  }

  const assignment = await prisma.assignment.findFirst({
    where: {
      id: assignmentId,
      courseId,
      course: { lecturerId: user.id },
    },
    include: {
      course: {
        include: {
          enrollments: {
            include: {
              student: { select: { id: true, name: true, username: true } },
            },
            orderBy: { student: { name: "asc" } },
          },
        },
      },
      submissions: true,
    },
  });

  if (!assignment) {
    notFound();
  }

  const subByStudent = new Map(
    assignment.submissions.map((s) => [s.studentId, s])
  );
  const now = new Date();
  const isPastDue = now > assignment.dueDate;

  const rows: StudentSubmissionRow[] = assignment.course.enrollments.map(
    ({ student }) => {
      const sub = subByStudent.get(student.id);
      return {
        studentId: student.id,
        studentName: student.name,
        studentUsername: student.username,
        submissionId: sub?.id ?? null,
        fileName: sub?.fileName ?? null,
        submittedAt: sub ? sub.submittedAt.toISOString() : null,
        isLate: sub ? sub.submittedAt > assignment.dueDate : false,
        isMissingPastDue: !sub && isPastDue,
        score: sub?.score ?? null,
        feedback: sub?.feedback ?? null,
      };
    }
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <Link
          href={`/dosen/courses/${courseId}/assignments`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Tugas
        </Link>

        <div className="mt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            {assignment.course.name}
          </p>
          <h1 className="mt-0.5 text-2xl font-bold text-slate-900">
            {assignment.title}
          </h1>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            Tenggat:{" "}
            {assignment.dueDate.toLocaleString("id-ID", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
          {assignment.description && (
            <p className="mt-2 text-sm text-slate-600">
              {assignment.description}
            </p>
          )}
        </div>
      </div>

      <GradingTable
        courseId={courseId}
        assignmentId={assignmentId}
        rows={rows}
      />
    </div>
  );
}

export default function DosenAssignmentGradingPage({
  params,
}: {
  params: Promise<{ courseId: string; assignmentId: string }>;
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
      <DosenAssignmentGradingContent params={params} />
    </Suspense>
  );
}

