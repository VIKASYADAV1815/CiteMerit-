import "./footer-glow.css";

const COLUMNS = [
  {
    title: "Company",
    links: [
      { label: "About", href: "#visibility-gap" },
      { label: "Changelog", href: "#features" },
      { label: "Customers", href: "#engines" },
      { label: "Contact", href: "#footer" },
    ],
  },
  {
    title: "Product",
    links: [
      { label: "Citations", href: "#visibility-gap" },
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
      { label: "Integrations", href: "#engines" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "GEO Docs", href: "#visibility-gap" },
      { label: "Subreddit Rules", href: "#citation-hijacker" },
      { label: "Guides", href: "#features" },
      { label: "Community", href: "#engines" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#footer" },
      { label: "Terms", href: "#footer" },
      { label: "Cookies", href: "#footer" },
      { label: "Security", href: "#footer" },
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
              <span translate="no">CiteSniper</span>
            </a>
            <p>
              Helping SaaS teams win the community threads and comparison pages
              that AI search engines cite.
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

      {/* Giant Editorial Grayish Bottom-Faded "CiteSniper" Wordmark */}
      <div className="dh-footer-bottom-zone" aria-hidden="true">
        <div className="dh-footer-wordmark-wrap">
          <div translate="no" className="dh-footer-wordmark">
            CiteSniper
          </div>
        </div>
      </div>
    </footer>
  );
}
