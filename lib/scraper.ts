import * as cheerio from "cheerio";
import type { SemesterData } from "./types";
import { createSession, staggeredRace } from "./http";
import {
  extractHiddenFields,
  checkLoginError,
  parseStudentName,
  parseGradeTable,
} from "./parser";

const BASE_URL = "https://qldt.upt.edu.vn";

/**
 * Scrape grades from qldt.upt.edu.vn
 *
 * Strategy: Race 8 complete attempts, staggered by 1s.
 * Each attempt = fresh session (own cookie jar + ViewState).
 * With 3s timeout per request and ~20% drop rate:
 *   P(1 attempt succeeds) = 0.8^3 = 51%
 *   P(at least 1 of 8 succeeds) = 1 - 0.49^8 = 99.7%
 * With 50% drop rate:
 *   P(1 attempt) = 0.5^3 = 12.5%
 *   P(at least 1 of 8) = 1 - 0.875^8 = 66%
 * Max wait time: 3s + 7*1s = 10s
 */
export async function scrapeGrades(
  account: string,
  password: string
): Promise<{ semesters: SemesterData[]; studentName?: string }> {
  return staggeredRace(
    () => singleAttempt(account, password),
    10,   // 10 parallel attempts
    1500  // stagger 1.5s → window = 3s + 9*1.5s = 16.5s
  );
}

async function singleAttempt(
  account: string,
  password: string
): Promise<{ semesters: SemesterData[]; studentName?: string }> {
  const client = createSession();

  // 1. GET login page
  const loginPageRes = await client.get(`${BASE_URL}/`);
  const hiddenFields = extractHiddenFields(cheerio.load(loginPageRes.data));

  if (!hiddenFields.__VIEWSTATE) {
    throw new Error("Không thể tải trang đăng nhập");
  }

  // 2. POST login
  const formData = new URLSearchParams({
    ...hiddenFields,
    "Login1$txtUser": account,
    "Login1$txtPass": password,
    "Login1$a": "optSV",
    __EVENTTARGET: "Login1$cmdSignin",
    __EVENTARGUMENT: "",
  });

  const loginRes = await client.post(`${BASE_URL}/`, formData.toString(), {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Referer: `${BASE_URL}/`,
    },
    maxRedirects: 10,
    validateStatus: (status) => status < 400,
  });

  const loginError = checkLoginError(loginRes.data);
  if (loginError) throw new Error(loginError);

  // 3. GET grades
  const gradesRes = await client.get(
    `${BASE_URL}/Sinhvien.aspx?Page=xemdiem2`,
    { headers: { Referer: `${BASE_URL}/Sinhvien.aspx` } }
  );

  return {
    semesters: parseGradeTable(gradesRes.data),
    studentName: parseStudentName(gradesRes.data),
  };
}
