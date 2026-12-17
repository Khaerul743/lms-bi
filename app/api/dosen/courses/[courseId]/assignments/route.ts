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
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const dueDateRaw =
      typeof body.dueDate === "string" ? body.dueDate.trim() : "";

    if (!title) {
      return NextResponse.json(
        { error: "Judul tugas wajib diisi." },
        { status: 400 }
      );
    }

    const dueDate = new Date(dueDateRaw);
    if (!dueDateRaw || Number.isNaN(dueDate.getTime())) {
      return NextResponse.json(
        { error: "Tanggal dan jam tenggat tidak valid." },
        { status: 400 }
      );
    }

    const assignment = await prisma.assignment.create({
      data: {
        courseId,
        title,
        description,
        dueDate,
      },
    });

    return NextResponse.json({ assignment }, { status: 201 });
  } catch (error) {
    console.error("Create assignment error:", error);
    return NextResponse.json(
      { error: "Gagal membuat tugas." },
      { status: 500 }
    );
  }
}

