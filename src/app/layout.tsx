import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Manrope } from "next/font/google";
import { BRAND, DESCRIPTION, GAME_URL, MAIN_SITE_URL, PRODUCT, PRODUCT_NAME, SITE_URL } from "@/lib/site";
import { THEME_SCRIPT } from "@/lib/theme";
import { ThemeToggle } from "@/components/ThemeToggle";
import "./globals.css";

// Self-hosted at build time: no request to Google and no render-blocking stylesheet.
const manrope = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-sayit" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${PRODUCT} – Kind anonymous messages | ${BRAND}`, template: `%s | ${PRODUCT_NAME}` },
  description: DESCRIPTION,
  applicationName: PRODUCT_NAME,
  keywords: ["anonymous messages", "kind messages", "compliments", "WhatsApp Status", "send me a message", "CareConnect"],
  authors: [{ name: BRAND }],
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: PRODUCT_NAME, locale: "en_NG", url: "/", title: `${PRODUCT_NAME} 💌`, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: `${PRODUCT_NAME} 💌`, description: DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#7f52f5" },
    { media: "(prefers-color-scheme: dark)", color: "#131218" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The theme script sets data-theme before React loads, so <html> differs from the server's.
    <html lang="en" className={manrope.variable} suppressHydrationWarning>
      <head>
        {/* Applies the saved light or dark choice before the first paint: no flash of the wrong colours. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      {/* Browser extensions (e.g. Grammarly) add attributes to <body> before React loads. */}
      <body suppressHydrationWarning>
        <div className="flex min-h-[100svh] flex-col bg-gradient-to-b from-secondary-500/10 via-surface to-primary-50">
          <header className="mx-auto flex w-full max-w-xl items-center justify-between px-5 pt-[max(env(safe-area-inset-top),1rem)] pb-2">
            <Link href="/" className="flex items-center gap-2.5 text-ink" aria-label={`${PRODUCT} by ${BRAND}, home`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a tiny static SVG */}
              <img src="/logo.svg" alt="" width={36} height={36} className="size-9" />
              <span className="leading-none">
                <span className="block text-lg font-black">{PRODUCT}</span>
                <span className="block text-[11px] font-bold text-ink-soft">by {BRAND}</span>
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link href="/inbox" className="rounded-full bg-surface px-4 py-2 text-sm font-bold text-secondary-600 shadow-sm ring-1 ring-secondary-500/20">
                My inbox
              </Link>
            </div>
          </header>
          <main className="mx-auto w-full max-w-xl flex-1 px-5 py-6">{children}</main>
          <footer className="mx-auto w-full max-w-xl space-y-1 px-5 pb-8 text-center text-xs text-ink-soft">
            <p>
              Kind words only. Report anything unkind from your inbox. ·{" "}
              <a href={GAME_URL} className="font-bold text-primary-700">
                Play Healthy Plate Catcher
              </a>
            </p>
            <p>
              <a href={MAIN_SITE_URL} className="font-bold text-primary-700">
                {BRAND}
              </a>{" "}
              · Book a doctor online
            </p>
            <p>
              <Link href="/privacy" className="font-bold text-primary-700">
                Privacy
              </Link>{" "}
              ·{" "}
              <Link href="/terms" className="font-bold text-primary-700">
                Terms
              </Link>
            </p>
          </footer>
        </div>
      </body>
    </html>
  );
}
