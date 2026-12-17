import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ courseId: string; quizId: string }>;
};

async function getOwnedQuiz(
  courseId: number,
  quizId: number,
  lecturerId: number
) {
  return prisma.quiz.findFirst({
    where: {
      id: quizId,
      courseId,
      course: { lecturerId },
    },
    include: {
      _count: { select: { attempts: true } },
    },
  });
}

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOSEN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { courseId: rawCourseId, quizId: rawQuizId } = await context.params;
  const courseId = Number(rawCourseId);
  const quizId = Number(rawQuizId);

  if (
    !Number.isInteger(courseId) ||
    courseId <= 0 ||
    !Number.isInteger(quizId) ||
    quizId <= 0
  ) {
    return NextResponse.json({ error: "Parameter tidak valid." }, { status: 400 });
  }

  const existing = await getOwnedQuiz(courseId, quizId, user.id);
  if (!existing) {
    return NextResponse.json(
      { error: "Kuis tidak ditemukan atau bukan milik Anda." },
      { status: 404 }
    );
  }

  if (existing._count.attempts > 0) {
    return NextResponse.json(
      { error: "Kuis sudah dikerjakan mahasiswa dan tidak dapat diubah." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";

    if (!title) {
      return NextResponse.json(
        { error: "Judul kuis wajib diisi." },
        { status: 400 }
      );
    }

    const quiz = await prisma.quiz.update({
      where: { id: quizId },
      data: { title },
    });

    return NextResponse.json({ quiz });
  } catch (error) {
    console.error("Update quiz error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui kuis." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOSEN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { courseId: rawCourseId, quizId: rawQuizId } = await context.params;
  const courseId = Number(rawCourseId);
  const quizId = Number(rawQuizId);

  if (
    !Number.isInteger(courseId) ||
    courseId <= 0 ||
    !Number.isInteger(quizId) ||
    quizId <= 0
  ) {
    return NextResponse.json({ error: "Parameter tidak valid." }, { status: 400 });
  }

  const existing = await getOwnedQuiz(courseId, quizId, user.id);
  if (!existing) {
    return NextResponse.json(
      { error: "Kuis tidak ditemukan atau bukan milik Anda." },
      { status: 404 }
    );
  }

  if (existing._count.attempts > 0) {
    return NextResponse.json(
      { error: "Kuis sudah dikerjakan mahasiswa dan tidak dapat dihapus." },
      { status: 400 }
    );
  }

  try {
    await prisma.quiz.delete({ where: { id: quizId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete quiz error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus kuis." },
      { status: 500 }
    );
  }
}

