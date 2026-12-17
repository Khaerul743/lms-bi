import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    courseId: string;
    assignmentId: string;
    submissionId: string;
  }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOSEN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const {
    courseId: rawCourseId,
    assignmentId: rawAssignmentId,
    submissionId: rawSubmissionId,
  } = await context.params;
  const courseId = Number(rawCourseId);
  const assignmentId = Number(rawAssignmentId);
  const submissionId = Number(rawSubmissionId);

  if (
    !Number.isInteger(courseId) ||
    courseId <= 0 ||
    !Number.isInteger(assignmentId) ||
    assignmentId <= 0 ||
    !Number.isInteger(submissionId) ||
    submissionId <= 0
  ) {
    return NextResponse.json({ error: "Parameter tidak valid." }, { status: 400 });
  }

  const submission = await prisma.submission.findFirst({
    where: {
      id: submissionId,
      assignmentId,
      assignment: {
        courseId,
        course: { lecturerId: user.id },
      },
    },
  });

  if (!submission) {
    return NextResponse.json(
      { error: "Pengumpulan tidak ditemukan." },
      { status: 404 }
    );
  }

  try {
    const body = await request.json();
    const score = Number(body.score);
    const feedback =
      typeof body.feedback === "string" ? body.feedback.trim() : "";

    if (Number.isNaN(score) || score < 0 || score > 100) {
      return NextResponse.json(
        { error: "Nilai harus berupa angka antara 0 sampai 100." },
        { status: 400 }
      );
    }

    const updated = await prisma.submission.update({
      where: { id: submissionId },
      data: {
        score,
        feedback: feedback || null,
        gradedAt: new Date(),
      },
    });

    return NextResponse.json({ submission: updated });
  } catch (error) {
    console.error("Grade submission error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan nilai." },
      { status: 500 }
    );
  }
}

