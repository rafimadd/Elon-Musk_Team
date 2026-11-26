import Link from "next/link";
import type { Category } from "@/lib/types";
import { CATEGORY_ACCENT, CATEGORY_META } from "@/lib/catalog-meta";
import { formatCompactIDR } from "@/lib/format";
import { CategoryIcon } from "@/components/category-icon";
import { ArrowUpRight } from "@/components/icons";

export function CategoryGrid({
  categories,
}: {
  categories: { category: Category; count: number; minPrice: number }[];
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {categories.map(({ category, count, minPrice }, index) => {
        const meta = CATEGORY_META[category];
        const accent = CATEGORY_ACCENT[category];
        return (
          <Link
            key={category}
            href={`/builder?category=${category}`}
            className="card card-spotlight hover-lift group relative overflow-hidden p-5"
          >
            <div
              className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-0 blur-2xl transition duration-500 group-hover:opacity-40"
              style={{ background: accent }}
            />
            <span
              className="pointer-events-none absolute -right-1 top-3 font-display text-5xl font-bold leading-none opacity-[0.045] transition duration-300 group-hover:opacity-[0.09]"
              style={{ color: accent }}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="relative flex items-start justify-between">
              <span
                className="flex h-11 w-11 items-center justify-center rounded-2xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition duration-300 group-hover:scale-105"
                style={{
                  borderColor: `${accent}33`,
                  background: `${accent}12`,
                  color: accent,
                  boxShadow: `0 0 24px -10px ${accent}66`,
                }}
              >
                <CategoryIcon category={category} className="h-5 w-5" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-white/20 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white/70" />
            </div>
            <h3 className="relative mt-5 font-display text-lg font-semibold">{meta.label}</h3>
            <p className="relative mt-1 text-[0.78rem] leading-relaxed text-white/45">{meta.blurb}</p>
            <div className="relative mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
              <span className="font-mono text-[0.62rem] uppercase tracking-wider text-white/30">
                {count} options
              </span>
              <span className="text-[0.7rem] text-white/50">
                from{" "}
                <span className="font-medium text-white/80">{formatCompactIDR(minPrice)}</span>
              </span>
            </div>
            <span
              className="absolute bottom-0 left-5 right-5 h-px origin-left scale-x-0 transition duration-300 group-hover:scale-x-100"
              style={{ background: `linear-gradient(90deg, transparent, ${accent}88, transparent)` }}
            />
          </Link>
        );
      })}
    </div>
  );
}
