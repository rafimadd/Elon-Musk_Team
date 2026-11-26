#!/usr/bin/env node
/** Debug helper: print Tokopedia search products for a query. */
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");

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
    items.push({ title, price });
  }
  return items;
}

async function main() {
  const query = process.argv.slice(2).join(" ");
  const url = "https://www.tokopedia.com/find/" + encodeURIComponent(query).replace(/%20/g, "-");
  const res = await fetch(url, {
    headers: {
      "user-agent": UA,
      accept: "text/html,application/xhtml+xml",
      "accept-language": "id-ID,id;q=0.9,en;q=0.8",
    },
    signal: AbortSignal.timeout(25_000),
  });
  console.log("status", res.status, url);
  const html = await res.text();
  const products = extractProducts(html);
  console.log("products:", products.length);
  for (const p of products) console.log(`- Rp${p.price.toLocaleString("id-ID")} | ${p.title}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
