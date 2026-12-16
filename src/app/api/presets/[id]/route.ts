import { NextResponse } from "next/server";
import { deletePreset, getComponents, getPresets, updatePreset } from "@/lib/db";
import { getAdminUser } from "@/lib/auth";
import {
  presetNameExists,
  sanitizePresetInput,
  validatePresetParts,
} from "@/lib/preset-input";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Only admins can edit presets." }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const { input, error } = sanitizePresetInput(body);
  if (error || !input) return NextResponse.json({ error }, { status: 400 });

  const [components, presets] = await Promise.all([getComponents(), getPresets()]);
  const partError = validatePresetParts(input.parts, components);
  if (partError) return NextResponse.json({ error: partError }, { status: 400 });
  if (presetNameExists(input.name, presets, id)) {
    return NextResponse.json(
      { error: "A preset with that name already exists." },
      { status: 409 }
    );
  }

  try {
    const preset = await updatePreset(id, input);
    if (!preset) return NextResponse.json({ error: "Preset not found." }, { status: 404 });
    return NextResponse.json({ preset });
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

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Only admins can delete presets." }, { status: 403 });
  }
  const { id } = await params;
  const deleted = await deletePreset(id);
  if (!deleted) return NextResponse.json({ error: "Preset not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
