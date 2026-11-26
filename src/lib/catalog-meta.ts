import type { Category, PcComponent } from "./types";
import { CATEGORIES } from "./types";

export const CATEGORY_META: Record<
  Category,
  {
    label: string;
    short: string;
    description: string;
    required: boolean;
    blurb: string;
  }
> = {
  CPU: {
    label: "Processor",
    short: "CPU",
    description: "The brain of every build. Pick a socket and core count that fit your needs.",
    required: true,
    blurb: "Gaming, productivity, or all-rounder.",
  },
  MOTHERBOARD: {
    label: "Motherboard",
    short: "MB",
    description: "The foundation that ties every component together. Socket and RAM type must match.",
    required: true,
    blurb: "Check socket, chipset, and form factor.",
  },
  RAM: {
    label: "Memory",
    short: "RAM",
    description: "Capacity and speed for multitasking, gaming, and heavy applications.",
    required: true,
    blurb: "DDR4 or DDR5, matching your motherboard.",
  },
  GPU: {
    label: "Graphics Card",
    short: "GPU",
    description: "The deciding factor for gaming and rendering. Make sure it fits your case.",
    required: false,
    blurb: "Frame rates and VRAM for your target resolution.",
  },
  STORAGE: {
    label: "Storage",
    short: "SSD",
    description: "Home for your OS, games, and files. NVMe is faster than SATA.",
    required: true,
    blurb: "Capacity and read/write speed.",
  },
  PSU: {
    label: "Power Supply",
    short: "PSU",
    description: "The heart of your build's power. Don't skimp on this one.",
    required: true,
    blurb: "Enough wattage with safe headroom.",
  },
  CASE: {
    label: "Case",
    short: "Case",
    description: "The home for every component. Watch airflow and GPU clearance.",
    required: true,
    blurb: "Form factor, airflow, and looks.",
  },
  COOLER: {
    label: "Cooler",
    short: "Cooler",
    description: "Keep CPU temperatures low, especially with high-power processors.",
    required: false,
    blurb: "Air cooler or liquid AIO.",
  },
};

export const CATEGORY_ORDER: Category[] = [...CATEGORIES];

export const CATEGORY_COUNT = CATEGORY_ORDER.length;

export const CATEGORY_ACCENT: Record<Category, string> = {
  CPU: "#c9f75b",
  MOTHERBOARD: "#64d8ff",
  RAM: "#b79cff",
  GPU: "#ff7a9c",
  STORAGE: "#ffb84d",
  PSU: "#7dd3fc",
  CASE: "#e5e7eb",
  COOLER: "#a3e635",
};

export function specSummary(component: PcComponent): string {
  switch (component.category) {
    case "CPU":
      return [component.socket, component.capacity, component.tdp ? `${component.tdp}W` : ""]
        .filter(Boolean)
        .join(" · ");
    case "MOTHERBOARD":
      return [component.socket, component.ramType, component.formFactor]
        .filter(Boolean)
        .join(" · ");
    case "RAM":
      return [component.ramType, component.capacity].filter(Boolean).join(" · ");
    case "GPU":
      return [
        component.capacity,
        component.gpuLength ? `${component.gpuLength}mm` : "",
        component.power ? `${component.power}W` : "",
      ]
        .filter(Boolean)
        .join(" · ");
    case "STORAGE":
      return [component.capacity, component.power ? `${component.power}W` : ""]
        .filter(Boolean)
        .join(" · ");
    case "PSU":
      return [component.wattage ? `${component.wattage}W` : "", component.efficiency]
        .filter(Boolean)
        .join(" · ");
    case "CASE":
      return [
        component.supportedFormFactors?.join("/"),
        component.maxGpuLength ? `max ${component.maxGpuLength}mm` : "",
      ]
        .filter(Boolean)
        .join(" · ");
    case "COOLER":
      return [
        component.supportedSockets?.slice(0, 3).join("/"),
        component.maxTdp ? `max ${component.maxTdp}W` : "",
      ]
        .filter(Boolean)
        .join(" · ");
    default:
      return "";
  }
}

export function categoryLabel(category: Category): string {
  return CATEGORY_META[category].label;
}
