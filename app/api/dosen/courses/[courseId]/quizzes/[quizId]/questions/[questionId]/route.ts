import { NextResponse } from "next/server";
import { QuizOptionKey } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ courseId: string; quizId: string; questionId: string }>;
};

const VALID_OPTIONS = new Set<QuizOptionKey>(["A", "B", "C", "D"]);

async function getOwnedEditableQuestion(
  courseId: number,
  quizId: number,
  questionId: number,
  lecturerId: number
) {
  const question = await prisma.quizQuestion.findFirst({
    where: {
      id: questionId,
      quizId,
      quiz: {
        courseId,
        course: { lecturerId },
      },
    },
    include: {
      quiz: {
        include: {
          _count: { select: { attempts: true } },
        },
      },
    },
  });

  return question;
}

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOSEN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const {
    courseId: rawCourseId,
    quizId: rawQuizId,
    questionId: rawQuestionId,
  } = await context.params;
  const courseId = Number(rawCourseId);
  const quizId = Number(rawQuizId);
  const questionId = Number(rawQuestionId);

  if (
    !Number.isInteger(courseId) ||
    courseId <= 0 ||
    !Number.isInteger(quizId) ||
    quizId <= 0 ||
    !Number.isInteger(questionId) ||
    questionId <= 0
  ) {
    return NextResponse.json({ error: "Parameter tidak valid." }, { status: 400 });
  }

  const existing = await getOwnedEditableQuestion(
    courseId,
    quizId,
    questionId,
    user.id
  );
  if (!existing) {
    return NextResponse.json(
      { error: "Soal tidak ditemukan." },
      { status: 404 }
    );
  }

  if (existing.quiz._count.attempts > 0) {
    return NextResponse.json(
      { error: "Soal terkunci karena sudah ada mahasiswa yang mengerjakan." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const questionText =
      typeof body.questionText === "string" ? body.questionText.trim() : "";
    const optionA = typeof body.optionA === "string" ? body.optionA.trim() : "";
    const optionB = typeof body.optionB === "string" ? body.optionB.trim() : "";
    const optionC = typeof body.optionC === "string" ? body.optionC.trim() : "";
    const optionD = typeof body.optionD === "string" ? body.optionD.trim() : "";
    const correctOption = body.correctOption as QuizOptionKey;

    if (
      !questionText ||
      !optionA ||
      !optionB ||
      !optionC ||
      !optionD ||
      !VALID_OPTIONS.has(correctOption)
    ) {
      return NextResponse.json(
        {
          error:
            "Pertanyaan, 4 pilihan (A, B, C, D), dan 1 kunci jawaban wajib diisi.",
        },
        { status: 400 }
      );
    }

    const question = await prisma.quizQuestion.update({
      where: { id: questionId },
      data: {
        questionText,
        optionA,
        optionB,
        optionC,
        optionD,
        correctOption,
      },
    });

    return NextResponse.json({ question });
  } catch (error) {
    console.error("Update question error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui soal." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOSEN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const {
    courseId: rawCourseId,
    quizId: rawQuizId,
    questionId: rawQuestionId,
  } = await context.params;
  const courseId = Number(rawCourseId);
  const quizId = Number(rawQuizId);
  const questionId = Number(rawQuestionId);

  if (
    !Number.isInteger(courseId) ||
    courseId <= 0 ||
    !Number.isInteger(quizId) ||
    quizId <= 0 ||
    !Number.isInteger(questionId) ||
    questionId <= 0
  ) {
    return NextResponse.json({ error: "Parameter tidak valid." }, { status: 400 });
  }

  const existing = await getOwnedEditableQuestion(
    courseId,
    quizId,
    questionId,
    user.id
  );
  if (!existing) {
    return NextResponse.json(
      { error: "Soal tidak ditemukan." },
      { status: 404 }
    );
  }

  if (existing.quiz._count.attempts > 0) {
    return NextResponse.json(
      { error: "Soal terkunci karena sudah ada mahasiswa yang mengerjakan." },
      { status: 400 }
    );
  }

  try {
    await prisma.quizQuestion.delete({ where: { id: questionId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete question error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus soal." },
      { status: 500 }
    );
  }
}

