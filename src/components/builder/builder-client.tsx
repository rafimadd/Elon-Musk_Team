"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import type {
  BuildPreset,
  Category,
  PcComponent,
  PriceRefreshResult,
  PublicUser,
} from "@/lib/types";
import {
  CATEGORY_ACCENT,
  CATEGORY_META,
  CATEGORY_ORDER,
} from "@/lib/catalog-meta";
import { autoBuild, evaluate, quickCheck, type SelectedMap } from "@/lib/compatibility";
import { resolvePreset } from "@/lib/presets";
import { formatIDR } from "@/lib/format";
import { cn } from "@/lib/cn";
import { CategoryRail } from "./category-rail";
import { PartCard } from "./part-card";
import { SummaryPanel } from "./summary-panel";
import { SaveBuildModal } from "./save-modal";
import { CategoryIcon } from "@/components/category-icon";
import { ToastViewport, useToasts } from "@/components/ui/toast";
import { useConfirm } from "@/components/ui/confirm";
import {
  AlertIcon,
  ArrowRight,
  CheckIcon,
  CloseIcon,
  CubeIcon,
  LoaderIcon,
  RefreshIcon,
  SearchIcon,
  SlidersIcon,
  SparklesIcon,
} from "@/components/icons";

const Build3D = dynamic(
  () => import("./build-3d").then((module) => module.Build3D),
  { ssr: false }
);

const DRAFT_KEY = "rakitin:draft:v1";

type SortMode = "recommended" | "price-asc" | "price-desc" | "name";

export function BuilderClient({
  initialComponents,
  initialPresets,
  initialSelectedIds,
  initialCategory,
  initialBuildName,
  initialPresetId,
  initialSavedSignature,
  user,
}: {
  initialComponents: PcComponent[];
  initialPresets: BuildPreset[];
  initialSelectedIds: Partial<Record<Category, string>>;
  initialCategory: Category;
  initialBuildName: string;
  initialPresetId: string | null;
  initialSavedSignature: string;
  user: PublicUser | null;
}) {
  const [components, setComponents] = useState(initialComponents);
  const [selectedIds, setSelectedIds] =
    useState<Partial<Record<Category, string>>>(initialSelectedIds);
  const [activeCategory, setActiveCategory] = useState<Category>(initialCategory);
  const [buildName, setBuildName] = useState(initialBuildName || "New Build");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortMode>("recommended");
  const [hideIncompatible, setHideIncompatible] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [loadedPresetId, setLoadedPresetId] = useState<string | null>(initialPresetId);
  const [savedSignature, setSavedSignature] = useState(initialSavedSignature);
  const [ready, setReady] = useState(false);
  const [hasServerInitial] = useState(
    () =>
      Object.keys(initialSelectedIds).length > 0 ||
      Boolean(initialPresetId) ||
      (initialBuildName && initialBuildName !== "New Build")
  );
  const { toasts, push, dismiss } = useToasts();
  const { confirm, dialog } = useConfirm();

  const byId = useMemo(() => new Map(components.map((component) => [component.id, component])), [
    components,
  ]);

  const selected = useMemo(() => {
    const map: SelectedMap = {};
    for (const category of CATEGORY_ORDER) {
      const id = selectedIds[category];
      if (!id) continue;
      const component = byId.get(id);
      if (component) map[category] = component;
    }
    return map;
  }, [selectedIds, byId]);

  const result = useMemo(() => evaluate(selected), [selected]);

  const signature = useMemo(
    () =>
      `${CATEGORY_ORDER.map((category) => `${category}:${selectedIds[category] ?? ""}`).join("|")}::${buildName.trim()}`,
    [selectedIds, buildName]
  );
  const isSaved = Boolean(savedSignature) && savedSignature === signature && result.selectedCount > 0;
  const [view3DOpen, setView3DOpen] = useState(false);
  const previousSelectedCount = useRef(result.selectedCount);

  useEffect(() => {
    const previous = previousSelectedCount.current;
    previousSelectedCount.current = result.selectedCount;
    if (previous < 8 && result.selectedCount === 8) {
      const timer = window.setTimeout(() => setView3DOpen(true), 650);
      return () => window.clearTimeout(timer);
    }
  }, [result.selectedCount]);

  const checks = useMemo(() => {
    const map = new Map<string, string | null>();
    for (const component of components) map.set(component.id, quickCheck(component, selected));
    return map;
  }, [components, selected]);

  const activeMeta = CATEGORY_META[activeCategory];
  const activeSelected = selected[activeCategory];

  const filtered = useMemo(() => {
    let list = components.filter((component) => component.category === activeCategory);
    if (search.trim()) {
      const query = search.trim().toLowerCase();
      list = list.filter((component) =>
        `${component.name} ${component.brand} ${component.capacity ?? ""}`
          .toLowerCase()
          .includes(query)
      );
    }
    if (hideIncompatible) {
      list = list.filter(
        (component) => !checks.get(component.id) || selectedIds[component.category] === component.id
      );
    }
    return [...list].sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "name") return a.name.localeCompare(b.name);
      const aWarning = checks.get(a.id) ? 1 : 0;
      const bWarning = checks.get(b.id) ? 1 : 0;
      if (aWarning !== bWarning) return aWarning - bWarning;
      return a.price - b.price;
    });
  }, [components, activeCategory, search, hideIncompatible, checks, selectedIds, sort]);

  useEffect(() => {
    if (hasServerInitial) {
      setReady(true);
      return;
    }
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw) as {
          selectedIds?: Partial<Record<Category, string>>;
          buildName?: string;
          activeCategory?: Category;
        };
        const validIds: Partial<Record<Category, string>> = {};
        for (const category of CATEGORY_ORDER) {
          const id = draft.selectedIds?.[category];
          if (id && byId.has(id)) validIds[category] = id;
        }
        if (Object.keys(validIds).length > 0) {
          setSelectedIds(validIds);
          if (draft.buildName) setBuildName(draft.buildName);
          if (draft.activeCategory && CATEGORY_ORDER.includes(draft.activeCategory)) {
            setActiveCategory(draft.activeCategory);
          }
        }
      }
    } catch {
      // broken draft, ignore
    } finally {
      setReady(true);
    }
  }, [byId, hasServerInitial]);

  useEffect(() => {
    if (!ready) return;
    const timeout = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({ selectedIds, buildName, activeCategory })
        );
      } catch {
        // storage full / private mode
      }
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [ready, selectedIds, buildName, activeCategory]);

  function selectComponent(component: PcComponent) {
    setSelectedIds((current) => ({ ...current, [component.category]: component.id }));
  }

  function removeComponent(category: Category) {
    setSelectedIds((current) => {
      const next = { ...current };
      delete next[category];
      return next;
    });
  }

  function chooseCategory(category: Category) {
    setActiveCategory(category);
    setSearch("");
  }

  function applyPreset(id: string) {
    const preset = initialPresets.find((item) => item.id === id);
    if (!preset) return;
    const resolved = resolvePreset(preset, components);
    const ids: Partial<Record<Category, string>> = {};
    for (const [category, component] of Object.entries(resolved)) {
      if (component) ids[category as Category] = component.id;
    }
    setSelectedIds(ids);
    setBuildName(preset.name);
    setLoadedPresetId(id);
    setSavedSignature("");
    const firstMissing = CATEGORY_ORDER.find((category) => !ids[category]);
    setActiveCategory(firstMissing ?? "CPU");
    setMobileSummaryOpen(false);
    push(`Preset ${preset.name} loaded.`, "success");
  }

  async function handleAutoBuild() {
    if (result.selectedCount > 0) {
      const confirmed = await confirm({
        title: "Replace current build?",
        description:
          "The parts you selected will be replaced with the cheapest compatible automatic build.",
        confirmLabel: "Replace build",
      });
      if (!confirmed) return;
    }
    const picked = autoBuild(components);
    if (Object.keys(picked).length === 0) {
      push("Could not assemble an automatic build from the current catalog.", "error");
      return;
    }
    const ids: Partial<Record<Category, string>> = {};
    for (const [category, component] of Object.entries(picked)) {
      if (component) ids[category as Category] = component.id;
    }
    setSelectedIds(ids);
    setBuildName("Auto Build");
    setLoadedPresetId(null);
    setSavedSignature("");
    setActiveCategory("CPU");
    push("Automatic build assembled and compatible.", "success");
  }

  async function handleReset() {
    if (result.selectedCount > 0) {
      const confirmed = await confirm({
        title: "Clear all components?",
        description: "All selected parts will be removed from the current build.",
        confirmLabel: "Clear build",
      });
      if (!confirmed) return;
    }
    setSelectedIds({});
    setBuildName("New Build");
    setLoadedPresetId(null);
    setSavedSignature("");
    setActiveCategory("CPU");
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
    push("Build cleared.", "info");
  }

  async function refreshPrices() {
    const ids = Object.values(selectedIds).filter((id): id is string => Boolean(id));
    if (ids.length === 0) {
      push("Select components before refreshing prices.", "info");
      return;
    }
    setRefreshing(true);
    try {
      const response = await fetch("/api/prices/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, force: true }),
      });
      const data = (await response.json()) as {
        results?: PriceRefreshResult[];
        error?: string;
      };
      if (!response.ok) throw new Error(data.error ?? "Failed to refresh prices.");
      const results = data.results ?? [];
      const byResult = new Map(results.map((item) => [item.id, item]));
      setComponents((current) =>
        current.map((component) => {
          const update = byResult.get(component.id);
          if (!update?.ok || update.cached || typeof update.price !== "number" || !update.updatedAt) {
            return component;
          }
          if (update.price === component.price && update.updatedAt === component.priceUpdatedAt) {
            return component;
          }
          return {
            ...component,
            price: update.price,
            priceUpdatedAt: update.updatedAt,
            priceSourceUrl: update.sourceUrl ?? component.priceSourceUrl,
            priceHistory: [
              ...(component.priceHistory ?? []).slice(-11),
              { price: update.price, at: update.updatedAt },
            ],
          };
        })
      );
      const okCount = results.filter((item) => item.ok && !item.cached).length;
      const failed = results.filter((item) => !item.ok).length;
      push(
        failed
          ? `${okCount} prices updated, ${failed} failed to fetch. Previous prices kept.`
          : `${okCount} market prices updated successfully.`,
        failed ? "info" : "success"
      );
    } catch (error) {
      push(error instanceof Error ? error.message : "Failed to refresh prices.", "error");
    } finally {
      setRefreshing(false);
    }
  }

  async function saveBuild(name: string) {
    setSaving(true);
    try {
      const response = await fetch("/api/builds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          parts: Object.entries(selected)
            .filter(([, component]) => Boolean(component))
            .map(([category, component]) => ({
              category,
              componentId: component!.id,
            })),
        }),
      });
      const data = (await response.json()) as {
        build?: { id: string; name: string };
        error?: string;
        issues?: { title: string; detail: string }[];
      };
      if (response.status === 401) {
        setSaveOpen(false);
        push("Session expired. Please sign in again.", "error");
        return;
      }
      if (!response.ok) {
        const issue = data.issues?.[0];
        throw new Error(issue ? `${data.error} ${issue.detail}` : data.error ?? "Failed to save build.");
      }
      setBuildName(name.trim());
      setSavedSignature(
        `${CATEGORY_ORDER.map((category) => `${category}:${selectedIds[category] ?? ""}`).join("|")}::${name.trim()}`
      );
      setSaveOpen(false);
      push("Build saved. Open My Builds to view it.", "success");
    } catch (error) {
      push(error instanceof Error ? error.message : "Failed to save build.", "error");
    } finally {
      setSaving(false);
    }
  }

  const summaryProps = {
    selected,
    result,
    buildName,
    user,
    isSaved,
    refreshing,
    onRefresh: refreshPrices,
    onSave: () => setSaveOpen(true),
    onView3D: () => setView3DOpen(true),
    onAuto: handleAutoBuild,
    onReset: handleReset,
    onOpenCategory: (category: Category) => {
      chooseCategory(category);
      setMobileSummaryOpen(false);
    },
    onRemove: removeComponent,
  };

  return (
    <div className="pb-28 xl:pb-10">
      <section className="container-page relative pb-5 pt-7">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(600px_160px_at_30%_0%,rgba(201,247,91,0.06),transparent_70%)]" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <nav className="flex items-center gap-2 text-[0.68rem] text-white/30" aria-label="Breadcrumb">
              <Link href="/" className="transition hover:text-white/60">
                Home
              </Link>
              <span>/</span>
              <span className="text-white/55">PC Builder</span>
            </nav>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Build <span className="text-gradient">workspace</span>
              </h1>
              <span className="chip chip-lime">
                <span className="status-dot h-1.5 w-1.5" /> live market prices
              </span>
              {result.selectedCount === 8 && (
                <button
                  onClick={() => setView3DOpen(true)}
                  className="chip border-cyan/25 bg-cyan/[0.08] text-cyan transition hover:border-cyan/40 hover:bg-cyan/[0.14] hover:shadow-[0_0_28px_-10px_rgba(100,216,255,0.8)]"
                >
                  <CubeIcon className="h-3.5 w-3.5" /> View build in 3D
                </button>
              )}
            </div>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/45">
              Pick components, compare specs, and watch the total update instantly. Compatibility
              is checked automatically in the summary panel.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.64rem] text-white/30">
              <span>{components.length} components</span>
              <span className="h-1 w-1 rounded-full bg-white/20" />
              <span>8 categories</span>
              <span className="h-1 w-1 rounded-full bg-white/20" />
              <span>Compatibility checked live</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <select
                value={loadedPresetId ?? ""}
                onChange={(event) => {
                  if (event.target.value) applyPreset(event.target.value);
                }}
                className="select h-10 min-w-[180px] !rounded-full !py-2 !pl-9 !pr-8 text-[0.75rem]"
                aria-label="Load a build preset"
              >
                <option value="">Load preset…</option>
                {initialPresets.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.name}
                  </option>
                ))}
              </select>
              <SparklesIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-lime" />
            </div>
            <button
              onClick={refreshPrices}
              disabled={refreshing || result.selectedCount === 0}
              className="btn btn-ghost h-10"
            >
              {refreshing ? (
                <LoaderIcon className="h-4 w-4" />
              ) : (
                <RefreshIcon className="h-4 w-4" />
              )}
              Refresh prices
            </button>
            <Link href="/builds" className="btn btn-dark h-10">
              My Builds
            </Link>
          </div>
        </div>
      </section>

      <div className="container-page">
        <div className="grid items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_350px]">
          <aside className="sticky top-[88px] hidden lg:block">
            <CategoryRail
              selected={selected}
              active={activeCategory}
              result={result}
              onSelect={chooseCategory}
            />
          </aside>

          <section className="min-w-0">
            <div className="no-scrollbar -mx-5 mb-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:hidden">
              {CATEGORY_ORDER.map((category) => {
                const component = selected[category];
                const active = activeCategory === category;
                return (
                  <button
                    key={category}
                    onClick={() => chooseCategory(category)}
                    className={cn(
                      "flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-[0.72rem] transition",
                      active
                        ? "border-lime/40 bg-lime/10 text-lime"
                        : "border-white/10 bg-white/[0.03] text-white/50"
                    )}
                  >
                    <CategoryIcon category={category} className="h-3.5 w-3.5" />
                    {CATEGORY_META[category].short}
                    {component && (
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ background: CATEGORY_ACCENT[category] }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">
                  <CategoryIcon category={activeCategory} className="h-3.5 w-3.5" />
                  {activeMeta.short}
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight">
                  {activeMeta.label}
                </h2>
                <p className="mt-1.5 max-w-lg text-[0.8rem] leading-relaxed text-white/40">
                  {activeMeta.description}
                </p>
              </div>
              {activeSelected && (
                <div className="flex items-center gap-2 rounded-xl border border-lime/15 bg-lime/[0.05] px-3 py-2 shadow-[0_0_30px_-14px_rgba(201,247,91,0.5)]">
                  <CheckIcon className="h-3.5 w-3.5 shrink-0 text-lime" />
                  <div className="min-w-0">
                    <p className="truncate text-[0.7rem] font-medium text-white/80">
                      {activeSelected.name}
                    </p>
                    <p className="font-mono text-[0.58rem] text-white/35">
                      {formatIDR(activeSelected.price)}
                    </p>
                  </div>
                  <button
                    onClick={() => removeComponent(activeCategory)}
                    className="ml-1 shrink-0 rounded-md p-1 text-white/30 transition hover:bg-white/10 hover:text-red-300"
                    aria-label="Remove selected component"
                  >
                    <CloseIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={`Search ${activeMeta.label.toLowerCase()}…`}
                  className="input h-10 !pl-9 text-[0.8rem]"
                  aria-label={`Search ${activeMeta.label}`}
                />
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortMode)}
                  className="select h-10 !rounded-xl !py-2 text-[0.75rem]"
                  aria-label="Sort components"
                >
                  <option value="recommended">Recommended</option>
                  <option value="price-asc">Lowest price</option>
                  <option value="price-desc">Highest price</option>
                  <option value="name">Name A–Z</option>
                </select>
                <button
                  onClick={() => setHideIncompatible((value) => !value)}
                  className={cn(
                    "btn btn-sm h-10 border",
                    hideIncompatible
                      ? "border-lime/30 bg-lime/10 text-lime"
                      : "border-white/10 bg-white/[0.03] text-white/50"
                  )}
                  aria-pressed={hideIncompatible}
                  title="Hide components that are incompatible with the current selection"
                >
                  <SlidersIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Compatible</span>
                </button>
              </div>
            </div>

            <div className="mb-3 flex items-center justify-between">
              <p className="text-[0.68rem] text-white/30">
                {filtered.length} components{search ? ` for “${search}”` : ""}
              </p>
              <p className="hidden text-[0.62rem] text-white/20 sm:block">
                Click a card to select · median market price
              </p>
            </div>

            {filtered.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {filtered.map((component) => (
                  <PartCard
                    key={component.id}
                    component={component}
                    selected={selectedIds[component.category] === component.id}
                    warning={checks.get(component.id) ?? null}
                    onSelect={() => selectComponent(component)}
                    onRemove={() => removeComponent(component.category)}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-14 text-center">
                <SearchIcon className="mx-auto h-8 w-8 text-white/20" />
                <p className="mt-3 text-sm font-medium">No matching components</p>
                <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-white/35">
                  Try another keyword, turn off the compatibility filter, or browse another
                  category.
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setHideIncompatible(false);
                  }}
                  className="btn btn-ghost btn-sm mt-4"
                >
                  Reset filters
                </button>
              </div>
            )}

            <div className="mt-6 rounded-2xl border border-white/[0.06] bg-white/[0.015] p-4">
              <div className="flex items-start gap-3">
                <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <p className="text-[0.68rem] leading-relaxed text-white/35">
                  Prices are the median of Tokopedia market listings and may vary by store.
                  Components marked in yellow can still be selected, but will raise a
                  compatibility warning in the summary.
                </p>
              </div>
            </div>
          </section>

          <aside className="sticky top-[88px] hidden max-h-[calc(100vh-108px)] overflow-y-auto pb-4 scroll-thin xl:block">
            <SummaryPanel {...summaryProps} />
          </aside>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#08090b]/95 px-4 py-3 backdrop-blur-xl xl:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[0.6rem] uppercase tracking-wider text-white/30">
              {result.selectedCount}/8 components
            </p>
            <p className="truncate font-display text-lg font-bold drop-shadow-[0_0_14px_rgba(201,247,91,0.2)]">
              {formatIDR(result.totalPrice)}
            </p>
            <div className="segmented mt-1.5 max-w-40">
              {Array.from({ length: 8 }).map((_, index) => (
                <span key={index} data-on={index < result.selectedCount} />
              ))}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {result.selectedCount === 8 && (
              <button
                onClick={() => setView3DOpen(true)}
                className="btn btn-sm border border-cyan/25 bg-cyan/[0.08] text-cyan"
                aria-label="View build in 3D"
              >
                <CubeIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">3D</span>
              </button>
            )}
            <button
              onClick={() => setMobileSummaryOpen(true)}
              className="btn btn-primary btn-sm shadow-[0_10px_30px_-14px_rgba(201,247,91,0.8)]"
            >
              Summary
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {mobileSummaryOpen && (
        <div className="fixed inset-0 z-[70] flex items-end bg-black/70 backdrop-blur-sm xl:hidden">
          <div
            className="fade-up max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0a0c0f] p-4 pb-8 scroll-thin"
            role="dialog"
            aria-modal="true"
            aria-label="Build summary"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/15" />
            <div className="mb-3 flex items-center justify-between">
              <p className="font-display text-lg font-semibold">Build summary</p>
              <button
                onClick={() => setMobileSummaryOpen(false)}
                className="btn btn-ghost btn-icon h-8 w-8"
                aria-label="Close summary"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>
            <SummaryPanel {...summaryProps} />
          </div>
        </div>
      )}

      <SaveBuildModal
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        user={user}
        defaultName={buildName}
        total={result.totalPrice}
        saving={saving}
        onSave={saveBuild}
      />

      <Build3D
        open={view3DOpen}
        onClose={() => setView3DOpen(false)}
        selected={selected}
        buildName={buildName}
        totalPrice={result.totalPrice}
        totalPower={result.totalPower}
        compatible={result.isCompatible}
      />

      <ToastViewport toasts={toasts} dismiss={dismiss} />
      {dialog}
    </div>
  );
}
