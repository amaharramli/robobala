"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Lock } from "lucide-react";
import { useHome } from "./context";

function Tape({ angle, top, text, reverse = false }: { angle: number; top: string; text: string; reverse?: boolean }) {
  const line = text.repeat(6);
  return (
    <div className="absolute left-[-25%] w-[150%] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)]" style={{ top, transform: `rotate(${angle}deg)` }}>
      <div className="h-2 bg-[repeating-linear-gradient(45deg,#0F172A_0_10px,#FACC15_10px_20px)]" />
      <div className="overflow-hidden bg-[#FACC15] py-2">
        <div
          className={`flex w-max whitespace-nowrap font-heading text-sm font-black uppercase tracking-[0.18em] text-navy sm:text-base ${
            reverse ? "animate-tape-reverse" : "animate-tape"
          }`}
        >
          <span className="pr-4">{line}</span>
          <span className="pr-4" aria-hidden="true">
            {line}
          </span>
        </div>
      </div>
      <div className="h-2 bg-[repeating-linear-gradient(45deg,#0F172A_0_10px,#FACC15_10px_20px)]" />
    </div>
  );
}

/**
 * Kid mode: the content (prices, paid lessons) is blurred, unreachable and crossed
 * with police-style tape. Parent mode: shown as normal. Kids can't unlock it from here —
 * a parent switches the mode in the top bar.
 */
export default function ParentLock({ children, hint }: { children: ReactNode; hint: string }) {
  const { mode, t } = useHome();
  const locked = mode === "kid";

  return (
    <div className="relative">
      <div
        inert={locked}
        aria-hidden={locked || undefined}
        className={`transition-[filter,opacity] duration-500 ${
          locked ? "pointer-events-none max-h-[600px] select-none overflow-hidden opacity-70 blur-[7px]" : ""
        }`}
      >
        {children}
      </div>

      <AnimatePresence>
        {locked && (
          <motion.div
            key="lock"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 z-10 overflow-hidden rounded-3xl"
          >
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-surface to-transparent" />

            <motion.div
              className="absolute inset-0"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              style={{ originX: 0 }}
            >
              <Tape angle={-11} top="38%" text={t.lock.tape} />
            </motion.div>
            <motion.div
              className="absolute inset-0"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              style={{ originX: 1 }}
            >
              <Tape angle={9} top="46%" text={t.lock.tape} reverse />
            </motion.div>

            <div className="absolute inset-0 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.85, rotate: -3 }}
                animate={{ opacity: 1, scale: 1, rotate: -2 }}
                transition={{ delay: 0.35, duration: 0.45, ease: [0.34, 1.56, 0.64, 1] }}
                className="relative max-w-sm rounded-2xl border-2 border-dashed border-[#FACC15] bg-navy/95 p-6 text-center shadow-2xl"
              >
                <motion.span
                  className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FACC15] text-navy"
                  animate={{ rotate: [0, -8, 8, -4, 0] }}
                  transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2.5 }}
                >
                  <Lock className="h-7 w-7" aria-hidden="true" />
                </motion.span>
                <p className="mt-4 font-heading text-xl font-bold text-white">{t.lock.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{hint}</p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
