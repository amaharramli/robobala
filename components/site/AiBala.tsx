"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bell, BellOff, Send, X } from "lucide-react";
import { isBotMuted, playBotNotificationSound, setBotMuted } from "@/components/lab/sound";
import { scrollToId, useHome } from "./context";

const SECTION_IDS = ["robot-yig", "mini-lab", "inkisaf", "qalereya", "kurslar", "dersler", "reyler", "suallar", "sinaq", "elaqe"];
const KID_ONLY = ["robot-yig", "mini-lab"];
const GO: Record<string, string> = { az: "bax", ru: "смотреть", en: "view" };
const TOKEN = new RegExp(`(\\*\\*[^*\\n]+\\*\\*|\\s?\\(?#(?:${SECTION_IDS.join("|")})\\)?)`, "g");

/** Bot text → React: **bold** becomes <strong>, (#section) becomes a small "view →" button. */
function RichText({ text, lang, onGo }: { text: string; lang: string; onGo: (id: string) => void }) {
  const parts = text.replace(/^#{1,6}\s+/gm, "").replace(/`([^`]+)`/g, "$1").split(TOKEN);
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        if (part.startsWith("**") && part.endsWith("**")) return <strong key={i} className="font-semibold text-navy">{part.slice(2, -2)}</strong>;
        const m = part.match(/#([a-z-]+)/);
        if (m && SECTION_IDS.includes(m[1]) && /^\s?\(?#[a-z-]+\)?$/.test(part)) {
          return (
            <button
              key={i}
              type="button"
              onClick={() => onGo(m[1])}
              className="mx-0.5 inline-flex items-center rounded-full bg-trust-50 px-2 py-0.5 align-baseline text-xs font-bold text-trust-700 hover:bg-trust-100"
            >
              {GO[lang] ?? GO.az} →
            </button>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

type Msg = { role: "user" | "bot"; text: string };

function BotFace({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="18.5" y="2" width="3" height="7" rx="1.5" fill="#fff" />
      <circle cx="20" cy="3.5" r="3" fill="#F97316" />
      <rect x="5" y="9" width="30" height="25" rx="9" fill="#fff" />
      <rect x="9" y="14" width="22" height="12" rx="6" fill="#0F172A" />
      <circle cx="15" cy="20" r="2.6" fill="#34D399" />
      <circle cx="25" cy="20" r="2.6" fill="#34D399" />
      <rect x="16" y="29" width="8" height="2" rx="1" fill="#F97316" />
    </svg>
  );
}

const POP_EASE = [0.34, 1.56, 0.64, 1] as const;
const AUTO_OPEN_KEY = "robobala_bot_auto_opened";
const AUTO_OPEN_MS = 6000;

export default function AiBala({ visible = true, mode = "parent" }: { visible?: boolean; mode?: "kid" | "parent" }) {
  const { t: tr, lang, setMode } = useHome();
  const A = tr.ai;
  const greeting = (m: "kid" | "parent"): Msg => ({ role: "bot", text: m === "kid" ? A.greetingKid : A.greetingParent });
  const chips = mode === "kid" ? A.chipsKid : A.chipsParent;
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [bubble, setBubble] = useState(false);
  const [muted, setMuted] = useState(false);
  const bubbleRef = useRef(false);
  const openRef = useRef(false);
  const [msgs, setMsgs] = useState<Msg[]>(() => [greeting(mode)]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, loading]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 250);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    setMuted(isBotMuted());
  }, []);

  // Swap the greeting when the audience mode changes (only if the chat has not started yet).
  useEffect(() => {
    setMsgs((m) => (m.length === 1 && m[0].role === "bot" ? [greeting(mode)] : m));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, lang]);

  useEffect(() => {
    openRef.current = open;
    if (open) {
      bubbleRef.current = false;
      setBubble(false);
    }
  }, [open]);

  // ~6 seconds after the visitor arrives, AI Bala opens its chat window by itself with the
  // notification sound (once per browser session). Browsers allow sound only after the visitor has
  // clicked, tapped or pressed a key on the page; if that has not happened yet, the window still opens
  // and the sound plays on the visitor's first tap or key press.
  useEffect(() => {
    if (!visible) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem(AUTO_OPEN_KEY) === "1";
    } catch {
      /* ignore */
    }
    if (seen) return;
    let detach = () => {};
    const timer = window.setTimeout(() => {
      try {
        sessionStorage.setItem(AUTO_OPEN_KEY, "1");
      } catch {
        /* ignore */
      }
      if (!openRef.current) {
        openRef.current = true;
        setOpen(true);
      }
      if (isBotMuted()) return;
      if (playBotNotificationSound(false)) return;
      const onFirstGesture = () => {
        detach();
        if (openRef.current) playBotNotificationSound(true);
      };
      const events = ["pointerdown", "keydown", "touchstart"] as const;
      events.forEach((ev) => window.addEventListener(ev, onFirstGesture, { once: true, passive: true }));
      detach = () => events.forEach((ev) => window.removeEventListener(ev, onFirstGesture));
    }, AUTO_OPEN_MS);
    return () => {
      window.clearTimeout(timer);
      detach();
    };
  }, [visible]);

  // Auto-hide the bubble after a while.
  useEffect(() => {
    if (!bubble) return;
    const t = window.setTimeout(() => {
      bubbleRef.current = false;
      setBubble(false);
    }, 12000);
    return () => window.clearTimeout(t);
  }, [bubble]);

  const goTo = (id: string) => {
    if (typeof window !== "undefined" && window.innerWidth < 640) {
      openRef.current = false;
      setOpen(false);
    }
    if (document.getElementById(id)) return scrollToId(id);
    setMode(KID_ONLY.includes(id) ? "kid" : "parent");
    window.setTimeout(() => scrollToId(id), 450);
  };

  const openChat = () => {
    openRef.current = true;
    setOpen(true);
  };

  const toggleOpen = () => {
    if (openRef.current) {
      openRef.current = false;
      setOpen(false);
    } else {
      openChat();
    }
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setBotMuted(next);
  };

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || loading) return;
    const history = msgs.slice(1); // skip greeting
    setMsgs((m) => [...m, { role: "user", text: t }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai-bala", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: t, history, mode, lang }),
      });
      const data = (await res.json()) as { reply?: string };
      setMsgs((m) => [...m, { role: "bot", text: data.reply || A.error }]);
    } catch {
      setMsgs((m) => [
        ...m,
        { role: "bot", text: A.netError },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!visible) return null;

  return (
    <>
      <AnimatePresence>
        {bubble && !open && (
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.88, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 6 }}
            transition={{ duration: 0.32, ease: POP_EASE }}
            style={{ transformOrigin: "bottom right" }}
            className="fixed bottom-24 right-5 z-50 w-[min(260px,calc(100vw-2.5rem))]"
          >
            <div className="relative rounded-2xl rounded-br-md border border-slate-200 bg-white p-3.5 pr-9 shadow-lift">
              <button
                type="button"
                onClick={openChat}
                className="text-left text-sm leading-snug text-slate-700"
              >
                <b className="block font-heading text-navy">{A.bubbleTitle}</b>
                {mode === "kid" ? A.bubbleKid : A.bubbleParent}
              </button>
              <button
                type="button"
                onClick={() => {
                  bubbleRef.current = false;
                  setBubble(false);
                }}
                className="absolute right-2 top-2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label={A.closeBubble}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={A.dialog}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-3 bottom-24 z-50 flex max-h-[min(560px,calc(100dvh-8rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_-20px_rgba(15,23,42,0.35)] sm:inset-x-auto sm:right-5 sm:w-[360px]"
          >
            <div className="flex items-center gap-3 bg-gradient-to-r from-trust to-trust-700 px-4 py-3 text-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                <BotFace />
              </span>
              <div className="flex-1">
                <p className="font-heading font-bold leading-tight">AI Bala</p>
                <p className="flex items-center gap-1.5 text-xs text-blue-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald" /> {A.online}
                </p>
              </div>
              <button
                type="button"
                onClick={toggleMute}
                className="rounded-lg p-1.5 hover:bg-white/15"
                aria-label={muted ? A.unmute : A.mute}
                aria-pressed={muted}
                title={muted ? A.unmute : A.mute}
              >
                {muted ? <BellOff className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
              </button>
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-white/15" aria-label={A.close}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 px-4 py-4" aria-live="polite">
              {msgs.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <p
                    className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "rounded-br-md bg-trust text-white"
                        : "rounded-bl-md border border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    {m.role === "bot" ? <RichText text={m.text} lang={lang} onGo={goTo} /> : m.text}
                  </p>
                </motion.div>
              ))}
              {loading && (
                <div className="flex justify-start" aria-label={A.typing}>
                  <span className="flex gap-1 rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3">
                    {[0, 1, 2].map((d) => (
                      <motion.span
                        key={d}
                        className="h-1.5 w-1.5 rounded-full bg-slate-400"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: d * 0.12 }}
                      />
                    ))}
                  </span>
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 bg-white px-3 pb-3 pt-2">
              <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
                {chips.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => send(c.text)}
                    disabled={loading}
                    className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-trust hover:text-trust disabled:opacity-50"
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void send(input);
                }}
                className="flex gap-2"
              >
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={A.placeholder}
                  maxLength={500}
                  className="field py-2.5"
                  aria-label={A.message}
                />
                <button type="submit" disabled={!input.trim() || loading} className="btn-primary px-3.5 py-2.5" aria-label={A.send}>
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={toggleOpen}
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.88, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.32, ease: POP_EASE }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-5 right-5 z-50 flex h-16 w-16 items-center justify-center rounded-2xl bg-trust shadow-lift focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-trust/30"
        aria-label={open ? A.close : A.open}
        aria-expanded={open}
      >
        {!open && <span className="absolute inset-0 animate-soft-pulse rounded-2xl bg-trust" aria-hidden="true" />}
        <span className="relative">{open ? <X className="h-7 w-7 text-white" /> : <BotFace className="h-10 w-10" />}</span>
        {!open && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-energy px-1 text-[10px] font-bold text-white">
            1
          </span>
        )}
      </motion.button>
    </>
  );
}
