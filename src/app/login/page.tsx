import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getComponents, getPresets } from "@/lib/db";
import { AuthForm } from "@/components/auth/auth-form";
import { Logo } from "@/components/logo";
import { CheckCircleIcon, CpuIcon, ShieldIcon, ZapIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Rakitin account to save and continue your PC builds.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;
  if (user) redirect(params.next && params.next.startsWith("/") ? params.next : "/builds");

  const next = params.next && params.next.startsWith("/") ? params.next : "/builder";
  const [components, presets] = await Promise.all([getComponents(), getPresets()]);

  return (
    <div className="container-page grid min-h-[calc(100vh-68px)] items-center gap-16 py-12 lg:grid-cols-2">
      <div className="mx-auto w-full max-w-md">
        <AuthForm mode="login" next={next} />
      </div>

      <div className="relative hidden lg:block">
        <div className="pointer-events-none absolute -inset-10 rounded-[3rem] bg-lime/[0.04] blur-3xl" />
        <div className="animated-border relative overflow-hidden rounded-[1.5rem] p-7">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-20" />
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-lime/[0.08] blur-3xl" />
          <div className="relative">
            <Logo />
            <h2 className="mt-8 max-w-sm font-display text-3xl font-bold leading-tight">
              Every build saved in one place.
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/45">
              Once signed in, you can save builds, load them back, and compare component prices
              anytime.
            </p>

            <div className="mt-7 space-y-3">
              {[
                {
                  icon: ShieldIcon,
                  title: "Automatic compatibility check",
                  text: "Socket, RAM, case, and power are checked before a build is saved.",
                },
                {
                  icon: ZapIcon,
                  title: "Live market prices",
                  text: "The total updates as you pick or swap components.",
                },
                {
                  icon: CpuIcon,
                  title: "Eight full categories",
                  text: "From CPU to cooler, everything can be picked and customized.",
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-lime/10 text-lime">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[0.8rem] font-medium">{item.title}</p>
                    <p className="mt-0.5 text-[0.7rem] leading-relaxed text-white/35">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2">
              {[
                [String(components.length), "components"],
                ["8", "categories"],
                [String(presets.length), "presets"],
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-center"
                >
                  <p className="font-display text-lg font-bold text-lime">{value}</p>
                  <p className="text-[0.55rem] uppercase tracking-wider text-white/30">{label}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-2 text-[0.65rem] text-white/30">
              <CheckCircleIcon className="h-3.5 w-3.5 text-lime" />
              Free, no credit card required.
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-[0.65rem] text-white/25">
          <Link href="/" className="transition hover:text-white/60">
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
