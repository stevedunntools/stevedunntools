import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Header from "@/components/header";
import Footer from "@/components/footer";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://stevedunntools.com"),
  verification: {
    google: "rQ-mXVUes7yEDNySfnh_vfbCWe03EE-9h7Tn2jGag0M",
  },
  title: {
    default: "Steve Dunn Tools — Settlement Tools Built by a Mediator",
    template: "%s | Steve Dunn Tools",
  },
  description:
    "Practical settlement tools built by a mediator. Calculators and utilities for lawyers, mediators, and parties in dispute resolution.",
  authors: [{ name: "Steve Dunn", url: "https://stevedunntools.com/about" }],
  creator: "Steve Dunn",
  publisher: "Steve Dunn",
  openGraph: {
    title: "Steve Dunn Tools",
    description: "Settlement tools built by a mediator.",
    url: "https://stevedunntools.com",
    siteName: "Steve Dunn Tools",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Steve Dunn Tools — Settlement tools built by a mediator",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Steve Dunn Tools",
    description: "Settlement tools built by a mediator.",
    images: ["/og-image.png"],
  },
};

/** Mobile browser chrome adopts the header's navy. */
export const viewport: Viewport = {
  themeColor: "#2D3047",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:text-brand-accent-text focus:font-medium"
        >
          Skip to main content
        </a>
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
