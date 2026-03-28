"use client";

import { useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Page error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 dark:bg-slate-900">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-900/20">
        <AlertCircle className="h-7 w-7 text-red-500" />
      </div>
      <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
        Đã xảy ra lỗi
      </h2>
      <p className="mt-2 max-w-sm text-center text-sm text-gray-500 dark:text-gray-400">
        {error.message || "Vui lòng thử lại"}
      </p>
      <Button className="mt-5" onClick={reset}>
        Thử lại
      </Button>
    </div>
  );
}
