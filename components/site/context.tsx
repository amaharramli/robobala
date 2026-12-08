"use client";

import { createContext, useContext } from "react";
import type { BookingFormat, Course } from "@/lib/types";
import type { Dict, Lang } from "@/lib/i18n";

export type AudienceMode = "kid" | "parent";

export interface BookingPrefill {
  course?: string;
  format?: BookingFormat;
  robot?: string;
  nonce: number;
}

export interface HomeState {
  /** True once the scroll-driven robot in the hero has finished assembling. */
  robotReady: boolean;
  setRobotReady: (v: boolean) => void;
  mode: AudienceMode;
  setMode: (m: AudienceMode) => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Translations for the current language. */
  t: Dict;
  courses: Course[];
  prefill: BookingPrefill;
  prefillBooking: (p: Omit<BookingPrefill, "nonce">) => void;
}

export const HomeContext = createContext<HomeState | null>(null);

export function useHome(): HomeState {
  const ctx = useContext(HomeContext);
  if (!ctx) throw new Error("useHome must be used inside HomeContext");
  return ctx;
}

export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}
