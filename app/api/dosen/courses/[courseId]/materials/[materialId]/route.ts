import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteUploadedFile, saveUploadedFile } from "@/lib/uploads";

type RouteContext = {
  params: Promise<{ courseId: string; materialId: string }>;
};

async function getOwnedMaterial(
  courseId: number,
  materialId: number,
  lecturerId: number
) {
  const material = await prisma.material.findFirst({
    where: {
      id: materialId,
      courseId,
      course: { lecturerId },
    },
  });
  return material;
}

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOSEN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { courseId: rawCourseId, materialId: rawMaterialId } =
    await context.params;
  const courseId = Number(rawCourseId);
  const materialId = Number(rawMaterialId);

  if (
    !Number.isInteger(courseId) ||
    courseId <= 0 ||
    !Number.isInteger(materialId) ||
    materialId <= 0
  ) {
    return NextResponse.json({ error: "Parameter tidak valid." }, { status: 400 });
  }

  const existing = await getOwnedMaterial(courseId, materialId, user.id);
  if (!existing) {
    return NextResponse.json(
      { error: "Materi tidak ditemukan atau bukan milik Anda." },
      { status: 404 }
    );
  }

  try {
    const formData = await request.formData();
    const title = String(formData.get("title") ?? "").trim();
    const content = String(formData.get("content") ?? "").trim();
    const removeAttachment = formData.get("removeAttachment") === "true";
    const file = formData.get("file");

    if (!title) {
      return NextResponse.json(
        { error: "Judul materi wajib diisi." },
        { status: 400 }
      );
    }

    let attachmentName = existing.attachmentName;
    let attachmentPath = existing.attachmentPath;

    if (file instanceof File && file.size > 0) {
      await deleteUploadedFile(existing.attachmentPath);
      const saved = await saveUploadedFile("materials", file);
      attachmentName = saved.fileName;
      attachmentPath = saved.filePath;
    } else if (removeAttachment) {
      await deleteUploadedFile(existing.attachmentPath);
      attachmentName = null;
      attachmentPath = null;
    }

    const material = await prisma.material.update({
      where: { id: materialId },
      data: {
        title,
        content,
        attachmentName,
        attachmentPath,
      },
    });

    return NextResponse.json({ material });
  } catch (error) {
    console.error("Update material error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui materi." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOSEN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { courseId: rawCourseId, materialId: rawMaterialId } =
    await context.params;
  const courseId = Number(rawCourseId);
  const materialId = Number(rawMaterialId);

  if (
    !Number.isInteger(courseId) ||
    courseId <= 0 ||
    !Number.isInteger(materialId) ||
    materialId <= 0
  ) {
    return NextResponse.json({ error: "Parameter tidak valid." }, { status: 400 });
  }

  const existing = await getOwnedMaterial(courseId, materialId, user.id);
  if (!existing) {
    return NextResponse.json(
      { error: "Materi tidak ditemukan atau bukan milik Anda." },
      { status: 404 }
    );
  }

  try {
    await deleteUploadedFile(existing.attachmentPath);
    await prisma.material.delete({ where: { id: materialId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete material error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus materi." },
      { status: 500 }
    );
  }
}

