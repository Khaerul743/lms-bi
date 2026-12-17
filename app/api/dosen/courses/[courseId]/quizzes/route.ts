import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ courseId: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOSEN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { courseId: rawCourseId } = await context.params;
  const courseId = Number(rawCourseId);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    return NextResponse.json(
      { error: "ID mata kuliah tidak valid." },
      { status: 400 }
    );
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, lecturerId: true },
  });

  if (!course || course.lecturerId !== user.id) {
    return NextResponse.json(
      { error: "Mata kuliah tidak ditemukan atau bukan milik Anda." },
      { status: 404 }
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

    const quiz = await prisma.quiz.create({
      data: {
        courseId,
        title,
      },
    });

    return NextResponse.json({ quiz }, { status: 201 });
  } catch (error) {
    console.error("Create quiz error:", error);
    return NextResponse.json(
      { error: "Gagal membuat kuis." },
      { status: 500 }
    );
  }
}

