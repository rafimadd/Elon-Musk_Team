import { NextResponse } from "next/server";
import { createBuild, getComponents, listBuildsForUser } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { buildSnapshot, evaluate, type SelectedMap } from "@/lib/compatibility";
import type { Category, PcComponent } from "@/lib/types";

interface PartInput {
  category?: string;
  componentId?: string;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  return NextResponse.json({ builds: await listBuildsForUser(user.id) });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });

  const body = (await request.json().catch(() => null)) as
    | { name?: string; parts?: PartInput[] }
    | null;

  const name = body?.name?.trim() ?? "";
  if (name.length < 2) {
    return NextResponse.json({ error: "Build name must be at least 2 characters." }, { status: 400 });
  }
  if (!Array.isArray(body?.parts) || body.parts.length === 0) {
    return NextResponse.json({ error: "Build has no components yet." }, { status: 400 });
  }

  const components = await getComponents();
  const byId = new Map(components.map((component) => [component.id, component]));
  const selected: SelectedMap = {};

  for (const part of body.parts) {
    if (!part?.componentId || !part?.category) {
      return NextResponse.json({ error: "Component data is incomplete." }, { status: 400 });
    }
    const component = byId.get(part.componentId);
    if (!component) {
      return NextResponse.json(
        { error: `Component ${part.componentId} is no longer available.` },
        { status: 409 }
      );
    }
    if (component.category !== part.category) {
      return NextResponse.json({ error: "Component category does not match." }, { status: 400 });
    }
    if (selected[component.category]) {
      return NextResponse.json(
        { error: `Category ${component.category} was selected more than once.` },
        { status: 400 }
      );
    }
    selected[component.category as Category] = component as PcComponent;
  }

  const result = evaluate(selected);
  if (!result.canSave) {
    return NextResponse.json(
      {
        error: "Build did not pass the compatibility check.",
        issues: result.issues,
      },
      { status: 422 }
    );
  }

  const snapshot = buildSnapshot(selected, name);
  const build = await createBuild({
    userId: user.id,
    name,
    parts: snapshot.parts,
    totalPrice: snapshot.totalPrice,
    totalPower: snapshot.totalPower,
  });

  return NextResponse.json({ build }, { status: 201 });
}
