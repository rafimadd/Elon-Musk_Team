import type { PcComponent, PriceRefreshResult } from "./types";

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const CACHE_MS = 10 * 60 * 1000;
const MAX_PRICE = 250_000_000;

const decode = (value: string) =>
  value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

function hasToken(title: string, token: string): boolean {
  const lower = title.toLowerCase();
  if (token.length <= 3 && /^[a-z0-9]+$/.test(token)) {
    return new RegExp(`(?:^|[^a-z0-9])${token}(?:$|[^a-z0-9])`, "i").test(lower);
  }
  return normalize(lower).includes(normalize(token));
}

interface Product {
  title: string;
  price: number;
}

function isPlaceholderPrice(price: number): boolean {
  return /^(\d)\1{5,}$/.test(String(price));
}

function extractProducts(html: string): Product[] {
  const parts = html.split('data-testid="divFindProduct#');
  const items: Product[] = [];
  for (const part of parts.slice(1)) {
    const chunk = part.slice(0, 14_000);
    const spans = [...chunk.matchAll(/<span[^>]*>([\s\S]{3,240}?)<\/span>/g)]
      .map((match) =>
        decode(match[1].replace(/<[^>]+>/g, " "))
          .replace(/\s+/g, " ")
          .trim()
      )
      .filter(
        (text) =>
          text.length >= 6 &&
          !/^Rp\s?[\d.]+$/i.test(text) &&
          !/^(hemat|terjual|rating|stok|promo|baru|official)/i.test(text) &&
          !/^[\d.]+$/.test(text)
      );
    const title = spans[0] ?? "";
    const priceMatch = chunk.match(/>Rp\s?([\d.]+)</);
    if (!title || !priceMatch) continue;
    const price = Number.parseInt(priceMatch[1].replace(/\./g, ""), 10);
    if (!Number.isFinite(price) || price < 100_000 || price > MAX_PRICE) continue;
    if (isPlaceholderPrice(price)) continue;
    items.push({ title, price });
    if (items.length >= 16) break;
  }
  return items;
}

async function fetchSearch(query: string): Promise<{ html: string; url: string }> {
  const url = "https://www.tokopedia.com/find/" + encodeURIComponent(query).replace(/%20/g, "-");
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await fetch(url, {
      headers: {
        "user-agent": UA,
        accept: "text/html,application/xhtml+xml",
        "accept-language": "id-ID,id;q=0.9,en;q=0.8",
      },
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });
    if (response.ok) return { html: await response.text(), url };
    if (response.status === 429 || response.status === 403 || response.status >= 500) {
      await new Promise((resolve) => setTimeout(resolve, 1800 * (attempt + 1)));
      continue;
    }
    throw new Error(`Tokopedia returned HTTP ${response.status}`);
  }
  throw new Error("Price search is being rate-limited by Tokopedia");
}

function pickMedian(products: Product[], component: PcComponent): { price: number; samples: number } {
  const tokens = component.matchTokens ?? [];
  const excludes = component.excludeTokens ?? [];
  const strict = products.filter(
    (product) =>
      tokens.every((token) => hasToken(product.title, token)) &&
      !excludes.some((token) => hasToken(product.title, token))
  );
  const loose = products.filter((product) =>
    tokens.every((token) => hasToken(product.title, token))
  );
  const pool = strict.length > 0 ? strict : loose;
  if (pool.length === 0) return { price: 0, samples: 0 };
  const prices = pool.map((product) => product.price).sort((a, b) => a - b);
  const cut = prices.length >= 8 ? 1 : 0;
  const trimmed = cut > 0 ? prices.slice(cut, prices.length - cut) : prices;
  return {
    price: trimmed[Math.floor((trimmed.length - 1) / 2)],
    samples: pool.length,
  };
}

async function mapLimit<T, R>(
  items: T[],
  limit: number,
  mapper: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await mapper(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

export async function refreshMarketPrices(
  components: PcComponent[],
  options: { force?: boolean } = {}
): Promise<PriceRefreshResult[]> {
  const now = Date.now();
  const results = await mapLimit(components, 2, async (component): Promise<PriceRefreshResult> => {
    const updatedAt = new Date(component.priceUpdatedAt).getTime();
    if (!options.force && Number.isFinite(updatedAt) && now - updatedAt < CACHE_MS) {
      return {
        id: component.id,
        ok: true,
        price: component.price,
        previousPrice: component.price,
        updatedAt: component.priceUpdatedAt,
        sourceUrl: component.priceSourceUrl,
        cached: true,
      };
    }
    if (!component.marketQuery) {
      return { id: component.id, ok: false, error: "This component has no market price keyword." };
    }
    try {
      const { html, url } = await fetchSearch(component.marketQuery);
      const products = extractProducts(html);
      const picked = pickMedian(products, component);
      if (!picked.price) {
        return { id: component.id, ok: false, error: "No matching listings found." };
      }
      return {
        id: component.id,
        ok: true,
        price: picked.price,
        previousPrice: component.price,
        updatedAt: new Date().toISOString(),
        sourceUrl: url,
        samples: picked.samples,
      };
    } catch (error) {
      return {
        id: component.id,
        ok: false,
        error: error instanceof Error ? error.message : "Failed to fetch market price.",
      };
    }
  });

  return results;
}
