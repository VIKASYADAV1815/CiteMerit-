import "./footer-glow.css";
import Link from "next/link";
import { BrandMark, BrandWordmark } from "@/components/brand/BrandMark";

const COLUMNS = [
  {
    title: "Company",
    links: [
      { label: "About", href: "#story" },
      { label: "FAQ", href: "#faq" },
      { label: "Waitlist", href: "/waitlist" },
    ],
  },
  {
    title: "Product",
    links: [
      { label: "Citations", href: "#visibility-gap" },
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Reply Helper", href: "#citation-hijacker" },
      { label: "How it flows", href: "#engines" },
      { label: "Contact", href: "mailto:support@citemerit.com" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

export function Footer() {
  return (
    <footer id="footer" className="dh-footer-fullbleed">
      {/* Top Navigation & Brand Grid on Pure #ededed */}
      <div className="dh-footer-container">
        <div className="dh-footer-sky-grid">
          <div className="dh-footer-brand-block">
            <Link
              href="/"
              className="inline-flex items-center gap-2 no-underline"
            >
              <BrandMark className="h-[17px] w-auto" />
              <BrandWordmark className="text-[18px]" />
            </Link>
            <p>
              AEO for founders: see where AI leaves you out,
              and what to do next.
            </p>
            <a href="mailto:support@citemerit.com" className="dh-footer-email" translate="no">
              support@citemerit.com
            </a>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title} className="dh-footer-nav-col">
              <h3>{col.title}</h3>
              {col.links.map((link) => (
                <a key={link.label} href={link.href}>
                  {link.label}
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Giant Editorial Grayish Bottom-Faded "CiteMerit" Wordmark */}
      <div className="dh-footer-bottom-zone" aria-hidden="true">
        <div className="dh-footer-wordmark-wrap">
          <div translate="no" className="dh-footer-wordmark">
            Citemerit
          </div>
        </div>
      </div>
    </footer>
  );
}
