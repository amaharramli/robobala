"use client";

import { AnimatePresence, motion } from "framer-motion";

export interface BoardState {
  green: boolean;
  red: boolean;
  buzzing: boolean;
  servo: number; // degrees
  running: boolean;
}

/** High-detail Arduino UNO with LEDs, piezo buzzer and servo — inline SVG. */
export default function ArduinoBoard({ state, label }: { state: BoardState; label: string }) {
  const pinsTop = Array.from({ length: 14 });
  const pinsBottom = Array.from({ length: 12 });
  return (
    <svg viewBox="0 0 400 300" className="h-auto w-full" role="img" aria-label={label}>
      <defs>
        <radialGradient id="ab-green" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#6EE7B7" stopOpacity="0.95" />
          <stop offset="1" stopColor="#10B981" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ab-red" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FCA5A5" stopOpacity="0.95" />
          <stop offset="1" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
        <pattern id="ab-dots" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.8" fill="#CBD5E1" />
        </pattern>
      </defs>

      <rect width="400" height="300" rx="20" fill="url(#ab-dots)" />

      {/* ---------- wires ---------- */}
      <g fill="none" strokeWidth="3" strokeLinecap="round">
        <path d="M206 58 C206 30, 280 30, 300 46" stroke="#10B981" />
        <path d="M218 58 C220 22, 330 22, 340 46" stroke="#EF4444" />
        <path d="M230 58 C240 40, 300 120, 318 140" stroke="#F97316" />
        <path d="M120 230 C120 262, 210 262, 248 250" stroke="#2563EB" />
        <path d="M108 230 C108 272, 230 276, 262 252" stroke="#0F172A" strokeOpacity="0.5" />
      </g>

      {/* ---------- UNO board ---------- */}
      <g transform="translate(24 58)">
        <path d="M0 14a14 14 0 0 1 14-14h214l14 14v144a14 14 0 0 1-14 14H14A14 14 0 0 1 0 158z" fill="#0E7490" />
        <path d="M0 14a14 14 0 0 1 14-14h214l14 14v144a14 14 0 0 1-14 14H14A14 14 0 0 1 0 158z" fill="none" stroke="#155E75" strokeWidth="2" />
        {/* mounting holes */}
        {[
          [14, 14],
          [226, 18],
          [14, 158],
          [226, 158],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" fill="#F8FAFC" stroke="#94A3B8" />
        ))}
        {/* USB + power jack */}
        <rect x="-16" y="26" width="40" height="32" rx="3" fill="#CBD5E1" stroke="#94A3B8" />
        <rect x="-10" y="32" width="28" height="20" rx="2" fill="#E2E8F0" />
        <rect x="-12" y="112" width="34" height="30" rx="4" fill="#0F172A" />
        <circle cx="5" cy="127" r="7" fill="#334155" />
        {/* digital header */}
        <rect x="72" y="6" width="150" height="12" rx="2" fill="#0F172A" />
        {pinsTop.map((_, i) => (
          <rect key={`t${i}`} x={76 + i * 10.3} y="9" width="5" height="6" rx="1" fill="#64748B" />
        ))}
        {/* analog/power header */}
        <rect x="90" y="154" width="124" height="12" rx="2" fill="#0F172A" />
        {pinsBottom.map((_, i) => (
          <rect key={`b${i}`} x={94 + i * 10} y="157" width="5" height="6" rx="1" fill="#64748B" />
        ))}
        {/* ATmega chip */}
        <rect x="104" y="96" width="104" height="30" rx="3" fill="#1E293B" />
        {Array.from({ length: 14 }).map((_, i) => (
          <g key={`c${i}`}>
            <rect x={108 + i * 7} y="92" width="3" height="5" fill="#CBD5E1" />
            <rect x={108 + i * 7} y="125" width="3" height="5" fill="#CBD5E1" />
          </g>
        ))}
        <circle cx="112" cy="111" r="2.5" fill="#334155" />
        <text x="160" y="115" textAnchor="middle" fontFamily="monospace" fontSize="8" fill="#94A3B8">
          ATMEGA328P
        </text>
        {/* crystal + caps */}
        <rect x="62" y="96" width="22" height="9" rx="4.5" fill="#CBD5E1" />
        <circle cx="60" cy="130" r="7" fill="#334155" />
        <circle cx="78" cy="130" r="7" fill="#334155" />
        {/* reset button */}
        <rect x="40" y="18" width="16" height="16" rx="3" fill="#CBD5E1" />
        <circle cx="48" cy="26" r="5" fill="#EF4444" />
        {/* labels */}
        <text x="150" y="60" textAnchor="middle" fontFamily="var(--font-heading), sans-serif" fontWeight="700" fontSize="22" fill="#E0F2FE">
          UNO
        </text>
        <text x="150" y="76" textAnchor="middle" fontFamily="monospace" fontSize="7" fill="#67E8F9" letterSpacing="2">
          ROBOBALA LAB
        </text>
        {/* onboard power LED + running LED */}
        <circle cx="200" cy="40" r="3" fill="#22C55E" />
        <motion.circle
          cx="200"
          cy="52"
          r="3"
          fill="#FACC15"
          animate={state.running ? { opacity: [1, 0.2, 1] } : { opacity: 0.25 }}
          transition={state.running ? { duration: 0.5, repeat: Infinity } : { duration: 0.2 }}
        />
      </g>

      {/* ---------- breadboard strip with LEDs ---------- */}
      <g transform="translate(284 44)">
        <rect x="0" y="0" width="80" height="48" rx="8" fill="#F1F5F9" stroke="#CBD5E1" />
        {/* green LED */}
        <AnimatePresence>
          {state.green && (
            <motion.circle
              key="gg"
              cx="18"
              cy="-2"
              r="26"
              fill="url(#ab-green)"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            />
          )}
        </AnimatePresence>
        <rect x="11" y="12" width="2" height="20" fill="#94A3B8" />
        <rect x="23" y="12" width="2" height="16" fill="#94A3B8" />
        <path d="M8 0a10 10 0 0 1 20 0v12H8z" fill={state.green ? "#34D399" : "#A7F3D0"} stroke="#059669" strokeWidth="1.5" />
        <rect x="6" y="10" width="24" height="4" rx="1" fill={state.green ? "#10B981" : "#6EE7B7"} />
        {/* red LED */}
        <AnimatePresence>
          {state.red && (
            <motion.circle
              key="rg"
              cx="58"
              cy="-2"
              r="26"
              fill="url(#ab-red)"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            />
          )}
        </AnimatePresence>
        <rect x="51" y="12" width="2" height="20" fill="#94A3B8" />
        <rect x="63" y="12" width="2" height="16" fill="#94A3B8" />
        <path d="M48 0a10 10 0 0 1 20 0v12H48z" fill={state.red ? "#F87171" : "#FECACA"} stroke="#DC2626" strokeWidth="1.5" />
        <rect x="46" y="10" width="24" height="4" rx="1" fill={state.red ? "#EF4444" : "#FCA5A5"} />
        <text x="40" y="44" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#64748B">
          D12 · D13
        </text>
      </g>

      {/* ---------- piezo buzzer ---------- */}
      <g transform="translate(320 160)">
        <AnimatePresence>
          {state.buzzing &&
            [0, 1, 2].map((i) => (
              <motion.circle
                key={`w${i}`}
                cx="0"
                cy="0"
                r="22"
                fill="none"
                stroke="#F97316"
                strokeWidth="2"
                initial={{ opacity: 0.8, scale: 1 }}
                animate={{ opacity: 0, scale: 2.1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, delay: i * 0.15, repeat: Infinity }}
              />
            ))}
        </AnimatePresence>
        <circle cx="0" cy="0" r="22" fill="#0F172A" />
        <circle cx="0" cy="0" r="15" fill="#1E293B" />
        <circle cx="0" cy="0" r="4" fill="#020617" />
        <text x="0" y="38" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#64748B">
          PIEZO
        </text>
      </g>

      {/* ---------- servo motor ---------- */}
      <g transform="translate(218 216)">
        <rect x="0" y="0" width="74" height="42" rx="6" fill="#2563EB" />
        <rect x="-8" y="14" width="90" height="12" rx="3" fill="#1D4ED8" />
        <circle cx="-3" cy="20" r="2.5" fill="#BFDBFE" />
        <circle cx="77" cy="20" r="2.5" fill="#BFDBFE" />
        <text x="37" y="36" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#BFDBFE">
          SERVO SG90
        </text>
        <circle cx="22" cy="14" r="10" fill="#F8FAFC" />
        <motion.g
          animate={{ rotate: state.servo }}
          transition={{ type: "spring", stiffness: 90, damping: 12 }}
          style={{ originX: 0.5, originY: 0.5 }}
        >
          {/* arm drawn symmetric around the hub so rotation pivots on it */}
          <rect x="-12" y="11" width="68" height="6" rx="3" fill="#F8FAFC" stroke="#CBD5E1" opacity="0" />
          <path d="M22 9 L52 11.5 a2.5 2.5 0 0 1 0 5 L22 19 L-8 16.5 a2.5 2.5 0 0 1 0-5 Z" fill="#FFFFFF" stroke="#94A3B8" />
          <circle cx="22" cy="14" r="4" fill="#94A3B8" />
        </motion.g>
      </g>
    </svg>
  );
}
