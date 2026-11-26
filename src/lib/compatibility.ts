import { specSummary } from "./catalog";
import type {
  BuildIssue,
  BuildResult,
  Category,
  PcComponent,
  SavedPart,
  VerifiedBuild,
} from "./types";

export const REQUIRED_CATEGORIES: Category[] = [
  "CPU",
  "MOTHERBOARD",
  "RAM",
  "STORAGE",
  "PSU",
  "CASE",
];

export type SelectedMap = Partial<Record<Category, PcComponent>>;

export function estimatePower(components: Iterable<PcComponent>): number {
  let total = 20;
  for (const component of components) total += component.power || 0;
  return total;
}

export function recommendedWattage(totalPower: number): number {
  const target = totalPower + 100;
  return Math.ceil(target / 50) * 50;
}

export function evaluate(selected: SelectedMap): BuildResult {
  const issues: BuildIssue[] = [];
  const cpu = selected.CPU;
  const motherboard = selected.MOTHERBOARD;
  const ram = selected.RAM;
  const gpu = selected.GPU;
  const psu = selected.PSU;
  const casing = selected.CASE;
  const cooler = selected.COOLER;

  const selectedValues = Object.values(selected).filter(
    (component): component is PcComponent => Boolean(component)
  );
  const missing = REQUIRED_CATEGORIES.filter((category) => !selected[category]);

  if (selectedValues.length === 0) {
    issues.push({
      level: "info",
      title: "Build is still empty",
      detail: "Start picking components, or use Auto Build to fill everything in.",
    });
  } else if (missing.length > 0) {
    issues.push({
      level: "info",
      title: "Required components are missing",
      detail: `Complete: ${missing.map((category) => categoryLabelSafe(category)).join(", ")}.`,
    });
  }

  if (cpu && motherboard && !same(cpu.socket, motherboard.socket)) {
    issues.push({
      level: "error",
      title: "CPU socket mismatch",
      detail: `${cpu.name} uses ${cpu.socket}, while ${motherboard.name} uses ${motherboard.socket}.`,
    });
  }

  if (motherboard && ram && !same(motherboard.ramType, ram.ramType)) {
    issues.push({
      level: "error",
      title: "RAM type mismatch",
      detail: `The motherboard uses ${motherboard.ramType}, but the selected RAM is ${ram.ramType}.`,
    });
  }

  if (motherboard && casing) {
    const fits = (casing.supportedFormFactors ?? []).some((form) =>
      same(form, motherboard.formFactor)
    );
    if (!fits) {
      issues.push({
        level: "error",
        title: "Motherboard does not fit the case",
        detail: `${motherboard.formFactor} is not supported by ${casing.name} (${(casing.supportedFormFactors ?? []).join("/")}).`,
      });
    }
  }

  if (gpu && casing && (gpu.gpuLength ?? 0) > (casing.maxGpuLength ?? 0)) {
    issues.push({
      level: "error",
      title: "GPU is too long",
      detail: `${gpu.name} needs ${gpu.gpuLength}mm, but ${casing.name} only supports ${casing.maxGpuLength}mm.`,
    });
  }

  if (cpu && cooler) {
    const socketSupported = (cooler.supportedSockets ?? []).some((socket) =>
      same(socket, cpu.socket)
    );
    if (!socketSupported) {
      issues.push({
        level: "error",
        title: "Cooler does not support the socket",
        detail: `${cooler.name} supports ${(cooler.supportedSockets ?? []).join("/")}, not ${cpu.socket}.`,
      });
    } else if ((cooler.maxTdp ?? 0) < (cpu.tdp ?? 0)) {
      issues.push({
        level: "warning",
        title: "Cooler capacity is insufficient",
        detail: `${cooler.name} can cool ${cooler.maxTdp}W, while the CPU is ${cpu.tdp}W.`,
      });
    }
  }

  const totalPower = estimatePower(selectedValues);
  const recommendedPsu = recommendedWattage(totalPower);

  if (psu) {
    if (psu.wattage! < totalPower) {
      issues.push({
        level: "error",
        title: "PSU wattage is insufficient",
        detail: `Total power is ${totalPower}W, but the PSU is only ${psu.wattage}W.`,
      });
    } else if (psu.wattage! < recommendedPsu) {
      issues.push({
        level: "warning",
        title: "PSU headroom is tight",
        detail: `At least ${recommendedPsu}W is recommended for safe peak loads.`,
      });
    }
  }

  if (!gpu && selectedValues.length > 0 && cpu && cpu.igpu === false) {
    issues.push({
      level: "error",
      title: "No graphics output",
      detail: `${cpu.name} has no integrated graphics. Add a GPU so the PC can display an image.`,
    });
  } else if (!gpu && selectedValues.length > 0) {
    issues.push({
      level: "warning",
      title: "GPU not selected",
      detail: "This CPU has integrated graphics, but a discrete GPU will be much faster for gaming.",
    });
  }

  if (!cooler && cpu) {
    if ((cpu.tdp ?? 0) > 95) {
      issues.push({
        level: "warning",
        title: "Hot CPU needs a cooler",
        detail: `${cpu.name} should use an aftermarket cooler, not the stock cooler.`,
      });
    } else {
      issues.push({
        level: "info",
        title: "Cooler not selected",
        detail: `The stock cooler is usually enough for a ${cpu.tdp}W CPU. Add a cooler for lower temperatures.`,
      });
    }
  }

  const errors = issues.filter((issue) => issue.level === "error");
  const selectedCount = selectedValues.length;

  return {
    issues,
    totalPrice: selectedValues.reduce((sum, component) => sum + component.price, 0),
    totalPower,
    recommendedPsu,
    selectedCount,
    missing,
    progress: selectedCount / 8,
    canSave: errors.length === 0 && missing.length === 0,
    isCompatible: errors.length === 0,
  };
}

export function quickCheck(component: PcComponent, selected: SelectedMap): string | null {
  const cpu = selected.CPU;
  const motherboard = selected.MOTHERBOARD;
  const ram = selected.RAM;
  const gpu = selected.GPU;
  const casing = selected.CASE;
  const psu = selected.PSU;

  switch (component.category) {
    case "CPU":
      if (motherboard && !same(motherboard.socket, component.socket)) {
        return `Socket ${component.socket} does not match motherboard ${motherboard.socket}`;
      }
      return null;
    case "MOTHERBOARD":
      if (cpu && !same(cpu.socket, component.socket)) {
        return `Socket ${component.socket} does not match ${cpu.name}`;
      }
      if (ram && !same(ram.ramType, component.ramType)) {
        return `Motherboard is ${component.ramType}, RAM is ${ram.ramType}`;
      }
      return null;
    case "RAM":
      if (motherboard && !same(motherboard.ramType, component.ramType)) {
        return `Requires ${motherboard.ramType}, this component is ${component.ramType}`;
      }
      return null;
    case "GPU":
      if (casing && (component.gpuLength ?? 0) > (casing.maxGpuLength ?? 0)) {
        return `Length ${component.gpuLength}mm exceeds the case limit (${casing.maxGpuLength}mm)`;
      }
      return null;
    case "PSU": {
      const power = estimatePower(
        Object.values(selected).filter((item): item is PcComponent => Boolean(item))
      );
      const target = recommendedWattage(power);
      if (component.wattage! < power) return `Wattage ${component.wattage}W is below the total ${power}W`;
      if (component.wattage! < target) return `${target}W recommended for safe headroom`;
      return null;
    }
    case "CASE":
      if (
        motherboard &&
        !(component.supportedFormFactors ?? []).some((form) => same(form, motherboard.formFactor))
      ) {
        return `Does not support ${motherboard.formFactor}`;
      }
      if (gpu && (gpu.gpuLength ?? 0) > (component.maxGpuLength ?? 0)) {
        return `GPU ${gpu.gpuLength}mm exceeds the ${component.maxGpuLength}mm limit`;
      }
      return null;
    case "COOLER":
      if (cpu && !(component.supportedSockets ?? []).some((socket) => same(socket, cpu.socket))) {
        return `Does not support socket ${cpu.socket}`;
      }
      if (cpu && (component.maxTdp ?? 0) < (cpu.tdp ?? 0)) {
        return `Capacity ${component.maxTdp}W is below the CPU TDP of ${cpu.tdp}W`;
      }
      return null;
    case "STORAGE":
      if (psu) {
        const power = estimatePower(
          Object.values(selected).filter((item): item is PcComponent => Boolean(item))
        );
        if (psu.wattage! < power + component.power) return "PSU is close to its power limit";
      }
      return null;
    default:
      return null;
  }
}

export function autoBuild(components: PcComponent[]): SelectedMap {
  const byCategory = new Map<Category, PcComponent[]>();
  for (const component of components) {
    const list = byCategory.get(component.category) ?? [];
    list.push(component);
    byCategory.set(component.category, list);
  }

  const cheapest = (category: Category) =>
    [...(byCategory.get(category) ?? [])].sort((a, b) => a.price - b.price)[0];

  const cpu = cheapest("CPU");
  const motherboard = (byCategory.get("MOTHERBOARD") ?? [])
    .filter((part) => same(part.socket, cpu?.socket))
    .sort((a, b) => a.price - b.price)[0];
  if (!cpu || !motherboard) return {};

  const ram = (byCategory.get("RAM") ?? [])
    .filter((part) => same(part.ramType, motherboard.ramType))
    .sort((a, b) => a.price - b.price)[0];
  const gpu = cheapest("GPU");
  const storage = cheapest("STORAGE");

  const casing = (byCategory.get("CASE") ?? [])
    .filter(
      (part) =>
        (part.supportedFormFactors ?? []).some((form) => same(form, motherboard.formFactor)) &&
        (!gpu || (gpu.gpuLength ?? 0) <= (part.maxGpuLength ?? 0))
    )
    .sort((a, b) => a.price - b.price)[0];

  const cooler = (byCategory.get("COOLER") ?? [])
    .filter(
      (part) =>
        (part.supportedSockets ?? []).some((socket) => same(socket, cpu.socket)) &&
        (part.maxTdp ?? 0) >= (cpu.tdp ?? 0)
    )
    .sort((a, b) => a.price - b.price)[0];

  const chosen = [cpu, motherboard, ram, gpu, storage, casing, cooler].filter(
    (part): part is PcComponent => Boolean(part)
  );
  const targetWatt = recommendedWattage(estimatePower(chosen));
  const psu =
    (byCategory.get("PSU") ?? [])
      .filter((part) => (part.wattage ?? 0) >= targetWatt)
      .sort((a, b) => a.price - b.price)[0] ??
    (byCategory.get("PSU") ?? []).sort((a, b) => (b.wattage ?? 0) - (a.wattage ?? 0))[0];

  const result: SelectedMap = { CPU: cpu, MOTHERBOARD: motherboard };
  if (ram) result.RAM = ram;
  if (gpu) result.GPU = gpu;
  if (storage) result.STORAGE = storage;
  if (casing) result.CASE = casing;
  if (cooler) result.COOLER = cooler;
  if (psu) result.PSU = psu;
  return result;
}

export function buildSnapshot(selected: SelectedMap, name: string): VerifiedBuild {
  const parts: SavedPart[] = Object.values(selected)
    .filter((component): component is PcComponent => Boolean(component))
    .map((component) => ({
      category: component.category,
      componentId: component.id,
      name: component.name,
      brand: component.brand,
      price: component.price,
      power: component.power,
      spec: specSummary(component),
    }));

  const result = evaluate(selected);
  return {
    name,
    parts,
    totalPrice: result.totalPrice,
    totalPower: result.totalPower,
  };
}

function categoryLabelSafe(category: Category): string {
  const labels: Record<Category, string> = {
    CPU: "Processor",
    MOTHERBOARD: "Motherboard",
    RAM: "Memory",
    GPU: "Graphics Card",
    STORAGE: "Storage",
    PSU: "Power Supply",
    CASE: "Case",
    COOLER: "Cooler",
  };
  return labels[category];
}

function same(a?: string, b?: string): boolean {
  return (a ?? "").trim().toLowerCase() === (b ?? "").trim().toLowerCase();
}
