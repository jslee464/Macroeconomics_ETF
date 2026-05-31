import Link from "next/link";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/etfs", label: "ETFs for Industry" },
  { href: "/sector-heatmap", label: "Sector Heatmap" },
  { href: "/regime", label: "Regime" },
  { href: "/about", label: "About" },
  { href: "/guide", label: "Guide" },
  { href: "/privacy", label: "Privacy" },
  { href: "/disclaimer", label: "Disclaimer" },
];

export function Nav() {
  return (
    <header className="border-b border-slate-800 bg-slate-950/90">
      <nav className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 sm:flex-row sm:items-end sm:justify-between lg:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">
            macro-sector-dashboard
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-50">
            Macro & Sector ETF Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md border border-slate-700 px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-cyan-400 hover:text-cyan-200"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
