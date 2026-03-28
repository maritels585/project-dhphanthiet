"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  GraduationCap,
  LogOut,
  BookOpen,
  Award,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { GradeTable } from "@/components/grade-table";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { SemesterData } from "@/lib/types";

export default function GradesPage() {
  const router = useRouter();
  const [semesters, setSemesters] = useState<SemesterData[] | null>(null);
  const [studentName, setStudentName] = useState("");
  const [account, setAccount] = useState("");
  const [parseError, setParseError] = useState(false);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("grades");
      if (!stored) {
        router.push("/");
        return;
      }
      const parsed = JSON.parse(stored);

      // Validate data shape
      if (!Array.isArray(parsed)) {
        console.error("Grades data is not an array:", typeof parsed);
        setParseError(true);
        return;
      }

      setSemesters(parsed);
      setStudentName(sessionStorage.getItem("studentName") || "");
      setAccount(sessionStorage.getItem("account") || "");
    } catch (err) {
      console.error("Failed to parse grades from sessionStorage:", err);
      setParseError(true);
    }
  }, [router]);

  function handleLogout() {
    sessionStorage.removeItem("grades");
    sessionStorage.removeItem("studentName");
    sessionStorage.removeItem("account");
    toast("Đã đăng xuất", "info");
    setTimeout(() => router.push("/"), 300);
  }

  function handleRetry() {
    sessionStorage.clear();
    router.push("/");
  }

  if (parseError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 dark:bg-slate-900">
        <GraduationCap className="h-12 w-12 text-gray-300 dark:text-gray-600" />
        <p className="mt-4 text-gray-500 dark:text-gray-400">
          Dữ liệu điểm bị lỗi
        </p>
        <Button className="mt-4" onClick={handleRetry}>
          Đăng nhập lại
        </Button>
      </div>
    );
  }

  if (!semesters) {
    return <LoadingSkeleton />;
  }

  const allGrades = semesters.flatMap((s) => s.grades || []);
  const totalCredits = allGrades.reduce((s, g) => s + (g.credits || 0), 0);
  const gradesWithAvg = allGrades.filter((g) => g.average10);
  const avgScore =
    gradesWithAvg.length > 0
      ? gradesWithAvg.reduce((s, g) => {
          const val = String(g.average10).replace(",", ".");
          return s + (parseFloat(val) || 0);
        }, 0) / gradesWithAvg.length
      : 0;

  return (
    <div className="min-h-screen bg-gray-50 pb-8 dark:bg-slate-900">
      <ThemeToggle />

      <div className="mx-auto max-w-5xl px-3 pt-6 sm:px-6 sm:pt-8">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between gap-3 sm:mb-6">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Image
              src="/logo-upt.png"
              alt="UPT"
              width={44}
              height={44}
              className="h-10 w-10 shrink-0 rounded-xl object-contain sm:h-11 sm:w-11"
            />
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-gray-900 sm:text-xl dark:text-white">
                Kết Quả Học Tập
              </h1>
              <p className="truncate text-xs text-gray-400 sm:text-sm dark:text-gray-500">
                {studentName || account}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Đăng xuất</span>
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="mb-5 grid grid-cols-2 gap-2.5 sm:mb-6 sm:grid-cols-4 sm:gap-4">
          <StatCard
            icon={BookOpen}
            label="Tổng môn"
            value={allGrades.length.toString()}
            color="text-blue-600 dark:text-blue-400"
            bg="bg-blue-50 dark:bg-blue-900/20"
          />
          <StatCard
            icon={Award}
            label="Tổng TC"
            value={totalCredits.toString()}
            color="text-emerald-600 dark:text-emerald-400"
            bg="bg-emerald-50 dark:bg-emerald-900/20"
          />
          <StatCard
            icon={TrendingUp}
            label="TB hệ 10"
            value={avgScore > 0 ? avgScore.toFixed(1) : "—"}
            color="text-amber-600 dark:text-amber-400"
            bg="bg-amber-50 dark:bg-amber-900/20"
          />
          <StatCard
            icon={Calendar}
            label="Học kỳ"
            value={semesters.length.toString()}
            color="text-violet-600 dark:text-violet-400"
            bg="bg-violet-50 dark:bg-violet-900/20"
          />
        </div>

        {/* Tables */}
        {semesters.length > 0 ? (
          <GradeTable semesters={semesters} />
        ) : (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center dark:border-gray-700 dark:bg-slate-800">
            <GraduationCap className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
            <p className="mt-4 text-gray-500 dark:text-gray-400">
              Không có dữ liệu điểm
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  bg,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  color: string;
  bg: string;
}) {
  return (
    <div className="group rounded-2xl border border-gray-100 bg-white p-3 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-4 dark:border-gray-700/50 dark:bg-slate-800">
      <div className="flex items-center gap-2 sm:gap-2.5">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${bg} sm:h-9 sm:w-9`}
        >
          <Icon className={`h-4 w-4 ${color}`} />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] leading-tight text-gray-400 sm:text-xs dark:text-gray-500">
            {label}
          </p>
          <p className="text-lg font-bold leading-tight text-gray-900 sm:text-xl dark:text-white">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <div className="mx-auto max-w-5xl px-3 pt-6 sm:px-6 sm:pt-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="skeleton h-11 w-11 rounded-xl" />
          <div className="space-y-2">
            <div className="skeleton h-5 w-40" />
            <div className="skeleton h-3 w-24" />
          </div>
        </div>
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-20 rounded-2xl" />
          ))}
        </div>
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    </div>
  );
}
