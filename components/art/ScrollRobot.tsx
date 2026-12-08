"use client";

import { useId } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";

/**
 * Scroll-driven RoboBala assembly. `p` is the scroll progress of the hero scene (0 → 1).
 *
 *   0.00        core (head + torso) waits in the dark as a silhouette
 *   0.04–0.18   Arduino UNO slides in on the lab floor
 *   0.16–0.30   USB cable draws itself and plugs into the torso port (spark)
 *   0.30–0.46   charging: battery 0 → 100 %, silhouette lifts, eyes / visor / LEDs light up
 *   0.46–0.66   glowing skeleton is drawn from nothing: antenna, arm and leg bones, joints
 *   0.62–0.84   armor plates grow over the bones, hands, knee caps and feet snap on
 *   0.86–1.00   badges pop, antenna tip glows, robot lifts — "Hazırdır!"
 */

function useRange(p: MotionValue<number>, from: number, to: number) {
  return useTransform(p, [from, to], [0, 1], { clamp: true });
}

/** A path with pathLength 0 and round caps still paints a dot — hide it until it starts drawing. */
function useVisible(len: MotionValue<number>) {
  return useTransform(len, [0, 0.02], [0, 1], { clamp: true });
}

const BONE = "#22D3EE";
const LEDS = ["#F97316", "#10B981", "#FACC15"];

const ARMS = [
  { upper: "M150 164 L116 214", lower: "M116 214 L104 262", shoulder: [150, 164], elbow: [116, 214], wrist: [104, 262], hand: [102, 272] },
  { upper: "M270 164 L304 214", lower: "M304 214 L316 262", shoulder: [270, 164], elbow: [304, 214], wrist: [316, 262], hand: [318, 272] },
] as const;

const LEGS = [
  { thigh: "M188 270 L182 330", shin: "M182 330 L184 386", hip: [188, 270], knee: [182, 330], ankle: [184, 386], foot: 160 },
  { thigh: "M232 270 L238 330", shin: "M238 330 L236 386", hip: [232, 270], knee: [238, 330], ankle: [236, 386], foot: 212 },
] as const;

export default function ScrollRobot({ p, accent, label = "RoboBala" }: { p: MotionValue<number>; accent: string; label?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (n: string) => `${n}-${uid}`;

  // --- 1. Arduino + cable ---
  const board = useRange(p, 0.04, 0.18);
  const boardX = useTransform(board, [0, 1], [-150, 0]);
  const cable = useRange(p, 0.16, 0.3);
  const cableFade = useTransform(p, [0.9, 1], [1, 0.35]);
  const spark = useTransform(p, [0.28, 0.3, 0.37], [0, 1, 0]);
  const sparkScale = useTransform(p, [0.28, 0.37], [0.4, 2.4]);

  // --- 2. Charging ---
  const charge = useRange(p, 0.3, 0.46);
  const shadow = useTransform(charge, [0, 1], [0.82, 0]);
  const percent = useTransform(charge, (v) => `${Math.round(v * 100)}%`);
  const eyes = useRange(p, 0.4, 0.46);
  const visor = useRange(p, 0.34, 0.46);
  const led0 = useRange(p, 0.33, 0.36);
  const led1 = useRange(p, 0.36, 0.39);
  const led2 = useRange(p, 0.39, 0.42);
  const ledOn = [led0, led1, led2];
  const glow = useTransform(p, [0, 0.3, 0.46, 1], [0.12, 0.2, 0.55, 0.8]);
  const flowDash = useTransform(p, [0.16, 0.46], [0, -120]);

  // --- 3. Skeleton ---
  const antenna = useRange(p, 0.46, 0.52);
  const armL = useRange(p, 0.48, 0.58);
  const armR = useRange(p, 0.5, 0.6);
  const legL = useRange(p, 0.54, 0.64);
  const legR = useRange(p, 0.56, 0.66);
  const joints = useRange(p, 0.5, 0.64);
  const jointScale = useTransform(joints, [0, 1], [0.2, 1]);
  const boneFade = useTransform(p, [0.8, 0.9], [1, 0.4]);
  const armBones = [armL, armR];
  const legBones = [legL, legR];
  const antennaVis = useVisible(antenna);
  const armLVis = useVisible(armL);
  const armRVis = useVisible(armR);
  const legLVis = useVisible(legL);
  const legRVis = useVisible(legR);
  const cableVis = useVisible(cable);
  const armVis = [armLVis, armRVis];
  const legVis = [legLVis, legRVis];

  // --- 4. Armor ---
  const armArmor = useRange(p, 0.62, 0.74);
  const legArmor = useRange(p, 0.66, 0.8);
  const extremities = useRange(p, 0.74, 0.84);
  const extremityScale = useTransform(extremities, [0, 1], [0.3, 1]);

  // --- 5. Ready ---
  const ready = useRange(p, 0.86, 0.95);
  const readyScale = useTransform(ready, [0, 1], [0.4, 1]);
  const lift = useTransform(p, [0.86, 1], [0, -6]);
  const tip = useRange(p, 0.88, 0.96);

  return (
    <svg viewBox="0 0 420 440" className="h-full w-full overflow-visible" role="img" aria-label={label}>
      <defs>
        <radialGradient id={id("glow")} cx="0.5" cy="0.45" r="0.5">
          <stop offset="0" stopColor="#38BDF8" stopOpacity="0.55" />
          <stop offset="0.55" stopColor={accent} stopOpacity="0.14" />
          <stop offset="1" stopColor="#0B1220" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("head")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id={id("visor")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#22D3EE" stopOpacity="0.4" />
          <stop offset="1" stopColor="#10B981" stopOpacity="0.05" />
        </linearGradient>
        <filter id={id("blur")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id={id("neon")} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* aura + floor */}
      <motion.circle cx="210" cy="210" r="210" fill={`url(#${id("glow")})`} style={{ opacity: glow }} />
      <ellipse cx="210" cy="412" rx="130" ry="10" fill="#020617" opacity="0.55" />

      {/* ================= Arduino UNO on the lab floor ================= */}
      <motion.g style={{ x: boardX, opacity: board }}>
        <g transform="translate(18 318)">
          <rect width="108" height="70" rx="8" fill="#0E7490" stroke="#155E75" strokeWidth="1.5" />
          <rect x="30" y="5" width="72" height="8" rx="2" fill="#0F172A" opacity="0.7" />
          {Array.from({ length: 10 }).map((_, i) => (
            <rect key={i} x={33 + i * 7} y="7" width="3" height="4" fill="#64748B" />
          ))}
          <rect x="34" y="57" width="64" height="8" rx="2" fill="#0F172A" opacity="0.7" />
          <rect x="38" y="26" width="44" height="18" rx="2" fill="#0F172A" />
          <rect x="-6" y="14" width="18" height="16" rx="2" fill="#CBD5E1" />
          <rect x="-6" y="42" width="16" height="16" rx="3" fill="#1E293B" />
          <rect x="100" y="18" width="12" height="12" rx="2" fill="#94A3B8" />
          <text x="60" y="39" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#67E8F9">
            UNO
          </text>
          <motion.circle cx="92" cy="40" r="3" fill="#22C55E" style={{ opacity: board }} />
          <motion.circle cx="92" cy="50" r="3" fill="#FACC15" style={{ opacity: charge }} />
        </g>
      </motion.g>

      {/* USB cable (draws itself) + energy flowing through it */}
      <motion.g style={{ opacity: cableFade }}>
        <motion.path
          d="M130 342 C 166 342, 112 236, 144 230"
          fill="none"
          stroke="#1E293B"
          strokeWidth="6"
          strokeLinecap="round"
          style={{ pathLength: cable, opacity: cableVis }}
        />
        <motion.path
          d="M130 342 C 166 342, 112 236, 144 230"
          fill="none"
          stroke={BONE}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="6 14"
          style={{ opacity: charge, strokeDashoffset: flowDash }}
        />
      </motion.g>

      {/* ================= robot ================= */}
      <motion.g style={{ y: lift }}>
        {/* ---- armor: legs (behind torso) ---- */}
        {LEGS.map((l, i) => (
          <g key={`leg-armor-${i}`}>
            <motion.path d={l.thigh} stroke="#E2E8F0" strokeWidth="24" strokeLinecap="round" fill="none" style={{ pathLength: legArmor, opacity: legArmor }} />
            <motion.path d={l.shin} stroke="#CBD5E1" strokeWidth="20" strokeLinecap="round" fill="none" style={{ pathLength: legArmor, opacity: legArmor }} />
          </g>
        ))}

        {/* ---- core: head + torso (present from the start) ---- */}
        <rect x="198" y="132" width="24" height="16" rx="5" fill="#94A3B8" />
        <rect x="170" y="248" width="80" height="24" rx="10" fill="#1E3A8A" />
        <rect x="148" y="144" width="124" height="108" rx="26" fill="#2563EB" />
        <rect x="178" y="154" width="64" height="18" rx="9" fill="#fff" opacity="0.14" />
        {LEDS.map((c, i) => (
          <g key={c}>
            <circle cx={194 + i * 16} cy="163" r="5" fill="#334155" />
            <motion.circle cx={194 + i * 16} cy="163" r="10" fill={c} filter={`url(#${id("blur")})`} style={{ opacity: ledOn[i] }} />
            <motion.circle cx={194 + i * 16} cy="163" r="5" fill={c} style={{ opacity: ledOn[i] }} />
          </g>
        ))}
        {/* battery */}
        <rect x="168" y="182" width="84" height="16" rx="6" fill="#0B1220" opacity="0.55" stroke="#93C5FD" strokeWidth="1.5" />
        <rect x="252" y="187" width="4" height="6" rx="1" fill="#93C5FD" />
        <motion.rect x="171" y="185" width="78" height="10" rx="4" fill="#10B981" style={{ scaleX: charge, originX: 0 }} />
        <motion.text x="210" y="216" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="monospace" fill="#E0F2FE">
          {percent}
        </motion.text>
        {/* USB port + vents */}
        <rect x="142" y="222" width="10" height="16" rx="3" fill="#0F172A" />
        <motion.circle cx="147" cy="230" r="2" fill={BONE} style={{ opacity: cable }} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x="190" y={226 + i * 7} width="40" height="3" rx="1.5" fill="#fff" opacity="0.16" />
        ))}

        {/* head */}
        <rect x="140" y="72" width="10" height="32" rx="5" fill="#93C5FD" />
        <rect x="270" y="72" width="10" height="32" rx="5" fill="#93C5FD" />
        <rect x="150" y="44" width="120" height="90" rx="30" fill={`url(#${id("head")})`} />
        <rect x="164" y="62" width="92" height="52" rx="20" fill="#0F172A" />
        <motion.rect x="164" y="62" width="92" height="52" rx="20" fill={`url(#${id("visor")})`} style={{ opacity: visor }} />
        <circle cx="192" cy="88" r="9" fill="#1E293B" />
        <circle cx="228" cy="88" r="9" fill="#1E293B" />
        <motion.g style={{ opacity: eyes }}>
          <circle cx="192" cy="88" r="14" fill="#10B981" opacity="0.35" filter={`url(#${id("blur")})`} />
          <circle cx="228" cy="88" r="14" fill="#10B981" opacity="0.35" filter={`url(#${id("blur")})`} />
          <circle cx="192" cy="88" r="9" fill="#10B981" />
          <circle cx="228" cy="88" r="9" fill="#10B981" />
          <circle cx="195" cy="85" r="3" fill="#ECFDF5" />
          <circle cx="231" cy="85" r="3" fill="#ECFDF5" />
        </motion.g>

        {/* shadow: the dark silhouette that fades away as the robot charges */}
        <motion.g style={{ opacity: shadow }} pointerEvents="none">
          <rect x="140" y="72" width="10" height="32" rx="5" fill="#0B1220" />
          <rect x="270" y="72" width="10" height="32" rx="5" fill="#0B1220" />
          <rect x="150" y="44" width="120" height="90" rx="30" fill="#0B1220" stroke="#334155" strokeWidth="1.5" />
          <rect x="198" y="132" width="24" height="16" rx="5" fill="#0B1220" />
          <rect x="148" y="144" width="124" height="108" rx="26" fill="#0B1220" stroke="#334155" strokeWidth="1.5" />
          <rect x="170" y="248" width="80" height="24" rx="10" fill="#0B1220" stroke="#334155" strokeWidth="1.5" />
        </motion.g>

        {/* connection spark at the port */}
        <motion.circle cx="147" cy="230" r="12" fill="none" stroke={BONE} strokeWidth="3" style={{ opacity: spark, scale: sparkScale }} />
        <motion.circle cx="147" cy="230" r="8" fill="none" stroke="#F97316" strokeWidth="2" style={{ opacity: spark, scale: sparkScale }} />

        {/* ---- skeleton: neon bones drawn from nothing ---- */}
        <motion.g style={{ opacity: boneFade }} filter={`url(#${id("neon")})`}>
          <motion.path d="M210 44 L210 20" stroke={BONE} strokeWidth="4" strokeLinecap="round" fill="none" style={{ pathLength: antenna, opacity: antennaVis }} />
          {ARMS.map((a, i) => (
            <motion.path
              key={`arm-bone-${i}`}
              d={`${a.upper} L${a.wrist[0]} ${a.wrist[1]}`}
              stroke={BONE}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              style={{ pathLength: armBones[i], opacity: armVis[i] }}
            />
          ))}
          {LEGS.map((l, i) => (
            <motion.path
              key={`leg-bone-${i}`}
              d={`${l.thigh} L${l.ankle[0]} ${l.ankle[1]}`}
              stroke={BONE}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              style={{ pathLength: legBones[i], opacity: legVis[i] }}
            />
          ))}
          {[...ARMS.flatMap((a) => [a.shoulder, a.elbow, a.wrist]), ...LEGS.flatMap((l) => [l.hip, l.knee, l.ankle])].map(([cx, cy]) => (
            <motion.circle
              key={`j-${cx}-${cy}`}
              cx={cx}
              cy={cy}
              r="6"
              fill="#0B1220"
              stroke={BONE}
              strokeWidth="2.5"
              style={{ opacity: joints, scale: jointScale }}
            />
          ))}
        </motion.g>

        {/* ---- armor: arms, hands, knees, feet, antenna ---- */}
        {ARMS.map((a, i) => (
          <g key={`arm-armor-${i}`}>
            <motion.path d={a.upper} stroke="#E2E8F0" strokeWidth="20" strokeLinecap="round" fill="none" style={{ pathLength: armArmor, opacity: armArmor }} />
            <motion.path d={a.lower} stroke="#CBD5E1" strokeWidth="16" strokeLinecap="round" fill="none" style={{ pathLength: armArmor, opacity: armArmor }} />
            <motion.circle cx={a.elbow[0]} cy={a.elbow[1]} r="7" fill="#64748B" style={{ opacity: armArmor }} />
            <motion.circle
              cx={a.hand[0]}
              cy={a.hand[1]}
              r="11"
              fill="#F1F5F9"
              stroke="#94A3B8"
              strokeWidth="2"
              style={{ opacity: extremities, scale: extremityScale }}
            />
          </g>
        ))}
        {LEGS.map((l, i) => (
          <g key={`leg-parts-${i}`}>
            <motion.circle cx={l.knee[0]} cy={l.knee[1]} r="10" fill={accent} style={{ opacity: legArmor }} />
            <motion.g style={{ opacity: extremities, scale: extremityScale }}>
              <rect x={l.foot} y="384" width="50" height="20" rx="9" fill="#0F172A" />
              <rect x={l.foot + 6} y="398" width="38" height="4" rx="2" fill="#334155" />
            </motion.g>
          </g>
        ))}
        <motion.rect x="206" y="20" width="8" height="26" rx="4" fill="#CBD5E1" style={{ opacity: extremities }} />
        <motion.circle cx="210" cy="18" r="16" fill={accent} filter={`url(#${id("blur")})`} style={{ opacity: tip }} />
        <motion.circle cx="210" cy="18" r="9" fill={accent} style={{ opacity: extremities }} />
      </motion.g>

      {/* ---- badges when ready ---- */}
      <motion.g style={{ opacity: ready, scale: readyScale }}>
        <rect x="18" y="70" width="84" height="34" rx="10" fill="#0F172A" stroke="#334155" />
        <circle cx="36" cy="87" r="6" fill="#10B981" />
        <rect x="48" y="82" width="40" height="4" rx="2" fill="#94A3B8" />
        <rect x="48" y="90" width="26" height="4" rx="2" fill="#475569" />
      </motion.g>
      <motion.g style={{ opacity: ready, scale: readyScale }}>
        <rect x="324" y="92" width="72" height="44" rx="12" fill="#0F172A" stroke="#334155" />
        <text x="360" y="120" textAnchor="middle" fontFamily="monospace" fontSize="14" fill="#10B981">
          {"{ }"}
        </text>
      </motion.g>
    </svg>
  );
}
