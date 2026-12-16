import type { Metadata } from "next";
import { getComponents, getBuildById, getPresets } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { resolvePreset } from "@/lib/presets";
import { CATEGORY_ORDER } from "@/lib/catalog-meta";
import { CATEGORIES, type Category } from "@/lib/types";
import { BuilderClient } from "@/components/builder/builder-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Build workspace",
  description:
    "Pick PC components, check compatibility automatically, and see the total market price live.",
};

type SearchParams = Promise<{
  category?: string;
  preset?: string;
  build?: string;
}>;

export default async function BuilderPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [components, presets] = await Promise.all([getComponents(), getPresets()]);
  const user = await getCurrentUser();
  const byId = new Map(components.map((component) => [component.id, component]));

  const selectedIds: Partial<Record<Category, string>> = {};
  let buildName = "New Build";
  let presetId: string | null = null;
  let savedSignature = "";

  if (params.build) {
    const build = await getBuildById(params.build);
    if (build && user && (build.userId === user.id || user.role === "admin")) {
      for (const part of build.parts) {
        if (byId.has(part.componentId)) selectedIds[part.category] = part.componentId;
      }
      buildName = build.name;
      savedSignature = `${CATEGORY_ORDER.map(
        (category) => `${category}:${selectedIds[category] ?? ""}`
      ).join("|")}::${build.name.trim()}`;
    }
  } else if (params.preset) {
    const preset = presets.find((item) => item.id === params.preset);
    if (preset) {
      const resolved = resolvePreset(preset, components);
      for (const [category, component] of Object.entries(resolved)) {
        if (component) selectedIds[category as Category] = component.id;
      }
      buildName = preset.name;
      presetId = preset.id;
    }
  }

  const initialCategory: Category = CATEGORIES.includes(params.category as Category)
    ? (params.category as Category)
    : CATEGORY_ORDER.find((category) => !selectedIds[category]) ?? "CPU";

  return (
    <BuilderClient
      initialComponents={components}
      initialPresets={presets}
      initialSelectedIds={selectedIds}
      initialCategory={initialCategory}
      initialBuildName={buildName}
      initialPresetId={presetId}
      initialSavedSignature={savedSignature}
      user={user}
    />
  );
}
