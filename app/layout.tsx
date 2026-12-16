import type { Metadata, Viewport } from "next";
import { Noto_Serif_Display, Instrument_Sans, JetBrains_Mono, Gloock } from "next/font/google";
import "./globals.css";
import { Horizon } from "@/components/studio/horizon";
import { SmoothScroll } from "@/components/studio/smooth-scroll";
import { SITE_URL } from "@/lib/site";
import { Analytics } from "@vercel/analytics/next";

/**
 * Mantissa type (brand book v1.1): Noto Serif Display Light for display
 * type at 40px and up, Instrument Sans for everything you read, JetBrains
 * Mono for small labels, and Gloock for poster words only.
 */
const display = Noto_Serif_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300"],
  display: "swap",
});

const sans = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const poster = Gloock({
  variable: "--font-poster",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0D0E10",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Mantissa | Brand and UI/UX design studio",
  description:
    "Mantissa is Devarsh Kotak's design studio. Brand systems and the interfaces that carry them: branding, UI/UX, SaaS dashboards and motion.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  openGraph: {
    type: "website",
    siteName: "Mantissa",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable} ${poster.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-rc-night text-rc-paper">
        {children}
        <Horizon />
        <SmoothScroll />
        <Analytics />
      </body>
    </html>
  );
}
