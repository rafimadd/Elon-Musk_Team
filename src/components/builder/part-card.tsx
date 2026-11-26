"use client";

import type { PcComponent } from "@/lib/types";
import { specSummary } from "@/lib/catalog-meta";
import { formatIDR, pctChange } from "@/lib/format";
import { cn } from "@/lib/cn";
import {
  AlertIcon,
  CheckIcon,
  MinusIcon,
  TrendDownIcon,
  TrendUpIcon,
} from "@/components/icons";
import { CategoryIcon } from "@/components/category-icon";

export function PartCard({
  component,
  selected,
  warning,
  onSelect,
  onRemove,
}: {
  component: PcComponent;
  selected: boolean;
  warning: string | null;
  onSelect: () => void;
  onRemove: () => void;
}) {
  const history = component.priceHistory ?? [];
  const previous = history.length >= 2 ? history[history.length - 2].price : undefined;
  const delta = pctChange(component.price, previous);
  const historyPrices = history.slice(-8).map((entry) => entry.price);
  const specs = specSummary(component)
    .split(" · ")
    .filter(Boolean);

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border bg-[linear-gradient(180deg,rgba(255,255,255,0.035),rgba(255,255,255,0.012))] p-4 transition duration-200",
        selected
          ? "border-lime/45 bg-[radial-gradient(circle_at_20%_0%,rgba(201,247,91,0.12),transparent_60%)] shadow-[0_0_0_1px_rgba(201,247,91,0.1),0_24px_60px_-34px_rgba(201,247,91,0.45)]"
          : "border-white/[0.08] hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.035] hover:shadow-[0_24px_60px_-40px_rgba(0,0,0,0.9)]",
        warning && !selected && "border-amber-300/20"
      )}
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime/60 to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
      {selected && (
        <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-lime text-ink shadow-lg">
          <CheckIcon className="h-3.5 w-3.5" />
        </span>
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border",
              selected
                ? "border-lime/30 bg-lime/10 text-lime"
                : "border-white/10 bg-white/[0.03] text-white/45"
            )}
          >
            <CategoryIcon category={component.category} className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[0.65rem] font-medium uppercase tracking-[0.12em] text-white/35">
              {component.brand}
            </p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="text-[0.62rem] text-white/30">{component.stock} in stock</span>
              {component.stock <= 3 && (
                <span className="rounded bg-amber-300/10 px-1 py-0.5 text-[0.52rem] font-medium text-amber-300">
                  low
                </span>
              )}
            </div>
          </div>
        </div>
        <span className="font-mono text-[0.52rem] uppercase tracking-wider text-white/20">
          {component.category === "MOTHERBOARD" ? "MB" : component.category}
        </span>
      </div>

      <h3 className="mt-3 line-clamp-2 min-h-[2.6rem] text-[0.92rem] font-semibold leading-snug tracking-tight">
        {component.name}
      </h3>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {specs.slice(0, 3).map((spec) => (
          <span key={spec} className="chip">
            {spec}
          </span>
        ))}
      </div>

      <p className="mt-3 line-clamp-2 text-[0.72rem] leading-relaxed text-white/35">
        {component.description}
      </p>

      {warning && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300/15 bg-amber-300/[0.055] px-2.5 py-2 text-[0.68rem] leading-relaxed text-amber-200/80">
          <AlertIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{warning}</span>
        </div>
      )}

      <div className="mt-auto flex items-end justify-between gap-3 pt-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-display text-lg font-bold tracking-tight">
              {formatIDR(component.price)}
            </p>
            <Sparkline values={historyPrices} rising={delta !== null && delta > 0} />
          </div>
          <div className="mt-1 flex items-center gap-1 text-[0.62rem]">
            {delta === null ? (
              <span className="text-white/30">Market price</span>
            ) : Math.abs(delta) < 0.05 ? (
              <span className="flex items-center gap-1 text-white/35">
                <MinusIcon className="h-3 w-3" /> stable
              </span>
            ) : delta > 0 ? (
              <span className="flex items-center gap-1 text-red-300/80">
                <TrendUpIcon className="h-3 w-3" /> {delta.toFixed(1)}% up
              </span>
            ) : (
              <span className="flex items-center gap-1 text-lime/80">
                <TrendDownIcon className="h-3 w-3" /> {Math.abs(delta).toFixed(1)}% down
              </span>
            )}
          </div>
        </div>

        <button
          onClick={selected ? onRemove : onSelect}
          className={cn(
            "btn btn-sm shrink-0",
            selected
              ? "border-lime/30 bg-lime/10 text-lime hover:bg-lime/15"
              : warning
                ? "btn-ghost"
                : "btn-primary shadow-[0_10px_30px_-14px_rgba(201,247,91,0.8)]"
          )}
          aria-label={selected ? `Remove ${component.name}` : `Select ${component.name}`}
          title={selected ? "Click to remove" : "Select component"}
        >
          {selected ? (
            <>
              <CheckIcon className="h-3.5 w-3.5" /> Installed
            </>
          ) : (
            "Select"
          )}
        </button>
      </div>
    </article>
  );
}

function Sparkline({ values, rising }: { values: number[]; rising: boolean }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100;
      const y = 26 - ((value - min) / range) * 22;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg
      viewBox="0 0 100 30"
      className={cn("h-5 w-14 shrink-0", rising ? "text-red-300/50" : "text-lime/50")}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
