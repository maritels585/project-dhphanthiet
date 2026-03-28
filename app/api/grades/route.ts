import { NextResponse } from "next/server";
import { scrapeGrades } from "@/lib/scraper";
import type { GradesResponse } from "@/lib/types";

const OVERALL_TIMEOUT = 45000; // 45s max for entire scrape operation

// Simple rate limiting
const requestMap = new Map<string, number>();

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error("Máy chủ trường phản hồi quá chậm, vui lòng thử lại")),
      ms
    );
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0] ||
    request.headers.get("x-real-ip") ||
    "unknown";

  const now = Date.now();
  const lastRequest = requestMap.get(ip);
  if (lastRequest && now - lastRequest < 1000) {
    return NextResponse.json<GradesResponse>(
      { success: false, error: "Vui lòng chờ vài giây trước khi thử lại" },
      { status: 429 }
    );
  }
  requestMap.set(ip, now);

  if (requestMap.size > 100) {
    for (const [key, time] of requestMap) {
      if (now - time > 60000) requestMap.delete(key);
    }
  }

  try {
    const body = await request.json();
    const { account, password } = body;

    if (!account || !password) {
      return NextResponse.json<GradesResponse>(
        { success: false, error: "Vui lòng nhập tài khoản và mật khẩu" },
        { status: 400 }
      );
    }

    if (account.length > 50 || password.length > 50) {
      return NextResponse.json<GradesResponse>(
        { success: false, error: "Dữ liệu không hợp lệ" },
        { status: 400 }
      );
    }

    const { semesters, studentName } = await withTimeout(
      scrapeGrades(account, password),
      OVERALL_TIMEOUT
    );

    return NextResponse.json<GradesResponse>({
      success: true,
      data: semesters,
      studentName,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Lỗi không xác định";

    // Map technical errors to user-friendly messages
    const userMessage = message.includes("timeout")
      ? "Máy chủ trường phản hồi quá chậm, vui lòng thử lại"
      : message.includes("ECONNR")
        ? "Không thể kết nối đến máy chủ trường, vui lòng thử lại"
        : message;

    return NextResponse.json<GradesResponse>(
      { success: false, error: userMessage },
      { status: 500 }
    );
  }
}
