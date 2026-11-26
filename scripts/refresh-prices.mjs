#!/usr/bin/env node
/**
 * Refresh market prices from Tokopedia search results.
 * Run: node scripts/refresh-prices.mjs [--limit=12] [--category=GPU] [--source=estimated] [--dry]
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SEED = path.join(ROOT, "data", "seed.json");
const DB = path.join(ROOT, "data", "db.json");
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? "true"];
  })
);
const DRY = args.dry === "true";
const LIMIT = Number(args.limit || 999);
const CATEGORY = args.category || "";
const SOURCE = args.source || "";
const DELAY = Number(args.delay || 450);
const CONCURRENCY = Number(args.concurrency || 2);

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");

const normalize = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

function hasToken(title, token) {
  const t = title.toLowerCase();
  if (token.length <= 3 && /^[a-z0-9]+$/.test(token)) {
    return new RegExp(`(?:^|[^a-z0-9])${token}(?:$|[^a-z0-9])`, "i").test(t);
  }
  return normalize(t).includes(normalize(token));
}

function isPlaceholderPrice(price) {
  const digits = String(price);
  return /^(\d)\1{5,}$/.test(digits);
}

function extractProducts(html) {
  const parts = html.split('data-testid="divFindProduct#');
  const items = [];
  for (const part of parts.slice(1)) {
    const chunk = part.slice(0, 14000);
    const spans = [...chunk.matchAll(/<span[^>]*>([\s\S]{3,240}?)<\/span>/g)]
      .map((m) => decode(m[1].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim())
      .filter(
        (t) =>
          t.length >= 6 &&
          !/^Rp\s?[\d.]+$/i.test(t) &&
          !/^(hemat|terjual|rating|stok|promo|baru|official)/i.test(t) &&
          !/^[\d.]+$/.test(t)
      );
    const title = spans[0] || "";
    const priceMatch = chunk.match(/>Rp\s?([\d.]+)</);
    if (!title || !priceMatch) continue;
    const price = parseInt(priceMatch[1].replace(/\./g, ""), 10);
    if (!Number.isFinite(price) || price < 100_000 || price > 250_000_000) continue;
    if (isPlaceholderPrice(price)) continue;
    items.push({ title, price });
    if (items.length >= 16) break;
  }
  return items;
}

async function fetchSearch(query) {
  const url = "https://www.tokopedia.com/find/" + encodeURIComponent(query).replace(/%20/g, "-");
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(url, {
      headers: {
        "user-agent": UA,
        accept: "text/html,application/xhtml+xml",
        "accept-language": "id-ID,id;q=0.9,en;q=0.8",
      },
      signal: AbortSignal.timeout(25_000),
      cache: "no-store",
    });
    if (res.ok) return { html: await res.text(), url };
    if (res.status === 429 || res.status === 403 || res.status >= 500) {
      await new Promise((r) => setTimeout(r, 2200 * (attempt + 1)));
      continue;
    }
    throw new Error(`HTTP ${res.status}`);
  }
  throw new Error("Blocked by Tokopedia");
}

function pickPrice(products, component) {
  const tokens = component.matchTokens || [];
  const excludes = component.excludeTokens || [];
  const strict = products.filter(
    (p) => tokens.every((t) => hasToken(p.title, t)) && !excludes.some((t) => hasToken(p.title, t))
  );
  const loose = products.filter((p) => tokens.every((t) => hasToken(p.title, t)));
  const pool = strict.length > 0 ? strict : loose;
  if (!pool.length) return { price: 0, samples: 0, titles: [] };
  const prices = pool.map((p) => p.price).sort((a, b) => a - b);
  // Drop the cheapest and most expensive 10% when there are enough samples.
  const cut = prices.length >= 8 ? 1 : 0;
  const trimmed = prices.slice(cut, prices.length - cut || undefined);
  const median = trimmed[Math.floor((trimmed.length - 1) / 2)];
  return { price: median, samples: pool.length, titles: pool.slice(0, 4).map((p) => `${p.title} — Rp${p.price}`) };
}

function formatRp(n) {
  return "Rp" + n.toLocaleString("id-ID");
}

function readStore() {
  if (fs.existsSync(DB)) {
    const db = JSON.parse(fs.readFileSync(DB, "utf8"));
    return { file: DB, data: db, key: "components" };
  }
  const seed = JSON.parse(fs.readFileSync(SEED, "utf8"));
  return { file: SEED, data: seed, key: "components" };
}

async function main() {
  const store = readStore();
  const all = store.data[store.key];
  let targets = all.filter((c) => c.marketQuery);
  if (CATEGORY) targets = targets.filter((c) => c.category === CATEGORY);
  if (SOURCE) targets = targets.filter((c) => c.priceSource === SOURCE);
  targets = targets.slice(0, LIMIT);

  console.log(`Refreshing ${targets.length} components from Tokopedia...`);
  let updated = 0;
  let failed = 0;
  const queue = [...targets];

  async function worker() {
    while (queue.length) {
      const component = queue.shift();
      if (!component) return;
      try {
        const { html, url } = await fetchSearch(component.marketQuery);
        const products = extractProducts(html);
        const result = pickPrice(products, component);
        if (!result.price) {
          failed++;
          console.log(`x ${component.id}: no matching results (${products.length} products)`);
          continue;
        }
        const prev = component.price;
        const now = new Date().toISOString();
        console.log(
          `ok ${component.id}: ${formatRp(result.price)} (${result.samples} samples, previously ${formatRp(prev)})`
        );
        if (result.titles.length) console.log(`   ${result.titles[0]}`);
        if (!DRY) {
          component.price = result.price;
          component.priceUpdatedAt = now;
          component.priceSource = "tokopedia";
          component.priceSourceUrl = url;
          component.priceHistory = [
            ...(component.priceHistory || []).slice(-11),
            { price: result.price, at: now },
          ];
          fs.writeFileSync(store.file, JSON.stringify(store.data, null, 2) + "\n");
        }
        updated++;
      } catch (err) {
        failed++;
        console.log(`x ${component.id}: ${err.message}`);
      }
      await new Promise((r) => setTimeout(r, DELAY));
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  console.log(`\nDone. ${updated} updated, ${failed} failed.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
