import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ courseId: string }>;
};

async function verifyCourseOwnership(courseId: number, lecturerId: number) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, lecturerId: true },
  });
  if (!course || course.lecturerId !== lecturerId) {
    return null;
  }
  return course;
}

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

  const course = await verifyCourseOwnership(courseId, user.id);
  if (!course) {
    return NextResponse.json(
      { error: "Mata kuliah tidak ditemukan atau bukan milik Anda." },
      { status: 404 }
    );
  }

  try {
    const body = await request.json();
    const studentId = Number(body.studentId);

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return NextResponse.json(
        { error: "Pilih mahasiswa yang valid." },
        { status: 400 }
      );
    }

    const student = await prisma.user.findUnique({
      where: { id: studentId },
      select: { id: true, role: true },
    });

    if (!student || student.role !== "MAHASISWA") {
      return NextResponse.json(
        { error: "Akun mahasiswa tidak ditemukan." },
        { status: 404 }
      );
    }

    const existing = await prisma.enrollment.findUnique({
      where: {
        courseId_studentId: {
          courseId,
          studentId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Mahasiswa sudah terdaftar di mata kuliah ini." },
        { status: 409 }
      );
    }

    const enrollment = await prisma.enrollment.create({
      data: { courseId, studentId },
    });

    return NextResponse.json({ enrollment }, { status: 201 });
  } catch (error) {
    console.error("Enroll student error:", error);
    return NextResponse.json(
      { error: "Gagal mendaftarkan mahasiswa." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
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

  const course = await verifyCourseOwnership(courseId, user.id);
  if (!course) {
    return NextResponse.json(
      { error: "Mata kuliah tidak ditemukan atau bukan milik Anda." },
      { status: 404 }
    );
  }

  try {
    const body = await request.json();
    const studentId = Number(body.studentId);

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return NextResponse.json(
        { error: "ID mahasiswa tidak valid." },
        { status: 400 }
      );
    }

    await prisma.enrollment.deleteMany({
      where: { courseId, studentId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Remove student error:", error);
    return NextResponse.json(
      { error: "Gagal mengeluarkan mahasiswa." },
      { status: 500 }
    );
  }
}

