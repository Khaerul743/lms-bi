import fs from "fs/promises";
import path from "path";

const UPLOADS_ROOT = path.resolve(process.cwd(), "uploads");

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export async function saveUploadedFile(
  subdir: "materials" | "submissions",
  file: File
): Promise<{ fileName: string; filePath: string }> {
  const safeName = sanitizeFileName(file.name || "lampiran");
  const uniqueName = `${Date.now()}-${safeName}`;
  const relativePath = path.posix.join(subdir, uniqueName);
  const fullPath = path.resolve(UPLOADS_ROOT, relativePath);

  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(fullPath, buffer);

  return {
    fileName: file.name || safeName,
    filePath: relativePath,
  };
}

export async function deleteUploadedFile(
  relativePath: string | null | undefined
): Promise<void> {
  if (!relativePath) return;
  const fullPath = path.resolve(UPLOADS_ROOT, relativePath);
  if (!fullPath.startsWith(UPLOADS_ROOT)) return;

  try {
    await fs.unlink(fullPath);
  } catch {
    // Abaikan jika file sudah tidak ada
  }
}

export async function readUploadedFile(
  relativePath: string
): Promise<Buffer | null> {
  const fullPath = path.resolve(UPLOADS_ROOT, relativePath);
  if (!fullPath.startsWith(UPLOADS_ROOT)) return null;

  try {
    return await fs.readFile(fullPath);
  } catch {
    return null;
  }
}

