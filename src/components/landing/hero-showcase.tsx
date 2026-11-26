"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatedPrice } from "@/components/ui/number-flow";
import { PcTower } from "@/components/pc-tower";
import { ArrowRight, CheckCircleIcon, ZapIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

export interface ShowcaseBuild {
  id: string;
  name: string;
  eyebrow: string;
  total: number;
  power: number;
  recommendedPsu: number;
  parts: number;
  cpu: string;
  gpu: string;
  psu: string;
  compatible: boolean;
}

export function HeroShowcase({ builds }: { builds: ShowcaseBuild[] }) {
  const [active, setActive] = useState(0);
  const build = builds[active] ?? builds[0];
  if (!build) return null;

  return (
    <div className="relative">
      <div className="absolute -inset-10 rounded-[3rem] bg-[radial-gradient(circle_at_50%_30%,rgba(201,247,91,0.14),transparent_65%)] blur-2xl" />
      <div className="animated-border relative overflow-hidden rounded-[2rem] p-3 shadow-[0_50px_140px_-50px_rgba(0,0,0,0.95)] sm:p-4">
        <div className="flex items-center justify-between gap-2 px-1 pb-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-lime/80 shadow-[0_0_8px_rgba(201,247,91,0.8)]" />
            <span className="ml-2 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-white/35">
              build_preview
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-lime/20 bg-lime/[0.07] px-2 py-1 font-mono text-[0.55rem] uppercase tracking-wider text-lime">
            <span className="status-dot" /> live
          </span>
        </div>

        <div className="scanline relative overflow-hidden rounded-[1.5rem] border border-white/[0.06] bg-[radial-gradient(circle_at_50%_20%,rgba(201,247,91,0.1),transparent_55%)]">
          <div className="grid-bg absolute inset-0 opacity-40" />
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime/[0.08] blur-3xl" />
          <div className="relative mx-auto flex h-[330px] max-w-[320px] items-center justify-center sm:h-[380px]">
            <PcTower className="h-full w-auto animate-[float-y_7s_ease-in-out_infinite] drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)]" />
            <div className="absolute left-0 top-8 hidden w-[130px] animate-[float-y_5.5s_ease-in-out_infinite] rounded-xl border border-white/10 bg-[#0c0f13]/90 px-3 py-2 shadow-xl backdrop-blur sm:block">
              <p className="font-mono text-[0.52rem] uppercase tracking-[0.16em] text-white/35">CPU</p>
              <p className="mt-0.5 truncate text-[0.68rem] font-medium text-white/85">{build.cpu}</p>
            </div>
            <div className="absolute right-0 top-[38%] hidden w-[128px] animate-[float-y_6.5s_ease-in-out_infinite] rounded-xl border border-white/10 bg-[#0c0f13]/90 px-3 py-2 shadow-xl backdrop-blur [animation-delay:-2s] sm:block">
              <p className="font-mono text-[0.52rem] uppercase tracking-[0.16em] text-white/35">GPU</p>
              <p className="mt-0.5 truncate text-[0.68rem] font-medium text-white/85">{build.gpu}</p>
            </div>
            <div className="absolute bottom-8 right-1 hidden w-[120px] animate-[float-y_6s_ease-in-out_infinite] rounded-xl border border-white/10 bg-[#0c0f13]/90 px-3 py-2 shadow-xl backdrop-blur [animation-delay:-4s] sm:block">
              <p className="font-mono text-[0.52rem] uppercase tracking-[0.16em] text-white/35">PSU</p>
              <p className="mt-0.5 truncate text-[0.68rem] font-medium text-white/85">{build.psu}</p>
            </div>
            <div className="absolute bottom-4 left-3 hidden items-center gap-1.5 rounded-full border border-lime/20 bg-[#0a0c0f]/90 px-2.5 py-1 font-mono text-[0.52rem] uppercase tracking-wider text-lime backdrop-blur sm:flex">
              <CheckCircleIcon className="h-3 w-3" /> compatibility clear
            </div>
          </div>

          <div className="relative border-t border-white/[0.07] bg-[#090b0e]/80 px-4 py-4 backdrop-blur">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[0.65rem] font-medium uppercase tracking-[0.14em] text-white/35">
                  {build.name}
                </p>
                <AnimatedPrice
                  value={build.total}
                  className="mt-1 block font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
                />
              </div>
              <div className="flex gap-2">
                <span className="chip">
                  <ZapIcon className="h-3 w-3 text-amber-300" /> {build.power}W
                </span>
                <span className="chip">
                  <CheckCircleIcon className="h-3 w-3 text-lime" /> {build.parts}/8 parts
                </span>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {builds.map((item, index) => (
                  <button
                    key={item.id}
                    onClick={() => setActive(index)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[0.65rem] font-medium transition",
                      index === active
                        ? "border-lime/40 bg-lime/10 text-lime shadow-[0_0_20px_-8px_rgba(201,247,91,0.7)]"
                        : "border-white/10 bg-white/[0.03] text-white/45 hover:border-white/20 hover:text-white/75"
                    )}
                    aria-pressed={index === active}
                  >
                    {item.eyebrow}
                  </button>
                ))}
              </div>
              <Link
                href={`/builder?preset=${build.id}`}
                className="group inline-flex items-center gap-1.5 text-[0.72rem] font-medium text-lime transition hover:text-lime/80"
              >
                Open
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
