import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteUploadedFile, saveUploadedFile } from "@/lib/uploads";

type RouteContext = {
  params: Promise<{ courseId: string; assignmentId: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "MAHASISWA") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { courseId: rawCourseId, assignmentId: rawAssignmentId } =
    await context.params;
  const courseId = Number(rawCourseId);
  const assignmentId = Number(rawAssignmentId);

  if (
    !Number.isInteger(courseId) ||
    courseId <= 0 ||
    !Number.isInteger(assignmentId) ||
    assignmentId <= 0
  ) {
    return NextResponse.json({ error: "Parameter tidak valid." }, { status: 400 });
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      courseId_studentId: {
        courseId,
        studentId: user.id,
      },
    },
  });

  if (!enrollment) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const assignment = await prisma.assignment.findFirst({
    where: { id: assignmentId, courseId },
  });

  if (!assignment) {
    return NextResponse.json(
      { error: "Tugas tidak ditemukan." },
      { status: 404 }
    );
  }

  const existing = await prisma.submission.findUnique({
    where: {
      assignmentId_studentId: {
        assignmentId,
        studentId: user.id,
      },
    },
  });

  if (existing && existing.score !== null) {
    return NextResponse.json(
      { error: "Jawaban sudah dinilai dan tidak dapat diganti." },
      { status: 400 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "Silakan pilih file jawaban untuk diunggah." },
        { status: 400 }
      );
    }

    if (existing) {
      await deleteUploadedFile(existing.filePath);
    }

    const saved = await saveUploadedFile("submissions", file);
    const now = new Date();

    const submission = await prisma.submission.upsert({
      where: {
        assignmentId_studentId: {
          assignmentId,
          studentId: user.id,
        },
      },
      update: {
        fileName: saved.fileName,
        filePath: saved.filePath,
        submittedAt: now,
      },
      create: {
        assignmentId,
        studentId: user.id,
        fileName: saved.fileName,
        filePath: saved.filePath,
        submittedAt: now,
      },
    });

    return NextResponse.json({
      submission,
      isLate: now > assignment.dueDate,
    });
  } catch (error) {
    console.error("Submit assignment error:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah jawaban." },
      { status: 500 }
    );
  }
}

