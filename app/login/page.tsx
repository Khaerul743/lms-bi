import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";

async function LoginGate() {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.role === "DOSEN" ? "/dosen" : "/mahasiswa");
  }
  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <Suspense
        fallback={
          <div className="h-96 w-full max-w-md animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <LoginGate />
      </Suspense>
    </main>
  );
}

