import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveUploadedFile } from "@/lib/uploads";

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
    const formData = await request.formData();
    const title = String(formData.get("title") ?? "").trim();
    const content = String(formData.get("content") ?? "").trim();
    const file = formData.get("file");

    if (!title) {
      return NextResponse.json(
        { error: "Judul materi wajib diisi." },
        { status: 400 }
      );
    }

    let attachmentName: string | null = null;
    let attachmentPath: string | null = null;

    if (file instanceof File && file.size > 0) {
      const saved = await saveUploadedFile("materials", file);
      attachmentName = saved.fileName;
      attachmentPath = saved.filePath;
    }

    const material = await prisma.material.create({
      data: {
        courseId,
        title,
        content,
        attachmentName,
        attachmentPath,
      },
    });

    return NextResponse.json({ material }, { status: 201 });
  } catch (error) {
    console.error("Create material error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan materi." },
      { status: 500 }
    );
  }
}

