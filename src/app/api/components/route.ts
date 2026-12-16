import { NextResponse } from "next/server";
import { addComponent, getComponents } from "@/lib/db";
import { getAdminUser } from "@/lib/auth";
import {
  sanitizeComponentInput,
  validateNewComponent,
} from "@/lib/component-input";
import type { Category } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const query = searchParams.get("q")?.toLowerCase() ?? "";
  let components = await getComponents();

  if (category) {
    components = components.filter((component) => component.category === category);
  }
  if (query) {
    components = components.filter((component) =>
      `${component.name} ${component.brand} ${component.capacity ?? ""}`
        .toLowerCase()
        .includes(query)
    );
  }

  return NextResponse.json({ components, count: components.length });
}

export async function POST(request: Request) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Only admins can add components." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const { patch, error } = sanitizeComponentInput(body);
  if (error) return NextResponse.json({ error }, { status: 400 });
  const validation = validateNewComponent(patch);
  if (validation) return NextResponse.json({ error: validation }, { status: 400 });

  const created = await addComponent({
    ...patch,
    name: patch.name!,
    brand: patch.brand!,
    category: patch.category as Category,
    price: patch.price!,
    power: patch.power ?? 0,
    description: patch.description ?? "",
    stock: patch.stock ?? 0,
    supportedFormFactors: patch.supportedFormFactors,
    supportedSockets: patch.supportedSockets,
    marketQuery: patch.marketQuery,
    matchTokens: patch.matchTokens,
    excludeTokens: patch.excludeTokens,
    priceSourceUrl: undefined,
  });

  return NextResponse.json({ component: created }, { status: 201 });
}
