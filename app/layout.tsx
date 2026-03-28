import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "next-themes";
import { ToastContainer } from "@/components/ui/toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hệ Thống Check Điểm Thi - Đại học Phan Thiết",
  description:
    "Tra cứu kết quả học tập, điểm thi trực tuyến dành cho sinh viên Đại học Phan Thiết (UPT). Xem điểm nhanh chóng, dễ dàng.",
  keywords: [
    "check điểm thi",
    "đại học phan thiết",
    "UPT",
    "tra cứu điểm",
    "kết quả học tập",
    "sinh viên",
  ],
  authors: [{ name: "Van Anh" }],
  openGraph: {
    title: "Hệ Thống Check Điểm Thi - UPT",
    description: "Tra cứu kết quả học tập dành cho sinh viên Đại học Phan Thiết",
    type: "website",
    locale: "vi_VN",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Check Điểm UPT",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#3B82F6",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <ToastContainer />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
