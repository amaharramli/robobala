"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Menu, X } from "lucide-react";
import { Logo, LogoMark } from "@/components/art/Logo";
import { LANGS, type Lang } from "@/lib/i18n";
import { ContactButton } from "./Contact";
import { useHome, type AudienceMode } from "./context";

export function useNavLinks() {
  const { mode, t } = useHome();
  return mode === "kid"
    ? [
        { href: "#robot-yig", label: t.nav.robot },
        { href: "#mini-lab", label: t.nav.miniLab },
        { href: "#qalereya", label: t.nav.gallery },
        { href: "#inkisaf", label: t.nav.roadmap },
      ]
    : [
        { href: "#kurslar", label: t.nav.courses },
        { href: "#dersler", label: t.nav.lessons },
        { href: "#qalereya", label: t.nav.gallery },
        { href: "#reyler", label: t.nav.reviews },
        { href: "#sinaq", label: t.nav.trial },
      ];
}

function Flag({ code, className = "h-3.5 w-5" }: { code: Lang; className?: string }) {
  if (code === "az")
    return (
      <svg viewBox="0 0 30 20" className={`${className} rounded-[3px] shadow-[0_0_0_1px_rgba(255,255,255,0.25)]`} aria-hidden="true">
        <rect width="30" height="20" fill="#00B5E2" />
        <rect y="6.67" width="30" height="6.67" fill="#EF3340" />
        <rect y="13.33" width="30" height="6.67" fill="#509E2F" />
        <circle cx="14.2" cy="10" r="2.6" fill="#fff" />
        <circle cx="14.9" cy="10" r="2.1" fill="#EF3340" />
        <path d="M17.6 8.6l.35 1 1.05.02-.84.63.3 1-.86-.6-.86.6.3-1-.84-.63 1.05-.02z" fill="#fff" />
      </svg>
    );
  if (code === "ru")
    return (
      <svg viewBox="0 0 30 20" className={`${className} rounded-[3px] shadow-[0_0_0_1px_rgba(255,255,255,0.25)]`} aria-hidden="true">
        <rect width="30" height="20" fill="#fff" />
        <rect y="6.67" width="30" height="6.67" fill="#0039A6" />
        <rect y="13.33" width="30" height="6.67" fill="#D52B1E" />
      </svg>
    );
  return (
    <svg viewBox="0 0 60 40" className={`${className} rounded-[3px] shadow-[0_0_0_1px_rgba(255,255,255,0.25)]`} aria-hidden="true">
      <rect width="60" height="40" fill="#012169" />
      <path d="M0 0L60 40M60 0L0 40" stroke="#fff" strokeWidth="8" />
      <path d="M0 0L60 40M60 0L0 40" stroke="#C8102E" strokeWidth="3" />
      <path d="M30 0V40M0 20H60" stroke="#fff" strokeWidth="12" />
      <path d="M30 0V40M0 20H60" stroke="#C8102E" strokeWidth="7" />
    </svg>
  );
}

/** Compact language picker with flags — top-right corner. */
export function LangSwitcher() {
  const { lang, setLang, t } = useHome();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.langLabel}: ${current.name}`}
        className="flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 text-xs font-bold text-white transition hover:bg-white/10"
      >
        <Flag code={current.code} />
        <span>{current.label}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-slate-300 transition ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label={t.langLabel}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-11 z-50 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-lift"
          >
            {LANGS.map((l) => {
              const active = l.code === lang;
              return (
                <li key={l.code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      setLang(l.code);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-semibold transition ${
                      active ? "bg-trust-50 text-trust-700" : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Flag code={l.code} />
                    <span className="flex-1 whitespace-nowrap">{l.name}</span>
                    {active && <Check className="h-4 w-4" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ModeToggle({ compact = false }: { compact?: boolean }) {
  const { mode, setMode, t } = useHome();
  const options: { value: AudienceMode; emoji: string; label: string; short: string }[] = [
    { value: "kid", emoji: "👦", label: t.nav.kid, short: t.nav.kidShort },
    { value: "parent", emoji: "👨‍👩‍👧", label: t.nav.parent, short: t.nav.parentShort },
  ];
  return (
    <div role="radiogroup" aria-label={t.nav.modeGroup} className="relative flex shrink-0 rounded-full border border-white/10 bg-white/5 p-1">
      {options.map((o) => {
        const active = mode === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={o.label}
            onClick={() => setMode(o.value)}
            className={`relative z-10 flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:px-3.5 sm:text-sm ${
              active ? "text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            {active && (
              <motion.span
                layoutId={compact ? "mode-pill-compact" : "mode-pill"}
                className={`absolute inset-0 -z-10 rounded-full ${o.value === "kid" ? "bg-energy" : "bg-trust"}`}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span aria-hidden="true">{o.emoji}</span>
            <span className="hidden whitespace-nowrap min-[420px]:inline">{compact ? o.short : o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function Navbar() {
  const { t } = useHome();
  const links = useNavLinks();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors ${
        scrolled ? "border-white/10 bg-navy/85 backdrop-blur-md" : "border-transparent bg-navy/60 backdrop-blur"
      }`}
    >
      <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-3 sm:h-[72px] sm:gap-3 sm:px-6">
        <a href="#" aria-label={t.nav.home} className="shrink-0">
          <span className="hidden min-[400px]:block">
            <Logo tone="dark" />
          </span>
          <span className="block min-[400px]:hidden">
            <LogoMark />
          </span>
        </a>

        <ul className="hidden min-w-0 items-center gap-0.5 2xl:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ModeToggle compact />
          <ContactButton className="hidden whitespace-nowrap md:inline-flex" />
          <LangSwitcher />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg p-2 text-white hover:bg-white/10 2xl:hidden"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-white/10 bg-navy 2xl:hidden"
          >
            <ul className="container-x flex flex-col py-3">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-3 text-base font-medium text-slate-100 hover:bg-white/10"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <li className="mt-2 px-3 pb-2 md:hidden">
                <ContactButton className="w-full py-3" />
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
