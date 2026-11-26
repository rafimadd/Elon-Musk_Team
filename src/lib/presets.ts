import { evaluate, type SelectedMap } from "./compatibility";
import type { Category, PcComponent } from "./types";

export interface BuildPreset {
  id: string;
  name: string;
  eyebrow: string;
  description: string;
  useCase: string;
  accent: string;
  parts: Partial<Record<Category, string>>;
}

export const PRESETS: BuildPreset[] = [
  {
    id: "budget-1080p",
    name: "Starter 1080p",
    eyebrow: "Best value",
    description:
      "A budget-friendly Intel build for esports and 1080p gaming. All required components included.",
    useCase: "Valorant · CS2 · Dota 2",
    accent: "#c9f75b",
    parts: {
      CPU: "cpu-i5-14400f",
      MOTHERBOARD: "mb-b760m-k-d4",
      RAM: "ram-ddr4-16",
      GPU: "gpu-rtx5050",
      STORAGE: "storage-a400",
      PSU: "psu-cv550",
      CASE: "case-trinity",
      COOLER: "cooler-se224",
    },
  },
  {
    id: "entry-am5",
    name: "Entry AM5",
    eyebrow: "Upgrade friendly",
    description:
      "Step into AM5 with the Ryzen 5 7500F. The CPU upgrade path stays open all the way to Ryzen 9000.",
    useCase: "1080p high gaming · light streaming",
    accent: "#64d8ff",
    parts: {
      CPU: "cpu-r5-7500f",
      MOTHERBOARD: "mb-b650m-a",
      RAM: "ram-ddr5-16",
      GPU: "gpu-rx9060xt-8",
      STORAGE: "storage-a400",
      PSU: "psu-cv550",
      CASE: "case-trinity",
      COOLER: "cooler-se224",
    },
  },
  {
    id: "sweet-spot-1440p",
    name: "Sweet Spot 1440p",
    eyebrow: "Best balance",
    description:
      "Ryzen 5 9600X and RX 9060 XT 16GB. The most sensible combo for 1440p gaming and creative work.",
    useCase: "1440p gaming · photo/video editing",
    accent: "#ffb84d",
    parts: {
      CPU: "cpu-r5-9600x",
      MOTHERBOARD: "mb-b650m-a",
      RAM: "ram-ddr5-16",
      GPU: "gpu-rx9060xt-16",
      STORAGE: "storage-p3plus",
      PSU: "psu-rm750e",
      CASE: "case-h5flow",
      COOLER: "cooler-ag400",
    },
  },
  {
    id: "creator",
    name: "Creator Studio",
    eyebrow: "Productivity",
    description:
      "Core Ultra 5 245K with 32GB DDR5 and RTX 5060 Ti 16GB. For rendering, 4K editing, and local AI.",
    useCase: "Premiere · Blender · Stable Diffusion",
    accent: "#b79cff",
    parts: {
      CPU: "cpu-ultra5-245k",
      MOTHERBOARD: "mb-z890-a",
      RAM: "ram-ddr5-32-tforce",
      GPU: "gpu-rtx5060ti",
      STORAGE: "storage-990pro",
      PSU: "psu-gx850",
      CASE: "case-lancool216",
      COOLER: "cooler-le520",
    },
  },
  {
    id: "flagship-4k",
    name: "Flagship 4K",
    eyebrow: "No compromise",
    description:
      "Ryzen 7 9800X3D and RTX 5080. The ultimate build for 4K, ray tracing, and competitive frame rates.",
    useCase: "4K gaming · VR · heavy rendering",
    accent: "#ff7a9c",
    parts: {
      CPU: "cpu-r7-9800x3d",
      MOTHERBOARD: "mb-b850-tuf",
      RAM: "ram-ddr5-32-trident",
      GPU: "gpu-rtx5080",
      STORAGE: "storage-sn850x",
      PSU: "psu-edge1200",
      CASE: "case-6500x",
      COOLER: "cooler-lf3-360",
    },
  },
  {
    id: "am4-value",
    name: "AM4 Value",
    eyebrow: "Budget upgrade",
    description:
      "Ryzen 7 5700X3D on proven AM4 hardware. Big gaming performance for a fraction of a new-platform build.",
    useCase: "1080p/1440p gaming · streaming",
    accent: "#a3e635",
    parts: {
      CPU: "cpu-r7-5700x3d",
      MOTHERBOARD: "mb-b550-plus-tuf",
      RAM: "ram-ddr4-32-vengeance",
      GPU: "gpu-rx7600",
      STORAGE: "storage-nv3",
      PSU: "psu-mwe650",
      CASE: "case-popair",
      COOLER: "cooler-phantom-spirit",
    },
  },
];

export function resolvePreset(
  preset: BuildPreset,
  components: PcComponent[]
): SelectedMap {
  const byId = new Map(components.map((component) => [component.id, component]));
  const selected: SelectedMap = {};
  for (const [category, id] of Object.entries(preset.parts)) {
    const component = byId.get(id);
    if (component) selected[category as Category] = component;
  }
  return selected;
}

export function presetTotal(preset: BuildPreset, components: PcComponent[]): number {
  return evaluate(resolvePreset(preset, components)).totalPrice;
}

export function getPreset(id: string): BuildPreset | undefined {
  return PRESETS.find((preset) => preset.id === id);
}
