import { CATEGORIES } from "./types";
import type { Category, PcComponent } from "./types";

const STRING_FIELDS = [
  "name",
  "brand",
  "description",
  "socket",
  "ramType",
  "formFactor",
  "efficiency",
  "capacity",
  "marketQuery",
] as const;

const NUMBER_FIELDS = [
  "price",
  "power",
  "stock",
  "gpuLength",
  "maxGpuLength",
  "wattage",
  "tdp",
  "maxTdp",
] as const;

const ARRAY_FIELDS = [
  "supportedFormFactors",
  "supportedSockets",
  "matchTokens",
  "excludeTokens",
] as const;

export interface SanitizedComponent {
  patch: Partial<PcComponent>;
  error?: string;
}

export function sanitizeComponentInput(input: unknown): SanitizedComponent {
  if (!input || typeof input !== "object") return { patch: {}, error: "Invalid data." };
  const raw = input as Record<string, unknown>;
  const patch: Partial<PcComponent> = {};

  for (const field of STRING_FIELDS) {
    const value = raw[field];
    if (typeof value === "string") {
      (patch as Record<string, unknown>)[field] = value.trim().slice(0, 500);
    }
  }

  for (const field of NUMBER_FIELDS) {
    const value = raw[field];
    if (value === "" || value === null || value === undefined) continue;
    const parsed = typeof value === "number" ? value : Number(value);
    if (Number.isFinite(parsed) && parsed >= 0) {
      (patch as Record<string, unknown>)[field] = Math.round(parsed);
    }
  }

  for (const field of ARRAY_FIELDS) {
    const value = raw[field];
    if (Array.isArray(value)) {
      (patch as Record<string, unknown>)[field] = value
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 30);
    } else if (typeof value === "string") {
      (patch as Record<string, unknown>)[field] = value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 30);
    }
  }

  if (typeof raw.igpu === "boolean") patch.igpu = raw.igpu;

  if (typeof raw.category === "string") {
    if (!CATEGORIES.includes(raw.category as Category)) {
      return { patch, error: "Unknown category." };
    }
    patch.category = raw.category as Category;
  }

  if (patch.name !== undefined && patch.name.length < 2) {
    return { patch, error: "Component name must be at least 2 characters." };
  }
  if (patch.price !== undefined && patch.price < 0) {
    return { patch, error: "Price cannot be negative." };
  }

  return { patch };
}

export function validateNewComponent(patch: Partial<PcComponent>): string | null {
  if (!patch.name) return "Component name is required.";
  if (!patch.brand) return "Component brand is required.";
  if (!patch.category) return "Component category is required.";
  if (typeof patch.price !== "number" || patch.price <= 0) return "Price is required.";
  if (typeof patch.power !== "number") return "Component power is required (0 is allowed).";
  return null;
}
