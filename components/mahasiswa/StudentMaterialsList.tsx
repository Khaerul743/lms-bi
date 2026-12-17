"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Download,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export interface StudentMaterialItem {
  id: number;
  title: string;
  content: string;
  attachmentName: string | null;
  openedAt: string | null;
}

export function StudentMaterialsList({
  courseId,
  materials,
}: {
  courseId: number;
  materials: StudentMaterialItem[];
}) {
  const router = useRouter();
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [openedIds, setOpenedIds] = useState<Set<number>>(
    () => new Set(materials.filter((m) => m.openedAt).map((m) => m.id))
  );

  async function handleToggle(item: StudentMaterialItem) {
    const isOpening = expandedId !== item.id;
    setExpandedId(isOpening ? item.id : null);

    if (isOpening && !openedIds.has(item.id)) {
      setOpenedIds((prev) => new Set(prev).add(item.id));
      try {
        await fetch(
          `/api/mahasiswa/courses/${courseId}/materials/${item.id}/open`,
          { method: "POST" }
        );
        router.refresh();
      } catch {
        // Tetap tampilkan isi materi meskipun pencatatan gagal sementara
      }
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <FileText className="h-4 w-4 text-indigo-600" />
          Materi Pembelajaran ({materials.length})
        </h2>
        <span className="text-xs text-slate-500">
          Dibuka: {openedIds.size} / {materials.length}
        </span>
      </div>

      {materials.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
          Belum ada materi yang diunggah dosen.
        </div>
      ) : (
        <div className="space-y-3">
          {materials.map((item) => {
            const isOpen = expandedId === item.id;
            const isOpened = openedIds.has(item.id);

            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => handleToggle(item)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    {isOpened ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {isOpened ? "Sudah dibuka" : "Belum dibuka"}
                        {item.attachmentName ? " · Ada lampiran" : ""}
                      </p>
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                </button>

                {isOpen && (
                  <div className="border-t border-slate-200 bg-slate-50/50 px-5 py-4">
                    {item.content ? (
                      <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                        {item.content}
                      </p>
                    ) : (
                      <p className="text-sm italic text-slate-400">
                        Tidak ada teks tambahan.
                      </p>
                    )}

                    {item.attachmentName && (
                      <div className="mt-4">
                        <a
                          href={`/api/materials/${item.id}/download`}
                          className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Unduh Lampiran: {item.attachmentName}
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

