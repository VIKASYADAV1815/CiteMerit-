import type { Metadata, Viewport } from "next";
import "./globals.css";
import { WaitlistModal } from "@/components/waitlist/WaitlistModal";

export const metadata: Metadata = {
  title: "CiteMerit: Get found by AI. Join the right conversations.",
  description:
    "CiteMerit is an early-stage tool for founders: see who AI recommends instead of you, what to fix, and which conversations to join.",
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
      <body className="min-h-screen bg-[#ededed] text-[#000000] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#0A0A0A] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#B6F500]"
        >
          Skip to main content
        </a>
        {children}
        <WaitlistModal />
      </body>
    </html>
  );
}
