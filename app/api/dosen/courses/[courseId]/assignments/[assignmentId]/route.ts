import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteUploadedFile } from "@/lib/uploads";

type RouteContext = {
  params: Promise<{ courseId: string; assignmentId: string }>;
};

async function getOwnedAssignment(
  courseId: number,
  assignmentId: number,
  lecturerId: number
) {
  return prisma.assignment.findFirst({
    where: {
      id: assignmentId,
      courseId,
      course: { lecturerId },
    },
    include: {
      submissions: { select: { filePath: true } },
    },
  });
}

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOSEN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { courseId: rawCourseId, assignmentId: rawAssignmentId } =
    await context.params;
  const courseId = Number(rawCourseId);
  const assignmentId = Number(rawAssignmentId);

  if (
    !Number.isInteger(courseId) ||
    courseId <= 0 ||
    !Number.isInteger(assignmentId) ||
    assignmentId <= 0
  ) {
    return NextResponse.json({ error: "Parameter tidak valid." }, { status: 400 });
  }

  const existing = await getOwnedAssignment(courseId, assignmentId, user.id);
  if (!existing) {
    return NextResponse.json(
      { error: "Tugas tidak ditemukan atau bukan milik Anda." },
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

    const assignment = await prisma.assignment.update({
      where: { id: assignmentId },
      data: { title, description, dueDate },
    });

    return NextResponse.json({ assignment });
  } catch (error) {
    console.error("Update assignment error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui tugas." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "DOSEN") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { courseId: rawCourseId, assignmentId: rawAssignmentId } =
    await context.params;
  const courseId = Number(rawCourseId);
  const assignmentId = Number(rawAssignmentId);

  if (
    !Number.isInteger(courseId) ||
    courseId <= 0 ||
    !Number.isInteger(assignmentId) ||
    assignmentId <= 0
  ) {
    return NextResponse.json({ error: "Parameter tidak valid." }, { status: 400 });
  }

  const existing = await getOwnedAssignment(courseId, assignmentId, user.id);
  if (!existing) {
    return NextResponse.json(
      { error: "Tugas tidak ditemukan atau bukan milik Anda." },
      { status: 404 }
    );
  }

  try {
    for (const sub of existing.submissions) {
      await deleteUploadedFile(sub.filePath);
    }
    await prisma.assignment.delete({ where: { id: assignmentId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete assignment error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus tugas." },
      { status: 500 }
    );
  }
}

