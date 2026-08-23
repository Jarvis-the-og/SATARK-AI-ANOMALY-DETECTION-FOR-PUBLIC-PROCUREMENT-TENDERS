import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/source-serif-4/500.css";
import "@fontsource/source-serif-4/600.css";
import "@fontsource/source-serif-4/700.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "SATARK — Procurement Tender Screening",
  description: "AI anomaly detection for public procurement tenders",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-body min-h-screen flex flex-col">
        <header className="border-b border-line">
          <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
            <Link href="/" className="flex items-baseline gap-3 focus-ring">
              <span className="font-display font-semibold text-xl tracking-tight text-ink">SATARK</span>
              <span className="hidden sm:inline text-xs font-mono uppercase tracking-wider text-ink/50">
                Tender Screening Docket
              </span>
            </Link>
            <nav className="flex items-center gap-6 text-sm">
              <Link href="/" className="text-ink/70 hover:text-ink focus-ring">
                Docket
              </Link>
              <Link
                href="/new"
                className="bg-ink text-white px-4 py-2 text-sm font-medium hover:bg-ink/90 focus-ring"
              >
                Screen a tender
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line mt-16">
          <div className="max-w-6xl mx-auto px-6 py-6 text-xs font-mono text-ink/40 flex justify-between">
            <span>SATARK — SIH 2026 prototype — Team ZEROBASE</span>
            <span>Every score is a hypothesis with evidence attached, not a verdict.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
