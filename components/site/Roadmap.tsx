"use client";

import { Award, Bot, Lightbulb } from "lucide-react";
import { SectionHeader } from "./Reveal";
import { DominoGrid, DominoItem } from "./Domino";
import { useHome } from "./context";

const STYLE = [
  { icon: Lightbulb, color: "#2563EB", bg: "bg-trust-50" },
  { icon: Bot, color: "#F97316", bg: "bg-energy-50" },
  { icon: Award, color: "#10B981", bg: "bg-emerald-50" },
];

export default function Roadmap() {
  const { t } = useHome();
  return (
    <section id="inkisaf" className="section-y">
      <div className="container-x">
        <SectionHeader eyebrow={t.roadmap.eyebrow} title={t.roadmap.title} lead={t.roadmap.lead} />

        <DominoGrid as="ol" className="relative mt-12 grid gap-5 md:grid-cols-3">
          <div
            aria-hidden="true"
            className="absolute left-[16%] right-[16%] top-[42px] hidden h-0.5 bg-gradient-to-r from-trust via-energy to-emerald md:block"
          />
          {t.roadmap.steps.map((s, i) => {
            const st = STYLE[i % STYLE.length];
            return (
              <DominoItem as="li" key={i} index={i} className="card relative p-6">
                <div className="flex items-center gap-3">
                  <span
                    className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl ${st.bg} ring-4 ring-white`}
                    style={{ color: st.color }}
                  >
                    <st.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ background: `${st.color}14`, color: st.color }}>
                    {s.month}
                  </span>
                  <span className="ml-auto font-heading text-3xl font-bold text-slate-200">0{i + 1}</span>
                </div>
                <h3 className="mt-5 font-heading text-lg font-bold text-navy">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
              </DominoItem>
            );
          })}
        </DominoGrid>
      </div>
    </section>
  );
}
