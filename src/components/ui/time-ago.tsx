"use client";

import { useEffect, useState } from "react";
import { timeAgo } from "@/lib/format";

export function TimeAgo({ iso, className = "" }: { iso?: string; className?: string }) {
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (!iso) {
      setLabel("not available");
      return;
    }
    const update = () => setLabel(timeAgo(iso));
    update();
    const interval = window.setInterval(update, 60_000);
    return () => window.clearInterval(interval);
  }, [iso]);

  return (
    <span className={className} suppressHydrationWarning>
      {label || "just now"}
    </span>
  );
}
