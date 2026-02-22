import type { Metadata } from "next";
import { Press_Start_2P, VT323 } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const arcadeFont = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-arcade"
});

const bodyFont = VT323({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-body"
});

export const metadata: Metadata = {
  title: "Arcade Resume",
  description: "A Zombies Ate My Neighbors-inspired arcade resume game."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${arcadeFont.variable} ${bodyFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
