"use client";

import { useState } from "react";
import type { BuildResult, Category, PublicUser } from "@/lib/types";
import type { SelectedMap } from "@/lib/compatibility";
import {
  CATEGORY_ACCENT,
  CATEGORY_META,
  CATEGORY_ORDER,
} from "@/lib/catalog-meta";
import { formatCompactIDR, formatIDR } from "@/lib/format";
import { cn } from "@/lib/cn";
import { AnimatedPrice } from "@/components/ui/number-flow";
import { TimeAgo } from "@/components/ui/time-ago";
import { CategoryIcon } from "@/components/category-icon";
import {
  AlertIcon,
  ArrowRight,
  CheckCircleIcon,
  ChevronDownIcon,
  CubeIcon,
  InfoIcon,
  LoaderIcon,
  RefreshIcon,
  SaveIcon,
  TrashIcon,
  WandIcon,
  ZapIcon,
} from "@/components/icons";

export function SummaryPanel({
  selected,
  result,
  buildName,
  user,
  isSaved,
  refreshing,
  onRefresh,
  onSave,
  onView3D,
  onAuto,
  onReset,
  onOpenCategory,
  onRemove,
}: {
  selected: SelectedMap;
  result: BuildResult;
  buildName: string;
  user: PublicUser | null;
  isSaved: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onSave: () => void;
  onView3D: () => void;
  onAuto: () => void;
  onReset: () => void;
  onOpenCategory: (category: Category) => void;
  onRemove: (category: Category) => void;
}) {
  const [showAllIssues, setShowAllIssues] = useState(false);
  const selectedValues = Object.values(selected).filter(Boolean);
  const latestUpdate = selectedValues
    .map((component) => component!.priceUpdatedAt)
    .sort()
    .at(-1);
  const psu = selected.PSU;
  const psuWatt = psu?.wattage ?? 0;
  const powerRatio = psuWatt > 0 ? Math.min(100, (result.totalPower / psuWatt) * 100) : 0;
  const powerTone =
    psuWatt > 0 && result.totalPower > psuWatt
      ? "red"
      : psuWatt > 0 && psuWatt < result.recommendedPsu
        ? "amber"
        : "lime";

  const errors = result.issues.filter((issue) => issue.level === "error");
  const warnings = result.issues.filter((issue) => issue.level === "warning");
  const issues = result.issues;
  const shownIssues = showAllIssues ? issues : issues.slice(0, 3);

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-lime/15 bg-[radial-gradient(circle_at_20%_0%,rgba(201,247,91,0.1),transparent_60%)] p-4 shadow-[0_24px_60px_-44px_rgba(201,247,91,0.55)]">
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime/50 to-transparent" />
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-white/30">
              Build summary
            </p>
            <div className="mt-1.5 flex items-center gap-1.5">
              <h2 className="truncate font-display text-base font-semibold">{buildName}</h2>
              {isSaved && (
                <span className="shrink-0 rounded-full bg-lime/10 px-1.5 py-0.5 text-[0.52rem] font-medium text-lime">
                  saved
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onRefresh}
            disabled={refreshing || result.selectedCount === 0}
            className="btn btn-ghost btn-icon h-8 w-8 shrink-0"
            aria-label="Refresh market prices for selected components"
            title="Refresh market prices"
          >
            {refreshing ? (
              <LoaderIcon className="h-3.5 w-3.5" />
            ) : (
              <RefreshIcon className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        <div className="mt-4 flex items-end justify-between gap-2">
          <AnimatedPrice
            value={result.totalPrice}
            className="font-display text-[1.85rem] font-bold leading-none tracking-tight drop-shadow-[0_0_20px_rgba(201,247,91,0.2)]"
          />
          <span className="mb-0.5 text-[0.62rem] text-white/30">total</span>
        </div>

        <div className="segmented mt-3">
          {Array.from({ length: 8 }).map((_, index) => (
            <span key={index} data-on={index < result.selectedCount} />
          ))}
        </div>

        <div className="mt-2 flex items-center gap-1.5 text-[0.6rem] text-white/30">
          <span className="status-dot h-1.5 w-1.5" />
          Market prices · <TimeAgo iso={latestUpdate} />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-2.5 py-2">
            <p className="flex items-center gap-1 text-[0.55rem] uppercase tracking-wider text-white/30">
              <ZapIcon className="h-3 w-3 text-amber-300" /> Power
            </p>
            <p className="mt-1 font-display text-sm font-semibold">{result.totalPower}W</p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-2.5 py-2">
            <p className="text-[0.55rem] uppercase tracking-wider text-white/30">PSU recommendation</p>
            <p className="mt-1 font-display text-sm font-semibold">{result.recommendedPsu}W</p>
          </div>
        </div>
      </div>

      {result.selectedCount === 8 && (
        <button
          onClick={onView3D}
          className="group relative w-full overflow-hidden rounded-2xl border border-lime/25 bg-[linear-gradient(120deg,rgba(201,247,91,0.16),rgba(100,216,255,0.08)_55%,rgba(183,156,255,0.1))] p-4 text-left transition hover:border-lime/40 hover:shadow-[0_24px_60px_-30px_rgba(201,247,91,0.55)]"
        >
          <span className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-lime/20 blur-2xl transition group-hover:bg-lime/30" />
          <span className="relative flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-lime/30 bg-lime/15 text-lime shadow-[0_0_22px_-8px_rgba(201,247,91,0.8)]">
              <CubeIcon className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-mono text-[0.52rem] uppercase tracking-[0.16em] text-lime/80">
                Build complete
              </span>
              <span className="block font-display text-sm font-semibold">
                See your PC in 3D
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-lime transition group-hover:translate-x-0.5" />
          </span>
          <span className="relative mt-2 block text-[0.62rem] leading-relaxed text-white/45">
            Rotate, zoom, and explode the build to check every part.
          </span>
        </button>
      )}

      <div className="rounded-2xl border border-white/[0.08] bg-[#0e1115] p-4">
        <div className="mb-2.5 flex items-center justify-between">
          <p className="text-[0.72rem] font-medium text-white/60">Components</p>
          <span className="font-mono text-[0.58rem] text-white/25">
            {result.selectedCount}/8
          </span>
        </div>
        <div className="space-y-1">
          {CATEGORY_ORDER.map((category) => {
            const component = selected[category];
            const meta = CATEGORY_META[category];
            const accent = CATEGORY_ACCENT[category];
            return (
              <div
                key={category}
                className="group flex items-center gap-2 rounded-lg px-1.5 py-1.5 transition hover:bg-white/[0.03]"
              >
                <button
                  onClick={() => onOpenCategory(category)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <span
                    className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/[0.06] bg-white/[0.02]"
                    style={{ color: component ? accent : "rgba(255,255,255,0.25)" }}
                  >
                    <CategoryIcon category={category} className="h-3 w-3" />
                    {component && (
                      <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_6px_rgba(201,247,91,0.9)]" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.62rem] text-white/35">{meta.short}</span>
                    <span
                      className={cn(
                        "block truncate text-[0.7rem]",
                        component ? "font-medium text-white/80" : "text-white/25"
                      )}
                    >
                      {component ? component.name : "Select a component"}
                    </span>
                  </span>
                  {component && (
                    <span className="shrink-0 font-mono text-[0.58rem] text-white/40">
                      {formatCompactIDR(component.price)}
                    </span>
                  )}
                </button>
                {component && (
                  <button
                    onClick={() => onRemove(category)}
                    className="hidden h-5 w-5 shrink-0 items-center justify-center rounded text-white/25 transition hover:bg-white/10 hover:text-red-300 group-hover:flex"
                    aria-label={`Remove ${meta.label}`}
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-[#0e1115] p-4">
        <div className="flex items-center justify-between">
          <p className="text-[0.72rem] font-medium text-white/60">Power & PSU</p>
          <span
            className={cn(
              "font-mono text-[0.6rem]",
              powerTone === "red"
                ? "text-red-300"
                : powerTone === "amber"
                  ? "text-amber-300"
                  : "text-lime"
            )}
          >
            {result.totalPower}W / {psuWatt ? `${psuWatt}W` : "—"}
          </span>
        </div>
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              powerTone === "red"
                ? "bg-red-400"
                : powerTone === "amber"
                  ? "bg-amber-300"
                  : "bg-lime"
            )}
            style={{ width: `${Math.max(3, powerRatio)}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-[0.58rem] text-white/30">
          <span>{psu ? psu.name : "PSU not selected"}</span>
          <span>needs ~{result.recommendedPsu}W</span>
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-[#0e1115] p-4">
        <div className="flex items-center justify-between">
          <p className="text-[0.72rem] font-medium text-white/60">Compatibility</p>
          {errors.length === 0 && warnings.length === 0 && result.selectedCount > 0 ? (
            <span className="chip chip-lime !px-2 !py-0.5 !text-[0.55rem]">
              <CheckCircleIcon className="h-3 w-3" /> clear
            </span>
          ) : (
            <span className="font-mono text-[0.58rem] text-white/30">
              {errors.length} errors · {warnings.length} warnings
            </span>
          )}
        </div>

        <div className="mt-3 space-y-2">
          {shownIssues.map((issue, index) => {
            const Icon =
              issue.level === "error"
                ? AlertIcon
                : issue.level === "warning"
                  ? AlertIcon
                  : InfoIcon;
            return (
              <div
                key={`${issue.title}-${index}`}
                className={cn(
                  "flex items-start gap-2 rounded-xl border px-2.5 py-2 text-[0.66rem] leading-relaxed",
                  issue.level === "error" && "border-red-400/15 bg-red-400/[0.05] text-red-200/80",
                  issue.level === "warning" &&
                    "border-amber-300/15 bg-amber-300/[0.05] text-amber-200/80",
                  issue.level === "info" && "border-white/[0.06] bg-white/[0.02] text-white/45"
                )}
              >
                <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  <span className="font-medium">{issue.title}.</span> {issue.detail}
                </span>
              </div>
            );
          })}
          {issues.length > 3 && (
            <button
              onClick={() => setShowAllIssues((value) => !value)}
              className="flex w-full items-center justify-center gap-1 rounded-lg py-1 text-[0.62rem] text-white/35 transition hover:text-white/70"
            >
              {showAllIssues ? "Hide" : `Show ${issues.length - 3} more`}
              <ChevronDownIcon
                className={cn("h-3 w-3 transition", showAllIssues && "rotate-180")}
              />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <button
          onClick={onSave}
          className="btn btn-primary w-full shadow-[0_14px_40px_-16px_rgba(201,247,91,0.8)]"
          disabled={result.selectedCount === 0}
        >
          <SaveIcon className="h-4 w-4" />
          {!user ? "Sign in to save" : isSaved ? "Save a copy" : "Save Build"}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={onAuto} className="btn btn-ghost btn-sm">
            <WandIcon className="h-3.5 w-3.5 text-lime" /> Auto build
          </button>
          <button onClick={onReset} className="btn btn-ghost btn-sm" disabled={result.selectedCount === 0}>
            <TrashIcon className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>

      <p className="px-1 text-center text-[0.58rem] leading-relaxed text-white/25">
        Total {formatIDR(result.totalPrice)}. Market prices can change at any time.
      </p>
    </div>
  );
}
