import { CATEGORY_META } from "./catalog-meta";
import { CATEGORIES, type BuildPreset, type PcComponent } from "./types";

export interface PresetInput {
  name: string;
  eyebrow: string;
  description: string;
  useCase: string;
  accent: string;
  parts: BuildPreset["parts"];
}

const ACCENT_PATTERN = /^#[0-9a-f]{6}$/i;

function readString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function sanitizePresetInput(
  body: unknown
): { input?: PresetInput; error?: string } {
  if (!body || typeof body !== "object") {
    return { error: "Invalid preset payload." };
  }
  const raw = body as Record<string, unknown>;

  const name = readString(raw.name);
  if (name.length < 2) return { error: "Preset name must be at least 2 characters." };
  if (name.length > 60) return { error: "Preset name must be 60 characters or fewer." };

  const description = readString(raw.description);
  if (description.length < 10) {
    return { error: "Description must be at least 10 characters." };
  }
  if (description.length > 280) {
    return { error: "Description must be 280 characters or fewer." };
  }

  const eyebrow = readString(raw.eyebrow).slice(0, 40) || "Custom preset";
  const useCase = readString(raw.useCase).slice(0, 80) || "Custom configuration";
  const accent = readString(raw.accent) || "#c9f75b";
  if (!ACCENT_PATTERN.test(accent)) {
    return { error: "Accent color must be a hex value such as #c9f75b." };
  }

  const partsRaw =
    raw.parts && typeof raw.parts === "object"
      ? (raw.parts as Record<string, unknown>)
      : {};
  const parts: BuildPreset["parts"] = {};
  for (const category of CATEGORIES) {
    const id = readString(partsRaw[category]);
    if (id) parts[category] = id;
  }

  if (Object.keys(parts).length === 0) {
    return { error: "Choose at least one component for the preset." };
  }

  return { input: { name, eyebrow, description, useCase, accent, parts } };
}

export function validatePresetParts(
  parts: BuildPreset["parts"],
  components: PcComponent[]
): string | null {
  const byId = new Map(components.map((component) => [component.id, component]));
  for (const category of CATEGORIES) {
    const id = parts[category];
    if (!id) continue;
    const component = byId.get(id);
    if (!component) {
      return `The selected ${CATEGORY_META[category].label.toLowerCase()} is no longer in the catalog.`;
    }
    if (component.category !== category) {
      return `“${component.name}” is not a ${CATEGORY_META[category].label.toLowerCase()}.`;
    }
  }
  return null;
}

export function presetNameExists(
  name: string,
  presets: BuildPreset[],
  excludeId?: string
): boolean {
  const normalized = name.trim().toLowerCase();
  return presets.some(
    (preset) => preset.id !== excludeId && preset.name.toLowerCase() === normalized
  );
}
