import Link from "next/link";

export function CourseTabs({
  courseId,
  active,
}: {
  courseId: number;
  active: "peserta" | "materi" | "tugas" | "kuis";
}) {
  const tabs = [
    {
      key: "peserta" as const,
      label: "Peserta",
      href: `/dosen/courses/${courseId}`,
      enabled: true,
    },
    {
      key: "materi" as const,
      label: "Materi",
      href: `/dosen/courses/${courseId}/materials`,
      enabled: true,
    },
    {
      key: "tugas" as const,
      label: "Tugas",
      href: `/dosen/courses/${courseId}/assignments`,
      enabled: true,
    },
    {
      key: "kuis" as const,
      label: "Kuis",
      href: `/dosen/courses/${courseId}/quizzes`,
      enabled: true,
    },
  ];

  return (
    <div className="flex gap-2 border-b border-slate-200">
      {tabs.map((tab) => {
        if (!tab.enabled) {
          return (
            <span key={tab.key} className="px-4 py-2 text-sm text-slate-400">
              {tab.label}
            </span>
          );
        }
        const isActive = tab.key === active;
        return (
          <Link
            key={tab.key}
            href={tab.href}
            className={`px-4 py-2 text-sm font-medium transition ${
              isActive
                ? "border-b-2 border-indigo-600 font-semibold text-indigo-700"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}

