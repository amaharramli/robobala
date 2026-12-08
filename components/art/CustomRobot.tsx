"use client";

import { AnimatePresence, motion } from "framer-motion";

export type HeadPart = "eye" | "visor" | "radar";
export type MovePart = "wheels" | "legs" | "prop";

/** Live preview for the robot builder. Every part is its own SVG layer so swaps animate cleanly. */
export default function CustomRobot({
  head,
  color,
  move,
  name,
}: {
  head: HeadPart;
  color: string;
  move: MovePart;
  name: string;
}) {
  const fade = {
    initial: { opacity: 0, y: -8, scale: 0.92 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 8, scale: 0.92 },
    transition: { duration: 0.28 },
  };

  return (
    <svg viewBox="0 0 300 330" className="h-auto w-full" role="img" aria-label={`${name || "Robot"} önizləməsi`}>
      <defs>
        <radialGradient id="cr-floor" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={color} stopOpacity="0.28" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cr-shine" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <ellipse cx="150" cy="300" rx="110" ry="18" fill="url(#cr-floor)" />

      <motion.g animate={{ y: move === "prop" ? [0, -10, 0] : [0, -3, 0] }} transition={{ duration: move === "prop" ? 1.6 : 3, repeat: Infinity, ease: "easeInOut" }}>
        {/* ---------- locomotion ---------- */}
        <AnimatePresence mode="wait">
          <motion.g key={move} {...fade}>
            {move === "wheels" && (
              <g>
                <rect x="78" y="232" width="144" height="22" rx="11" fill="#334155" />
                {[96, 132, 168, 204].map((cx) => (
                  <g key={cx}>
                    <circle cx={cx} cy="262" r="20" fill="#0F172A" />
                    <circle cx={cx} cy="262" r="12" fill="#475569" />
                    <motion.g animate={{ rotate: 360 }} transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}>
                      <rect x={cx - 2} y="252" width="4" height="20" rx="2" fill="#CBD5E1" />
                      <rect x={cx - 10} y="260" width="20" height="4" rx="2" fill="#CBD5E1" />
                    </motion.g>
                  </g>
                ))}
              </g>
            )}
            {move === "legs" && (
              <g>
                {[112, 188].map((x, i) => (
                  <motion.g
                    key={x}
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.45 }}
                  >
                    <rect x={x - 9} y="228" width="18" height="34" rx="7" fill="#64748B" />
                    <circle cx={x} cy="262" r="9" fill="#334155" />
                    <rect x={x - 8} y="262" width="16" height="22" rx="6" fill="#64748B" />
                    <rect x={x - 20} y="280" width="40" height="12" rx="6" fill="#0F172A" />
                  </motion.g>
                ))}
              </g>
            )}
            {move === "prop" && (
              <g>
                <rect x="96" y="230" width="108" height="16" rx="8" fill="#334155" />
                <motion.ellipse
                  cx="150"
                  cy="270"
                  rx="44"
                  ry="10"
                  fill={color}
                  animate={{ opacity: [0.5, 0.15, 0.5], rx: [44, 54, 44] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                />
                {[104, 196].map((x) => (
                  <g key={x}>
                    <rect x={x - 3} y="244" width="6" height="12" fill="#475569" />
                    <motion.ellipse
                      cx={x}
                      cy="258"
                      rx="30"
                      ry="5"
                      fill="#94A3B8"
                      animate={{ rx: [30, 6, 30] }}
                      transition={{ duration: 0.18, repeat: Infinity }}
                    />
                  </g>
                ))}
              </g>
            )}
          </motion.g>
        </AnimatePresence>

        {/* ---------- body ---------- */}
        <rect x="84" y="140" width="132" height="98" rx="28" style={{ fill: color, transition: "fill 0.35s ease" }} />
        <rect x="84" y="140" width="132" height="50" rx="28" fill="url(#cr-shine)" />
        <rect x="112" y="166" width="76" height="46" rx="12" fill="#0F172A" opacity="0.85" />
        <motion.circle cx="132" cy="189" r="7" fill="#FACC15" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />
        <circle cx="152" cy="189" r="7" fill="#34D399" />
        <rect x="166" y="182" width="12" height="14" rx="3" fill="#F8FAFC" opacity="0.7" />
        {/* arms */}
        <rect x="52" y="158" width="34" height="16" rx="8" fill="#CBD5E1" />
        <circle cx="50" cy="166" r="11" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
        <rect x="214" y="158" width="34" height="16" rx="8" fill="#CBD5E1" />
        <circle cx="250" cy="166" r="11" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
        {/* neck */}
        <rect x="136" y="128" width="28" height="16" rx="5" fill="#94A3B8" />

        {/* ---------- head ---------- */}
        <rect x="92" y="54" width="116" height="80" rx="26" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        <AnimatePresence mode="wait">
          <motion.g key={head} {...fade}>
            {head === "eye" && (
              <g>
                <rect x="104" y="76" width="92" height="40" rx="12" fill="#CBD5E1" />
                {[126, 174].map((cx) => (
                  <g key={cx}>
                    <circle cx={cx} cy="96" r="17" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
                    <circle cx={cx} cy="96" r="11" fill="#0F172A" />
                    <motion.circle cx={cx} cy="96" r="5" fill={color} animate={{ r: [4, 6, 4] }} transition={{ duration: 1.4, repeat: Infinity }} />
                  </g>
                ))}
                <text x="150" y="126" textAnchor="middle" fontSize="6" fontFamily="monospace" fill="#64748B">
                  HC-SR04
                </text>
              </g>
            )}
            {head === "visor" && (
              <g>
                <rect x="100" y="78" width="100" height="32" rx="16" fill="#0F172A" />
                <motion.rect
                  x="108"
                  y="90"
                  width="28"
                  height="8"
                  rx="4"
                  fill={color}
                  animate={{ x: [108, 164, 108] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />
                <rect x="100" y="78" width="100" height="12" rx="6" fill="#fff" opacity="0.08" />
                <rect x="128" y="118" width="44" height="5" rx="2.5" fill="#CBD5E1" />
              </g>
            )}
            {head === "radar" && (
              <g>
                <rect x="147" y="24" width="6" height="32" rx="3" fill="#94A3B8" />
                <motion.g animate={{ rotate: [-25, 25, -25] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }} style={{ originX: 0.5, originY: 1 }}>
                  <path d="M126 26 Q150 -4 174 26 Z" fill={color} />
                  <circle cx="150" cy="22" r="4" fill="#FACC15" />
                </motion.g>
                <circle cx="128" cy="94" r="10" fill="#0F172A" />
                <circle cx="172" cy="94" r="10" fill="#0F172A" />
                <circle cx="131" cy="91" r="3" fill="#34D399" />
                <circle cx="175" cy="91" r="3" fill="#34D399" />
                <path d="M134 114 Q150 124 166 114" stroke="#64748B" strokeWidth="4" fill="none" strokeLinecap="round" />
              </g>
            )}
          </motion.g>
        </AnimatePresence>
        <rect x="80" y="80" width="12" height="28" rx="6" fill="#93C5FD" />
        <rect x="208" y="80" width="12" height="28" rx="6" fill="#93C5FD" />
      </motion.g>

      {/* name tag */}
      <g>
        <rect x="90" y="300" width="120" height="26" rx="13" fill="#0F172A" />
        <text x="150" y="317" textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="var(--font-heading), sans-serif" fill="#fff">
          {(name || "Adsız robot").slice(0, 18)}
        </text>
      </g>
    </svg>
  );
}
