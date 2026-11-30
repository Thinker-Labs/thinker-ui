import type { Metadata } from "next";
import { Geist, Geist_Mono, Outfit } from "next/font/google";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap", adjustFontFallback: true });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });

export const metadata: Metadata = {
  title: "Thinker UI",
  description: "Interactive React components with tactile materials, motion and copyable source.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${outfit.variable}`} suppressHydrationWarning>
      <body style={{ margin: 0, fontFamily: "var(--font-geist), ui-sans-serif, system-ui, sans-serif" }}>{children}</body>
    </html>
  );
}
