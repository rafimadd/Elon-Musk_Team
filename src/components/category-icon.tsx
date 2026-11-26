import type { ComponentType, SVGProps } from "react";
import type { Category } from "@/lib/types";
import {
  CaseIcon,
  CircuitIcon,
  CoolerIcon,
  CpuIcon,
  GpuIcon,
  PsuIcon,
  RamIcon,
  StorageIcon,
} from "./icons";

const MAP: Record<Category, ComponentType<SVGProps<SVGSVGElement>>> = {
  CPU: CpuIcon,
  MOTHERBOARD: CircuitIcon,
  RAM: RamIcon,
  GPU: GpuIcon,
  STORAGE: StorageIcon,
  PSU: PsuIcon,
  CASE: CaseIcon,
  COOLER: CoolerIcon,
};

export function CategoryIcon({
  category,
  className = "h-5 w-5",
}: {
  category: Category;
  className?: string;
}) {
  const Icon = MAP[category];
  return <Icon className={className} />;
}
