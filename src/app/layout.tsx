import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "BOLSAFE — AI Scam Protection Platform",
  description:
    "Check suspicious messages, verify numbers and links, save evidence, and alert a trusted contact — no login required.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={jakarta.className}>
      <body className="min-h-screen bg-[#060913] text-slate-100">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
