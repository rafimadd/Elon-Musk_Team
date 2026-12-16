"use client";

import { useMemo, useState } from "react";
import type { Category, PcComponent, PriceRefreshResult } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { CATEGORY_ACCENT, CATEGORY_META, CATEGORY_ORDER, specSummary } from "@/lib/catalog-meta";
import { formatIDR, formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";
import { CategoryIcon } from "@/components/category-icon";
import { Modal } from "@/components/ui/modal";
import { useConfirm } from "@/components/ui/confirm";
import { ToastViewport, useToasts } from "@/components/ui/toast";
import { TimeAgo } from "@/components/ui/time-ago";
import {
  AlertIcon,
  CheckCircleIcon,
  LoaderIcon,
  PackageIcon,
  PencilIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  TrashIcon,
  ZapIcon,
} from "@/components/icons";

interface FormState {
  name: string;
  brand: string;
  category: Category;
  price: string;
  power: string;
  stock: string;
  description: string;
  socket: string;
  ramType: string;
  formFactor: string;
  gpuLength: string;
  maxGpuLength: string;
  wattage: string;
  efficiency: string;
  tdp: string;
  maxTdp: string;
  capacity: string;
  supportedFormFactors: string;
  supportedSockets: string;
  marketQuery: string;
  matchTokens: string;
  excludeTokens: string;
  igpu: boolean;
}

const EMPTY_FORM: FormState = {
  name: "",
  brand: "",
  category: "CPU",
  price: "",
  power: "0",
  stock: "0",
  description: "",
  socket: "",
  ramType: "",
  formFactor: "",
  gpuLength: "",
  maxGpuLength: "",
  wattage: "",
  efficiency: "",
  tdp: "",
  maxTdp: "",
  capacity: "",
  supportedFormFactors: "",
  supportedSockets: "",
  marketQuery: "",
  matchTokens: "",
  excludeTokens: "",
  igpu: false,
};

function toForm(component: PcComponent): FormState {
  return {
    name: component.name,
    brand: component.brand,
    category: component.category,
    price: String(component.price),
    power: String(component.power),
    stock: String(component.stock),
    description: component.description,
    socket: component.socket ?? "",
    ramType: component.ramType ?? "",
    formFactor: component.formFactor ?? "",
    gpuLength: component.gpuLength ? String(component.gpuLength) : "",
    maxGpuLength: component.maxGpuLength ? String(component.maxGpuLength) : "",
    wattage: component.wattage ? String(component.wattage) : "",
    efficiency: component.efficiency ?? "",
    tdp: component.tdp ? String(component.tdp) : "",
    maxTdp: component.maxTdp ? String(component.maxTdp) : "",
    capacity: component.capacity ?? "",
    supportedFormFactors: (component.supportedFormFactors ?? []).join(", "),
    supportedSockets: (component.supportedSockets ?? []).join(", "),
    marketQuery: component.marketQuery ?? "",
    matchTokens: (component.matchTokens ?? []).join(", "),
    excludeTokens: (component.excludeTokens ?? []).join(", "),
    igpu: component.igpu ?? false,
  };
}

export function AdminClient({
  initialComponents,
  adminName,
}: {
  initialComponents: PcComponent[];
  adminName: string;
}) {
  const [components, setComponents] = useState(initialComponents);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "ALL">("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PcComponent | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [bulkRefreshing, setBulkRefreshing] = useState(false);
  const [bulkProgress, setBulkProgress] = useState("");
  const { toasts, push, dismiss } = useToasts();
  const { confirm, dialog } = useConfirm();

  const filtered = useMemo(() => {
    let list = components;
    if (category !== "ALL") list = list.filter((component) => component.category === category);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((component) =>
        `${component.name} ${component.brand} ${component.capacity ?? ""}`.toLowerCase().includes(q)
      );
    }
    return [...list].sort((a, b) => {
      const categoryDiff =
        CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);
      return categoryDiff !== 0 ? categoryDiff : a.name.localeCompare(b.name);
    });
  }, [components, category, query]);

  const totalValue = components.reduce((sum, component) => sum + component.price, 0);
  const lowStock = components.filter((component) => component.stock <= 3).length;
  const latestUpdate = components
    .map((component) => component.priceUpdatedAt)
    .sort()
    .at(-1);

  function openAdd() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, category: category === "ALL" ? "CPU" : category });
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(component: PcComponent) {
    setEditing(component);
    setForm(toForm(component));
    setFormError("");
    setModalOpen(true);
  }

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submitForm(event: React.FormEvent) {
    event.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        brand: form.brand,
        category: form.category,
        price: form.price === "" ? undefined : Number(form.price),
        power: form.power === "" ? undefined : Number(form.power),
        stock: form.stock === "" ? undefined : Number(form.stock),
        description: form.description,
        socket: form.socket,
        ramType: form.ramType,
        formFactor: form.formFactor,
        gpuLength: form.gpuLength,
        maxGpuLength: form.maxGpuLength,
        wattage: form.wattage,
        efficiency: form.efficiency,
        tdp: form.tdp,
        maxTdp: form.maxTdp,
        capacity: form.capacity,
        supportedFormFactors: form.supportedFormFactors,
        supportedSockets: form.supportedSockets,
        marketQuery: form.marketQuery,
        matchTokens: form.matchTokens,
        excludeTokens: form.excludeTokens,
        igpu: form.igpu,
      };

      const response = await fetch(
        editing ? `/api/components/${editing.id}` : "/api/components",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await response.json().catch(() => ({}))) as {
        component?: PcComponent;
        error?: string;
      };
      if (!response.ok || !data.component) {
        throw new Error(data.error ?? "Failed to save component.");
      }
      const saved = data.component;
      setComponents((current) =>
        editing
          ? current.map((component) => (component.id === saved.id ? saved : component))
          : [...current, saved]
      );
      setModalOpen(false);
      push(editing ? "Component updated." : "New component added.", "success");
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Failed to save component.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(component: PcComponent) {
    const confirmed = await confirm({
      title: "Remove component?",
      description: `“${component.name}” will be removed from the catalog. Saved builds are not affected.`,
      confirmLabel: "Remove component",
      tone: "danger",
    });
    if (!confirmed) return;
    setDeletingId(component.id);
    try {
      const response = await fetch(`/api/components/${component.id}`, { method: "DELETE" });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Failed to delete component.");
      setComponents((current) => current.filter((item) => item.id !== component.id));
      push("Component deleted from catalog.", "success");
    } catch (caught) {
      push(caught instanceof Error ? caught.message : "Failed to delete component.", "error");
    } finally {
      setDeletingId(null);
    }
  }

  function applyPriceUpdates(results: PriceRefreshResult[]) {
    const byId = new Map(results.filter((result) => result.ok && result.price && result.updatedAt).map((result) => [result.id, result]));
    setComponents((current) =>
      current.map((component) => {
        const update = byId.get(component.id);
        if (!update?.price || !update.updatedAt) return component;
        return {
          ...component,
          price: update.price,
          priceUpdatedAt: update.updatedAt,
          priceSource: "tokopedia",
          priceSourceUrl: update.sourceUrl ?? component.priceSourceUrl,
          priceHistory: [
            ...(component.priceHistory ?? []).slice(-11),
            { price: update.price, at: update.updatedAt },
          ],
        };
      })
    );
  }

  async function refreshOne(component: PcComponent) {
    setRefreshingId(component.id);
    try {
      const response = await fetch("/api/prices/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [component.id], force: true }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        results?: PriceRefreshResult[];
        error?: string;
      };
      if (!response.ok) throw new Error(data.error ?? "Failed to refresh prices.");
      const result = data.results?.[0];
      if (result?.ok && result.price && result.updatedAt) {
        applyPriceUpdates([result]);
        push(`Price for ${component.name} updated to ${formatIDR(result.price)}.`, "success");
      } else {
        throw new Error(result?.error ?? "Market price not found. Previous price kept.");
      }
    } catch (caught) {
      push(caught instanceof Error ? caught.message : "Failed to refresh prices.", "error");
    } finally {
      setRefreshingId(null);
    }
  }

  async function refreshAll() {
    if (filtered.length === 0) return;
    const confirmed = await confirm({
      title: "Refresh all prices?",
      description: `Refresh market prices for ${filtered.length} components? This may take a few minutes.`,
      confirmLabel: "Refresh prices",
    });
    if (!confirmed) return;
    setBulkRefreshing(true);
    const ids = filtered.map((component) => component.id);
    let done = 0;
    let ok = 0;
    let failed = 0;
    try {
      for (let index = 0; index < ids.length; index += 12) {
        const chunk = ids.slice(index, index + 12);
        setBulkProgress(`${Math.min(done, ids.length)}/${ids.length} components…`);
        const response = await fetch("/api/prices/refresh", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: chunk, force: true }),
        });
        const data = (await response.json().catch(() => ({}))) as {
          results?: PriceRefreshResult[];
          error?: string;
        };
        if (!response.ok) throw new Error(data.error ?? "Failed to refresh prices.");
        const results = data.results ?? [];
        applyPriceUpdates(results);
        ok += results.filter((result) => result.ok).length;
        failed += results.filter((result) => !result.ok).length;
        done += chunk.length;
        setBulkProgress(`${Math.min(done, ids.length)}/${ids.length} components…`);
      }
      push(
        failed > 0
          ? `${ok} prices updated, ${failed} failed. Previous prices kept.`
          : `${ok} prices updated successfully.`,
        failed > 0 ? "info" : "success"
      );
    } catch (caught) {
      push(caught instanceof Error ? caught.message : "Failed to refresh prices.", "error");
    } finally {
      setBulkRefreshing(false);
      setBulkProgress("");
    }
  }

  const showSocket = ["CPU", "MOTHERBOARD"].includes(form.category);
  const showRamType = ["MOTHERBOARD", "RAM"].includes(form.category);
  const showCapacity = ["CPU", "RAM", "GPU", "STORAGE"].includes(form.category);
  const showGpuLength = form.category === "GPU";
  const showWattage = form.category === "PSU";
  const showCase = form.category === "CASE";
  const showCooler = form.category === "COOLER";
  const showTdp = form.category === "CPU";

  return (
    <div className="container-page relative py-10 sm:py-14">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(600px_160px_at_25%_0%,rgba(201,247,91,0.06),transparent_70%)]" />
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <nav className="flex items-center gap-2 text-[0.68rem] text-white/30" aria-label="Breadcrumb">
            <span>Rakitin</span>
            <span>/</span>
            <span className="text-white/55">Admin</span>
          </nav>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Component <span className="text-gradient">catalog</span>
            </h1>
            <span className="chip chip-lime">
              <span className="status-dot h-1.5 w-1.5" /> admin
            </span>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/45">
            Hi {adminName.split(" ")[0]}. Manage components, stock, and market prices. Changes
            appear in the builder immediately.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={refreshAll}
            disabled={bulkRefreshing || filtered.length === 0}
            className="btn btn-ghost"
          >
            {bulkRefreshing ? <LoaderIcon className="h-4 w-4" /> : <RefreshIcon className="h-4 w-4" />}
            {bulkRefreshing ? bulkProgress || "Updating…" : "Refresh prices"}
          </button>
          <button
            onClick={openAdd}
            className="btn btn-primary shadow-[0_14px_40px_-16px_rgba(201,247,91,0.8)]"
          >
            <PlusIcon className="h-4 w-4" /> Add component
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total components",
            value: formatNumber(components.length),
            detail: `${CATEGORIES.length} categories`,
            icon: PackageIcon,
            accent: "#c9f75b",
          },
          {
            label: "Catalog value",
            value: formatIDR(totalValue),
            detail: "sum of all prices",
            icon: ZapIcon,
            accent: "#64d8ff",
          },
          {
            label: "Low stock",
            value: formatNumber(lowStock),
            detail: "stock ≤ 3 units",
            icon: AlertIcon,
            accent: "#ffb84d",
          },
          {
            label: "Last price update",
            value: latestUpdate ? <TimeAgo iso={latestUpdate} /> : "—",
            detail: "market median",
            icon: RefreshIcon,
            accent: "#b79cff",
          },
        ].map((stat) => (
          <div key={stat.label} className="card card-spotlight flex items-start gap-3 p-4">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
              style={{
                borderColor: `${stat.accent}2e`,
                background: `${stat.accent}10`,
                color: stat.accent,
              }}
            >
              <stat.icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[0.6rem] uppercase tracking-wider text-white/30">{stat.label}</p>
              <p className="mt-0.5 truncate font-display text-base font-semibold">{stat.value}</p>
              <p className="mt-0.5 text-[0.6rem] text-white/25">{stat.detail}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, brand, or capacity…"
            className="input h-10 !pl-9 text-[0.8rem]"
            aria-label="Search components"
          />
        </div>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value as Category | "ALL")}
          className="select h-10 !rounded-xl !py-2 text-[0.75rem] sm:w-52"
          aria-label="Filter category"
        >
          <option value="ALL">All categories</option>
          {CATEGORY_ORDER.map((item) => (
            <option key={item} value={item}>
              {CATEGORY_META[item].label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <p className="text-[0.68rem] text-white/30">
          {filtered.length} of {components.length} components
        </p>
        <p className="hidden text-[0.62rem] text-white/20 sm:block">
          Click the pencil icon to edit · refresh for market prices
        </p>
      </div>

      <div className="mt-3 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c0e12]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="border-b border-white/[0.07] bg-white/[0.02] text-[0.6rem] uppercase tracking-[0.12em] text-white/30">
                <th className="px-4 py-3 font-medium">Component</th>
                <th className="px-4 py-3 font-medium">Specs</th>
                <th className="px-4 py-3 text-right font-medium">Price</th>
                <th className="px-4 py-3 text-center font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Updated</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {filtered.map((component) => (
                <tr key={component.id} className="group transition hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.02]"
                        style={{ color: CATEGORY_ACCENT[component.category] }}
                      >
                        <CategoryIcon category={component.category} className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="max-w-[240px] truncate text-[0.78rem] font-medium">
                          {component.name}
                        </p>
                        <p className="text-[0.6rem] text-white/30">
                          {component.brand} · {CATEGORY_META[component.category]?.short}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="max-w-[190px] truncate text-[0.68rem] text-white/45">
                      {specSummary(component) || "—"}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <p className="font-mono text-[0.72rem] text-white/80">
                      {formatIDR(component.price)}
                    </p>
                    <p className="text-[0.55rem] text-white/25">
                      {component.priceSource === "tokopedia" ? "market" : component.priceSource}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={cn(
                        "inline-flex min-w-8 justify-center rounded-full px-2 py-0.5 font-mono text-[0.62rem]",
                        component.stock <= 3
                          ? "bg-red-400/10 text-red-300"
                          : "bg-white/[0.04] text-white/45"
                      )}
                    >
                      {component.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-[0.65rem] text-white/40">
                      <TimeAgo iso={component.priceUpdatedAt} />
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => refreshOne(component)}
                        disabled={refreshingId === component.id}
                        className="btn btn-ghost btn-icon h-8 w-8"
                        aria-label={`Refresh price for ${component.name}`}
                        title="Refresh market price"
                      >
                        {refreshingId === component.id ? (
                          <LoaderIcon className="h-3.5 w-3.5" />
                        ) : (
                          <RefreshIcon className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() => openEdit(component)}
                        className="btn btn-ghost btn-icon h-8 w-8"
                        aria-label={`Edit ${component.name}`}
                        title="Edit component"
                      >
                        <PencilIcon className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => remove(component)}
                        disabled={deletingId === component.id}
                        className="btn btn-ghost btn-icon h-8 w-8 text-white/40 hover:text-red-300"
                        aria-label={`Delete ${component.name}`}
                        title="Delete component"
                      >
                        {deletingId === component.id ? (
                          <LoaderIcon className="h-3.5 w-3.5" />
                        ) : (
                          <TrashIcon className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="px-6 py-14 text-center">
            <SearchIcon className="mx-auto h-7 w-7 text-white/20" />
            <p className="mt-2 text-sm text-white/50">No matching components.</p>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit component" : "Add component"}
        description={
          editing
            ? "Manual price changes are recorded in the component price history."
            : "Fill in the basic specs. Additional details can be completed per category."
        }
        size="lg"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="btn btn-ghost btn-sm">
              Cancel
            </button>
            <button
              type="submit"
              form="component-form"
              disabled={saving}
              className="btn btn-primary btn-sm"
            >
              {saving ? <LoaderIcon className="h-3.5 w-3.5" /> : <CheckCircleIcon className="h-3.5 w-3.5" />}
              {saving ? "Saving…" : editing ? "Save changes" : "Add component"}
            </button>
          </>
        }
      >
        <form id="component-form" onSubmit={submitForm} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="component-name" className="label">
                Component name
              </label>
              <input
                id="component-name"
                value={form.name}
                onChange={(event) => setField("name", event.target.value)}
                className="input"
                placeholder="Example: AMD Ryzen 5 9600X"
                required
              />
            </div>
            <div>
              <label htmlFor="component-brand" className="label">
                Brand
              </label>
              <input
                id="component-brand"
                value={form.brand}
                onChange={(event) => setField("brand", event.target.value)}
                className="input"
                placeholder="AMD, ASUS, Corsair…"
                required
              />
            </div>
            <div>
              <label htmlFor="component-category" className="label">
                Category
              </label>
              <select
                id="component-category"
                value={form.category}
                onChange={(event) => setField("category", event.target.value as Category)}
                className="select"
              >
                {CATEGORY_ORDER.map((item) => (
                  <option key={item} value={item}>
                    {CATEGORY_META[item].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="component-price" className="label">
                Price (IDR)
              </label>
              <input
                id="component-price"
                type="number"
                min={0}
                value={form.price}
                onChange={(event) => setField("price", event.target.value)}
                className="input"
                placeholder="4500000"
                required
              />
            </div>
            <div>
              <label htmlFor="component-stock" className="label">
                Stock
              </label>
              <input
                id="component-stock"
                type="number"
                min={0}
                value={form.stock}
                onChange={(event) => setField("stock", event.target.value)}
                className="input"
              />
            </div>
            <div>
              <label htmlFor="component-power" className="label">
                Power (W)
              </label>
              <input
                id="component-power"
                type="number"
                min={0}
                value={form.power}
                onChange={(event) => setField("power", event.target.value)}
                className="input"
              />
            </div>
            {showSocket && (
              <div>
                <label htmlFor="component-socket" className="label">
                  Socket
                </label>
                <input
                  id="component-socket"
                  value={form.socket}
                  onChange={(event) => setField("socket", event.target.value)}
                  className="input"
                  placeholder="AM5, LGA1700…"
                />
              </div>
            )}
            {showRamType && (
              <div>
                <label htmlFor="component-ramtype" className="label">
                  RAM type
                </label>
                <input
                  id="component-ramtype"
                  value={form.ramType}
                  onChange={(event) => setField("ramType", event.target.value)}
                  className="input"
                  placeholder="DDR5"
                />
              </div>
            )}
            {form.category === "MOTHERBOARD" && (
              <div>
                <label htmlFor="component-formfactor" className="label">
                  Form factor
                </label>
                <input
                  id="component-formfactor"
                  value={form.formFactor}
                  onChange={(event) => setField("formFactor", event.target.value)}
                  className="input"
                  placeholder="ATX, mATX, ITX"
                />
              </div>
            )}
            {showCapacity && (
              <div>
                <label htmlFor="component-capacity" className="label">
                  Capacity / cores
                </label>
                <input
                  id="component-capacity"
                  value={form.capacity}
                  onChange={(event) => setField("capacity", event.target.value)}
                  className="input"
                  placeholder={form.category === "RAM" ? "16GB DDR5" : "8 core / 16 thread"}
                />
              </div>
            )}
            {showTdp && (
              <div>
                <label htmlFor="component-tdp" className="label">
                  TDP CPU (W)
                </label>
                <input
                  id="component-tdp"
                  type="number"
                  min={0}
                  value={form.tdp}
                  onChange={(event) => setField("tdp", event.target.value)}
                  className="input"
                  placeholder="65"
                />
              </div>
            )}
            {showGpuLength && (
              <div>
                <label htmlFor="component-gpulength" className="label">
                  GPU length (mm)
                </label>
                <input
                  id="component-gpulength"
                  type="number"
                  min={0}
                  value={form.gpuLength}
                  onChange={(event) => setField("gpuLength", event.target.value)}
                  className="input"
                  placeholder="280"
                />
              </div>
            )}
            {showWattage && (
              <>
                <div>
                  <label htmlFor="component-wattage" className="label">
                    PSU wattage
                  </label>
                  <input
                    id="component-wattage"
                    type="number"
                    min={0}
                    value={form.wattage}
                    onChange={(event) => setField("wattage", event.target.value)}
                    className="input"
                    placeholder="750"
                  />
                </div>
                <div>
                  <label htmlFor="component-efficiency" className="label">
                    Efficiency
                  </label>
                  <input
                    id="component-efficiency"
                    value={form.efficiency}
                    onChange={(event) => setField("efficiency", event.target.value)}
                    className="input"
                    placeholder="80+ Gold"
                  />
                </div>
              </>
            )}
            {showCase && (
              <>
                <div>
                  <label htmlFor="component-formfactors" className="label">
                    Supported form factors
                  </label>
                  <input
                    id="component-formfactors"
                    value={form.supportedFormFactors}
                    onChange={(event) => setField("supportedFormFactors", event.target.value)}
                    className="input"
                    placeholder="ATX, mATX, ITX"
                  />
                </div>
                <div>
                  <label htmlFor="component-maxgpu" className="label">
                    Max GPU length (mm)
                  </label>
                  <input
                    id="component-maxgpu"
                    type="number"
                    min={0}
                    value={form.maxGpuLength}
                    onChange={(event) => setField("maxGpuLength", event.target.value)}
                    className="input"
                    placeholder="400"
                  />
                </div>
              </>
            )}
            {showCooler && (
              <>
                <div>
                  <label htmlFor="component-sockets" className="label">
                    Supported sockets
                  </label>
                  <input
                    id="component-sockets"
                    value={form.supportedSockets}
                    onChange={(event) => setField("supportedSockets", event.target.value)}
                    className="input"
                    placeholder="AM5, AM4, LGA1700"
                  />
                </div>
                <div>
                  <label htmlFor="component-maxtdp" className="label">
                    Max TDP (W)
                  </label>
                  <input
                    id="component-maxtdp"
                    type="number"
                    min={0}
                    value={form.maxTdp}
                    onChange={(event) => setField("maxTdp", event.target.value)}
                    className="input"
                    placeholder="220"
                  />
                </div>
              </>
            )}
          </div>

          <div>
            <label htmlFor="component-description" className="label">
              Description
            </label>
            <textarea
              id="component-description"
              value={form.description}
              onChange={(event) => setField("description", event.target.value)}
              className="textarea min-h-20"
              placeholder="A short description of the component."
            />
          </div>

          {form.category === "CPU" && (
            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-white/60">
              <input
                type="checkbox"
                checked={form.igpu}
                onChange={(event) => setField("igpu", event.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-white/5 accent-lime"
              />
              CPU has integrated graphics (iGPU)
            </label>
          )}

          <details className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
            <summary className="cursor-pointer text-[0.72rem] font-medium text-white/55">
              Market price settings
            </summary>
            <div className="mt-3 space-y-3">
              <div>
                <label htmlFor="component-marketquery" className="label">
                  Market search query
                </label>
                <input
                  id="component-marketquery"
                  value={form.marketQuery}
                  onChange={(event) => setField("marketQuery", event.target.value)}
                  className="input"
                  placeholder="AMD Ryzen 5 9600X"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="component-match" className="label">
                    Required keywords
                  </label>
                  <input
                    id="component-match"
                    value={form.matchTokens}
                    onChange={(event) => setField("matchTokens", event.target.value)}
                    className="input"
                    placeholder="9600x, am5"
                  />
                </div>
                <div>
                  <label htmlFor="component-exclude" className="label">
                    Excluded keywords
                  </label>
                  <input
                    id="component-exclude"
                    value={form.excludeTokens}
                    onChange={(event) => setField("excludeTokens", event.target.value)}
                    className="input"
                    placeholder="tray, cooler only"
                  />
                </div>
              </div>
              <p className="text-[0.62rem] leading-relaxed text-white/25">
                Separate multiple keywords with commas. Used when taking the median price from
                market listings.
              </p>
            </div>
          </details>

          {formError && (
            <div className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/[0.06] px-3.5 py-3 text-xs leading-relaxed text-red-200/90">
              <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
              {formError}
            </div>
          )}
        </form>
      </Modal>

      <ToastViewport toasts={toasts} dismiss={dismiss} />
      {dialog}
    </div>
  );
}
