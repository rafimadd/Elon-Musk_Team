import Link from "next/link";
import { getComponents, getPresets } from "@/lib/db";
import { resolvePreset } from "@/lib/presets";
import type { BuildPreset } from "@/lib/types";
import { evaluate } from "@/lib/compatibility";
import { CATEGORY_ORDER } from "@/lib/catalog-meta";
import { formatCompactIDR, formatDate, formatIDR } from "@/lib/format";
import { HeroShowcase, type ShowcaseBuild } from "@/components/landing/hero-showcase";
import { CategoryGrid } from "@/components/landing/category-grid";
import { PresetCard } from "@/components/landing/preset-card";
import { SiteFooter } from "@/components/site-footer";
import {
  ArrowRight,
  CheckCircleIcon,
  RefreshIcon,
  SaveIcon,
  ShieldIcon,
  SparklesIcon,
  ZapIcon,
} from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [components, allPresets] = await Promise.all([getComponents(), getPresets()]);
  const brands = [...new Set(components.map((component) => component.brand))].sort();

  const categoryStats = CATEGORY_ORDER.map((category) => {
    const list = components.filter((component) => component.category === category);
    return {
      category,
      count: list.length,
      minPrice: Math.min(...list.map((component) => component.price)),
    };
  });

  const showcaseIds = ["budget-1080p", "sweet-spot-1440p", "flagship-4k"];
  const showcasePresets = [
    ...showcaseIds
      .map((id) => allPresets.find((preset) => preset.id === id))
      .filter((preset): preset is BuildPreset => Boolean(preset)),
    ...allPresets.filter((preset) => !showcaseIds.includes(preset.id)),
  ].slice(0, 3);

  const showcaseBuilds: ShowcaseBuild[] = showcasePresets.map((preset) => {
      const selected = resolvePreset(preset, components);
      const result = evaluate(selected);
      return {
        id: preset.id,
        name: preset.name,
        eyebrow: preset.eyebrow,
        total: result.totalPrice,
        power: result.totalPower,
        recommendedPsu: result.recommendedPsu,
        parts: result.selectedCount,
        cpu: (selected.CPU?.name ?? "—").replace(/^(AMD|Intel)\s+/, ""),
        gpu: (selected.GPU?.name ?? "—")
          .replace(/^NVIDIA GeForce\s+/, "")
          .replace(/^AMD Radeon\s+/, ""),
        psu: selected.PSU?.wattage ? `${selected.PSU.wattage}W` : "—",
        compatible: result.isCompatible,
      };
    });

  const presetCards = allPresets.map((preset) => {
    const selected = resolvePreset(preset, components);
    const result = evaluate(selected);
    return {
      preset,
      total: result.totalPrice,
      power: result.totalPower,
      parts: Object.values(selected)
        .filter(Boolean)
        .map((component) => ({ category: component!.category, name: component!.name })),
    };
  });

  const samplePreset =
    presetCards.find(({ preset }) => preset.id === "flagship-4k") ??
    presetCards[presetCards.length - 1];

  const latestUpdate = components
    .map((component) => component.priceUpdatedAt)
    .sort()
    .at(-1);

  const lowestPrice = Math.min(...components.map((component) => component.price));

  return (
    <>
      <section className="relative overflow-hidden pb-16 pt-12 sm:pb-24 sm:pt-20">
        <div className="aurora" />
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-35 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <div className="pointer-events-none absolute -right-40 top-0 h-[500px] w-[500px] rounded-full bg-lime/[0.06] blur-[120px]" />
        <div className="pointer-events-none absolute -left-40 top-40 h-[400px] w-[400px] rounded-full bg-cyan/[0.04] blur-[100px]" />

        <div className="container-page relative">
          <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
            <div className="fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-lime/20 bg-lime/[0.06] px-3 py-1.5 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-lime shadow-[0_0_30px_-10px_rgba(201,247,91,0.5)]">
                <span className="status-dot" />
                Live market prices
                {latestUpdate && (
                  <span className="font-normal tracking-normal text-white/35">
                    · {formatDate(latestUpdate)}
                  </span>
                )}
              </div>

              <h1 className="mt-6 max-w-2xl font-display text-[2.7rem] font-bold leading-[0.98] tracking-[-0.055em] sm:text-6xl xl:text-[4.4rem]">
                Build your <span className="text-shimmer">dream PC</span>.
                <br />
                <span className="text-gradient">Zero</span> compatibility drama.
              </h1>

              <p className="mt-6 max-w-xl text-[0.95rem] leading-relaxed text-white/55 sm:text-base">
                Choose from {components.length} curated components, check sockets and power
                automatically, and watch the total update as you pick. All in one workspace.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/builder"
                  className="btn btn-primary btn-lg shadow-[0_16px_50px_-18px_rgba(201,247,91,0.8)]"
                >
                  Start Building
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="#preset" className="btn btn-ghost btn-lg backdrop-blur">
                  <SparklesIcon className="h-4 w-4 text-lime" />
                  View presets
                </Link>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.68rem] text-white/35">
                {["Free to use", "No sign-up to start", `${components.length} parts ready`].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <CheckCircleIcon className="h-3 w-3 text-lime/70" />
                    {item}
                  </span>
                ))}
              </div>

              <div className="mt-10 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 border-t border-white/[0.07] pt-6 sm:grid-cols-4">
                <Stat value={`${components.length}`} label="Components" accent="#c9f75b" />
                <Stat value="8" label="Categories" accent="#64d8ff" />
                <Stat value="Automatic" label="Compatibility" accent="#b79cff" />
                <Stat value={formatCompactIDR(lowestPrice)} label="Lowest price" accent="#ffb84d" />
              </div>
            </div>

            <div className="fade-up [animation-delay:120ms]">
              <HeroShowcase builds={showcaseBuilds} />
            </div>
          </div>
        </div>
      </section>

      <div className="marquee overflow-hidden border-y border-white/[0.06] bg-white/[0.012] py-4">
        <div className="marquee-track gap-10">
          {[...brands, ...brands].map((brand, index) => (
            <span
              key={`${brand}-${index}`}
              className="flex items-center gap-10 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-white/25"
            >
              {brand}
              <span className="h-1 w-1 rounded-full bg-lime/30" />
            </span>
          ))}
        </div>
      </div>

      <section className="container-page py-16 sm:py-24">
        <div className="mb-8 max-w-2xl">
          <p className="eyebrow">
            <span className="h-px w-6 bg-lime/60" />
            Why Rakitin
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
            Everything that usually goes wrong,{" "}
            <span className="text-gradient">handled.</span>
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/45">
            No spreadsheets, no guesswork, no surprise incompatibilities. Just a clean workspace
            that checks the details while you choose.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: ShieldIcon,
              title: "Compatibility check",
              text: "CPU socket, RAM type, case form factor, GPU length, and PSU wattage are checked automatically.",
              accent: "#c9f75b",
            },
            {
              icon: RefreshIcon,
              title: "Live market prices",
              text: "Prices come from the median of current market listings. Refresh them anytime from the builder.",
              accent: "#64d8ff",
            },
            {
              icon: ZapIcon,
              title: "Power estimate",
              text: "Total power draw and a recommended PSU wattage are calculated from your selected components.",
              accent: "#ffb84d",
            },
            {
              icon: SaveIcon,
              title: "Save & continue",
              text: "Name your build, save it to your account, and reopen it anytime to edit or buy.",
              accent: "#b79cff",
            },
          ].map((item, index) => (
            <div
              key={item.title}
              className="card card-spotlight hover-lift group relative overflow-hidden p-5"
            >
              <div
                className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-0 blur-2xl transition duration-500 group-hover:opacity-40"
                style={{ background: item.accent }}
              />
              <div className="flex items-start justify-between">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                  style={{
                    borderColor: `${item.accent}2e`,
                    background: `${item.accent}10`,
                    color: item.accent,
                  }}
                >
                  <item.icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-[0.6rem] text-white/15">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-4 text-[0.95rem] font-semibold">{item.title}</h3>
              <p className="mt-2 text-[0.78rem] leading-relaxed text-white/45">{item.text}</p>
              <span
                className="absolute bottom-0 left-5 right-5 h-px scale-x-0 transition duration-300 group-hover:scale-x-100"
                style={{ background: `linear-gradient(90deg, transparent, ${item.accent}66, transparent)` }}
              />
            </div>
          ))}
        </div>
      </section>

      <section id="kategori" className="container-page relative scroll-mt-24 pb-16 sm:pb-24">
        <div className="pointer-events-none absolute -left-32 top-10 h-64 w-64 rounded-full bg-cyan/[0.04] blur-[100px]" />
        <div className="relative mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">
              <span className="h-px w-6 bg-lime/60" />
              Catalog
            </p>
            <h2 className="mt-3 max-w-xl font-display text-3xl font-bold sm:text-4xl">
              Eight categories. <span className="text-gradient">One complete build.</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/45">
              From processors to coolers, everything you need is here. Every component has clear
              specs and the latest market price.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span className="chip chip-lime">
              <SparklesIcon className="h-3 w-3" /> {components.length} parts · updated live
            </span>
            <Link href="/builder" className="btn btn-ghost btn-sm">
              Open the full catalog <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
        <CategoryGrid categories={categoryStats} />
      </section>

      <section
        id="preset"
        className="relative scroll-mt-24 overflow-hidden border-y border-white/[0.06] bg-white/[0.012] py-16 sm:py-24"
      >
        <div className="aurora opacity-50" />
        <div className="container-page relative">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">
                <span className="h-px w-6 bg-lime/60" />
                Curated presets
              </p>
              <h2 className="mt-3 max-w-xl font-display text-3xl font-bold sm:text-4xl">
                Start from a <span className="text-gradient">proven point.</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/45">
                Every preset passes the compatibility check. Load one into the builder, then
                adjust components to your taste and budget.
              </p>
            </div>
            <span className="chip chip-lime self-start">
              <CheckCircleIcon className="h-3.5 w-3.5" /> All compatible
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {presetCards.map(({ preset, total, power, parts }, index) => (
              <PresetCard
                key={preset.id}
                preset={preset}
                total={total}
                power={power}
                parts={parts}
                featured={
                  preset.id === "sweet-spot-1440p" ||
                  (index === 0 &&
                    !allPresets.some((item) => item.id === "sweet-spot-1440p"))
                }
              />
            ))}
          </div>
        </div>
      </section>

      <section id="cara-kerja" className="container-page scroll-mt-24 py-16 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div>
            <p className="eyebrow">How it works</p>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
              Three steps, no spreadsheet.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/45">
              We handle the technical details that usually break a PC build: sockets, RAM, case
              size, and power. You focus on choosing; we check the rest.
            </p>
            <div className="mt-8 space-y-5">
              {[
                {
                  number: "01",
                  title: "Choose components",
                  text: "Filter by category, compare specs, and see market prices on each component card.",
                },
                {
                  number: "02",
                  title: "Automatic checks",
                  text: "The summary panel flags errors and warnings as your build changes.",
                },
                {
                  number: "03",
                  title: "Save your build",
                  text: "Name it, save it to your account, and continue anytime from My Builds.",
                },
              ].map((step, index) => (
                <div key={step.number} className="relative flex gap-4">
                  <div className="flex flex-col items-center">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-lime/25 bg-lime/[0.08] font-mono text-[0.6rem] font-semibold text-lime shadow-[0_0_18px_-6px_rgba(201,247,91,0.6)]">
                      {step.number}
                    </span>
                    {index < 2 && (
                      <span className="mt-2 h-full w-px bg-gradient-to-b from-lime/25 to-transparent" />
                    )}
                  </div>
                  <div className="pb-1">
                    <h3 className="text-sm font-semibold">{step.title}</h3>
                    <p className="mt-1 max-w-sm text-[0.8rem] leading-relaxed text-white/45">
                      {step.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="animated-border scanline relative overflow-hidden rounded-[1.5rem] p-5 sm:p-6">
            <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-lime/[0.09] blur-3xl" />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                  <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                  <span className="h-1.5 w-1.5 rounded-full bg-lime/70" />
                </div>
                <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-white/40">
                  compatibility_check
                </span>
              </div>
              <span className="chip chip-lime">
                <span className="status-dot h-1.5 w-1.5" /> Passed
              </span>
            </div>
            <div className="relative mt-5 space-y-2.5">
              {[
                ["CPU socket ↔ Motherboard", "AM5 compatible"],
                ["RAM type ↔ Motherboard", "DDR5 compatible"],
                ["Motherboard ↔ Case", "ATX supported"],
                ["GPU length ↔ Case", "330mm / 400mm"],
                ["Total power ↔ PSU", "561W / 1200W"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3 transition hover:border-lime/15 hover:bg-lime/[0.03]"
                >
                  <span className="flex items-center gap-2 text-[0.76rem] text-white/55">
                    <CheckCircleIcon className="h-3.5 w-3.5 text-lime transition group-hover:scale-110" />
                    {label}
                  </span>
                  <span className="font-mono text-[0.68rem] text-white/70">{value}</span>
                </div>
              ))}
            </div>
            <div className="relative mt-5 flex items-center justify-between overflow-hidden rounded-xl border border-lime/15 bg-lime/[0.06] px-4 py-3">
              <span className="text-xs text-white/60">Estimated total</span>
              <span className="font-display text-lg font-bold text-lime drop-shadow-[0_0_12px_rgba(201,247,91,0.35)]">
                {formatIDR(samplePreset?.total ?? 0)}
              </span>
            </div>
            <p className="relative mt-3 text-center text-[0.65rem] text-white/30">
              Sample check for the {samplePreset?.preset.name ?? "Flagship 4K"} preset
            </p>
          </div>
        </div>
      </section>

      <section className="container-page pb-20">
        <div className="relative overflow-hidden rounded-[2rem] border border-lime/20 bg-[linear-gradient(110deg,rgba(201,247,91,0.12),rgba(201,247,91,0.03)_45%,rgba(100,216,255,0.06))] px-6 py-10 shadow-[0_40px_120px_-60px_rgba(201,247,91,0.35)] sm:px-10 sm:py-12">
          <div className="aurora opacity-70" />
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-20" />
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border border-lime/10" />
          <div className="pointer-events-none absolute -bottom-16 right-24 h-48 w-48 rounded-full border border-cyan/10" />
          <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-lime/70">
                Ready to start?
              </p>
              <h2 className="mt-3 max-w-xl font-display text-3xl font-bold sm:text-4xl">
                Your next build starts with <span className="text-gradient">one component.</span>
              </h2>
              <p className="mt-2 max-w-lg text-sm text-white/50">
                Free, no credit card required. Sign in if you want to save builds.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.66rem] text-white/40">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircleIcon className="h-3 w-3 text-lime/70" /> {components.length} components
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircleIcon className="h-3 w-3 text-lime/70" /> {allPresets.length} presets
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircleIcon className="h-3 w-3 text-lime/70" /> Zero compatibility surprises
                </span>
              </div>
            </div>
            <Link
              href="/builder"
              className="btn btn-primary btn-lg shrink-0 shadow-[0_18px_50px_-18px_rgba(201,247,91,0.9)]"
            >
              Open builder <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}

function Stat({
  value,
  label,
  accent,
}: {
  value: string;
  label: string;
  accent?: string;
}) {
  return (
    <div>
      <p className="font-display text-lg font-bold" style={{ color: accent ?? "rgba(255,255,255,0.9)" }}>
        {value}
      </p>
      <p className="mt-0.5 text-[0.65rem] uppercase tracking-wider text-white/35">{label}</p>
    </div>
  );
}
