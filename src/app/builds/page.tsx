import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listBuildsForUser } from "@/lib/db";
import { CATEGORY_META } from "@/lib/catalog-meta";
import { formatDate, formatIDR, formatNumber } from "@/lib/format";
import { DeleteBuildButton } from "@/components/builds/delete-build-button";
import { SiteFooter } from "@/components/site-footer";
import {
  ArrowRight,
  CpuIcon,
  PackageIcon,
  SaveIcon,
  ZapIcon,
} from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Builds",
  description: "The PC builds you have saved in Rakitin.",
};

export default async function BuildsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/builds");

  const builds = await listBuildsForUser(user.id);
  const totalValue = builds.reduce((sum, build) => sum + build.totalPrice, 0);
  const totalParts = builds.reduce((sum, build) => sum + build.parts.length, 0);

  return (
    <>
      <div className="container-page relative py-10 sm:py-14">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(600px_160px_at_25%_0%,rgba(201,247,91,0.06),transparent_70%)]" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <nav className="flex items-center gap-2 text-[0.68rem] text-white/30" aria-label="Breadcrumb">
              <Link href="/" className="transition hover:text-white/60">
                Home
              </Link>
              <span>/</span>
              <span className="text-white/55">My Builds</span>
            </nav>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              My <span className="text-gradient">Builds</span>
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/45">
              Every build you have saved. Load one back into the builder to create a new version,
              or delete the ones you no longer use.
            </p>
          </div>
          <Link
            href="/builder"
            className="btn btn-primary self-start shadow-[0_14px_40px_-16px_rgba(201,247,91,0.8)] sm:self-auto"
          >
            <CpuIcon className="h-4 w-4" /> Build a new PC
          </Link>
        </div>

        <div className="relative mt-8 grid gap-3 sm:grid-cols-3">
          {[
            { label: "Saved builds", value: `${builds.length}`, icon: SaveIcon, accent: "#c9f75b" },
            { label: "Total components", value: formatNumber(totalParts), icon: PackageIcon, accent: "#64d8ff" },
            { label: "Build value", value: formatIDR(totalValue), icon: ZapIcon, accent: "#ffb84d" },
          ].map((stat) => (
            <div key={stat.label} className="card card-spotlight flex items-center gap-3 p-4">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl border"
                style={{
                  borderColor: `${stat.accent}26`,
                  background: `${stat.accent}0f`,
                  color: stat.accent,
                }}
              >
                <stat.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[0.62rem] uppercase tracking-wider text-white/30">
                  {stat.label}
                </p>
                <p className="mt-0.5 font-display text-lg font-semibold">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {builds.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-16 text-center">
            <SaveIcon className="mx-auto h-10 w-10 text-white/20" />
            <h2 className="mt-4 font-display text-xl font-semibold">No saved builds yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/35">
              Put together your first build in the builder, then press Save Build to keep it here.
            </p>
            <Link href="/builder" className="btn btn-primary mt-5">
              Start building <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {builds.map((build) => {
              const cpu = build.parts.find((part) => part.category === "CPU");
              const gpu = build.parts.find((part) => part.category === "GPU");
              return (
                <article
                  key={build.id}
                  className="card card-spotlight hover-lift relative flex flex-col overflow-hidden p-5"
                >
                  <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime/30 to-transparent" />
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-white/25">
                        {formatDate(build.createdAt)}
                      </p>
                      <h2 className="mt-1 truncate font-display text-xl font-semibold">
                        {build.name}
                      </h2>
                    </div>
                    <DeleteBuildButton id={build.id} name={build.name} />
                  </div>

                  <div className="mt-4 space-y-1.5">
                    {cpu && (
                      <div className="flex items-center gap-2 text-[0.72rem] text-white/50">
                        <span className="w-8 shrink-0 font-mono text-[0.58rem] text-white/25">
                          CPU
                        </span>
                        <span className="truncate">{cpu.name}</span>
                      </div>
                    )}
                    {gpu && (
                      <div className="flex items-center gap-2 text-[0.72rem] text-white/50">
                        <span className="w-8 shrink-0 font-mono text-[0.58rem] text-white/25">
                          GPU
                        </span>
                        <span className="truncate">{gpu.name}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-[0.72rem] text-white/50">
                      <span className="w-8 shrink-0 font-mono text-[0.58rem] text-white/25">
                        Total
                      </span>
                      <span>
                        {build.parts.length} components · {build.totalPower}W
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {build.parts.map((part) => (
                      <span key={part.category} className="chip !px-2 !py-1 !text-[0.58rem]">
                        {CATEGORY_META[part.category]?.short ?? part.category}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4">
                    <div className="segmented">
                      {Array.from({ length: 8 }).map((_, index) => (
                        <span key={index} data-on={index < build.parts.length} />
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
                    <div>
                      <p className="text-[0.58rem] uppercase tracking-wider text-white/25">
                        Total price
                      </p>
                      <p className="font-display text-lg font-bold text-lime">
                        {formatIDR(build.totalPrice)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/builds/${build.id}`} className="btn btn-ghost btn-sm">
                        Details
                      </Link>
                      <Link href={`/builder?build=${build.id}`} className="btn btn-dark btn-sm">
                        Load <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <SiteFooter />
    </>
  );
}
