import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

export function Card({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-gray-100 bg-white p-5 shadow-lg shadow-black/5 sm:p-8 dark:border-gray-700/50 dark:bg-slate-800",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
