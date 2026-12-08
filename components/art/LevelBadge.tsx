"use client";

import { Cpu, TrendingUp } from "lucide-react";
import { useHome } from "@/components/site/context";

/** The small card that sits on the bottom-right of the hero robot. */
export default function LevelBadge({ mode }: { mode: "kid" | "parent" }) {
  const { t } = useHome();
  return mode === "kid" ? (
    <>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-energy-50 text-energy">
        <Cpu className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="text-sm">
        <b className="block font-heading text-navy">{t.level.kidTitle}</b>
        <span className="text-slate-500">{t.level.kidText}</span>
      </span>
    </>
  ) : (
    <>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
        <TrendingUp className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="text-sm">
        <b className="block font-heading text-navy">{t.level.parentTitle}</b>
        <span className="text-slate-500">{t.level.parentText}</span>
      </span>
    </>
  );
}
