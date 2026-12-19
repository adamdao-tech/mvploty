import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter_Tight } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { settingsRepo } from "@/lib/db";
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
  title: "MV Ploty — Ploty a pergoly na klíč",
  description:
    "Ploty a pergoly na klíč v Jihočeském kraji. 2D a 3D svařované panely, dřevěné ploty a pergoly na míru.",
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#121317",
};

// Patička čte kontakt ze settings v DB — ať se změna v adminu projeví hned všude.
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await settingsRepo.get();

  return (
    <html
      lang="cs"
      className={`${spaceGrotesk.variable} ${interTight.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ink text-cream font-sans">
        <header className="border-b border-line sticky top-0 bg-ink/90 backdrop-blur z-20">
          <div className="mx-auto max-w-6xl px-6 py-5 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <Image
                src="/images/logo-white.png"
                alt="MV Ploty"
                width={44}
                height={44}
                className="h-11 w-11"
                priority
              />
              <span className="font-display font-medium text-lg tracking-tight">
                MV<span className="text-accent">.</span>PLOTY
              </span>
            </Link>
            <nav className="flex items-center gap-8 text-xs uppercase tracking-widest text-muted">
              <Link href="/#nabidka" className="hover:text-cream transition-colors">
                Nabídka
              </Link>
              <Link href="/#realizace" className="hover:text-cream transition-colors">
                Realizace
              </Link>
              <Link href="/#kontakt" className="hover:text-cream transition-colors">
                Kontakt
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-line bg-panel">
          <div className="mx-auto max-w-6xl px-6 py-14 grid gap-10 sm:grid-cols-2">
            <div>
              <div className="flex items-center gap-3">
                <Image
                  src="/images/logo-white.png"
                  alt="MV Ploty"
                  width={40}
                  height={40}
                  className="h-10 w-10"
                />
                <span className="font-display font-medium text-lg tracking-tight">
                  MV<span className="text-accent">.</span>PLOTY
                </span>
              </div>
              <p className="mt-3 text-sm text-muted max-w-sm">
                MV Ploty — ploty a pergoly na klíč v Jihočeském kraji.
              </p>
            </div>
            <div className="sm:text-right text-sm text-muted flex flex-col gap-1.5">
              {settings.phone && <div>{settings.phone}</div>}
              {settings.email && <div>{settings.email}</div>}
            </div>
          </div>
          <div className="border-t border-line">
            <div className="mx-auto max-w-6xl px-6 py-4 text-xs text-muted text-center">
              © 2021 MV Ploty
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
