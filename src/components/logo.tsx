import type { SVGProps } from "react";

export function LogoMark({ className = "h-8 w-8", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M20 2.5 34.5 11v18L20 37.5 5.5 29V11L20 2.5Z"
        fill="#c9f75b"
      />
      <path
        d="M20 8 29.5 13.5v13L20 32l-9.5-5.5v-13L20 8Z"
        fill="#0a0b0c"
      />
      <path
        d="M15.2 26V14h5.9c3 0 4.7 1.5 4.7 4 0 1.8-.9 3-2.5 3.6l3.1 4.4h-3.5l-2.7-4h-2v4h-3Zm3-6.4h2.6c1.3 0 2-.6 2-1.6 0-1.1-.7-1.6-2-1.6h-2.6v3.2Z"
        fill="#c9f75b"
      />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className="h-8 w-8" />
      {!compact && (
        <span className="font-display text-[1.15rem] font-bold tracking-[-0.04em]">
          rakitin<span className="text-lime">.</span>
        </span>
      )}
    </span>
  );
}
