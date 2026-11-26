"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { PublicUser } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Logo } from "./logo";
import { CloseIcon, LogOutIcon, MenuIcon, UserIcon } from "./icons";

const NAV = [
  { href: "/builder", label: "PC Builder" },
  { href: "/#kategori", label: "Categories" },
  { href: "/#preset", label: "Presets" },
  { href: "/builds", label: "My Builds" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetch("/api/auth/me", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { user: PublicUser | null }) => {
        if (alive) setUser(data.user);
      })
      .catch(() => {
        if (alive) setUser(null);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [pathname]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  const isActive = (href: string) =>
    href === "/builder" ? pathname.startsWith("/builder") : pathname === href;

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#07080a]/80 backdrop-blur-xl">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime/50 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="container-page relative flex h-[68px] items-center justify-between gap-4">
        <Link href="/" className="shrink-0" aria-label="Rakitin home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative rounded-full px-3.5 py-2 text-[0.82rem] font-medium text-white/60 transition hover:bg-white/[0.04] hover:text-white",
                isActive(item.href) && "bg-white/[0.06] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
              )}
            >
              {item.label}
              {isActive(item.href) && (
                <span className="absolute -bottom-[3px] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-lime shadow-[0_0_8px_rgba(201,247,91,0.9)]" />
              )}
            </Link>
          ))}
          {user?.role === "admin" && (
            <Link
              href="/admin"
              className={cn(
                "relative rounded-full px-3.5 py-2 text-[0.82rem] font-medium text-white/60 transition hover:bg-white/[0.04] hover:text-white",
                pathname.startsWith("/admin") &&
                  "bg-white/[0.06] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
              )}
            >
              Admin
              {pathname.startsWith("/admin") && (
                <span className="absolute -bottom-[3px] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-lime shadow-[0_0_8px_rgba(201,247,91,0.9)]" />
              )}
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {loading ? (
            <div className="h-9 w-36 animate-pulse rounded-full bg-white/[0.05]" />
          ) : user ? (
            <>
              <Link
                href="/builds"
                className="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.035] py-1.5 pl-1.5 pr-3.5 transition hover:border-lime/25 hover:bg-white/[0.06] hover:shadow-[0_0_24px_-10px_rgba(201,247,91,0.5)]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-lime text-[0.7rem] font-bold text-ink">
                  {initials(user.name)}
                </span>
                <span className="max-w-28 truncate text-xs font-medium text-white/80">
                  {user.name.split(" ")[0]}
                </span>
                {user.role === "admin" && (
                  <span className="rounded-full bg-violet/15 px-1.5 py-0.5 font-mono text-[0.55rem] font-bold tracking-wider text-violet">
                    ADMIN
                  </span>
                )}
              </Link>
              <button
                onClick={logout}
                className="btn btn-ghost btn-icon"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOutIcon className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">
                Sign in
              </Link>
              <Link
                href="/builder"
                className="btn btn-primary btn-sm shadow-[0_10px_30px_-12px_rgba(201,247,91,0.7)]"
              >
                Start Building
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {!loading && !user && (
            <Link href="/login" className="btn btn-ghost btn-sm">
              Sign in
            </Link>
          )}
          <button
            onClick={() => setOpen((value) => !value)}
            className="btn btn-ghost btn-icon"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-white/[0.07] bg-[#08090b] px-5 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col" aria-label="Mobile navigation">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="border-b border-white/[0.06] py-3 text-sm font-medium text-white/75 last:border-0"
              >
                {item.label}
              </Link>
            ))}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="border-b border-white/[0.06] py-3 text-sm font-medium text-violet"
              >
                Admin Panel
              </Link>
            )}
          </nav>
          <div className="mt-4 flex items-center gap-3">
            {user ? (
              <>
                <div className="flex flex-1 items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lime text-xs font-bold text-ink">
                    {initials(user.name)}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-[0.7rem] text-muted">{user.email}</p>
                  </div>
                </div>
                <button onClick={logout} className="btn btn-ghost btn-sm">
                  <LogOutIcon className="h-4 w-4" /> Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn btn-ghost flex-1">
                  <UserIcon className="h-4 w-4" /> Sign in
                </Link>
                <Link href="/builder" className="btn btn-primary flex-1">
                  Start Building
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}
