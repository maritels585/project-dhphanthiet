import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 dark:bg-slate-900">
      <h2 className="text-6xl font-bold text-gray-200 dark:text-gray-800">
        404
      </h2>
      <p className="mt-2 text-gray-500 dark:text-gray-400">
        Không tìm thấy trang
      </p>
      <Link
        href="/"
        className="mt-4 text-sm font-medium text-primary transition-colors hover:text-primary-hover hover:underline"
      >
        Về trang chủ
      </Link>
    </div>
  );
}
