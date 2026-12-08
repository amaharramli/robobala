"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DominoItem } from "@/components/site/Domino";
import { Play, RotateCcw, Sparkles, Square, Trash2, X } from "lucide-react";
import ArduinoBoard, { type BoardState } from "./ArduinoBoard";
import { beep, unlockAudio } from "./sound";
import { useHome } from "@/components/site/context";

type BlockId = "green" | "red" | "beep" | "servo" | "wait";

const BLOCKS: Record<BlockId, { emoji: string; cls: string; code: string }> = {
  green: { emoji: "🟢", cls: "bg-emerald-50 text-emerald-700 border-emerald-200", code: "digitalWrite(12, HIGH);" },
  red: { emoji: "🔴", cls: "bg-red-50 text-red-700 border-red-200", code: "digitalWrite(13, HIGH);" },
  beep: { emoji: "🔊", cls: "bg-energy-50 text-energy-600 border-orange-200", code: "tone(8, 880, 200);" },
  servo: { emoji: "⚙️", cls: "bg-trust-50 text-trust border-blue-200", code: "servo.write(90);" },
  wait: { emoji: "⏱️", cls: "bg-slate-100 text-slate-700 border-slate-200", code: "delay(1000);" },
};

const ORDER: BlockId[] = ["green", "red", "beep", "servo", "wait"];
const SAMPLE: BlockId[] = ["green", "beep", "wait", "red", "servo", "beep", "wait", "servo"];
const MAX = 12;

const IDLE: BoardState = { green: false, red: false, buzzing: false, servo: 0, running: false };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function ArduinoLab() {
  const { t } = useHome();
  const L = t.arduino;
  const [queue, setQueue] = useState<{ id: number; block: BlockId }[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [board, setBoard] = useState<BoardState>(IDLE);
  const [done, setDone] = useState(false);
  const runRef = useRef(0);
  const nextId = useRef(1);

  useEffect(() => () => void (runRef.current += 1), []);

  const running = board.running;

  const add = (block: BlockId) => {
    if (running || queue.length >= MAX) return;
    setDone(false);
    setQueue((q) => [...q, { id: nextId.current++, block }]);
  };

  const stop = () => {
    runRef.current += 1;
    setActive(null);
    setBoard(IDLE);
  };

  const run = async () => {
    if (!queue.length || running) return;
    unlockAudio();
    const myRun = ++runRef.current;
    setDone(false);
    let servo = 0;
    setBoard({ ...IDLE, running: true });
    for (let i = 0; i < queue.length; i++) {
      if (runRef.current !== myRun) return;
      setActive(i);
      const b = queue[i].block;
      if (b === "green") setBoard((s) => ({ ...s, green: true }));
      if (b === "red") setBoard((s) => ({ ...s, red: true }));
      if (b === "servo") {
        servo = servo === 90 ? 0 : 90;
        setBoard((s) => ({ ...s, servo }));
      }
      if (b === "beep") {
        beep();
        setBoard((s) => ({ ...s, buzzing: true }));
      }
      await sleep(b === "wait" ? 1000 : 650);
      if (runRef.current !== myRun) return;
      if (b === "beep") setBoard((s) => ({ ...s, buzzing: false }));
    }
    await sleep(700);
    if (runRef.current !== myRun) return;
    setActive(null);
    setBoard(IDLE);
    setDone(true);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      {/* ---------- left: blocks ---------- */}
      <DominoItem index={0} className="flex flex-col gap-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{L.step1}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {ORDER.map((id) => (
              <motion.button
                key={id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => add(id)}
                disabled={running || queue.length >= MAX}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold shadow-sm transition hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 ${BLOCKS[id].cls}`}
              >
                <span aria-hidden="true">{BLOCKS[id].emoji}</span>
                {L.blocks[id]}
              </motion.button>
            ))}
          </div>
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {L.step2} ({queue.length}/{MAX})
            </p>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => {
                  if (running) return;
                  setDone(false);
                  setQueue(SAMPLE.map((block) => ({ id: nextId.current++, block })));
                }}
                disabled={running}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-trust hover:bg-trust-50 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> {L.sample}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (running) return;
                  setQueue([]);
                  setDone(false);
                }}
                disabled={running || !queue.length}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> {L.clear}
              </button>
            </div>
          </div>

          <ol className="mt-3 min-h-[180px] space-y-1.5 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 p-3">
            {queue.length === 0 && (
              <li className="flex h-[150px] flex-col items-center justify-center text-center text-sm text-slate-400">
                {L.empty}
              </li>
            )}
            <AnimatePresence initial={false}>
              {queue.map((q, i) => (
                <motion.li
                  key={q.id}
                  layout
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0, scale: active === i ? 1.02 : 1 }}
                  exit={{ opacity: 0, x: 12 }}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${BLOCKS[q.block].cls} ${
                    active === i ? "ring-2 ring-navy ring-offset-2" : ""
                  }`}
                >
                  <span className="w-5 text-xs font-bold opacity-50">{i + 1}</span>
                  <span aria-hidden="true">{BLOCKS[q.block].emoji}</span>
                  <span className="flex-1">{L.blocks[q.block]}</span>
                  <code className="hidden font-mono text-[11px] font-normal opacity-60 sm:inline">{BLOCKS[q.block].code}</code>
                  <button
                    type="button"
                    disabled={running}
                    onClick={() => setQueue((all) => all.filter((x) => x.id !== q.id))}
                    className="rounded-md p-1 opacity-60 hover:bg-white/70 hover:opacity-100 disabled:hidden"
                    aria-label={L.remove(L.blocks[q.block])}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        </div>

        <div className="flex gap-2">
          {running ? (
            <button type="button" onClick={stop} className="btn-ghost flex-1">
              <Square className="h-4 w-4" aria-hidden="true" /> {L.stop}
            </button>
          ) : (
            <button type="button" onClick={run} disabled={!queue.length} className="btn-orange flex-1">
              {L.run}
            </button>
          )}
        </div>
      </DominoItem>

      {/* ---------- right: board ---------- */}
      <DominoItem index={1} className="relative flex flex-col justify-center rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-3 sm:p-5">
        <ArduinoBoard state={board} label={L.boardAria} />
        <div className="mt-2 flex min-h-[28px] items-center justify-center text-center text-sm">
          <AnimatePresence mode="wait">
            {running ? (
              <motion.span key="run" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-2 font-semibold text-trust">
                <Play className="h-4 w-4" aria-hidden="true" /> {L.running(active !== null ? String(active + 1) : "-")}
              </motion.span>
            ) : done ? (
              <motion.span key="done" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-2 font-semibold text-emerald-600">
                {L.done}
                <button type="button" onClick={run} className="rounded-md p-1 hover:bg-emerald-50" aria-label={L.rerun}>
                  <RotateCcw className="h-4 w-4" />
                </button>
              </motion.span>
            ) : (
              <motion.span key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-slate-500">
                {L.idle}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </DominoItem>
    </div>
  );
}
