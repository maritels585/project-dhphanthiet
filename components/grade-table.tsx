"use client";

import { BookOpen, Award } from "lucide-react";
import type { SemesterData } from "@/lib/types";

interface GradeTableProps {
  semesters: SemesterData[];
}

export function GradeTable({ semesters }: GradeTableProps) {
  return (
    <div className="space-y-5 sm:space-y-6">
      {semesters.map((sem, si) => (
        <div
          key={si}
          className="animate-row overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-slate-800"
          style={{ animationDelay: `${si * 100}ms` }}
        >
          {/* Semester header */}
          <div className="flex items-center justify-between border-b-2 border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-3 sm:px-5 dark:border-blue-900/30 dark:from-blue-900/10 dark:to-indigo-900/10">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-bold text-gray-900 sm:text-base dark:text-white">
                {sem.semester}
              </h3>
            </div>
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-white shadow-sm">
              {(sem.grades || []).length} môn
            </span>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b-2 border-gray-200 bg-gray-100 dark:border-gray-600 dark:bg-slate-700">
                  <th className="w-10 px-3 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-300">#</th>
                  <th className="px-3 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-300">Học phần</th>
                  <th className="w-10 px-3 py-3 text-center text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-300">TC</th>
                  <th className="w-10 px-3 py-3 text-center text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-300">CC</th>
                  <th className="w-10 px-3 py-3 text-center text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-300">GK</th>
                  <th className="w-10 px-3 py-3 text-center text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-300">CK</th>
                  <th className="w-14 px-3 py-3 text-center text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-300">Hệ 10</th>
                  <th className="w-12 px-3 py-3 text-center text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-300">Chữ</th>
                  <th className="w-12 px-3 py-3 text-center text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-300">Hệ 4</th>
                </tr>
              </thead>
              <tbody>
                {(sem.grades || []).map((grade, i) => (
                  <tr
                    key={i}
                    className={`animate-row border-b border-gray-100 transition-colors duration-150 hover:bg-blue-50/60 dark:border-gray-700/50 dark:hover:bg-blue-900/10 ${
                      i % 2 === 0
                        ? "bg-white dark:bg-slate-800"
                        : "bg-gray-50/70 dark:bg-slate-800/60"
                    }`}
                    style={{ animationDelay: `${si * 100 + i * 40}ms` }}
                  >
                    <td className="px-3 py-2.5 text-gray-400 dark:text-gray-500">{grade.index}</td>
                    <td className="max-w-[200px] truncate px-3 py-2.5 font-semibold text-gray-800 sm:max-w-none dark:text-gray-100">
                      {grade.subject}
                    </td>
                    <td className="px-3 py-2.5 text-center font-medium text-gray-600 dark:text-gray-400">
                      {grade.credits || "—"}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <ScoreCell value={grade.attendance} />
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <ScoreCell value={grade.midterm} />
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <ScoreCell value={grade.finalL2 || grade.finalL1} />
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <ScoreCell value={grade.average10} bold />
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <LetterBadge letter={grade.letterGrade} />
                    </td>
                    <td className="px-3 py-2.5 text-center font-medium text-gray-600 dark:text-gray-400">
                      {grade.average4 || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Semester summary + classification */}
          <SemesterFooter semester={sem} />
        </div>
      ))}
    </div>
  );
}

/** Color-coded score display */
function ScoreCell({ value, bold }: { value?: string | null; bold?: boolean }) {
  if (!value) return <span className="text-gray-300 dark:text-gray-600">—</span>;

  const str = String(value);
  const num = parseFloat(str.replace(",", "."));

  let colorClass = "text-gray-500 dark:text-gray-400";
  let bgClass = "";

  if (!isNaN(num)) {
    if (num >= 8.5) {
      colorClass = "text-emerald-700 dark:text-emerald-400";
      bgClass = bold ? "bg-emerald-50 dark:bg-emerald-900/20 rounded-md px-1.5 py-0.5" : "";
    } else if (num >= 7.0) {
      colorClass = "text-blue-700 dark:text-blue-400";
      bgClass = bold ? "bg-blue-50 dark:bg-blue-900/20 rounded-md px-1.5 py-0.5" : "";
    } else if (num >= 5.5) {
      colorClass = "text-amber-700 dark:text-amber-400";
      bgClass = bold ? "bg-amber-50 dark:bg-amber-900/20 rounded-md px-1.5 py-0.5" : "";
    } else if (num >= 4.0) {
      colorClass = "text-orange-700 dark:text-orange-400";
      bgClass = bold ? "bg-orange-50 dark:bg-orange-900/20 rounded-md px-1.5 py-0.5" : "";
    } else {
      colorClass = "text-red-700 dark:text-red-400";
      bgClass = bold ? "bg-red-50 dark:bg-red-900/20 rounded-md px-1.5 py-0.5" : "";
    }
  }

  return (
    <span className={`${colorClass} ${bgClass} ${bold ? "font-bold" : "font-medium"}`}>
      {str}
    </span>
  );
}

/** Letter grade badge with color */
function LetterBadge({ letter }: { letter?: string | null }) {
  if (!letter) return <span className="text-gray-300 dark:text-gray-600">—</span>;

  const styles: Record<string, string> = {
    A: "bg-emerald-100 text-emerald-800 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:ring-emerald-800",
    B: "bg-blue-100 text-blue-800 ring-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:ring-blue-800",
    C: "bg-amber-100 text-amber-800 ring-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:ring-amber-800",
    D: "bg-orange-100 text-orange-800 ring-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:ring-orange-800",
    F: "bg-red-100 text-red-800 ring-red-200 dark:bg-red-900/30 dark:text-red-300 dark:ring-red-800",
  };

  const style =
    styles[letter.toUpperCase()] ||
    "bg-gray-100 text-gray-600 ring-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:ring-gray-600";

  return (
    <span
      className={`inline-flex h-6 min-w-[28px] items-center justify-center rounded-lg px-1.5 text-xs font-bold ring-1 ${style}`}
    >
      {letter}
    </span>
  );
}

/**
 * Xếp loại theo thang điểm đại học (hệ 4):
 * >= 3.6: Xuất sắc | >= 3.2: Giỏi | >= 2.5: Khá | >= 2.0: Trung bình | >= 1.0: Yếu | < 1.0: Kém
 */
function getClassification(gpa4: number): { label: string; color: string } {
  if (gpa4 >= 3.6) return { label: "Xuất sắc", color: "text-emerald-700 bg-emerald-50 ring-emerald-200 dark:text-emerald-300 dark:bg-emerald-900/20 dark:ring-emerald-800" };
  if (gpa4 >= 3.2) return { label: "Giỏi", color: "text-blue-700 bg-blue-50 ring-blue-200 dark:text-blue-300 dark:bg-blue-900/20 dark:ring-blue-800" };
  if (gpa4 >= 2.5) return { label: "Khá", color: "text-cyan-700 bg-cyan-50 ring-cyan-200 dark:text-cyan-300 dark:bg-cyan-900/20 dark:ring-cyan-800" };
  if (gpa4 >= 2.0) return { label: "Trung bình", color: "text-amber-700 bg-amber-50 ring-amber-200 dark:text-amber-300 dark:bg-amber-900/20 dark:ring-amber-800" };
  if (gpa4 >= 1.0) return { label: "Yếu", color: "text-orange-700 bg-orange-50 ring-orange-200 dark:text-orange-300 dark:bg-orange-900/20 dark:ring-orange-800" };
  return { label: "Kém", color: "text-red-700 bg-red-50 ring-red-200 dark:text-red-300 dark:bg-red-900/20 dark:ring-red-800" };
}

function extractGpa4(summary: string): number | null {
  const match = summary.match(/hệ 4:\s*([\d,\.]+)/i);
  if (!match) return null;
  return parseFloat(match[1].replace(",", "."));
}

function SemesterFooter({ semester }: { semester: SemesterData }) {
  const grades = semester.grades || [];
  const hasFullGrades = grades.some((g) => g.average10);
  const gpa4 = semester.summary ? extractGpa4(semester.summary) : null;

  let classification: { label: string; color: string };
  if (gpa4 !== null && hasFullGrades) {
    classification = getClassification(gpa4);
  } else {
    classification = {
      label: "Chưa xét",
      color: "text-gray-500 bg-gray-100 ring-gray-200 dark:text-gray-400 dark:bg-gray-700 dark:ring-gray-600",
    };
  }

  return (
    <div className="border-t-2 border-blue-100 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 px-4 py-3 sm:px-5 dark:border-blue-900/30 dark:from-blue-900/5 dark:to-indigo-900/5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        {semester.summary && (
          <p className="text-xs font-medium leading-relaxed text-gray-500 dark:text-gray-400">
            {semester.summary}
          </p>
        )}
        <div className="flex shrink-0 items-center gap-1.5">
          <Award className="h-3.5 w-3.5 text-gray-400" />
          <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
            Xếp loại:
          </span>
          <span
            className={`inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-bold ring-1 ${classification.color}`}
          >
            {classification.label}
          </span>
        </div>
      </div>
    </div>
  );
}
