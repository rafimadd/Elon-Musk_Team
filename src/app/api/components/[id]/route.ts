import { NextResponse } from "next/server";
import { deleteComponent, updateComponent } from "@/lib/db";
import { getAdminUser } from "@/lib/auth";
import { sanitizeComponentInput } from "@/lib/component-input";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Only admins can edit components." }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const { patch, error } = sanitizeComponentInput(body);
  if (error) return NextResponse.json({ error }, { status: 400 });
  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "No changes." }, { status: 400 });
  }

  const component = await updateComponent(id, patch, { source: "manual" });
  if (!component) return NextResponse.json({ error: "Component not found." }, { status: 404 });
  return NextResponse.json({ component });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Only admins can delete components." }, { status: 403 });
  }
  const { id } = await params;
  const deleted = await deleteComponent(id);
  if (!deleted) return NextResponse.json({ error: "Component not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
