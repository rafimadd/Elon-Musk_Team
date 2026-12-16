import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getBuildById } from "@/lib/db";
import { CATEGORY_ACCENT, CATEGORY_META, CATEGORY_ORDER } from "@/lib/catalog-meta";
import { formatDateTime, formatIDR } from "@/lib/format";
import { CategoryIcon } from "@/components/category-icon";
import { DeleteBuildButton } from "@/components/builds/delete-build-button";
import {
  ArrowRight,
  ChevronLeftIcon,
  CpuIcon,
  ZapIcon,
} from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Build Details",
};

export default async function BuildDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/builds/${id}`);

  const build = await getBuildById(id);
  if (!build || (build.userId !== user.id && user.role !== "admin")) notFound();

  const parts = [...build.parts].sort(
    (a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category)
  );

  return (
    <div className="container-page relative py-10 sm:py-14">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(600px_160px_at_25%_0%,rgba(201,247,91,0.06),transparent_70%)]" />
      <nav className="relative flex items-center gap-2 text-[0.68rem] text-white/30" aria-label="Breadcrumb">
        <Link href="/builds" className="inline-flex items-center gap-1 transition hover:text-white/60">
          <ChevronLeftIcon className="h-3.5 w-3.5" /> My Builds
        </Link>
        <span>/</span>
        <span className="truncate text-white/55">{build.name}</span>
      </nav>

      <div className="relative mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">
            <span className="h-px w-6 bg-lime/60" />
            Saved build
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {build.name}
          </h1>
          <p className="mt-2 text-sm text-white/40">
            Saved {formatDateTime(build.createdAt)} · {parts.length} components
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DeleteBuildButton id={build.id} name={build.name} variant="full" redirectTo="/builds" />
          <Link
            href={`/builder?build=${build.id}`}
            className="btn btn-primary shadow-[0_14px_40px_-16px_rgba(201,247,91,0.8)]"
          >
            <CpuIcon className="h-4 w-4" /> Load into builder
          </Link>
        </div>
      </div>

      <div className="relative mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
            <h2 className="font-display text-lg font-semibold">Components</h2>
            <span className="font-mono text-[0.6rem] text-white/30">snapshot at save time</span>
          </div>
          <div className="divide-y divide-white/[0.05]">
            {parts.map((part) => {
              const meta = CATEGORY_META[part.category];
              const accent = CATEGORY_ACCENT[part.category];
              return (
                <div
                  key={part.category}
                  className="flex items-center gap-3.5 px-5 py-4 transition hover:bg-white/[0.02]"
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.02]"
                    style={{ color: accent }}
                  >
                    <CategoryIcon category={part.category} className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.6rem] uppercase tracking-wider text-white/25">
                      {meta?.label ?? part.category}
                    </p>
                    <p className="truncate text-sm font-medium">{part.name}</p>
                    <p className="mt-0.5 text-[0.68rem] text-white/35">{part.spec}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-xs text-white/70">{formatIDR(part.price)}</p>
                    <p className="mt-0.5 text-[0.6rem] text-white/25">{part.power}W</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="relative overflow-hidden rounded-2xl border border-lime/15 bg-[radial-gradient(circle_at_20%_0%,rgba(201,247,91,0.1),transparent_60%)] p-5 shadow-[0_24px_60px_-44px_rgba(201,247,91,0.55)]">
            <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime/50 to-transparent" />
            <p className="text-[0.6rem] uppercase tracking-wider text-white/30">Total price</p>
            <p className="mt-1 font-display text-3xl font-bold text-lime drop-shadow-[0_0_20px_rgba(201,247,91,0.25)]">
              {formatIDR(build.totalPrice)}
            </p>
            <p className="mt-1 text-[0.62rem] text-white/25">
              Price at save time, not the current price.
            </p>

            <div className="segmented mt-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <span key={index} data-on={index < parts.length} />
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <p className="flex items-center gap-1 text-[0.55rem] uppercase tracking-wider text-white/30">
                  <ZapIcon className="h-3 w-3 text-amber-300" /> Power
                </p>
                <p className="mt-1 font-display text-lg font-semibold">{build.totalPower}W</p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <p className="text-[0.55rem] uppercase tracking-wider text-white/30">Components</p>
                <p className="mt-1 font-display text-lg font-semibold">{parts.length}/8</p>
              </div>
            </div>

            <Link href={`/builder?build=${build.id}`} className="btn btn-primary mt-4 w-full">
              Create a new version <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mt-2.5 text-center text-[0.6rem] leading-relaxed text-white/25">
              Saved builds cannot be edited directly. Load one into the builder to create a new
              copy with current prices.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
            <p className="text-[0.65rem] font-medium text-white/45">Note</p>
            <p className="mt-1.5 text-[0.68rem] leading-relaxed text-white/30">
              Prices on this page are a snapshot from when the build was saved. Open the builder
              to see the latest market prices for the same components.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
