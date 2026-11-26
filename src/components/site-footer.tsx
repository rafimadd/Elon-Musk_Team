import Link from "next/link";
import { Logo } from "./logo";
import { ArrowUpRight } from "./icons";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "PC Builder", href: "/builder" },
      { label: "Build presets", href: "/#preset" },
      { label: "Component categories", href: "/#kategori" },
      { label: "My builds", href: "/builds" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Market prices", href: "/builder" },
      { label: "Compatibility guide", href: "/#cara-kerja" },
      { label: "Sign in", href: "/login" },
      { label: "Sign up", href: "/register" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.07] bg-[#060708]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime/40 to-transparent" />
      <div className="pointer-events-none absolute -bottom-24 left-1/2 h-64 w-[700px] -translate-x-1/2 rounded-full bg-lime/[0.035] blur-[100px]" />
      <div className="container-page relative py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link href="/" aria-label="Rakitin home">
              <Logo />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/50">
              An honest PC building workspace: compatibility checked, power calculated, and
              market prices shown as they are.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[0.68rem] text-white/45">
              <span className="status-dot" />
              Market prices updated from Tokopedia listings
            </p>
          </div>
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-white/35">
                {column.title}
              </p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1 text-sm text-white/55 transition hover:text-lime"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3 w-3 opacity-0 transition group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-white/[0.06] pt-6 text-[0.72rem] text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Rakitin. Built for builders.</p>
          <p>
            Prices are the median of market listings and may vary by store. Always confirm stock
            before buying.
          </p>
        </div>
        <p className="watermark pointer-events-none mt-10 select-none text-center text-[16vw] leading-none md:text-[11rem]">
          RAKITIN
        </p>
      </div>
    </footer>
  );
}
