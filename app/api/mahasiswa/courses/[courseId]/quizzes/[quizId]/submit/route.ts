import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ courseId: string; quizId: string }>;
};

const VALID_KEYS = new Set(["A", "B", "C", "D"]);

export async function POST(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "MAHASISWA") {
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

  const quiz = await prisma.quiz.findFirst({
    where: { id: quizId, courseId },
    include: {
      questions: {
        orderBy: [{ order: "asc" }, { id: "asc" }],
      },
    },
  });

  if (!quiz || quiz.questions.length === 0) {
    return NextResponse.json(
      { error: "Kuis tidak ditemukan atau belum memiliki soal." },
      { status: 404 }
    );
  }

  const existingAttempt = await prisma.quizAttempt.findUnique({
    where: {
      quizId_studentId: {
        quizId,
        studentId: user.id,
      },
    },
  });

  if (existingAttempt) {
    return NextResponse.json(
      { error: "Anda sudah mengerjakan kuis ini. Hanya 1 kali percobaan." },
      { status: 409 }
    );
  }

  try {
    const body = await request.json();
    const answers =
      body && typeof body.answers === "object" && body.answers !== null
        ? (body.answers as Record<string, string>)
        : {};

    let correctCount = 0;
    const normalizedAnswers: Record<string, string> = {};

    for (const q of quiz.questions) {
      const selected = answers[String(q.id)];
      if (!selected || !VALID_KEYS.has(selected)) {
        return NextResponse.json(
          { error: "Semua soal wajib dijawab sebelum mengumpulkan." },
          { status: 400 }
        );
      }
      normalizedAnswers[String(q.id)] = selected;
      if (selected === q.correctOption) {
        correctCount++;
      }
    }

    const totalQuestions = quiz.questions.length;
    const score = Math.round((correctCount / totalQuestions) * 10000) / 100;

    const attempt = await prisma.quizAttempt.create({
      data: {
        quizId,
        studentId: user.id,
        score,
        answersJson: JSON.stringify(normalizedAnswers),
      },
    });

    return NextResponse.json({
      attempt,
      correctCount,
      totalQuestions,
    });
  } catch (error) {
    console.error("Submit quiz error:", error);
    return NextResponse.json(
      { error: "Gagal mengumpulkan jawaban kuis." },
      { status: 500 }
    );
  }
}

