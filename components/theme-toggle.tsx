"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="fixed right-3 top-3 z-50 flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white/80 text-gray-500 shadow-sm backdrop-blur-md transition-all duration-200 hover:scale-105 hover:text-gray-700 hover:shadow-md active:scale-95 sm:right-4 sm:top-4 sm:h-10 sm:w-10 dark:border-gray-700 dark:bg-slate-800/80 dark:text-gray-400 dark:hover:text-gray-200"
      aria-label="Chuyển đổi giao diện"
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
      ) : (
        <Moon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
      )}
    </button>
  );
}
