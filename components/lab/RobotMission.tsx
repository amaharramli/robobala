"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DominoItem } from "@/components/site/Domino";
import { ArrowUp, Lightbulb, RotateCcw, Trash2, X } from "lucide-react";
import { bumpSound, beep, successChime, unlockAudio } from "./sound";
import { useHome } from "@/components/site/context";

type Cmd = "forward" | "right" | "left";
type Dir = 0 | 1 | 2 | 3; // 0 = up, 1 = right, 2 = down, 3 = left
type Status = "idle" | "running" | "win" | "bump" | "short";

const SIZE = 5;
const START = { x: 0, y: 4, dir: 1 as Dir };
const CRYSTAL = { x: 4, y: 0 };
const WALLS = [
  { x: 0, y: 2 },
  { x: 2, y: 3 },
  { x: 3, y: 1 },
];
const MAX = 16;

const CMDS: Record<Cmd, { emoji: string; cls: string }> = {
  forward: { emoji: "⬆️", cls: "bg-trust-50 text-trust border-blue-200" },
  right: { emoji: "↪️", cls: "bg-energy-50 text-energy-600 border-orange-200" },
  left: { emoji: "↩️", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};

const STEP: Record<Dir, [number, number]> = { 0: [0, -1], 1: [1, 0], 2: [0, 1], 3: [-1, 0] };
const isWall = (x: number, y: number) => WALLS.some((w) => w.x === x && w.y === y);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: (i * 37) % 100,
  color: ["#2563EB", "#F97316", "#10B981", "#FACC15", "#8B5CF6"][i % 5],
  delay: (i % 6) * 0.05,
  rot: (i * 47) % 360,
}));

function RobotSprite({ bump }: { bump: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 48 48"
      className="h-full w-full drop-shadow-md"
      animate={bump ? { x: [0, -4, 4, -3, 3, 0] } : { x: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* direction arrow (points "up" before rotation) */}
      <path d="M24 1 L30 9 H18 Z" fill="#F97316" />
      <rect x="9" y="10" width="30" height="28" rx="9" fill="#2563EB" />
      <rect x="14" y="15" width="20" height="12" rx="5" fill="#0F172A" />
      <circle cx="20" cy="21" r="2.6" fill="#34D399" />
      <circle cx="28" cy="21" r="2.6" fill="#34D399" />
      <rect x="19" y="30" width="10" height="2.5" rx="1.25" fill="#BFDBFE" />
      <rect x="4" y="14" width="5" height="20" rx="2.5" fill="#0F172A" />
      <rect x="39" y="14" width="5" height="20" rx="2.5" fill="#0F172A" />
    </motion.svg>
  );
}

export default function RobotMission() {
  const { t } = useHome();
  const L = t.mission;
  const [program, setProgram] = useState<{ id: number; cmd: Cmd }[]>([]);
  const [pos, setPos] = useState({ x: START.x, y: START.y });
  const [dir, setDir] = useState<Dir>(START.dir);
  const [rotation, setRotation] = useState(START.dir * 90);
  const [status, setStatus] = useState<Status>("idle");
  const [active, setActive] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const runRef = useRef(0);
  const nextId = useRef(1);

  useEffect(() => () => void (runRef.current += 1), []);

  const running = status === "running";

  const resetRobot = () => {
    runRef.current += 1;
    setPos({ x: START.x, y: START.y });
    setDir(START.dir);
    setRotation(START.dir * 90);
    setActive(null);
    setStatus("idle");
  };

  const add = (cmd: Cmd) => {
    if (running || program.length >= MAX) return;
    if (status !== "idle") resetRobot();
    setProgram((p) => [...p, { id: nextId.current++, cmd }]);
  };

  const run = async () => {
    if (!program.length || running) return;
    unlockAudio();
    const myRun = ++runRef.current;
    let x = START.x;
    let y = START.y;
    let d: Dir = START.dir;
    let rot = START.dir * 90;
    setPos({ x, y });
    setDir(d);
    setRotation(rot);
    setStatus("running");
    await sleep(250);

    for (let i = 0; i < program.length; i++) {
      if (runRef.current !== myRun) return;
      setActive(i);
      const cmd = program[i].cmd;
      if (cmd === "right") {
        d = ((d + 1) % 4) as Dir;
        rot += 90;
        setDir(d);
        setRotation(rot);
        beep(660, 0.08, 0.05);
      } else if (cmd === "left") {
        d = ((d + 3) % 4) as Dir;
        rot -= 90;
        setDir(d);
        setRotation(rot);
        beep(660, 0.08, 0.05);
      } else {
        const [dx, dy] = STEP[d];
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= SIZE || ny >= SIZE || isWall(nx, ny)) {
          bumpSound();
          setStatus("bump");
          return;
        }
        x = nx;
        y = ny;
        setPos({ x, y });
        beep(520, 0.06, 0.04);
        if (x === CRYSTAL.x && y === CRYSTAL.y) {
          await sleep(350);
          if (runRef.current !== myRun) return;
          successChime();
          setActive(null);
          setStatus("win");
          return;
        }
      }
      await sleep(480);
    }
    if (runRef.current !== myRun) return;
    setActive(null);
    setStatus("short");
  };

  const message: Record<Status, { text: string; cls: string }> = {
    idle: { text: L.msgs.idle, cls: "text-slate-500" },
    running: { text: L.msgs.running, cls: "text-trust font-semibold" },
    win: { text: L.msgs.win, cls: "text-emerald-600 font-semibold" },
    bump: { text: L.msgs.bump, cls: "text-energy-600 font-semibold" },
    short: { text: L.msgs.short, cls: "text-trust font-semibold" },
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      {/* ---------- left: commands ---------- */}
      <DominoItem index={0} className="flex flex-col gap-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{L.step1}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(Object.keys(CMDS) as Cmd[]).map((c) => (
              <motion.button
                key={c}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => add(c)}
                disabled={running || program.length >= MAX}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold shadow-sm transition hover:-translate-y-0.5 disabled:opacity-50 ${CMDS[c].cls}`}
              >
                <span aria-hidden="true">{CMDS[c].emoji}</span>
                {L.cmds[c]}
              </motion.button>
            ))}
          </div>
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {L.step2} ({program.length}/{MAX})
            </p>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-trust hover:bg-trust-50"
              >
                <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" /> {L.hint}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetRobot();
                  setProgram([]);
                }}
                disabled={running || !program.length}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> {L.clear}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {showHint && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2 overflow-hidden rounded-xl bg-trust-50 px-3 py-2 text-xs leading-relaxed text-trust"
              >
                {L.hintText}
              </motion.p>
            )}
          </AnimatePresence>

          <ol className="mt-3 flex min-h-[120px] flex-wrap content-start gap-1.5 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 p-3">
            {program.length === 0 && (
              <li className="flex w-full items-center justify-center py-8 text-center text-sm text-slate-400">
                {L.empty}
              </li>
            )}
            <AnimatePresence initial={false}>
              {program.map((p, i) => (
                <motion.li
                  key={p.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: active === i ? 1.08 : 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold ${CMDS[p.cmd].cls} ${
                    active === i ? "ring-2 ring-navy ring-offset-1" : ""
                  }`}
                >
                  <span aria-hidden="true">{CMDS[p.cmd].emoji}</span>
                  <span>{L.cmds[p.cmd]}</span>
                  {!running && (
                    <button
                      type="button"
                      onClick={() => {
                        if (status !== "idle") resetRobot();
                        setProgram((all) => all.filter((x) => x.id !== p.id));
                      }}
                      className="ml-0.5 rounded p-0.5 opacity-60 hover:bg-white/70 hover:opacity-100"
                      aria-label={L.remove(L.cmds[p.cmd])}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={resetRobot} disabled={running} className="btn-ghost">
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> {L.reset}
          </button>
          <button type="button" onClick={run} disabled={!program.length || running} className="btn-orange flex-1">
            {L.run}
          </button>
        </div>
      </DominoItem>

      {/* ---------- right: grid ---------- */}
      <DominoItem index={1} className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-4 sm:p-6">
        <div className="relative aspect-square w-full max-w-[360px] overflow-hidden rounded-2xl bg-navy p-2">
          <div className="grid h-full w-full grid-cols-5 grid-rows-5 gap-1.5">
            {Array.from({ length: SIZE * SIZE }).map((_, i) => {
              const x = i % SIZE;
              const y = Math.floor(i / SIZE);
              const wall = isWall(x, y);
              const crystal = x === CRYSTAL.x && y === CRYSTAL.y;
              const start = x === START.x && y === START.y;
              return (
                <div
                  key={i}
                  className={`relative flex items-center justify-center rounded-lg ${
                    wall ? "bg-[repeating-linear-gradient(45deg,#F97316_0_6px,#EA580C_6px_12px)]" : "bg-white/[0.06]"
                  }`}
                >
                  {wall && <span className="text-lg" aria-label={L.wall}>🧱</span>}
                  {crystal && (
                    <motion.svg
                      viewBox="0 0 32 32"
                      className="h-3/5 w-3/5"
                      animate={status === "win" ? { scale: [1, 1.4, 1.2], rotate: [0, 20, 0] } : { scale: [1, 1.08, 1] }}
                      transition={status === "win" ? { duration: 0.6 } : { duration: 1.8, repeat: Infinity }}
                      aria-label={L.crystal}
                    >
                      <circle cx="16" cy="16" r="15" fill="#10B981" opacity="0.25" />
                      <path d="M16 3 L25 13 L16 29 L7 13 Z" fill="#34D399" stroke="#ECFDF5" strokeWidth="1.2" />
                      <path d="M16 3 L19 13 L16 29 L13 13 Z" fill="#A7F3D0" opacity="0.8" />
                    </motion.svg>
                  )}
                  {start && !crystal && <span className="absolute bottom-0.5 text-[9px] font-bold uppercase text-white/30">{L.start}</span>}
                </div>
              );
            })}
          </div>

          {/* robot overlay */}
          <div
            className="pointer-events-none absolute p-1"
            style={{
              width: "calc((100% - 40px) / 5)",
              height: "calc((100% - 40px) / 5)",
              left: `calc(8px + ${pos.x} * ((100% - 40px) / 5 + 6px))`,
              top: `calc(8px + ${pos.y} * ((100% - 40px) / 5 + 6px))`,
              transition: "left 0.38s cubic-bezier(0.22, 1, 0.36, 1), top 0.38s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <motion.div className="h-full w-full" animate={{ rotate: rotation }} transition={{ type: "spring", stiffness: 200, damping: 18 }}>
              <RobotSprite bump={status === "bump"} />
            </motion.div>
          </div>

          {/* win celebration */}
          <AnimatePresence>
            {status === "win" && (
              <motion.div
                className="pointer-events-none absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="absolute inset-0 bg-emerald/20" />
                {CONFETTI.map((c) => (
                  <motion.span
                    key={c.id}
                    className="absolute top-0 h-2.5 w-1.5 rounded-sm"
                    style={{ left: `${c.x}%`, background: c.color }}
                    initial={{ y: -20, rotate: 0, opacity: 1 }}
                    animate={{ y: 380, rotate: c.rot + 360, opacity: 0 }}
                    transition={{ duration: 1.6, delay: c.delay, ease: "easeIn" }}
                  />
                ))}
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
                  className="absolute inset-x-6 top-1/2 -translate-y-1/2 rounded-2xl bg-white p-4 text-center shadow-lift"
                >
                  <div className="text-3xl" aria-hidden="true">🏅</div>
                  <p className="mt-1 font-heading text-lg font-bold text-navy">{L.badgeTitle}</p>
                  <p className="text-xs text-slate-500">{L.badgeText(program.length)}</p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-4 flex min-h-[44px] items-start justify-center gap-2 text-center text-sm" aria-live="polite">
          <ArrowUp className="mt-0.5 hidden h-4 w-4 shrink-0 rotate-45 text-slate-300 sm:block" aria-hidden="true" />
          <span className={message[status].cls}>{message[status].text}</span>
        </div>
        <p className="sr-only">{L.direction}: {L.dirs[dir]}</p>
      </DominoItem>
    </div>
  );
}
