"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight, Blocks, Bot, ChevronDown, GraduationCap, ShieldCheck, Sparkles, Users } from "lucide-react";
import ScrollRobot from "@/components/art/ScrollRobot";
import LevelBadge from "@/components/art/LevelBadge";
import { DominoGrid, DominoItem } from "./Domino";
import { scrollToId, useHome, type AudienceMode } from "./context";

const TARGETS: Record<AudienceMode, { primary: string; secondary: string }> = {
  kid: { primary: "mini-lab", secondary: "robot-yig" },
  parent: { primary: "sinaq", secondary: "kurslar" },
};

const HIGHLIGHT_STYLE: Record<AudienceMode, { icon: typeof Blocks; color: string }[]> = {
  kid: [
    { icon: Blocks, color: "text-energy bg-energy-50" },
    { icon: Bot, color: "text-trust bg-trust-50" },
    { icon: Sparkles, color: "text-emerald-600 bg-emerald-50" },
  ],
  parent: [
    { icon: Users, color: "text-trust bg-trust-50" },
    { icon: ShieldCheck, color: "text-emerald-600 bg-emerald-50" },
    { icon: GraduationCap, color: "text-energy bg-energy-50" },
  ],
};

const STEP_AT = [0.04, 0.3, 0.46, 0.62, 0.88];

function stepFor(v: number) {
  let s = -1;
  STEP_AT.forEach((at, i) => {
    if (v >= at) s = i;
  });
  return s;
}

function Buttons({ mode, stacked = false }: { mode: AudienceMode; stacked?: boolean }) {
  const { t } = useHome();
  const c = t.hero[mode];
  return (
    <div className={`mt-8 flex flex-col gap-3 ${stacked ? "" : "sm:flex-row"}`}>
      <button type="button" onClick={() => scrollToId(TARGETS[mode].primary)} className={mode === "kid" ? "btn-orange" : "btn-primary"}>
        {c.primary} <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => scrollToId(TARGETS[mode].secondary)}
        className="btn border border-white/15 bg-white/5 text-white hover:bg-white/10"
      >
        {c.secondary}
      </button>
    </div>
  );
}

function Copy({ mode, compact = false }: { mode: AudienceMode; compact?: boolean }) {
  const { t, lang } = useHome();
  const c = t.hero[mode];
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={`${mode}-${lang}`}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-300">
          {c.eyebrow}
        </span>
        <h1
          className={`mt-4 font-heading font-bold leading-[1.08] tracking-tight text-white ${
            compact ? "text-3xl sm:text-4xl" : "text-4xl sm:text-5xl lg:text-[3.2rem]"
          }`}
        >
          {c.titleA}
          <span className={mode === "kid" ? "text-energy" : "text-sky-400"}>{c.titleHi}</span>
          {c.titleB}
        </h1>
        {!compact && (
          <>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">{c.lead}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {c.badges.map((b) => (
                <li key={b} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-medium text-slate-200">
                  {b}
                </li>
              ))}
            </ul>
            <Buttons mode={mode} />
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

export default function HeroScene() {
  const { mode, setRobotReady, t } = useHome();
  const reduced = useReducedMotion();
  const sceneRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sceneRef, offset: ["start start", "end end"] });
  const done = useMotionValue(1);
  const p = reduced ? done : scrollYProgress;

  const [step, setStep] = useState(-1);
  const hint = useTransform(p, [0, 0.05], [1, 0]);
  const bar = useTransform(p, [0, 0.95], [0, 1], { clamp: true });
  const levelOpacity = useTransform(p, [0.9, 0.98], [0, 1]);
  const levelY = useTransform(p, [0.9, 0.98], [12, 0]);

  useMotionValueEvent(p, "change", (v) => {
    const s = stepFor(v);
    setStep((prev) => (prev === s ? prev : s));
    if (v >= 0.96) setRobotReady(true);
  });

  // Reduced motion: no scroll scene — show the finished robot and the assistant right away.
  useEffect(() => {
    if (reduced) setRobotReady(true);
  }, [reduced, setRobotReady]);

  const accent = mode === "kid" ? "#F97316" : "#2563EB";
  const c = t.hero[mode];

  return (
    <>
      {/* -------- pinned, scroll-driven assembly scene -------- */}
      <section
        ref={sceneRef}
        aria-label={t.hero.sceneLabel}
        className={`relative -mt-16 bg-navy sm:-mt-[72px] ${reduced ? "" : "h-[280vh] sm:h-[300vh]"}`}
      >
        <div className={`${reduced ? "" : "sticky top-0 h-[100svh]"} overflow-hidden`}>
          {/* lab backdrop */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_45%,#1E3A8A55_0%,transparent_55%),radial-gradient(ellipse_at_10%_90%,#F9731622_0%,transparent_45%)]" />
            <div
              className="absolute inset-0 opacity-[0.18]"
              style={{
                backgroundImage:
                  "linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)",
                backgroundSize: "44px 44px",
                maskImage: "radial-gradient(ellipse at 60% 50%, black 30%, transparent 75%)",
                WebkitMaskImage: "radial-gradient(ellipse at 60% 50%, black 30%, transparent 75%)",
              }}
            />
          </div>

          <div className="container-x relative grid h-full grid-rows-[auto_1fr_auto] items-center gap-4 pb-6 pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:grid-rows-1 lg:gap-10 lg:pb-16 lg:pt-16">
            {/* copy: full on desktop, compact title on phones */}
            <div className="hidden lg:block">
              <Copy mode={mode} />
            </div>
            <div className="lg:hidden">
              <Copy mode={mode} compact />
            </div>

            {/* robot stage */}
            <div className="relative flex h-full min-h-0 flex-col items-center justify-center">
              <motion.div
                className="relative h-full max-h-[min(62svh,560px)] min-h-0 w-full"
                initial={{ opacity: 0, scale: 0.92, filter: "blur(12px) brightness(0.2)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px) brightness(1)" }}
                transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <ScrollRobot p={p} accent={accent} label={t.hero.robotAria} />
                <motion.div
                  className="card absolute bottom-[6%] right-0 hidden items-center gap-3 px-4 py-3 sm:flex"
                  style={{ opacity: levelOpacity, y: levelY }}
                >
                  <LevelBadge mode={mode} />
                </motion.div>
              </motion.div>

              {/* step indicator */}
              <div className="mt-3 w-full max-w-md lg:pr-16">
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <motion.div className="h-full rounded-full bg-gradient-to-r from-sky-400 via-trust to-emerald" style={{ scaleX: bar, originX: 0 }} />
                </div>
                <ol className="mt-3 grid grid-cols-5 gap-1 text-center text-[10px] font-semibold uppercase tracking-wide sm:text-[11px]">
                  {t.hero.steps.map((label, i) => (
                    <li
                      key={i}
                      className={`transition-colors duration-300 ${
                        i === step ? "text-white" : i < step ? "text-sky-400/80" : "text-slate-500"
                      }`}
                    >
                      {label}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* scroll hint */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: hint }}
              className="pointer-events-none flex flex-col items-center gap-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 lg:absolute lg:bottom-6 lg:left-1/2 lg:-translate-x-1/2"
            >
              {t.hero.scrollHint}
              <motion.span animate={{ y: [0, 5, 0] }} transition={{ duration: 1.4, repeat: Infinity }}>
                <ChevronDown className="h-5 w-5" />
              </motion.span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* -------- after the scene -------- */}
      <section className="relative bg-canvas pb-4 pt-10 sm:pt-14">
        {/* phones get the full intro text + buttons here */}
        <div className="container-x lg:hidden">
          <div className="rounded-2xl bg-navy p-6">
            <p className="text-base leading-relaxed text-slate-300">{c.lead}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {c.badges.map((b) => (
                <li key={b} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-medium text-slate-200">
                  {b}
                </li>
              ))}
            </ul>
            <Buttons mode={mode} stacked />
          </div>
        </div>

        <div className="container-x mt-6 lg:mt-0">
          <DominoGrid as="ul" className="grid gap-4 sm:grid-cols-3" replayKey={mode}>
            {c.highlights.map((h, i) => {
              const st = HIGHLIGHT_STYLE[mode][i];
              return (
                <DominoItem as="li" key={`${mode}-${i}`} index={i} className="card flex items-start gap-4 p-5">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${st.color}`}>
                    <st.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <b className="font-heading text-base text-navy">{h.title}</b>
                    <span className="mt-1 block text-sm leading-relaxed text-slate-600">{h.text}</span>
                  </span>
                </DominoItem>
              );
            })}
          </DominoGrid>
        </div>
      </section>
    </>
  );
}
