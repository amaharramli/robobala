"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Clock, Cpu, Maximize2, User, X } from "lucide-react";
import ProjectArt from "@/components/art/ProjectArt";
import type { GalleryProject } from "@/lib/types";
import { localizeProject, type ViewProject } from "@/lib/localize";
import { SectionHeader } from "./Reveal";
import { DominoGrid, DominoItem } from "./Domino";
import { scrollToId, useHome } from "./context";

function ProjectModal({
  projects,
  index,
  onClose,
  onIndex,
}: {
  projects: ViewProject[];
  index: number;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  const { t, mode } = useHome();
  const G = t.gallery;
  const p = projects[index];
  const info = G.themes[p.theme];
  const closeRef = useRef<HTMLButtonElement>(null);
  const [dir, setDir] = useState(0);

  const go = useCallback(
    (delta: number) => {
      setDir(delta);
      onIndex((index + delta + projects.length) % projects.length);
    },
    [index, onIndex, projects.length],
  );

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [go, onClose]);

  const cta = () => {
    onClose();
    window.setTimeout(() => scrollToId(mode === "kid" ? "mini-lab" : "sinaq"), 50);
  };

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
        aria-labelledby="project-title"
        initial={{ y: 40, opacity: 0, scale: 0.97 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        {/* header bar */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{G.counter(index + 1, projects.length)}</span>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => go(-1)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-navy" aria-label={G.prev}>
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => go(1)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-navy" aria-label={G.next}>
              <ChevronRight className="h-5 w-5" />
            </button>
            <button ref={closeRef} type="button" onClick={onClose} className="ml-1 rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-navy" aria-label={G.close}>
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={p.id}
              initial={{ opacity: 0, x: dir * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -40 }}
              transition={{ duration: 0.25 }}
              className="grid gap-0 md:grid-cols-[1.05fr_1fr]"
            >
              {/* art + facts */}
              <div className="border-b border-slate-100 md:border-b-0 md:border-r">
                <div className="aspect-[16/10]">
                  <ProjectArt theme={p.theme} accent={p.accent_color} />
                </div>
                <dl className="grid grid-cols-3 gap-2 p-4 sm:p-5">
                  {[
                    { icon: User, k: G.student, v: `${p.student_name}, ${G.age(p.student_age)}` },
                    { icon: Cpu, k: G.tech, v: p.tag },
                    { icon: Clock, k: G.time, v: info.time },
                  ].map((f) => (
                    <div key={f.k} className="rounded-xl bg-slate-50 p-3">
                      <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        <f.icon className="h-3.5 w-3.5" aria-hidden="true" /> {f.k}
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-navy">{f.v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* story */}
              <div className="p-5 sm:p-7">
                <span
                  className="rounded-full px-2.5 py-1 text-xs font-semibold"
                  style={{ background: `${p.accent_color}18`, color: p.accent_color }}
                >
                  {p.tag}
                </span>
                <h2 id="project-title" className="mt-3 font-heading text-2xl font-bold text-navy">
                  {p.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.description}</p>

                <h3 className="mt-6 text-xs font-bold uppercase tracking-wider text-slate-400">{G.how}</h3>
                <ol className="mt-3 space-y-2.5">
                  {info.how.map((step, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-700">
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                        style={{ background: p.accent_color }}
                      >
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>

                <h3 className="mt-6 text-xs font-bold uppercase tracking-wider text-slate-400">{G.components}</h3>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {info.components.map((c) => (
                    <li key={c} className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {c}
                    </li>
                  ))}
                </ul>

                <h3 className="mt-6 text-xs font-bold uppercase tracking-wider text-slate-400">{G.learned}</h3>
                <ul className="mt-3 space-y-1.5">
                  {info.skills.map((s) => (
                    <li key={s} className="flex items-center gap-2 text-sm text-slate-700">
                      <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> {s}
                    </li>
                  ))}
                </ul>

                <button type="button" onClick={cta} className={`${mode === "kid" ? "btn-orange" : "btn-primary"} mt-7 w-full`}>
                  {mode === "kid" ? G.ctaKid : G.ctaParent} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Gallery({ projects }: { projects: GalleryProject[] }) {
  const { t, lang } = useHome();
  const G = t.gallery;
  const view = useMemo(() => projects.map((p) => localizeProject(p, lang)), [projects, lang]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <section id="qalereya" className="section-y">
      <div className="container-x">
        <SectionHeader eyebrow={G.eyebrow} title={G.title} lead={G.lead} />

        <DominoGrid className="mt-12 grid gap-6 sm:grid-cols-2" replayKey={lang}>
          {view.map((p, i) => (
            <DominoItem key={p.id} index={i}>
              <button
                type="button"
                onClick={() => setOpenIndex(i)}
                aria-haspopup="dialog"
                className="card group block h-full w-full overflow-hidden text-left transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-trust focus-visible:ring-offset-2"
              >
                <div className="relative aspect-[16/10] overflow-hidden border-b border-slate-100">
                  <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]">
                    <ProjectArt theme={p.theme} accent={p.accent_color} />
                  </div>
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-navy/80 px-3 py-1.5 text-xs font-semibold text-white opacity-0 backdrop-blur transition group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" /> {G.open}
                  </span>
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full px-2.5 py-1 text-xs font-semibold" style={{ background: `${p.accent_color}18`, color: p.accent_color }}>
                      {p.tag}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {p.student_name}, {G.age(p.student_age)}
                    </span>
                  </div>
                  <h3 className="mt-3 font-heading text-xl font-bold text-navy">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-trust">
                    {G.open} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </button>
            </DominoItem>
          ))}
        </DominoGrid>
        {view.length === 0 && <p className="mt-10 text-center text-slate-500">{G.empty}</p>}
      </div>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {openIndex !== null && view[openIndex] && (
              <ProjectModal projects={view} index={openIndex} onIndex={setOpenIndex} onClose={() => setOpenIndex(null)} />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
