import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/navbar";
import { ProfileWorkspaceBar } from "@/components/profile-workspace-bar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "NextHire — AI Career Copilot",
  description: "AI-powered job discovery, matching, and application tracking for software engineers",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <Navbar />
          <ProfileWorkspaceBar />
          <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
