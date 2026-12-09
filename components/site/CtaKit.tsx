"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Gift, MessageCircle, Sparkles, X } from "lucide-react";
import { CONTACT } from "@/lib/contact";
import { scrollToId, useHome } from "./context";

const EXIT_KEY = "robobala_exit_offer_seen";
const EXIT_MIN_MS = 15000; // never before the visitor has spent 15 s on the page

/** Live number of free places, straight from the courses table. */
function useSeatsLeft() {
  const { courses } = useHome();
  return useMemo(() => courses.reduce((sum, c) => sum + Math.max(0, Number(c.spots_left) || 0), 0), [courses]);
}

function useInView(id: string) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = document.getElementById(id);
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [id]);
  return inView;
}

/**
 * Sticky call-to-action bar. Parents: live seat counter + free trial + WhatsApp.
 * Kids: no selling — an invitation to design their own robot.
 * Shows after the first screen and hides while the target section itself is on screen.
 */
export function StickyCta() {
  const { mode, t, lang } = useHome();
  const seats = useSeatsLeft();
  const [past, setPast] = useState(false);
  const targetInView = useInView(mode === "parent" ? "sinaq" : "robot-yig");

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const show = past && !targetInView;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 pr-[5.5rem] sm:bottom-5 sm:left-1/2 sm:right-auto sm:w-auto sm:-translate-x-1/2 sm:px-0 sm:pb-0"
        >
          {mode === "parent" ? (
            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-navy/95 p-2 pl-4 text-white shadow-[0_18px_50px_-12px_rgba(15,23,42,0.6)] backdrop-blur sm:gap-3">
              <div className="hidden min-w-0 flex-col leading-tight md:flex">
                <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-bold">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-energy opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-energy" />
                  </span>
                  {t.cta.seatsLeft(seats)}
                </span>
                <span className="whitespace-nowrap text-xs text-slate-300">{t.cta.seatsHint}</span>
              </div>
              <button
                type="button"
                onClick={() => scrollToId("sinaq")}
                className="flex min-w-0 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-energy px-4 py-3 text-sm font-bold text-navy transition hover:bg-[#FB8A3C] sm:flex-none"
              >
                <Gift className="h-4 w-4 shrink-0" /> {t.cta.trial} <ArrowRight className="hidden h-4 w-4 sm:block" />
              </button>
              <a
                href={CONTACT.whatsappUrl(lang)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.cta.whatsapp}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-navy transition hover:brightness-110"
              >
                <MessageCircle className="h-5 w-5" />
              </a>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => scrollToId("robot-yig")}
              className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-energy px-5 py-3.5 text-navy shadow-[0_18px_50px_-12px_rgba(249,115,22,0.7)] transition hover:bg-[#FB8A3C] sm:w-auto"
            >
              <Sparkles className="h-5 w-5" />
              <span className="text-left leading-tight">
                <span className="block whitespace-nowrap text-sm font-extrabold">{t.cta.kidBuild}</span>
                <span className="block whitespace-nowrap text-xs font-semibold opacity-80">{t.cta.kidHint}</span>
              </span>
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Exit-intent offer for parents on desktop: when the pointer leaves through the top of the window
 * (towards the tab bar / close button) after 15 s on the page. Once per browser session, never for kids.
 */
export function ExitOffer() {
  const { mode, t, lang } = useHome();
  const seats = useSeatsLeft();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const since = useRef(Date.now());

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (mode !== "parent") return;
    if (!window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches) return;
    const onLeave = (e: MouseEvent) => {
      if (e.clientY > 8 || e.relatedTarget) return;
      if (Date.now() - since.current < EXIT_MIN_MS) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      try {
        if (sessionStorage.getItem(EXIT_KEY) === "1") return;
        sessionStorage.setItem(EXIT_KEY, "1");
      } catch {
        /* ignore */
      }
      setOpen(true);
    };
    document.addEventListener("mouseout", onLeave);
    return () => document.removeEventListener("mouseout", onLeave);
  }, [mode]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-navy/70 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="exit-offer-title"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <div className="h-2 bg-[repeating-linear-gradient(45deg,#0F172A_0_10px,#FACC15_10px_20px)]" />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.cta.exitLater}
              className="absolute right-3 top-5 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-navy"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="p-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-energy-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#C2410C]">
                <Gift className="h-3.5 w-3.5" /> {t.cta.exitBadge}
              </span>
              <h2 id="exit-offer-title" className="mt-3 font-heading text-2xl font-bold leading-tight text-navy">
                {t.cta.exitTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.cta.exitText}</p>
              <ul className="mt-4 space-y-2">
                {t.cta.exitPoints.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm font-medium text-navy">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 text-[#047857]">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex items-center gap-2 rounded-xl bg-energy-50 px-3 py-2 text-sm font-semibold text-[#C2410C]">
                <span className="h-2 w-2 rounded-full bg-energy" /> {t.cta.seatsLeft(seats)}
              </p>
              <div className="mt-5 grid gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    scrollToId("sinaq");
                  }}
                  className="btn w-full bg-energy py-3.5 text-base font-bold text-navy hover:bg-[#FB8A3C]"
                >
                  {t.cta.exitPrimary} <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={CONTACT.whatsappUrl(lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost w-full py-3"
                  onClick={() => setOpen(false)}
                >
                  <MessageCircle className="h-4 w-4 text-[#128C7E]" /> {t.cta.exitWa}
                </a>
                <button type="button" onClick={() => setOpen(false)} className="py-2 text-sm font-medium text-slate-500 hover:text-navy">
                  {t.cta.exitLater}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
