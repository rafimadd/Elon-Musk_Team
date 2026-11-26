"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { PublicUser } from "@/lib/types";
import { formatIDR } from "@/lib/format";
import { Modal } from "@/components/ui/modal";
import { ArrowRight, LoaderIcon, LockIcon, SaveIcon } from "@/components/icons";

export function SaveBuildModal({
  open,
  onClose,
  user,
  defaultName,
  total,
  saving,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  user: PublicUser | null;
  defaultName: string;
  total: number;
  saving: boolean;
  onSave: (name: string) => void;
}) {
  const [name, setName] = useState(defaultName);

  useEffect(() => {
    if (open) setName(defaultName);
  }, [open, defaultName]);

  if (!user) {
    return (
      <Modal
        open={open}
        onClose={onClose}
        title="Sign in to save your build"
        description="Your build is kept as a draft in this browser. Once signed in, you can save it to your account."
        size="sm"
        footer={
          <>
            <button onClick={onClose} className="btn btn-ghost btn-sm">
              Not now
            </button>
            <Link href="/register?next=/builder" className="btn btn-primary btn-sm">
              Sign up free
            </Link>
          </>
        }
      >
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime/10 text-lime">
              <LockIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-medium">Draft safe in your browser</p>
              <p className="mt-0.5 text-xs text-white/40">
                Come back anytime; your component picks won&apos;t be lost.
              </p>
            </div>
          </div>
          <Link
            href="/login?next=/builder"
            className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-medium transition hover:border-lime/30 hover:bg-lime/[0.05]"
          >
            Already have an account? Sign in
            <ArrowRight className="h-4 w-4 text-lime" />
          </Link>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Save build"
      description="Give your build a name. Prices and components will be saved as a snapshot."
      size="sm"
      footer={
        <>
          <button onClick={onClose} className="btn btn-ghost btn-sm" disabled={saving}>
            Cancel
          </button>
          <button
            onClick={() => onSave(name)}
            className="btn btn-primary btn-sm"
            disabled={saving || name.trim().length < 2}
          >
            {saving ? <LoaderIcon className="h-3.5 w-3.5" /> : <SaveIcon className="h-3.5 w-3.5" />}
            {saving ? "Saving..." : "Save build"}
          </button>
        </>
      }
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (name.trim().length >= 2 && !saving) onSave(name);
        }}
      >
        <label htmlFor="build-name" className="label">
          Build name
        </label>
        <input
          id="build-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="input"
          placeholder="Example: My first 1440p gaming PC"
          maxLength={80}
          autoFocus
        />
        <div className="mt-4 flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
          <span className="text-xs text-white/40">Build total</span>
          <span className="font-display text-lg font-bold text-lime">{formatIDR(total)}</span>
        </div>
        <p className="mt-3 text-[0.65rem] leading-relaxed text-white/30">
          Saved builds can&apos;t be edited. Load one back into the builder to create a new version
          with a different name.
        </p>
      </form>
    </Modal>
  );
}
