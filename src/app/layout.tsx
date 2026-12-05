import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { WaitlistModal } from "@/components/waitlist/WaitlistModal";

const TITLE = "CiteMerit: AEO tool to get found by AI";
const DESCRIPTION =
  "CiteMerit is an early-stage Answer Engine Optimization (AEO) tool for founders: see who AI recommends instead of you, and what to fix every week.";

/* The share image comes from opengraph-image.jpg in this folder */
export const metadata: Metadata = {
  metadataBase: new URL("https://www.citemerit.com"),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    url: "/",
    siteName: "CiteMerit",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: "#ededed",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#ededed] text-[#000000] antialiased dark:bg-[#0B0B0B] dark:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#0A0A0A] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#B6F500]"
        >
          Skip to main content
        </a>
        {children}
        <WaitlistModal />
        <Analytics />
      </body>
    </html>
  );
}
