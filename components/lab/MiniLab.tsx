"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { SectionHeader } from "@/components/site/Reveal";
import { DominoGrid } from "@/components/site/Domino";
import { useHome } from "@/components/site/context";
import ArduinoLab from "./ArduinoLab";
import RobotMission from "./RobotMission";

type Tab = "arduino" | "mission";


export default function MiniLab() {
  const [tab, setTab] = useState<Tab>("arduino");
  const { t } = useHome();
  const TABS: { value: Tab; label: string }[] = [
    { value: "arduino", label: t.lab.tabArduino },
    { value: "mission", label: t.lab.tabMission },
  ];

  return (
    <section id="mini-lab" className="section-y">
      <div className="container-x">
        <SectionHeader
          eyebrow={t.lab.eyebrow}
          title={
            <>
              {t.lab.titleA}
              <span className="text-energy">{t.lab.titleHi}</span>
            </>
          }
          lead={t.lab.lead}
        />

        <DominoGrid className="card mt-10 overflow-hidden" replayKey={tab}>
          <div className="flex flex-col gap-3 border-b border-slate-200/80 bg-slate-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div role="tablist" aria-label={t.lab.tabsLabel} className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1">
              {TABS.map((t) => {
                const active = tab === t.value;
                return (
                  <button
                    key={t.value}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(t.value)}
                    className={`relative flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition-colors sm:flex-none sm:px-4 ${
                      active ? "text-white" : "text-slate-600 hover:text-navy"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="lab-tab"
                        className="absolute inset-0 rounded-lg bg-navy"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative">{t.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="h-2 w-2 rounded-full bg-emerald" />
              {t.lab.status}
            </div>
          </div>

          <div className="p-4 sm:p-6">
            {tab === "arduino" ? <ArduinoLab /> : <RobotMission />}
          </div>
        </DominoGrid>
      </div>
    </section>
  );
}
