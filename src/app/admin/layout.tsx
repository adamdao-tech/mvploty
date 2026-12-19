import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter_Tight } from "next/font/google";
import "../globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "700"],
});

const interTight = Inter_Tight({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "MV Ploty — Administrace",
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#121317",
};

// Admin má vlastní root layout (žádná veřejná nav/patička kolem) —
// viz Next.js "multiple root layouts" pattern.
export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="cs"
      className={`${spaceGrotesk.variable} ${interTight.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-ink text-cream font-sans">{children}</body>
    </html>
  );
}
