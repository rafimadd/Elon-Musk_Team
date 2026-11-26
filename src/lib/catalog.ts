import seed from "../../data/seed.json";
import type { PcComponent } from "./types";

export {
  CATEGORY_META,
  CATEGORY_ORDER,
  CATEGORY_COUNT,
  categoryLabel,
  specSummary,
} from "./catalog-meta";

export const SEED_COMPONENTS = (seed.components as unknown as PcComponent[]).map(
  (component) => ({
    ...component,
    priceHistory: component.priceHistory ?? [],
  })
);
