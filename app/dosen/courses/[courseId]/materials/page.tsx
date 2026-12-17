import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CourseTabs } from "@/components/dosen/CourseTabs";
import { MaterialsManager } from "@/components/dosen/MaterialsManager";
import { ArrowLeft } from "lucide-react";

async function DosenMaterialsContent({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const user = await requireRole("DOSEN");
  const { courseId: rawCourseId } = await params;
  const courseId = Number(rawCourseId);

  if (!Number.isInteger(courseId) || courseId <= 0) {
    notFound();
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      materials: {
        include: {
          _count: { select: { accesses: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!course || course.lecturerId !== user.id) {
    notFound();
  }

  const materials = course.materials.map((m) => ({
    id: m.id,
    title: m.title,
    content: m.content,
    attachmentName: m.attachmentName,
    createdAt: m.createdAt.toISOString(),
    accessCount: m._count.accesses,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <Link
          href="/dosen/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Mata Kuliah
        </Link>

        <div className="mt-3">
          <h1 className="text-2xl font-bold text-slate-900">{course.name}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola materi pembelajaran dan lampiran mata kuliah.
          </p>
        </div>
      </div>

      <CourseTabs courseId={course.id} active="materi" />

      <MaterialsManager courseId={course.id} materials={materials} />
    </div>
  );
}

export default function DosenMaterialsPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="h-8 w-64 animate-pulse rounded bg-slate-200" />
          <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
        </div>
      }
    >
      <DosenMaterialsContent params={params} />
    </Suspense>
  );
}

