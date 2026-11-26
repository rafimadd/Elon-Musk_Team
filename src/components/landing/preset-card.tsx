import Link from "next/link";
import type { BuildPreset } from "@/lib/presets";
import { formatIDR } from "@/lib/format";
import { ArrowRight, CheckIcon, ZapIcon } from "@/components/icons";
import { CategoryIcon } from "@/components/category-icon";
import type { Category } from "@/lib/types";

export function PresetCard({
  preset,
  total,
  power,
  parts,
  featured = false,
}: {
  preset: BuildPreset;
  total: number;
  power: number;
  parts: { category: Category; name: string }[];
  featured?: boolean;
}) {
  return (
    <Link
      href={`/builder?preset=${preset.id}`}
      className="card card-spotlight hover-lift group relative flex flex-col overflow-hidden p-5"
      style={{
        borderColor: featured ? `${preset.accent}55` : undefined,
        boxShadow: featured ? `0 30px 80px -50px ${preset.accent}` : undefined,
      }}
    >
      <span
        className="absolute inset-x-0 top-0 h-px opacity-70"
        style={{ background: `linear-gradient(90deg, transparent, ${preset.accent}, transparent)` }}
      />
      {featured && (
        <span
          className="absolute right-4 top-4 rounded-full px-2 py-1 font-mono text-[0.55rem] font-bold uppercase tracking-wider shadow-[0_0_20px_-6px_currentColor]"
          style={{ background: `${preset.accent}18`, color: preset.accent }}
        >
          Best balance
        </span>
      )}
      <div className="flex items-center gap-2">
        <span
          className="h-2 w-2 rounded-full"
          style={{ background: preset.accent, boxShadow: `0 0 12px ${preset.accent}` }}
        />
        <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-white/35">
          {preset.eyebrow}
        </span>
      </div>
      <h3 className="mt-3 font-display text-xl font-semibold">{preset.name}</h3>
      <p className="mt-2 line-clamp-2 text-[0.8rem] leading-relaxed text-white/45">
        {preset.description}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {parts.slice(0, 4).map((part) => (
          <span key={part.category} className="chip">
            <CategoryIcon category={part.category} className="h-3 w-3 text-white/40" />
            {part.name.split(" ").slice(0, 2).join(" ")}
          </span>
        ))}
        {parts.length > 4 && <span className="chip">+{parts.length - 4}</span>}
      </div>

      <div className="mt-4">
        <div className="segmented">
          {Array.from({ length: 8 }).map((_, index) => (
            <span key={index} data-on={index < parts.length} />
          ))}
        </div>
        <p className="mt-1.5 font-mono text-[0.56rem] uppercase tracking-wider text-white/25">
          {parts.length}/8 components · compatibility clear
        </p>
      </div>

      <div className="mt-auto pt-4">
        <div className="flex items-end justify-between border-t border-white/[0.06] pt-4">
          <div>
            <p className="text-[0.62rem] uppercase tracking-wider text-white/30">Build total</p>
            <p className="mt-0.5 font-display text-lg font-bold">{formatIDR(total)}</p>
          </div>
          <div className="text-right">
            <p className="flex items-center justify-end gap-1 text-[0.65rem] text-white/40">
              <ZapIcon className="h-3 w-3 text-amber-300" /> {power}W
            </p>
            <p className="mt-1 flex items-center justify-end gap-1 text-[0.65rem] text-lime/80">
              <CheckIcon className="h-3 w-3" /> {parts.length} components
            </p>
          </div>
        </div>
        <span className="mt-4 inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-white/55 transition group-hover:text-lime">
          Load preset
          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
