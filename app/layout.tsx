import type { Metadata, Viewport } from "next";
import "./globals.css";
import AppShell from "./app-shell";

export const metadata: Metadata = {
  title: "KB Harapan Bangsa – Sistem Absensi",
  description: "Sistem Absensi Kelas PAUD KB Harapan Bangsa",
};

export const viewport: Viewport = {
  themeColor: "#5d6ae8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body className="min-h-screen font-sans antialiased">
        <AppShell />
        {children}
      </body>
    </html>
  );
}
