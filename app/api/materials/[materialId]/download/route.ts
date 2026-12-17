import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readUploadedFile } from "@/lib/uploads";

type RouteContext = {
  params: Promise<{ materialId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Silakan login." }, { status: 401 });
  }

  const { materialId: rawMaterialId } = await context.params;
  const materialId = Number(rawMaterialId);
  if (!Number.isInteger(materialId) || materialId <= 0) {
    return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
  }

  const material = await prisma.material.findUnique({
    where: { id: materialId },
    include: {
      course: {
        select: { id: true, lecturerId: true },
      },
    },
  });

  if (!material || !material.attachmentPath || !material.attachmentName) {
    return NextResponse.json(
      { error: "Lampiran tidak ditemukan." },
      { status: 404 }
    );
  }

  if (user.role === "DOSEN") {
    if (material.course.lecturerId !== user.id) {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }
  } else {
    const enrolled = await prisma.enrollment.findUnique({
      where: {
        courseId_studentId: {
          courseId: material.course.id,
          studentId: user.id,
        },
      },
    });
    if (!enrolled) {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }
  }

  const buffer = await readUploadedFile(material.attachmentPath);
  if (!buffer) {
    return NextResponse.json(
      { error: "Berkas lampiran tidak tersedia di server." },
      { status: 404 }
    );
  }

  const encodedName = encodeURIComponent(material.attachmentName);
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodedName}`,
    },
  });
}

