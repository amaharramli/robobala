"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { SectionHeader } from "./Reveal";
import { DominoGrid, DominoItem } from "./Domino";
import { useHome } from "./context";

/** Parent mode: frequently asked questions (accordion). */
export default function Faq() {
  const { t } = useHome();
  const F = t.faq;
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="suallar" className="section-y bg-surface">
      <div className="container-x">
        <SectionHeader eyebrow={F.eyebrow} title={F.title} />
        <DominoGrid className="mx-auto mt-10 max-w-3xl space-y-3">
          {F.items.map((item, i) => {
            const isOpen = open === i;
            return (
              <DominoItem key={i} index={i} className="card overflow-hidden">
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-heading font-bold text-navy hover:bg-slate-50"
                  >
                    {item.q}
                    <motion.span animate={{ rotate: isOpen ? 45 : 0 }} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-trust-50 text-trust">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </DominoItem>
            );
          })}
        </DominoGrid>
      </div>
    </section>
  );
}
