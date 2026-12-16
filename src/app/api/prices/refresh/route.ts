import { NextResponse } from "next/server";
import { getComponents, updatePrices } from "@/lib/db";
import { refreshMarketPrices } from "@/lib/price-provider";
import type { PriceRefreshResult } from "@/lib/types";

export const maxDuration = 60;

const rateBucket = new Map<string, { count: number; reset: number }>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const current = rateBucket.get(key);
  if (!current || current.reset < now) {
    rateBucket.set(key, { count: 1, reset: now + 10 * 60_000 });
    return false;
  }
  current.count += 1;
  return current.count > 40;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many price requests. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  const body = (await request.json().catch(() => null)) as
    | { ids?: string[]; force?: boolean }
    | null;

  if (!Array.isArray(body?.ids) || body.ids.length === 0) {
    return NextResponse.json({ error: "Select at least one component." }, { status: 400 });
  }
  if (body.ids.length > 12) {
    return NextResponse.json({ error: "A maximum of 12 components per request." }, { status: 400 });
  }

  const components = await getComponents();
  const byId = new Map(components.map((component) => [component.id, component]));
  const targets = body.ids
    .map((id) => byId.get(id))
    .filter((component): component is NonNullable<typeof component> => Boolean(component));

  if (targets.length === 0) {
    return NextResponse.json({ error: "Component not found." }, { status: 404 });
  }

  const results: PriceRefreshResult[] = await refreshMarketPrices(targets, {
    force: body.force !== false,
  });

  const updates = results
    .filter(
      (result): result is PriceRefreshResult & { price: number; updatedAt: string } =>
        result.ok && !result.cached && typeof result.price === "number" && !!result.updatedAt
    )
    .map((result) => ({
      id: result.id,
      price: result.price,
      sourceUrl: result.sourceUrl,
      updatedAt: result.updatedAt,
    }));

  if (updates.length > 0) {
    await updatePrices(updates);
  }

  return NextResponse.json({ results });
}
