export function PcTower({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 430"
      fill="none"
      className={className}
      aria-hidden="true"
      role="img"
    >
      <defs>
        <linearGradient id="caseBody" x1="80" y1="20" x2="320" y2="410" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1a1e24" />
          <stop offset="1" stopColor="#0a0c0f" />
        </linearGradient>
        <linearGradient id="glass" x1="60" y1="40" x2="300" y2="380" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.02" />
          <stop offset="1" stopColor="#c9f75b" stopOpacity="0.04" />
        </linearGradient>
        <linearGradient id="gpuBody" x1="80" y1="215" x2="280" y2="215" gradientUnits="userSpaceOnUse">
          <stop stopColor="#252b32" />
          <stop offset="0.5" stopColor="#181d23" />
          <stop offset="1" stopColor="#252b32" />
        </linearGradient>
        <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
          <stop stopColor="#c9f75b" stopOpacity="0.35" />
          <stop offset="1" stopColor="#c9f75b" stopOpacity="0" />
        </radialGradient>
        <filter id="softGlow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>

      <ellipse cx="180" cy="408" rx="120" ry="14" fill="#000" opacity="0.5" />
      <ellipse cx="180" cy="408" rx="90" ry="8" fill="#c9f75b" opacity="0.06" filter="url(#softGlow)" />

      <rect x="52" y="18" width="256" height="386" rx="26" fill="url(#caseBody)" stroke="#2c323a" />
      <rect x="64" y="30" width="232" height="362" rx="18" fill="url(#glass)" stroke="#ffffff" strokeOpacity="0.08" />

      {/* Motherboard */}
      <rect x="82" y="56" width="170" height="206" rx="8" fill="#0c1511" stroke="#20352a" />
      <path d="M92 70h40M92 78h24M92 86h48M92 94h30" stroke="#2e5a42" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M228 70v160M220 70v160" stroke="#1d3127" strokeWidth="1.2" />
      <rect x="96" y="108" width="48" height="48" rx="4" fill="#0a0e0c" stroke="#2b4436" />
      <rect x="104" y="116" width="32" height="32" rx="3" fill="#111a15" stroke="#36533f" />

      {/* CPU cooler */}
      <circle cx="120" cy="132" r="33" fill="#0b0e0c" stroke="#39463a" />
      <circle cx="120" cy="132" r="27" fill="#111612" stroke="#c9f75b" strokeOpacity="0.2" />
      <g opacity="0.85">
        <path d="M120 105c11 8 11 17 0 25" stroke="#c9f75b" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
        <path d="M147 132c-8 11-17 11-25 0" stroke="#c9f75b" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
        <path d="M120 159c-11-8-11-17 0-25" stroke="#c9f75b" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
        <path d="M93 132c8-11 17-11 25 0" stroke="#c9f75b" strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
      </g>
      <circle cx="120" cy="132" r="6" fill="#c9f75b" opacity="0.9" />
      <circle cx="120" cy="132" r="16" fill="url(#glow)" />

      {/* RAM */}
      <g>
        <rect x="188" y="82" width="10" height="92" rx="2" fill="#151a20" stroke="#33404b" />
        <rect x="202" y="82" width="10" height="92" rx="2" fill="#151a20" stroke="#33404b" />
        <rect x="216" y="82" width="10" height="92" rx="2" fill="#151a20" stroke="#33404b" />
        <rect x="190" y="86" width="6" height="6" rx="1" fill="#c9f75b" opacity="0.7" />
        <rect x="204" y="86" width="6" height="6" rx="1" fill="#64d8ff" opacity="0.6" />
        <rect x="218" y="86" width="6" height="6" rx="1" fill="#c9f75b" opacity="0.7" />
      </g>

      {/* GPU */}
      <rect x="82" y="196" width="200" height="56" rx="8" fill="url(#gpuBody)" stroke="#3a424c" />
      <rect x="88" y="202" width="188" height="44" rx="6" fill="#101419" stroke="#2a3139" />
      <circle cx="124" cy="224" r="16" fill="#090c0f" stroke="#39434d" />
      <circle cx="172" cy="224" r="16" fill="#090c0f" stroke="#39434d" />
      <g opacity="0.7">
        <path d="M124 210c6 5 6 9 0 14M136 224c-5 6-9 6-14 0M124 238c-6-5-6-9 0-14M110 224c5-6 9-6 14 0" stroke="#c9f75b" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M172 210c6 5 6 9 0 14M184 224c-5 6-9 6-14 0M172 238c-6-5-6-9 0-14M158 224c5-6 9-6 14 0" stroke="#64d8ff" strokeWidth="1.3" strokeLinecap="round" />
      </g>
      <path d="M244 208h24v32h-24" stroke="#3a424c" />
      <circle cx="270" cy="224" r="3" fill="#c9f75b" />
      <text x="238" y="228" fill="#9aa2ad" fontSize="7" fontFamily="monospace">RTX</text>

      {/* PSU shroud */}
      <rect x="82" y="304" width="200" height="66" rx="8" fill="#0b0e12" stroke="#2a3139" />
      <circle cx="118" cy="337" r="21" fill="#0e1217" stroke="#333b45" />
      <g opacity="0.55">
        <path d="M118 318c8 6 8 12 0 18M136 337c-6 8-12 8-18 0M118 356c-8-6-8-12 0-18M100 337c6-8 12-8 18 0" stroke="#6d7783" strokeWidth="1.2" strokeLinecap="round" />
      </g>
      <circle cx="118" cy="337" r="4" fill="#c9f75b" opacity="0.8" />
      <text x="152" y="333" fill="#78818d" fontSize="7" fontFamily="monospace" letterSpacing="1">1200W</text>
      <text x="152" y="345" fill="#4f5863" fontSize="6" fontFamily="monospace" letterSpacing="1">80+ PLATINUM</text>
      <rect x="152" y="352" width="54" height="3" rx="1.5" fill="#242b33" />
      <rect x="152" y="352" width="38" height="3" rx="1.5" fill="#c9f75b" opacity="0.65" />

      {/* Front fans */}
      <g opacity="0.8">
        <circle cx="284" cy="110" r="20" fill="#0b0e12" stroke="#2f3740" />
        <circle cx="284" cy="164" r="20" fill="#0b0e12" stroke="#2f3740" />
        <circle cx="284" cy="218" r="20" fill="#0b0e12" stroke="#2f3740" />
        <path d="M284 94c6 6 6 10 0 16M300 110c-6 6-10 6-16 0M284 126c-6-6-6-10 0-16M268 110c6-6 10-6 16 0" stroke="#c9f75b" strokeWidth="1.2" opacity="0.45" />
        <path d="M284 148c6 6 6 10 0 16M300 164c-6 6-10 6-16 0M284 180c-6-6-6-10 0-16M268 164c6-6 10-6 16 0" stroke="#64d8ff" strokeWidth="1.2" opacity="0.35" />
        <path d="M284 202c6 6 6 10 0 16M300 218c-6 6-10 6-16 0M284 234c-6-6-6-10 0-16M268 218c6-6 10-6 16 0" stroke="#c9f75b" strokeWidth="1.2" opacity="0.45" />
      </g>

      {/* accents */}
      <path d="M64 330h232" stroke="#ffffff" strokeOpacity="0.05" />
      <rect x="76" y="392" width="208" height="2" rx="1" fill="#c9f75b" opacity="0.25" />
      <circle cx="180" cy="410" r="2" fill="#c9f75b" opacity="0.6" />
    </svg>
  );
}
