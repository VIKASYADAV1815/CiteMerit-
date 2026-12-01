import "./footer-glow.css";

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
      { label: "Sample report", href: "/audit/citemerit.com" },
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
            <a
              href="/"
              className="inline-flex items-center gap-2 text-[15.5px] font-normal tracking-[-0.02em] text-[#141416] no-underline"
            >
              <svg
                viewBox="0 0 22 22"
                fill="none"
                className="h-[20px] w-[20px]"
                aria-hidden="true"
              >
                <rect
                  x="1.5"
                  y="1.5"
                  width="19"
                  height="19"
                  rx="5.5"
                  fill="#141416"
                />
                <circle
                  cx="11"
                  cy="11"
                  r="4.25"
                  stroke="#F05A28"
                  strokeWidth="1.6"
                />
                <circle cx="11" cy="11" r="1.4" fill="#F05A28" />
              </svg>
              <span translate="no">CiteMerit</span>
            </a>
            <p>
              Helping founders see where AI leaves them out,
              and what to do next.
            </p>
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
            CiteMerit
          </div>
        </div>
      </div>
    </footer>
  );
}
