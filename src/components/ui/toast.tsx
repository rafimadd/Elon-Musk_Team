"use client";

import { useCallback, useState } from "react";
import { AlertIcon, CheckCircleIcon, InfoIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

export type ToastTone = "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

let counter = 0;

export function useToasts() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    (message: string, tone: ToastTone = "info") => {
      const id = ++counter;
      setToasts((current) => [...current, { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
      }, 4500);
    },
    []
  );

  return { toasts, push, dismiss };
}

export function ToastViewport({
  toasts,
  dismiss,
}: {
  toasts: ToastItem[];
  dismiss: (id: number) => void;
}) {
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[80] flex w-[min(92vw,380px)] flex-col gap-2">
      {toasts.map((toast) => {
        const Icon =
          toast.tone === "success" ? CheckCircleIcon : toast.tone === "error" ? AlertIcon : InfoIcon;
        return (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto fade-up flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-xl",
              toast.tone === "success" && "border-lime/25 bg-[#11170c]/95 text-lime",
              toast.tone === "error" && "border-red-400/25 bg-[#1a0e10]/95 text-red-300",
              toast.tone === "info" && "border-white/10 bg-[#111318]/95 text-white/80"
            )}
            role="status"
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="flex-1 leading-relaxed">{toast.message}</p>
            <button
              onClick={() => dismiss(toast.id)}
              className="text-white/40 transition hover:text-white"
              aria-label="Tutup notifikasi"
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}
