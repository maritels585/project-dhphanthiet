import Image from "next/image";
import { LoginForm } from "@/components/login-form";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 py-8 dark:bg-slate-900">
      <ThemeToggle />

      <div className="mb-6 text-center sm:mb-8">
        <Image
          src="/logo-upt.png"
          alt="Logo Đại học Phan Thiết"
          width={72}
          height={72}
          className="mx-auto mb-3 h-16 w-16 rounded-2xl object-contain sm:mb-4 sm:h-[72px] sm:w-[72px]"
          priority
        />
        <h2 className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">
          Hệ Thống Check Điểm Thi
        </h2>
        <p className="mt-1 text-xs text-gray-400 sm:text-sm dark:text-gray-500">
          Code By Van Anh
        </p>
      </div>

      <LoginForm />

      <p className="mt-6 text-[10px] text-gray-300 sm:mt-8 sm:text-xs dark:text-gray-700">
        qldt.upt.edu.vn
      </p>
    </div>
  );
}
