import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";

async function MahasiswaGuard({ children }: { children: React.ReactNode }) {
  const user = await requireRole("MAHASISWA");
  return <AppShell user={user}>{children}</AppShell>;
}

export default function MahasiswaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
          Memuat ruang mahasiswa...
        </div>
      }
    >
      <MahasiswaGuard>{children}</MahasiswaGuard>
    </Suspense>
  );
}

