import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CiteSniper — Get Recommended First on ChatGPT, Perplexity & Claude",
  description:
    "Audit where AI answer engines cite your competitors. Deploy 24/7 autonomous agents across X, Product Hunt, Reddit & HN, and publish GEO comparison pages so LLMs pick you.",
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
      </body>
    </html>
  );
}
