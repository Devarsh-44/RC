import type { Metadata } from "next";
import { Sora, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Horizon } from "@/components/studio/horizon";
import { SmoothScroll } from "@/components/studio/smooth-scroll";
import { SITE_URL } from "@/lib/site";
import { Analytics } from "@vercel/analytics/next";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "RCintel Design Studio — Brand, Product & Web Design",
  description:
    "RCintel Design Studio, founded by Devarsh Kotak. Rebranding and identity, UI/UX product design, design systems, web builds and motion, plus data-dense dashboards.",
  icons: {
    icon: [
      { url: "/brand/rcintel-badge-32px.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/rcintel-badge-16px.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/brand/rcintel-badge-180px.png",
  },
  openGraph: {
    type: "website",
    siteName: "RCintel Design Studio",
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
      className={`${sora.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-rc-night text-rc-paper selection:bg-rc-blue/30 selection:text-rc-paper">
        {children}
        <Horizon />
        <SmoothScroll />
        <Analytics />
      </body>
    </html>
  );
}
