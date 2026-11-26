"use client";

import type { Category } from "@/lib/types";
import type { SelectedMap } from "@/lib/compatibility";
import type { BuildResult } from "@/lib/types";
import { CATEGORY_ACCENT, CATEGORY_META, CATEGORY_ORDER } from "@/lib/catalog-meta";
import { formatCompactIDR } from "@/lib/format";
import { cn } from "@/lib/cn";
import { CategoryIcon } from "@/components/category-icon";
import { CheckIcon } from "@/components/icons";

export function CategoryRail({
  selected,
  active,
  result,
  onSelect,
}: {
  selected: SelectedMap;
  active: Category;
  result: BuildResult;
  onSelect: (category: Category) => void;
}) {
  const percent = Math.round(result.progress * 100);

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-white/[0.08] bg-[radial-gradient(circle_at_20%_0%,rgba(201,247,91,0.08),transparent_60%)] p-4">
        <div className="flex items-center gap-3">
          <div className="relative h-14 w-14 shrink-0">
            <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle
                cx="18"
                cy="18"
                r="15.5"
                fill="none"
                stroke="rgba(255,255,255,0.07)"
                strokeWidth="3"
              />
              <circle
                cx="18"
                cy="18"
                r="15.5"
                fill="none"
                stroke="#c9f75b"
                strokeWidth="3"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray={`${percent} ${100 - percent}`}
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-mono text-[0.6rem] font-semibold text-lime">
              {percent}%
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[0.72rem] font-medium text-white/60">Build progress</p>
            <p className="mt-0.5 text-[0.62rem] text-white/30">
              {result.selectedCount} of 8 components
            </p>
            <div className="segmented mt-2">
              {Array.from({ length: 8 }).map((_, index) => (
                <span key={index} data-on={index < result.selectedCount} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <nav aria-label="Component categories" className="space-y-1">
        {CATEGORY_ORDER.map((category, index) => {
          const meta = CATEGORY_META[category];
          const component = selected[category];
          const accent = CATEGORY_ACCENT[category];
          const isActive = active === category;
          return (
            <button
              key={category}
              onClick={() => onSelect(category)}
              className={cn(
                "group relative flex w-full items-center gap-3 overflow-hidden rounded-xl border px-2.5 py-2.5 text-left transition",
                isActive
                  ? "border-white/10 bg-white/[0.06]"
                  : "border-transparent hover:border-white/[0.06] hover:bg-white/[0.03]"
              )}
              aria-current={isActive ? "step" : undefined}
            >
              <span
                className="absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-full transition"
                style={{
                  background: isActive ? accent : "transparent",
                  boxShadow: isActive ? `0 0 10px ${accent}` : undefined,
                }}
              />
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition",
                  isActive ? "border-transparent" : "border-white/[0.07]"
                )}
                style={{
                  background: isActive ? `${accent}18` : "rgba(255,255,255,0.025)",
                  color: isActive ? accent : "rgba(255,255,255,0.35)",
                  boxShadow: isActive ? `0 0 20px -8px ${accent}` : undefined,
                }}
              >
                <CategoryIcon category={category} className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "text-[0.78rem] font-medium",
                      isActive ? "text-white" : "text-white/60"
                    )}
                  >
                    {meta.label}
                  </span>
                  {!meta.required && (
                    <span className="rounded bg-white/[0.05] px-1 py-0.5 text-[0.48rem] uppercase tracking-wider text-white/30">
                      opt
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[0.62rem] text-white/30">
                  {component ? component.name : "Not selected"}
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-1">
                {component ? (
                  <>
                    <CheckIcon className="h-3.5 w-3.5 text-lime" />
                    <span className="font-mono text-[0.58rem] text-white/35">
                      {formatCompactIDR(component.price)}
                    </span>
                  </>
                ) : (
                  <span className="font-mono text-[0.55rem] text-white/15">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
