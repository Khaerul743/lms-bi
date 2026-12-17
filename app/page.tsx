import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

async function HomeRedirect() {
  const user = await getCurrentUser();
  if (!user) {
    return redirect("/login");
  }
  return redirect(user.role === "DOSEN" ? "/dosen" : "/mahasiswa");
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
          Memuat...
        </div>
      }
    >
      <HomeRedirect />
    </Suspense>
  );
}
