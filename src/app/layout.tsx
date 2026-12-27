import type { Metadata } from "next";
import type { ReactNode } from "react";
import MainLayout from "@/components/MainLayout";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quantro | Admin Dashboard",
  description: "Explore your business performance with sample dashboard data.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased"><MainLayout>{children}</MainLayout></body>
    </html>
  );
}
