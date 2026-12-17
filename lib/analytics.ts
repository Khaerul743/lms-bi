import { prisma } from "@/lib/prisma";

export interface StudentCourseAnalytics {
  studentId: number;
  name: string;
  username: string;
  averageScore: number | null;
  gradedAssignmentCount: number;
  quizAttemptCount: number;
  missingAssignmentCount: number;
  lateAssignmentCount: number;
  openedMaterialsCount: number;
  totalMaterialsCount: number;
  materialProgressPct: number;
  isAtRisk: boolean;
  riskReasons: string[];
}

export interface ProblematicAssignmentItem {
  assignmentId: number;
  assignmentTitle: string;
  dueDate: string;
  studentId: number;
  studentName: string;
  studentUsername: string;
  status: "TERLAMBAT" | "BELUM_DIKUMPULKAN";
  submittedAt: string | null;
}

export interface GradeDistributionBucket {
  label: string;
  count: number;
}

export interface CourseAnalyticsResult {
  courseId: number;
  courseName: string;
  studentCount: number;
  classAverage: number | null;
  atRiskCount: number;
  avgMaterialProgressPct: number;
  gradeDistribution: GradeDistributionBucket[];
  students: StudentCourseAnalytics[];
  atRiskStudents: StudentCourseAnalytics[];
  problematicAssignments: ProblematicAssignmentItem[];
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export async function computeCourseAnalytics(
  courseId: number,
  lecturerId: number
): Promise<CourseAnalyticsResult | null> {
  const course = await prisma.course.findFirst({
    where: { id: courseId, lecturerId },
    include: {
      enrollments: {
        include: {
          student: { select: { id: true, name: true, username: true } },
        },
        orderBy: { student: { name: "asc" } },
      },
      materials: {
        include: {
          accesses: { select: { studentId: true } },
        },
      },
      assignments: {
        include: {
          submissions: true,
        },
        orderBy: { dueDate: "asc" },
      },
      quizzes: {
        include: {
          attempts: true,
        },
      },
    },
  });

  if (!course) return null;

  const now = new Date();
  const totalMaterialsCount = course.materials.length;

  // Map material accesses by studentId
  const materialOpensByStudent = new Map<number, number>();
  for (const mat of course.materials) {
    for (const acc of mat.accesses) {
      materialOpensByStudent.set(
        acc.studentId,
        (materialOpensByStudent.get(acc.studentId) ?? 0) + 1
      );
    }
  }

  // Map quiz scores by studentId
  const quizScoresByStudent = new Map<number, number[]>();
  for (const quiz of course.quizzes) {
    for (const att of quiz.attempts) {
      const list = quizScoresByStudent.get(att.studentId) ?? [];
      list.push(att.score);
      quizScoresByStudent.set(att.studentId, list);
    }
  }

  // Map assignment submissions by (assignmentId, studentId)
  const submissionMap = new Map<
    string,
    (typeof course.assignments)[number]["submissions"][number]
  >();
  for (const assign of course.assignments) {
    for (const sub of assign.submissions) {
      submissionMap.set(`${assign.id}:${sub.studentId}`, sub);
    }
  }

  const problematicAssignments: ProblematicAssignmentItem[] = [];
  const students: StudentCourseAnalytics[] = [];

  for (const { student } of course.enrollments) {
    const gradedScores: number[] = [];
    let gradedAssignmentCount = 0;
    let missingAssignmentCount = 0;
    let lateAssignmentCount = 0;

    for (const assign of course.assignments) {
      const sub = submissionMap.get(`${assign.id}:${student.id}`);
      const isPastDue = now > assign.dueDate;

      if (!sub) {
        if (isPastDue) {
          missingAssignmentCount++;
          problematicAssignments.push({
            assignmentId: assign.id,
            assignmentTitle: assign.title,
            dueDate: assign.dueDate.toISOString(),
            studentId: student.id,
            studentName: student.name,
            studentUsername: student.username,
            status: "BELUM_DIKUMPULKAN",
            submittedAt: null,
          });
        }
      } else {
        if (sub.submittedAt > assign.dueDate) {
          lateAssignmentCount++;
          problematicAssignments.push({
            assignmentId: assign.id,
            assignmentTitle: assign.title,
            dueDate: assign.dueDate.toISOString(),
            studentId: student.id,
            studentName: student.name,
            studentUsername: student.username,
            status: "TERLAMBAT",
            submittedAt: sub.submittedAt.toISOString(),
          });
        }
        if (sub.score !== null) {
          gradedScores.push(sub.score);
          gradedAssignmentCount++;
        }
      }
    }

    const quizScores = quizScoresByStudent.get(student.id) ?? [];
    const allScores = [...gradedScores, ...quizScores];
    const averageScore =
      allScores.length > 0
        ? round1(allScores.reduce((sum, s) => sum + s, 0) / allScores.length)
        : null;

    const openedMaterialsCount = materialOpensByStudent.get(student.id) ?? 0;
    const materialProgressPct =
      totalMaterialsCount > 0
        ? round1((openedMaterialsCount / totalMaterialsCount) * 100)
        : 0;

    const riskReasons: string[] = [];
    if (averageScore !== null && averageScore < 60) {
      riskReasons.push("Rata-rata < 60");
    }
    if (missingAssignmentCount >= 2) {
      riskReasons.push("≥ 2 tugas belum dikumpulkan");
    }

    students.push({
      studentId: student.id,
      name: student.name,
      username: student.username,
      averageScore,
      gradedAssignmentCount,
      quizAttemptCount: quizScores.length,
      missingAssignmentCount,
      lateAssignmentCount,
      openedMaterialsCount,
      totalMaterialsCount,
      materialProgressPct,
      isAtRisk: riskReasons.length > 0,
      riskReasons,
    });
  }

  const studentsWithAvg = students.filter((s) => s.averageScore !== null);
  const classAverage =
    studentsWithAvg.length > 0
      ? round1(
          studentsWithAvg.reduce((sum, s) => sum + (s.averageScore ?? 0), 0) /
            studentsWithAvg.length
        )
      : null;

  const avgMaterialProgressPct =
    students.length > 0
      ? round1(
          students.reduce((sum, s) => sum + s.materialProgressPct, 0) /
            students.length
        )
      : 0;

  // Sebaran nilai: < 60, 60 sampai < 70, 70 sampai < 80, 80-100
  const buckets = [
    { label: "< 60", count: 0 },
    { label: "60–69", count: 0 },
    { label: "70–79", count: 0 },
    { label: "80–100", count: 0 },
  ];

  for (const s of studentsWithAvg) {
    const avg = s.averageScore!;
    if (avg < 60) buckets[0].count++;
    else if (avg < 70) buckets[1].count++;
    else if (avg < 80) buckets[2].count++;
    else buckets[3].count++;
  }

  const atRiskStudents = students.filter((s) => s.isAtRisk);

  return {
    courseId: course.id,
    courseName: course.name,
    studentCount: students.length,
    classAverage,
    atRiskCount: atRiskStudents.length,
    avgMaterialProgressPct,
    gradeDistribution: buckets,
    students,
    atRiskStudents,
    problematicAssignments,
  };
}

export interface StudentCourseGradeDetail {
  courseId: number;
  courseName: string;
  lecturerName: string;
  averageScore: number | null;
  assignments: {
    id: number;
    title: string;
    dueDate: string;
    status:
      | "DINILAI"
      | "TERLAMBAT"
      | "DIKUMPULKAN"
      | "BELUM_DIKUMPULKAN"
      | "MENUNGGU";
    score: number | null;
    feedback: string | null;
  }[];
  quizzes: {
    id: number;
    title: string;
    score: number | null;
    completedAt: string | null;
  }[];
}

export async function computeStudentGrades(
  studentId: number
): Promise<StudentCourseGradeDetail[]> {
  const enrollments = await prisma.enrollment.findMany({
    where: { studentId },
    include: {
      course: {
        include: {
          lecturer: { select: { name: true } },
          assignments: {
            include: {
              submissions: { where: { studentId } },
            },
            orderBy: { dueDate: "asc" },
          },
          quizzes: {
            include: {
              _count: { select: { questions: true } },
              attempts: { where: { studentId } },
            },
            orderBy: { createdAt: "asc" },
          },
        },
      },
    },
    orderBy: { enrolledAt: "asc" },
  });

  const now = new Date();

  return enrollments.map(({ course }) => {
    const scores: number[] = [];

    const assignments = course.assignments.map((a) => {
      const sub = a.submissions[0] ?? null;
      const isPastDue = now > a.dueDate;

      let status: StudentCourseGradeDetail["assignments"][number]["status"] =
        "MENUNGGU";
      if (sub) {
        if (sub.score !== null) {
          status = "DINILAI";
          scores.push(sub.score);
        } else if (sub.submittedAt > a.dueDate) {
          status = "TERLAMBAT";
        } else {
          status = "DIKUMPULKAN";
        }
      } else if (isPastDue) {
        status = "BELUM_DIKUMPULKAN";
      }

      return {
        id: a.id,
        title: a.title,
        dueDate: a.dueDate.toISOString(),
        status,
        score: sub?.score ?? null,
        feedback: sub?.feedback ?? null,
      };
    });

    const quizzes = course.quizzes
      .filter((q) => q._count.questions >= 1 || q.attempts.length > 0)
      .map((q) => {
        const att = q.attempts[0] ?? null;
        if (att) {
          scores.push(att.score);
        }
        return {
          id: q.id,
          title: q.title,
          score: att?.score ?? null,
          completedAt: att ? att.completedAt.toISOString() : null,
        };
      });

    const averageScore =
      scores.length > 0
        ? round1(scores.reduce((sum, s) => sum + s, 0) / scores.length)
        : null;

    return {
      courseId: course.id,
      courseName: course.name,
      lecturerName: course.lecturer.name,
      averageScore,
      assignments,
      quizzes,
    };
  });
}

