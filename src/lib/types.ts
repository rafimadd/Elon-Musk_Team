export const CATEGORIES = [
  "CPU",
  "MOTHERBOARD",
  "RAM",
  "GPU",
  "STORAGE",
  "PSU",
  "CASE",
  "COOLER",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type UserRole = "user" | "admin";

export interface PricePoint {
  price: number;
  at: string;
}

export interface PcComponent {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  power: number;
  description: string;
  stock: number;
  socket?: string;
  ramType?: string;
  formFactor?: string;
  supportedFormFactors?: string[];
  gpuLength?: number;
  maxGpuLength?: number;
  wattage?: number;
  efficiency?: string;
  tdp?: number;
  supportedSockets?: string[];
  maxTdp?: number;
  capacity?: string;
  igpu?: boolean;
  marketQuery?: string;
  matchTokens?: string[];
  excludeTokens?: string[];
  priceUpdatedAt: string;
  priceSource: string;
  priceSourceUrl?: string;
  priceHistory?: PricePoint[];
}

export interface BuildPreset {
  id: string;
  name: string;
  eyebrow: string;
  description: string;
  useCase: string;
  accent: string;
  parts: Partial<Record<Category, string>>;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface DbUser extends PublicUser {
  passwordHash: string;
}

export interface SavedPart {
  category: Category;
  componentId: string;
  name: string;
  brand: string;
  price: number;
  power: number;
  spec: string;
}

export interface SavedBuild {
  id: string;
  userId: string;
  name: string;
  createdAt: string;
  parts: SavedPart[];
  totalPrice: number;
  totalPower: number;
}

export type IssueLevel = "error" | "warning" | "info";

export interface BuildIssue {
  level: IssueLevel;
  title: string;
  detail: string;
}

export interface BuildResult {
  issues: BuildIssue[];
  totalPrice: number;
  totalPower: number;
  recommendedPsu: number;
  selectedCount: number;
  missing: Category[];
  progress: number;
  canSave: boolean;
  isCompatible: boolean;
}

export interface VerifiedBuild {
  name: string;
  parts: SavedPart[];
  totalPrice: number;
  totalPower: number;
}

export interface PriceRefreshResult {
  id: string;
  ok: boolean;
  price?: number;
  previousPrice?: number;
  updatedAt?: string;
  sourceUrl?: string;
  samples?: number;
  cached?: boolean;
  error?: string;
}
