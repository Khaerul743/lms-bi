"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Paperclip,
  Download,
  Loader2,
  AlertCircle,
  X,
  Check,
} from "lucide-react";

export interface MaterialItem {
  id: number;
  title: string;
  content: string;
  attachmentName: string | null;
  createdAt: string;
  accessCount: number;
}

export function MaterialsManager({
  courseId,
  materials,
}: {
  courseId: number;
  materials: MaterialItem[];
}) {
  const router = useRouter();

  // Create form state
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Edit state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editFile, setEditFile] = useState<File | null>(null);
  const [removeAttachment, setRemoveAttachment] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);

    if (!title.trim()) {
      setCreateError("Judul materi wajib diisi.");
      return;
    }

    setCreating(true);
    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("content", content.trim());
      if (file) {
        formData.append("file", file);
      }

      const res = await fetch(`/api/dosen/courses/${courseId}/materials`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error || "Gagal menambahkan materi.");
        setCreating(false);
        return;
      }

      setTitle("");
      setContent("");
      setFile(null);
      const input = document.getElementById(
        "new-material-file"
      ) as HTMLInputElement | null;
      if (input) input.value = "";
      setCreating(false);
      router.refresh();
    } catch {
      setCreateError("Tidak dapat terhubung ke server.");
      setCreating(false);
    }
  }

  function startEdit(item: MaterialItem) {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditContent(item.content);
    setEditFile(null);
    setRemoveAttachment(false);
    setEditError(null);
  }

  async function handleSaveEdit(materialId: number) {
    setEditError(null);
    if (!editTitle.trim()) {
      setEditError("Judul materi wajib diisi.");
      return;
    }

    setSavingEdit(true);
    try {
      const formData = new FormData();
      formData.append("title", editTitle.trim());
      formData.append("content", editContent.trim());
      formData.append("removeAttachment", String(removeAttachment));
      if (editFile) {
        formData.append("file", editFile);
      }

      const res = await fetch(
        `/api/dosen/courses/${courseId}/materials/${materialId}`,
        {
          method: "PATCH",
          body: formData,
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setEditError(data.error || "Gagal menyimpan perubahan.");
        setSavingEdit(false);
        return;
      }

      setEditingId(null);
      setSavingEdit(false);
      router.refresh();
    } catch {
      setEditError("Tidak dapat terhubung ke server.");
      setSavingEdit(false);
    }
  }

  async function handleDelete(materialId: number) {
    setDeletingId(materialId);
    try {
      const res = await fetch(
        `/api/dosen/courses/${courseId}/materials/${materialId}`,
        {
          method: "DELETE",
        }
      );
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Form Tambah Materi */}
      <form
        onSubmit={handleCreate}
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="text-base font-semibold text-slate-900">
          Tambah Materi Baru
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Judul wajib diisi; lampiran file bersifat opsional.
        </p>

        {createError && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{createError}</span>
          </div>
        )}

        <div className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Judul Materi <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Pertemuan 5 - OLAP & Cube"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Isi Materi
            </label>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tulis penjelasan atau ringkasan materi..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Lampiran File (Opsional)
            </label>
            <input
              id="new-material-file"
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
            />
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {creating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Tambah Materi
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Daftar Materi */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Daftar Materi ({materials.length})
        </h2>

        {materials.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada materi di mata kuliah ini.
          </div>
        ) : (
          materials.map((item) => {
            const isEditing = editingId === item.id;

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    {editError && (
                      <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{editError}</span>
                      </div>
                    )}

                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">
                        Judul Materi <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">
                        Isi Materi
                      </label>
                      <textarea
                        rows={4}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="space-y-2">
                      {item.attachmentName && !removeAttachment && (
                        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                          <span className="flex items-center gap-1.5 text-slate-700">
                            <Paperclip className="h-3.5 w-3.5" />
                            Lampiran saat ini: {item.attachmentName}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRemoveAttachment(true)}
                            className="text-red-600 hover:underline"
                          >
                            Hapus lampiran
                          </button>
                        </div>
                      )}
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700">
                          Ganti / Unggah Lampiran Baru (Opsional)
                        </label>
                        <input
                          type="file"
                          onChange={(e) => {
                            setEditFile(e.target.files?.[0] ?? null);
                            setRemoveAttachment(false);
                          }}
                          className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(item.id)}
                        disabled={savingEdit}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                      >
                        {savingEdit ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        )}
                        Simpan Perubahan
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        <X className="h-3.5 w-3.5" />
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div>
                        <h3 className="text-base font-semibold text-slate-900">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Dibuka oleh {item.accessCount} mahasiswa
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          disabled={deletingId === item.id}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                        >
                          {deletingId === item.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                          Hapus
                        </button>
                      </div>
                    </div>

                    {item.content && (
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                        {item.content}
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
          })
        )}
      </div>
    </div>
  );
}

