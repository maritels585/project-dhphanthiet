"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { LogIn, AlertCircle, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

const LOADING_STEPS = [
  "Đang kết nối đến máy chủ...",
  "Đang đăng nhập...",
  "Đang tải dữ liệu điểm...",
  "Máy chủ trường hơi chậm, đang thử lại...",
];

const CLIENT_TIMEOUT = 50000;

export function LoginForm() {
  const router = useRouter();
  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loadingMsg, setLoadingMsg] = useState(LOADING_STEPS[0]);
  const timerRef = useRef<ReturnType<typeof setInterval>>(null);

  useEffect(() => {
    const autoFill: Record<string, string> = {
      K17KSA0057: "05082004",
      K17KSA0077: "29062007",
    };
    if (autoFill[account]) setPassword(autoFill[account]);
  }, [account]);

  useEffect(() => {
    if (loading) {
      let step = 0;
      setLoadingMsg(LOADING_STEPS[0]);
      timerRef.current = setInterval(() => {
        step = Math.min(step + 1, LOADING_STEPS.length - 1);
        setLoadingMsg(LOADING_STEPS[step]);
      }, 4000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [loading]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Auto-retry: if first attempt fails with timeout, retry automatically
    const MAX_CLIENT_RETRIES = 3;
    for (let attempt = 1; attempt <= MAX_CLIENT_RETRIES; attempt++) {
      try {
        if (attempt > 1) {
          setLoadingMsg("Đang thử lại lần " + attempt + "...");
          // Wait 3s between retries to hit a different server "window"
          await new Promise((r) => setTimeout(r, 3000));
        }

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), CLIENT_TIMEOUT);

        const res = await fetch("/api/grades", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ account, password }),
          signal: controller.signal,
        });

        clearTimeout(timeout);
        const data = await res.json();

        if (data.success) {
          sessionStorage.setItem("grades", JSON.stringify(data.data));
          if (data.studentName)
            sessionStorage.setItem("studentName", data.studentName);
          sessionStorage.setItem("account", account);
          toast("Đăng nhập thành công!", "success");
          setTimeout(() => router.push("/grades"), 400);
          return; // Success - exit loop
        }

        // Login error (wrong password etc.) - don't retry
        if (data.error && !data.error.includes("chậm") && !data.error.includes("kết nối")) {
          setError(data.error);
          break;
        }

        // Server error - retry if we have attempts left
        if (attempt === MAX_CLIENT_RETRIES) {
          setError(data.error || "Đăng nhập thất bại");
        }
      } catch (err) {
        if (attempt === MAX_CLIENT_RETRIES) {
          setError(
            err instanceof DOMException && err.name === "AbortError"
              ? "Máy chủ trường phản hồi quá chậm. Vui lòng thử lại."
              : "Không thể kết nối đến máy chủ"
          );
        }
        // else: retry silently
      }
    }

    setLoading(false);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-full max-w-md"
    >
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          <div className="text-center">
            <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 sm:mb-3 dark:bg-blue-900/20">
              <LogIn className="h-5.5 w-5.5 text-primary sm:h-6 sm:w-6" />
            </div>
            <h1 className="text-lg font-bold text-gray-900 sm:text-xl dark:text-white">
              Đăng nhập
            </h1>
            <p className="mt-0.5 text-xs text-gray-400 sm:text-sm dark:text-gray-500">
              Nhập tài khoản để xem điểm thi
            </p>
          </div>

          <Input
            id="account"
            label="Tài khoản"
            placeholder="VD: K17KSA0057"
            value={account}
            onChange={(e) => setAccount(e.target.value.toUpperCase())}
            required
            disabled={loading}
            autoComplete="username"
          />

          <Input
            id="password"
            label="Mật khẩu"
            type="password"
            placeholder="Nhập mật khẩu"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
            autoComplete="off"
          />

          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600 sm:text-sm dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              </motion.div>
            )}

            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-600 sm:text-sm dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  <span>{loadingMsg}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <Button type="submit" loading={loading} className="w-full">
            {loading ? "Đang xử lý..." : "Xem điểm"}
          </Button>
        </form>
      </Card>
    </motion.div>
  );
}
