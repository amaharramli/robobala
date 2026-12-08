"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Check, Flag, PlayCircle, Target, X } from "lucide-react";
import { SectionHeader } from "./Reveal";
import { DominoGrid, DominoItem } from "./Domino";
import { useHome } from "./context";

const FLOW_COLORS = ["#2563EB", "#38BDF8", "#F97316", "#10B981", "#8B5CF6"];

function LessonExamplesModal({ onClose }: { onClose: () => void }) {
  const { t } = useHome();
  const L = t.lessons;
  const [tab, setTab] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const ex = L.examples[tab];

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-navy/70 backdrop-blur-sm sm:items-center sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="lessons-title"
        initial={{ y: 40, opacity: 0, scale: 0.97 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5 sm:p-6">
          <div>
            <h2 id="lessons-title" className="font-heading text-xl font-bold text-navy sm:text-2xl">
              {L.modalTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{L.modalLead}</p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label={L.close}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6">
          <div role="tablist" className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
            {L.examples.map((e, i) => (
              <button
                key={e.tab}
                role="tab"
                aria-selected={tab === i}
                onClick={() => setTab(i)}
                className={`relative flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                  tab === i ? "text-white" : "text-slate-600 hover:text-navy"
                }`}
              >
                {tab === i && (
                  <motion.span layoutId="lesson-tab" className="absolute inset-0 rounded-lg bg-navy" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                )}
                <span className="relative">{e.tab}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }} className="mt-6">
              <h3 className="font-heading text-lg font-bold text-navy">{ex.title}</h3>

              <div className="mt-4 rounded-2xl border border-trust/20 bg-trust-50 p-4">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-trust">
                  <Target className="h-4 w-4" aria-hidden="true" /> {L.goal}
                </p>
                <p className="mt-1.5 text-sm text-slate-700">{ex.goal}</p>
              </div>

              <p className="mt-5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                <BookOpen className="h-4 w-4" aria-hidden="true" /> {L.plan}
              </p>
              <ol className="mt-3 space-y-2">
                {ex.plan.map((step, i) => (
                  <li key={step} className="flex items-start gap-3 rounded-xl bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-navy text-xs font-bold text-white">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>

              <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                  <Flag className="h-4 w-4" aria-hidden="true" /> {L.result}
                </p>
                <p className="mt-1.5 text-sm text-slate-700">{ex.result}</p>
              </div>

              <p className="mt-4 text-xs italic text-slate-400">{L.sampleNote}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}

/** Parent mode: what a lesson looks like, with sample lesson plans in a dialog. */
export default function Lessons() {
  const { t } = useHome();
  const L = t.lessons;
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <section id="dersler" className="section-y bg-surface">
      <div className="container-x">
        <SectionHeader eyebrow={L.eyebrow} title={L.title} lead={L.lead} />

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          {/* timeline */}
          <DominoGrid as="ol" className="relative space-y-3">
            <div aria-hidden="true" className="absolute bottom-6 left-[27px] top-6 w-0.5 bg-gradient-to-b from-trust via-energy to-emerald" />
            {L.flow.map((s, i) => (
              <DominoItem as="li" key={i} index={i} className="relative flex gap-4">
                <span
                  className="relative z-10 flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl text-white shadow-soft ring-4 ring-surface"
                  style={{ background: FLOW_COLORS[i % FLOW_COLORS.length] }}
                >
                  <span className="font-heading text-lg font-bold leading-none">{i + 1}</span>
                </span>
                <div className="card flex-1 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-heading font-bold text-navy">{s.title}</h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500">{s.time}</span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{s.text}</p>
                </div>
              </DominoItem>
            ))}
          </DominoGrid>

          {/* parents get + examples */}
          <div className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-3xl bg-navy p-6 text-white">
              <h3 className="font-heading text-lg font-bold">{L.parentsTitle}</h3>
              <ul className="mt-4 space-y-3">
                {L.parentsGet.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald/20 text-emerald">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="btn-primary w-full py-4 text-base">
              <PlayCircle className="h-5 w-5" aria-hidden="true" /> {L.open}
            </button>
          </div>
        </div>
      </div>

      {mounted && createPortal(<AnimatePresence>{open && <LessonExamplesModal onClose={() => setOpen(false)} />}</AnimatePresence>, document.body)}
    </section>
  );
}
