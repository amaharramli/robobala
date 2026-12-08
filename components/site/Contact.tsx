"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, MessageCircle, PhoneCall, X } from "lucide-react";
import { CONTACT } from "@/lib/contact";
import { Reveal } from "./Reveal";
import { useHome } from "./context";

function ContactOptions({ onPick }: { onPick?: () => void }) {
  const { t, lang } = useHome();
  return (
    <div className="grid gap-3">
      <a
        href={CONTACT.whatsappUrl(lang)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onPick}
        className="group flex items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-soft"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white">
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <b className="block font-heading text-navy">{t.contact.whatsapp}</b>
          <span className="text-sm text-slate-600">{CONTACT.whatsappDisplay}</span>
        </span>
      </a>
      <a
        href={CONTACT.mailto(lang)}
        onClick={onPick}
        className="group flex items-center gap-4 rounded-2xl border border-blue-200 bg-trust-50 p-4 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-soft"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-trust text-white">
          <Mail className="h-6 w-6" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <b className="block font-heading text-navy">{t.contact.email}</b>
          <span className="break-all text-sm text-slate-600">{CONTACT.email}</span>
        </span>
      </a>
    </div>
  );
}

/** "Bizimlə əlaqə" button that opens a small chooser: WhatsApp or e-mail. */
export function ContactButton({ className = "" }: { className?: string }) {
  const { t } = useHome();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`btn-orange whitespace-nowrap px-4 py-2 ${className}`} aria-haspopup="dialog">
        <PhoneCall className="h-4 w-4" aria-hidden="true" />
        <span>{t.contact.button}</span>
      </button>

      {/* Portal: the navbar uses backdrop-blur, which would trap a fixed-position dialog inside it. */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                className="fixed inset-0 z-[80] flex items-end justify-center bg-navy/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="contact-title"
                  initial={{ y: 30, opacity: 0, scale: 0.97 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 30, opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 id="contact-title" className="font-heading text-xl font-bold text-navy">
                        {t.contact.title}
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">{t.contact.subtitle}</p>
                    </div>
                    <button
                      ref={closeRef}
                      type="button"
                      onClick={() => setOpen(false)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      aria-label={t.contact.close}
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="mt-5">
                    <ContactOptions onPick={() => setOpen(false)} />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}

/** Contact block above the footer — visible in both modes. */
export function ContactSection() {
  const { t } = useHome();
  return (
    <section id="elaqe" className="section-y bg-canvas">
      <div className="container-x">
        <Reveal className="grid items-center gap-8 overflow-hidden rounded-3xl bg-navy p-6 sm:p-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t.contact.sectionEyebrow}
            </span>
            <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">{t.contact.sectionTitle}</h2>
            <p className="mt-3 max-w-lg text-slate-300">{t.contact.sectionText}</p>
          </div>
          <div className="rounded-2xl bg-white p-4 sm:p-5">
            <ContactOptions />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
