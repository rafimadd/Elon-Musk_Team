"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoaderIcon, TrashIcon } from "@/components/icons";
import { useConfirm } from "@/components/ui/confirm";

export function DeleteBuildButton({
  id,
  name,
  variant = "icon",
  redirectTo,
}: {
  id: string;
  name: string;
  variant?: "icon" | "full";
  redirectTo?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { confirm, dialog } = useConfirm();

  async function remove() {
    const confirmed = await confirm({
      title: "Delete build?",
      description: `“${name}” will be permanently deleted. This action cannot be undone.`,
      confirmLabel: "Delete build",
      tone: "danger",
    });
    if (!confirmed) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/builds/${id}`, { method: "DELETE" });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Failed to delete build.");
      if (redirectTo) {
        router.push(redirectTo);
      }
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed to delete build.");
      setLoading(false);
    }
  }

  if (variant === "full") {
    return (
      <div>
        <button onClick={remove} disabled={loading} className="btn btn-ghost btn-sm text-red-300">
          {loading ? <LoaderIcon className="h-3.5 w-3.5" /> : <TrashIcon className="h-3.5 w-3.5" />}
          Delete build
        </button>
        {error && <p className="mt-1 text-[0.65rem] text-red-300">{error}</p>}
        {dialog}
      </div>
    );
  }

  return (
    <>
      <button
        onClick={remove}
        disabled={loading}
        className="btn btn-ghost btn-icon h-8 w-8 text-white/40 hover:text-red-300"
        aria-label={`Delete build ${name}`}
        title="Delete build"
      >
        {loading ? <LoaderIcon className="h-3.5 w-3.5" /> : <TrashIcon className="h-3.5 w-3.5" />}
      </button>
      {dialog}
    </>
  );
}
