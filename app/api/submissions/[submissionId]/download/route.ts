import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readUploadedFile } from "@/lib/uploads";

type RouteContext = {
  params: Promise<{ submissionId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Silakan login." }, { status: 401 });
  }

  const { submissionId: rawSubmissionId } = await context.params;
  const submissionId = Number(rawSubmissionId);
  if (!Number.isInteger(submissionId) || submissionId <= 0) {
    return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
  }

  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: {
      assignment: {
        include: {
          course: { select: { lecturerId: true } },
        },
      },
    },
  });

  if (!submission) {
    return NextResponse.json(
      { error: "Jawaban tidak ditemukan." },
      { status: 404 }
    );
  }

  const isLecturerOwner =
    user.role === "DOSEN" &&
    submission.assignment.course.lecturerId === user.id;
  const isStudentOwner =
    user.role === "MAHASISWA" && submission.studentId === user.id;

  if (!isLecturerOwner && !isStudentOwner) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const buffer = await readUploadedFile(submission.filePath);
  if (!buffer) {
    return NextResponse.json(
      { error: "Berkas jawaban tidak tersedia di server." },
      { status: 404 }
    );
  }

  const encodedName = encodeURIComponent(submission.fileName);
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodedName}`,
    },
  });
}

