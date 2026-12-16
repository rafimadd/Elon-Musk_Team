import { NextResponse } from "next/server";
import { addPreset, getComponents, getPresets } from "@/lib/db";
import { getAdminUser } from "@/lib/auth";
import {
  presetNameExists,
  sanitizePresetInput,
  validatePresetParts,
} from "@/lib/preset-input";

export async function GET() {
  const presets = await getPresets();
  return NextResponse.json({ presets, count: presets.length });
}

export async function POST(request: Request) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Only admins can add presets." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const { input, error } = sanitizePresetInput(body);
  if (error || !input) return NextResponse.json({ error }, { status: 400 });

  const [components, presets] = await Promise.all([getComponents(), getPresets()]);
  const partError = validatePresetParts(input.parts, components);
  if (partError) return NextResponse.json({ error: partError }, { status: 400 });
  if (presetNameExists(input.name, presets)) {
    return NextResponse.json(
      { error: "A preset with that name already exists." },
      { status: 409 }
    );
  }

  try {
    const created = await addPreset(input);
    return NextResponse.json({ preset: created }, { status: 201 });
  } catch (caught) {
    if (caught instanceof Error && caught.message === "PRESET_NAME_EXISTS") {
      return NextResponse.json(
        { error: "A preset with that name already exists." },
        { status: 409 }
      );
    }
    throw caught;
  }
}
