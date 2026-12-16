import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getComponents, getPresets } from "@/lib/db";
import { AdminClient } from "@/components/admin/admin-client";
import Link from "next/link";
import { LockIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  description: "Manage the Rakitin component catalog, build presets, and market prices.",
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");

  if (user.role !== "admin") {
    return (
      <div className="container-page flex min-h-[60vh] items-center justify-center py-16">
        <div className="card max-w-md p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-red-400/20 bg-red-400/[0.06] text-red-300">
            <LockIcon className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold">Admin access required</h1>
          <p className="mt-2 text-sm leading-relaxed text-white/40">
            This page can only be opened by an account with the admin role. Sign in with an admin
            account to manage the component catalog.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Link href="/" className="btn btn-ghost btn-sm">
              Back home
            </Link>
            <Link href="/builder" className="btn btn-primary btn-sm">
              Open builder
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [components, presets] = await Promise.all([getComponents(), getPresets()]);
  return (
    <AdminClient
      initialComponents={components}
      initialPresets={presets}
      adminName={user.name}
    />
  );
}
