"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Rocket } from "lucide-react";
import CustomRobot, { type HeadPart, type MovePart } from "@/components/art/CustomRobot";
import { SectionHeader } from "./Reveal";
import { DominoGrid, DominoItem } from "./Domino";
import { useHome } from "./context";

const HEADS: HeadPart[] = ["eye", "visor", "radar"];
const COLORS = ["#2563EB", "#F97316", "#10B981"];
const MOVES: MovePart[] = ["wheels", "legs", "prop"];

function Option({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      aria-pressed={selected}
      className={`relative flex flex-1 flex-col items-start rounded-xl border-2 px-3 py-2.5 text-left transition ${
        selected ? "border-trust bg-trust-50" : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      {selected && (
        <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-trust text-white">
          <Check className="h-3 w-3" aria-hidden="true" />
        </span>
      )}
      {children}
    </motion.button>
  );
}

function StepTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h3 className="flex items-center gap-2.5 font-heading text-base font-bold text-navy">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy text-sm text-white">{n}</span>
      {children}
    </h3>
  );
}

/** Kid mode only: design a robot. It is saved into the trial form a parent sees in Parent Mode. */
export default function RobotBuilder() {
  const { prefillBooking, t } = useHome();
  const B = t.builder;
  const [head, setHead] = useState(0);
  const [color, setColor] = useState(0);
  const [move, setMove] = useState(0);
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);

  const finalName = name.trim() || B.defaultName;

  const submit = () => {
    prefillBooking({ robot: `${finalName} — ${B.heads[head].title}, ${B.moves[move].title}` });
    setSent(true);
  };

  return (
    <section id="robot-yig" className="section-y bg-surface">
      <div className="container-x">
        <SectionHeader
          eyebrow={B.eyebrow}
          title={
            <>
              {B.titleA}
              <span className="text-trust">{B.titleHi}</span>
            </>
          }
          lead={B.lead}
        />

        <DominoGrid className="mt-12 grid items-start gap-8 lg:grid-cols-[1fr_0.9fr]">
          <div className="card space-y-7 p-5 sm:p-7">
            <DominoItem index={0}>
              <StepTitle n={1}>{B.step1}</StepTitle>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                {B.heads.map((h, i) => (
                  <Option key={i} selected={head === i} onClick={() => setHead(i)}>
                    <span className="text-sm font-semibold text-navy">{h.title}</span>
                    <span className="text-xs text-slate-500">{h.text}</span>
                  </Option>
                ))}
              </div>
            </DominoItem>

            <DominoItem index={1}>
              <StepTitle n={2}>{B.step2}</StepTitle>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                {B.colors.map((label, i) => (
                  <Option key={i} selected={color === i} onClick={() => setColor(i)}>
                    <span className="flex items-center gap-2">
                      <span className="h-5 w-5 rounded-full shadow ring-2 ring-white" style={{ background: COLORS[i] }} />
                      <span className="text-sm font-semibold text-navy">{label}</span>
                    </span>
                  </Option>
                ))}
              </div>
            </DominoItem>

            <DominoItem index={2}>
              <StepTitle n={3}>{B.step3}</StepTitle>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                {B.moves.map((m, i) => (
                  <Option key={i} selected={move === i} onClick={() => setMove(i)}>
                    <span className="text-sm font-semibold text-navy">{m.title}</span>
                    <span className="text-xs text-slate-500">{m.text}</span>
                  </Option>
                ))}
              </div>
            </DominoItem>

            <DominoItem index={3}>
              <label htmlFor="robot-name" className="label">
                {B.nameLabel}
              </label>
              <input
                id="robot-name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value.slice(0, 20));
                  setSent(false);
                }}
                placeholder={B.namePh}
                className="field"
                maxLength={20}
                autoComplete="off"
              />
              <button type="button" onClick={submit} className="btn-orange mt-7 w-full py-3.5 text-base">
                {B.cta} <Rocket className="h-4 w-4" aria-hidden="true" />
              </button>
              {sent && (
                <p className="mt-4 text-center text-sm font-medium text-emerald-600" role="status">
                  {B.sentKid(finalName)}
                </p>
              )}
            </DominoItem>
          </div>

          <DominoItem index={4} className="lg:sticky lg:top-24">
            <div className="card relative overflow-hidden bg-gradient-to-b from-slate-50 to-white p-6">
              <div className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-500 shadow-sm">{B.preview}</div>
              <div className="mx-auto mt-6 max-w-[300px]">
                <CustomRobot head={HEADS[head]} color={COLORS[color]} move={MOVES[move]} name={finalName} />
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                {[
                  [B.specSensor, B.heads[head].title],
                  [B.specColor, B.colors[color]],
                  [B.specMove, B.moves[move].title],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-slate-50 px-2 py-2">
                    <dt className="text-slate-400">{k}</dt>
                    <dd className="mt-0.5 font-semibold text-navy">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </DominoItem>
        </DominoGrid>
      </div>
    </section>
  );
}
