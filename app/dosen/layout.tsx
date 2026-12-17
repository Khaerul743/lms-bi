import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";

async function DosenGuard({ children }: { children: React.ReactNode }) {
  const user = await requireRole("DOSEN");
  return <AppShell user={user}>{children}</AppShell>;
}

export default function DosenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
          Memuat ruang dosen...
        </div>
      }
    >
      <DosenGuard>{children}</DosenGuard>
    </Suspense>
  );
}

