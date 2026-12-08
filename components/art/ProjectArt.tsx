import type { GalleryTheme } from "@/lib/types";

/** Bespoke vector artwork for each gallery project theme, tinted with the project's accent colour. */
export default function ProjectArt({ theme, accent }: { theme: GalleryTheme; accent: string }) {
  const safe = /^#[0-9A-Fa-f]{6}$/.test(accent) ? accent : "#2563EB";
  const id = `pa-${theme}-${safe.slice(1)}`;
  return (
    <svg viewBox="0 0 320 200" className="h-full w-full" role="img" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={safe} stopOpacity="0.14" />
          <stop offset="1" stopColor={safe} stopOpacity="0.04" />
        </linearGradient>
        <pattern id={`${id}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0v20" fill="none" stroke={safe} strokeOpacity="0.12" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="320" height="200" fill={`url(#${id}-bg)`} />
      <rect width="320" height="200" fill={`url(#${id}-grid)`} />

      {theme === "smart_bin" && (
        <g>
          {/* hand + sensor waves */}
          <path d="M70 92 q20 -10 40 0" stroke={safe} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />
          <path d="M64 80 q26 -14 52 0" stroke={safe} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.35" />
          <g transform="translate(58 34)">
            <rect x="8" y="0" width="48" height="26" rx="12" fill="#FDE68A" />
            <rect x="0" y="6" width="16" height="14" rx="7" fill="#FCD34D" />
          </g>
          {/* lid open */}
          <g transform="rotate(-28 128 104)">
            <rect x="122" y="96" width="112" height="14" rx="6" fill="#0F172A" />
            <rect x="166" y="88" width="24" height="9" rx="4" fill="#334155" />
          </g>
          {/* bin */}
          <path d="M132 112 h96 l-10 76 h-76 z" fill={safe} />
          <rect x="150" y="128" width="60" height="10" rx="5" fill="#fff" opacity="0.25" />
          {/* ultrasonic sensor */}
          <rect x="152" y="144" width="56" height="20" rx="5" fill="#0F172A" />
          <circle cx="166" cy="154" r="7" fill="#CBD5E1" />
          <circle cx="194" cy="154" r="7" fill="#CBD5E1" />
          {/* fill level LEDs */}
          {["#10B981", "#10B981", "#FACC15", "#334155"].map((c, i) => (
            <circle key={i} cx={238} cy={178 - i * 14} r="5" fill={c} />
          ))}
          <path d="M248 120 l12 -8 l4 10 z" fill="#10B981" opacity="0.8" />
        </g>
      )}

      {theme === "solar_tracker" && (
        <g>
          <circle cx="248" cy="48" r="22" fill="#FACC15" />
          {Array.from({ length: 8 }).map((_, i) => (
            <rect
              key={i}
              x="246"
              y="10"
              width="4"
              height="10"
              rx="2"
              fill="#FACC15"
              transform={`rotate(${i * 45} 248 48)`}
            />
          ))}
          <path d="M226 62 L176 102" stroke="#FACC15" strokeWidth="2" strokeDasharray="4 5" />
          <path d="M236 72 L196 110" stroke="#FACC15" strokeWidth="2" strokeDasharray="4 5" />
          {/* panel */}
          <g transform="rotate(-24 150 110)">
            <rect x="92" y="94" width="116" height="40" rx="4" fill="#1E3A8A" stroke={safe} strokeWidth="4" />
            {[0, 1, 2, 3].map((c) =>
              [0, 1].map((r) => (
                <rect key={`${c}${r}`} x={98 + c * 27} y={99 + r * 16} width="23" height="13" rx="1.5" fill="#3B82F6" opacity="0.8" />
              )),
            )}
          </g>
          {/* servo pole + base */}
          <rect x="144" y="122" width="12" height="44" rx="4" fill="#64748B" />
          <rect x="124" y="160" width="52" height="20" rx="5" fill={safe} />
          <circle cx="104" cy="170" r="7" fill="#0F172A" />
          <circle cx="104" cy="170" r="3" fill="#FDE68A" />
          <circle cx="196" cy="170" r="7" fill="#0F172A" />
          <circle cx="196" cy="170" r="3" fill="#FDE68A" />
          <rect x="60" y="182" width="200" height="6" rx="3" fill="#CBD5E1" />
        </g>
      )}

      {theme === "rover" && (
        <g>
          {/* wall */}
          <g transform="translate(244 72)">
            {[0, 1, 2, 3, 4].map((r) => (
              <g key={r}>
                <rect x={r % 2 ? -10 : 0} y={r * 22} width="32" height="18" rx="2" fill="#F97316" opacity="0.85" />
                <rect x={r % 2 ? 26 : 36} y={r * 22} width="32" height="18" rx="2" fill="#EA580C" opacity="0.85" />
              </g>
            ))}
          </g>
          {/* sensor beam */}
          <path d="M196 124 L240 104 L240 150 Z" fill={safe} opacity="0.18" />
          <path d="M60 182 h170" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" strokeDasharray="10 8" />
          {/* rover body */}
          <rect x="74" y="110" width="124" height="46" rx="14" fill={safe} />
          <rect x="90" y="96" width="72" height="22" rx="8" fill="#0F172A" />
          <circle cx="106" cy="107" r="5" fill="#34D399" />
          <circle cx="146" cy="107" r="5" fill="#34D399" />
          <rect x="190" y="118" width="16" height="22" rx="4" fill="#0F172A" />
          <circle cx="198" cy="124" r="3.5" fill="#CBD5E1" />
          <circle cx="198" cy="135" r="3.5" fill="#CBD5E1" />
          {[92, 124, 156, 184].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="162" r="15" fill="#0F172A" />
              <circle cx={cx} cy="162" r="6" fill="#94A3B8" />
            </g>
          ))}
          <rect x="126" y="70" width="4" height="26" rx="2" fill="#64748B" />
          <circle cx="128" cy="68" r="6" fill="#F97316" />
        </g>
      )}

      {theme === "smart_home" && (
        <g>
          {/* house */}
          <path d="M80 100 L160 40 L240 100 Z" fill={safe} />
          <rect x="94" y="98" width="132" height="86" rx="4" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          {/* windows with lights */}
          <rect x="108" y="112" width="34" height="28" rx="4" fill="#FDE68A" />
          <rect x="178" y="112" width="34" height="28" rx="4" fill="#FDE68A" />
          <circle cx="125" cy="126" r="16" fill="#FACC15" opacity="0.25" />
          <circle cx="195" cy="126" r="16" fill="#FACC15" opacity="0.25" />
          <rect x="146" y="148" width="28" height="36" rx="4" fill="#334155" />
          {/* thermometer */}
          <rect x="112" y="152" width="22" height="22" rx="5" fill="#0F172A" />
          <text x="123" y="167" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#34D399">
            22°
          </text>
          {/* ESP32 + phone */}
          <rect x="186" y="152" width="26" height="18" rx="3" fill="#0F172A" />
          <rect x="190" y="156" width="10" height="10" rx="1" fill="#475569" />
          <g transform="translate(250 108)">
            <rect width="34" height="60" rx="7" fill="#0F172A" />
            <rect x="4" y="8" width="26" height="40" rx="3" fill={safe} opacity="0.85" />
            <circle cx="17" cy="54" r="2.5" fill="#475569" />
          </g>
          {/* sound waves (clap) */}
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M${60 - i * 8} ${120 - i * 10} q-12 ${20 + i * 10} 0 ${40 + i * 20}`}
              stroke={safe}
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              opacity={0.7 - i * 0.2}
            />
          ))}
          {/* wifi */}
          {[0, 1, 2].map((i) => (
            <path
              key={`w${i}`}
              d={`M${267 - 6 - i * 6} ${96 - i * 6} q${6 + i * 6} -${6 + i * 5} ${12 + i * 12} 0`}
              stroke="#10B981"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
          ))}
        </g>
      )}
    </svg>
  );
}
