const NAV_ITEMS = [
  { label: "Citations", href: "#visibility-gap" },
  { label: "Reply Helper", href: "#citation-hijacker" },
  { label: "Features", href: "#features" },
  { label: "Engines", href: "#engines" },
  { label: "Pricing", href: "#pricing" },
];

export function NavbarLinks() {
  return (
    <nav aria-label="Primary" className="hidden md:flex md:items-center md:gap-8">
      {NAV_ITEMS.map((item) => (
        <a
          key={item.href}
          href={item.href}
          className="text-[14px] font-medium text-black/50 no-underline transition-colors duration-150 hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black/40"
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
