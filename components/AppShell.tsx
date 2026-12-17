"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  GraduationCap,
  LogOut,
  Award,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import type { SessionUser } from "@/lib/auth";

interface NavItem {
  label: string;
  href: string;
  icon: "dashboard" | "courses" | "grades";
}

function NavIcon({ icon }: { icon: NavItem["icon"] }) {
  switch (icon) {
    case "dashboard":
      return <BarChart3 className="h-4 w-4" />;
    case "courses":
      return <BookOpen className="h-4 w-4" />;
    case "grades":
      return <Award className="h-4 w-4" />;
  }
}

export function AppShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navItems: NavItem[] =
    user.role === "DOSEN"
      ? [
          { label: "Dashboard BI", href: "/dosen", icon: "dashboard" },
          { label: "Mata Kuliah", href: "/dosen/courses", icon: "courses" },
        ]
      : [
          { label: "Mata Kuliah Saya", href: "/mahasiswa", icon: "courses" },
          { label: "Rekap Nilai", href: "/mahasiswa/grades", icon: "grades" },
        ];

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
      {/* Mobile Header */}
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <GraduationCap className="h-4 w-4" />
          </div>
          <span className="font-bold text-slate-900">LMS BI</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? "flex" : "hidden"
        } w-full flex-col justify-between border-b border-slate-200 bg-white md:flex md:w-64 md:shrink-0 md:border-b-0 md:border-r`}
      >
        <div>
          <div className="hidden items-center gap-2.5 border-b border-slate-200 px-5 py-4 md:flex">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">LMS BI</p>
              <p className="text-xs text-slate-500">Pemantauan Belajar</p>
            </div>
          </div>

          <nav className="space-y-1 p-3">
            {navItems.map((item) => {
              const active =
                item.href === "/dosen" || item.href === "/mahasiswa"
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <NavIcon icon={item.icon} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-200 p-4">
          <div className="mb-3">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user.name}
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
                {user.role === "DOSEN" ? "Dosen" : "Mahasiswa"}
              </span>
              <span className="text-xs text-slate-400">@{user.username}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" />
            <span>{loggingOut ? "Keluar..." : "Keluar"}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}

