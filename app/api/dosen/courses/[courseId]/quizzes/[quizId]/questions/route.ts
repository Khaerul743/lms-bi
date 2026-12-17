import { NextResponse } from "next/server";
import { QuizOptionKey } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ courseId: string; quizId: string }>;
};

const VALID_OPTIONS = new Set<QuizOptionKey>(["A", "B", "C", "D"]);

export async function POST(request: Request, context: RouteContext) {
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

  const quiz = await prisma.quiz.findFirst({
    where: {
      id: quizId,
      courseId,
      course: { lecturerId: user.id },
    },
    include: {
      _count: { select: { attempts: true, questions: true } },
    },
  });

  if (!quiz) {
    return NextResponse.json(
      { error: "Kuis tidak ditemukan atau bukan milik Anda." },
      { status: 404 }
    );
  }

  if (quiz._count.attempts > 0) {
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

    const question = await prisma.quizQuestion.create({
      data: {
        quizId,
        questionText,
        optionA,
        optionB,
        optionC,
        optionD,
        correctOption,
        order: quiz._count.questions + 1,
      },
    });

    return NextResponse.json({ question }, { status: 201 });
  } catch (error) {
    console.error("Create question error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan soal." },
      { status: 500 }
    );
  }
}

