"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Check, ClipboardCopy, Clock, Loader2, Phone, RefreshCw, Sparkles, Trash2 } from "lucide-react";
import { getBrowserSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { buildWhatsAppMessage, recommendCourse } from "@/lib/recommend";
import { STATUSES, formatPrice, type BookingStatus, type Course, type TrialBooking } from "@/lib/types";
import { adminCall } from "./api";
import type { Toast } from "./AdminApp";


const STATUS_STYLE: Record<BookingStatus, { on: string; dot: string }> = {
  Yeni: { on: "bg-trust text-white border-trust", dot: "bg-trust" },
  "Zəng edildi": { on: "bg-energy text-white border-energy", dot: "bg-energy" },
  Təsdiqləndi: { on: "bg-emerald text-white border-emerald", dot: "bg-emerald" },
};

function timeAgo(iso: string): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const m = Math.floor(diff / 60_000);
  if (m < 1) return "indicə";
  if (m < 60) return `${m} dəq əvvəl`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} saat əvvəl`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} gün əvvəl`;
  return new Date(iso).toLocaleDateString("az-AZ");
}

function waLink(phone: string, text: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

function BookingCard({
  b,
  courses,
  onStatus,
  onDelete,
  busy,
}: {
  b: TrialBooking;
  courses: Course[];
  onStatus: (s: BookingStatus) => void;
  onDelete: () => void;
  busy: boolean;
}) {
  const rec = useMemo(() => recommendCourse(b, courses), [b, courses]);
  const message = useMemo(() => buildWhatsAppMessage(b, rec), [b, rec]);
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      // Fallback for browsers without clipboard permission.
      const ta = document.createElement("textarea");
      ta.value = message;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.article layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} className="card overflow-hidden">
      <div className="grid gap-0 lg:grid-cols-[1.1fr_1fr]">
        {/* --- left: booking --- */}
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-heading text-lg font-bold text-navy">{b.parent_name}</h3>
              <a href={`tel:${b.phone.replace(/[^\d+]/g, "")}`} className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-trust hover:underline">
                <Phone className="h-3.5 w-3.5" /> {b.phone}
              </a>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" /> {timeAgo(b.created_at)}
            </span>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-400">Uşaq</dt>
              <dd className="font-semibold text-navy">
                {b.child_name}, {b.child_age} yaş
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Format</dt>
              <dd className="font-semibold text-navy">{b.format === "Əyani" ? "🏫 Əyani" : "💻 Online"}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Maraq</dt>
              <dd className="font-semibold text-navy">{b.interest}</dd>
            </div>
            <div className="col-span-2 sm:col-span-3">
              <dt className="text-xs text-slate-400">Valideynin seçimi</dt>
              <dd className="font-semibold text-navy">{b.selected_course}</dd>
            </div>
          </dl>

          {b.custom_robot_name && (
            <div className="mt-4 inline-flex max-w-full items-center gap-2 rounded-full border-2 border-energy/40 bg-gradient-to-r from-energy-50 to-trust-50 px-3 py-1.5 text-sm font-semibold text-navy">
              <Bot className="h-4 w-4 shrink-0 text-energy" />
              <span className="truncate">Dizayn etdiyi robot: {b.custom_robot_name}</span>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Status</span>
            {STATUSES.map((s) => {
              const on = b.status === s;
              return (
                <button
                  key={s}
                  type="button"
                  disabled={busy || on}
                  onClick={() => onStatus(s)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-default ${
                    on ? STATUS_STYLE[s].on : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {on && <Check className="-ml-0.5 mr-1 inline h-3 w-3" />}
                  {s}
                </button>
              );
            })}
            <div className="ml-auto flex items-center gap-1.5">
              {confirming ? (
                <>
                  <span className="text-xs font-semibold text-red-600">Silinsin?</span>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirming(false);
                      onDelete();
                    }}
                    disabled={busy}
                    className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                  >
                    Bəli, sil
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirming(false)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Xeyr
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirming(true)}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  aria-label={`${b.parent_name} müraciətini sil`}
                >
                  {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />} Sil
                </button>
              )}
            </div>
          </div>
        </div>

        {/* --- right: recommendation --- */}
        <div className="border-t border-slate-100 bg-gradient-to-br from-slate-50 to-trust-50/40 p-5 sm:p-6 lg:border-l lg:border-t-0">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-trust">
            <Sparkles className="h-4 w-4" /> Avtomatik tövsiyə
          </div>
          {rec ? (
            <>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div>
                  <p className="font-heading text-lg font-bold leading-snug text-navy">{rec.course.title}</p>
                  <p className="text-sm text-slate-500">
                    {formatPrice(rec.course.price)} {rec.course.price_unit} · {rec.course.spots_left} yer qalıb
                  </p>
                </div>
                <span className="shrink-0 rounded-xl bg-emerald-50 px-2.5 py-1.5 text-center">
                  <span className="block font-heading text-lg font-bold leading-none text-emerald-600">{rec.score}%</span>
                  <span className="text-[10px] font-semibold text-emerald-600">uyğunluq</span>
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">{rec.rationale}</p>
            </>
          ) : (
            <p className="mt-3 text-sm text-slate-500">Tövsiyə üçün aktiv kurs yoxdur.</p>
          )}

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={copy} className={`btn flex-1 ${copied ? "bg-emerald text-white" : "bg-navy text-white hover:bg-navy-800"}`}>
              {copied ? (
                <>
                  <Check className="h-4 w-4" /> Kopyalandı ✓
                </>
              ) : (
                <>
                  <ClipboardCopy className="h-4 w-4" /> Valideynə hazır cavabı kopyala 📋
                </>
              )}
            </button>
            <a href={waLink(b.phone, message)} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3" title="WhatsApp-da aç">
              WhatsApp
            </a>
          </div>
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer text-xs font-semibold text-slate-500 hover:text-navy">Mesaja bax</summary>
            <p className="mt-2 whitespace-pre-line rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700">{message}</p>
          </details>
        </div>
      </div>
    </motion.article>
  );
}

export default function BookingsTab({
  courses,
  onError,
  notify,
}: {
  courses: Course[];
  onError: (e: unknown) => void;
  notify: (t: Toast) => void;
}) {
  const [bookings, setBookings] = useState<TrialBooking[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<BookingStatus | "all">("all");
  const [live, setLive] = useState(false);

  const load = useCallback(
    async (manual = false) => {
      if (!isSupabaseConfigured) return;
      if (manual) setLoading(true);
      try {
        const data = await adminCall<TrialBooking[]>("list_bookings");
        setBookings(data ?? []);
        if (manual) notify({ kind: "ok", text: "Siyahı yeniləndi ✓" });
      } catch (e) {
        onError(e);
      } finally {
        setLoading(false);
      }
    },
    [onError, notify],
  );

  useEffect(() => {
    void load();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    // The signal row changes on every insert/update/delete — then we refetch privately.
    const channel = supabase
      .channel("robobala-admin-bookings")
      .on("postgres_changes", { event: "*", schema: "public", table: "booking_signal" }, () => void load())
      .subscribe((status) => setLive(status === "SUBSCRIBED"));
    const poll = setInterval(() => void load(), 60_000);
    return () => {
      clearInterval(poll);
      supabase.removeChannel(channel);
    };
  }, [load]);

  const setStatus = async (b: TrialBooking, status: BookingStatus) => {
    setBusyId(b.id);
    setBookings((all) => all.map((x) => (x.id === b.id ? { ...x, status } : x)));
    try {
      if (isSupabaseConfigured) await adminCall("set_status", { id: b.id, status });
      notify({ kind: "ok", text: `Status: ${status}` });
    } catch (e) {
      setBookings((all) => all.map((x) => (x.id === b.id ? { ...x, status: b.status } : x)));
      onError(e);
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (b: TrialBooking) => {
    setBusyId(b.id);
    try {
      if (isSupabaseConfigured) await adminCall("delete_booking", { id: b.id });
      setBookings((all) => all.filter((x) => x.id !== b.id));
      notify({ kind: "ok", text: "Müraciət silindi ✓" });
    } catch (e) {
      onError(e);
    } finally {
      setBusyId(null);
    }
  };

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: bookings.length };
    for (const s of STATUSES) c[s] = bookings.filter((b) => b.status === s).length;
    return c;
  }, [bookings]);

  const visible = filter === "all" ? bookings : bookings.filter((b) => b.status === filter);
  const robots = bookings.filter((b) => b.custom_robot_name).length;

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Cəmi müraciət", value: counts.all, cls: "text-navy" },
          { label: "Yeni", value: counts["Yeni"], cls: "text-trust" },
          { label: "Zəng edildi", value: counts["Zəng edildi"], cls: "text-energy" },
          { label: "Robot dizaynı ilə", value: robots, cls: "text-emerald-600" },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <p className="text-xs font-medium text-slate-500">{s.label}</p>
            <p className={`mt-1 font-heading text-3xl font-bold ${s.cls}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["all", ...STATUSES] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                filter === s ? "bg-navy text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              {s === "all" ? "Hamısı" : s} ({counts[s] ?? 0})
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          {isSupabaseConfigured && (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <span className={`h-2 w-2 rounded-full ${live ? "bg-emerald" : "bg-slate-300"}`} />
              {live ? "Canlı yenilənir" : "Qoşulur…"}
            </span>
          )}
          <button type="button" onClick={() => void load(true)} disabled={loading} className="btn-ghost px-3 py-2">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Yenilə
          </button>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {loading && bookings.length === 0 ? (
          <div className="card flex items-center justify-center gap-2 p-10 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" /> Yüklənir…
          </div>
        ) : visible.length === 0 ? (
          bookings.length === 0 ? (
          <div className="card flex flex-col items-center p-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-trust-50 text-2xl" aria-hidden="true">
              📭
            </span>
            <p className="mt-4 font-heading text-lg font-bold text-navy">Hələ heç bir sınaq dərsi müraciəti yoxdur.</p>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Saytdakı “Pulsuz Sınaq Dərsi” formu doldurulan kimi yeni müraciətlər burada avtomatik görünəcək.
            </p>
          </div>
        ) : (
          <div className="card p-10 text-center text-slate-500">Bu statusda müraciət yoxdur.</div>
        )
        ) : (
          <AnimatePresence initial={false}>
            {visible.map((b) => (
              <BookingCard
                key={b.id}
                b={b}
                courses={courses}
                busy={busyId === b.id}
                onStatus={(s) => void setStatus(b, s)}
                onDelete={() => void remove(b)}
              />
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
