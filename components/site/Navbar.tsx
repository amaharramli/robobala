"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/art/Logo";
import { LANGS } from "@/lib/i18n";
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

/** AZ / RU / EN switcher — top-left corner. */
export function LangSwitcher() {
  const { lang, setLang, t } = useHome();
  return (
    <div role="radiogroup" aria-label={t.langLabel} className="flex rounded-lg border border-white/10 bg-white/5 p-0.5">
      {LANGS.map((l) => {
        const active = l.code === lang;
        return (
          <button
            key={l.code}
            type="button"
            role="radio"
            aria-checked={active}
            title={l.name}
            onClick={() => setLang(l.code)}
            className={`rounded-md px-2 py-1 text-[11px] font-bold tracking-wide transition sm:px-2.5 sm:text-xs ${
              active ? "bg-white text-navy" : "text-slate-300 hover:text-white"
            }`}
          >
            {l.label}
          </button>
        );
      })}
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
    <div role="radiogroup" aria-label={t.nav.modeGroup} className="relative flex rounded-full border border-white/10 bg-white/5 p-1">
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
            className={`relative z-10 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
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
            <span className="hidden min-[420px]:inline">{compact ? o.short : o.label}</span>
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
      <nav className="container-x flex h-16 items-center justify-between gap-2 sm:h-[72px] sm:gap-3">
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <LangSwitcher />
          <a href="#" aria-label={t.nav.home} className="hidden min-[520px]:block">
            <Logo tone="dark" />
          </a>
        </div>

        <ul className="hidden items-center gap-0.5 xl:flex">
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

        <div className="flex items-center gap-2">
          <div className="hidden 2xl:block">
            <ModeToggle />
          </div>
          <div className="2xl:hidden">
            <ModeToggle compact />
          </div>
          <ContactButton className="hidden sm:inline-flex" />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg p-2 text-white hover:bg-white/10 xl:hidden"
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
            className="overflow-hidden border-t border-white/10 bg-navy xl:hidden"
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
              <li className="mt-2 px-3 pb-2 sm:hidden">
                <ContactButton className="w-full py-3" />
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
