import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ courseId: string; materialId: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "MAHASISWA") {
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

  const material = await prisma.material.findFirst({
    where: { id: materialId, courseId },
    select: { id: true },
  });

  if (!material) {
    return NextResponse.json(
      { error: "Materi tidak ditemukan." },
      { status: 404 }
    );
  }

  const access = await prisma.materialAccess.upsert({
    where: {
      materialId_studentId: {
        materialId,
        studentId: user.id,
      },
    },
    update: {
      openedAt: new Date(),
    },
    create: {
      materialId,
      studentId: user.id,
    },
  });

  return NextResponse.json({ access });
}

