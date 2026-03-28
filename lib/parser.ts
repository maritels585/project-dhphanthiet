import * as cheerio from "cheerio";
import type { GradeRecord, SemesterData } from "./types";

export function extractHiddenFields($: cheerio.CheerioAPI) {
  return {
    __VIEWSTATE: ($('input[name="__VIEWSTATE"]').val() as string) || "",
    __VIEWSTATEGENERATOR:
      ($('input[name="__VIEWSTATEGENERATOR"]').val() as string) || "",
    __EVENTVALIDATION:
      ($('input[name="__EVENTVALIDATION"]').val() as string) || "",
  };
}

export function checkLoginError(html: string): string | null {
  const $ = cheerio.load(html);
  const errorText = $("#Login1_lblErr").text().trim();
  if (errorText) return errorText;
  if ($("#Login1_txtUser").length > 0) return "Sai tài khoản hoặc mật khẩu";
  return null;
}

export function parseStudentName(html: string): string | undefined {
  const $ = cheerio.load(html);
  return (
    $("#PageHeader1_lblTenSinhVien").text().trim() ||
    $(".student-name").text().trim() ||
    undefined
  );
}

/**
 * Parse the grade table from qldt.upt.edu.vn
 *
 * Table structure:
 * - "Học kỳ X:" rows (semester header, colspan=13)
 * - Header row 1: Stt | Lớp | Học phần | Số TC | CC | GK | Thi CK[cs2] | ĐHP[cs3] | Công thức
 * - Header row 2: L1 | L2 | Hệ 10 | Chữ | Hệ 4
 * - Data rows (12 cells): Stt | Lớp | Học phần | Số TC | CC | GK | L1 | L2 | Hệ 10 | Chữ | Hệ 4 | Công thức
 * - Summary rows: "Điểm trung bình..." (colspan=13)
 */
export function parseGradeTable(html: string): SemesterData[] {
  const $ = cheerio.load(html);
  const semesters: SemesterData[] = [];
  let current: SemesterData | null = null;

  const table = $("table")
    .filter(function () {
      const text = $(this).text();
      return text.includes("Học kỳ") || text.includes("Học phần");
    })
    .last();

  if (table.length === 0) return [];

  table.find("tr").each((_i, row) => {
    const cells = $(row).find("td");
    const cellCount = cells.length;
    const rowText = $(row).text().trim();

    // Semester header
    if (cellCount === 1 && rowText.match(/Học kỳ \d+/)) {
      current = { semester: rowText.replace(":", "").trim(), grades: [], summary: "" };
      semesters.push(current);
      return;
    }

    // Summary row
    if (cellCount === 1 && rowText.includes("Điểm trung bình")) {
      if (current) current.summary = rowText;
      return;
    }

    // Skip non-data rows
    if (cellCount <= 3) return;
    if (rowText.includes("Stt") && rowText.includes("Học phần")) return;
    if (rowText.match(/^L1/) || rowText.match(/^L2/)) return;

    // Data row (12 cells)
    if (cellCount >= 10 && current) {
      const cols = cells.toArray().map((c) => $(c).text().trim());
      const stt = parseInt(cols[0]);
      if (isNaN(stt)) return;

      const grade: GradeRecord = {
        index: stt,
        className: cols[1] || "",
        subject: cols[2] || "",
        credits: parseInt(cols[3]) || 0,
        attendance: cols[4] || "",
        midterm: cols[5] || "",
        finalL1: cols[6] || "",
        finalL2: cols[7] || "",
        average10: cols[8] || "",
        letterGrade: cols[9] || "",
        average4: cols[10] || "",
        formula: cols[11] || "",
      };

      if (grade.subject) current.grades.push(grade);
    }
  });

  return semesters;
}
