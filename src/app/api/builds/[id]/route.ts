import { NextResponse } from "next/server";
import { deleteBuild, getBuildById } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  const { id } = await params;
  const build = await getBuildById(id);
  if (!build || (build.userId !== user.id && user.role !== "admin")) {
    return NextResponse.json({ error: "Build not found." }, { status: 404 });
  }
  return NextResponse.json({ build });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  const { id } = await params;
  const deleted = await deleteBuild(id, user.id, user.role === "admin");
  if (!deleted) return NextResponse.json({ error: "Build not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
