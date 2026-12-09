"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Bot,
  Check,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Inbox,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  Star,
  X,
} from "lucide-react";
import { getBrowserSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Course, GalleryProject, Review, TrialBooking } from "@/lib/types";
import { adminCall } from "./api";
import type { AdminTab, Toast } from "./AdminApp";

function timeAgo(iso: string): string {
  const m = Math.floor(Math.max(0, Date.now() - new Date(iso).getTime()) / 60_000);
  if (m < 1) return "indicə";
  if (m < 60) return `${m} dəq əvvəl`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} saat əvvəl`;
  const d = Math.floor(h / 24);
  return d < 7 ? `${d} gün əvvəl` : new Date(iso).toLocaleDateString("az-AZ");
}

/** WordPress-style dashboard box: title bar with collapse arrows, white body. */
function Box({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border border-slate-300 bg-white shadow-[0_1px_1px_rgba(0,0,0,0.04)]">
      <header className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
        <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? `${title} — yığ` : `${title} — aç`}
          className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        >
          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </header>
      {open && <div className="p-3 text-sm text-slate-700">{children}</div>}
    </section>
  );
}

type Health = { state: "checking" | "ok" | "fail"; detail?: string };

export default function Dashboard({
  courses,
  gallery,
  reload,
  go,
  onError,
  notify,
}: {
  courses: Course[];
  gallery: GalleryProject[];
  reload: () => Promise<void>;
  go: (t: AdminTab) => void;
  onError: (e: unknown) => void;
  notify: (t: Toast) => void;
}) {
  const [bookings, setBookings] = useState<TrialBooking[] | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [ai, setAi] = useState<Health>({ state: "checking" });
  const [db, setDb] = useState<Health>({ state: "checking" });
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (!isSupabaseConfigured) return setBookings([]);
    try {
      setBookings(await adminCall<TrialBooking[]>("list_bookings"));
    } catch (e) {
      onError(e);
      setBookings([]);
    }
  }, [onError]);

  const loadReviews = useCallback(async () => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const { data } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
    if (data) setReviews(data as Review[]);
  }, []);

  const checkHealth = useCallback(async () => {
    setAi({ state: "checking" });
    setDb({ state: "checking" });
    const supabase = getBrowserSupabase();
    if (!supabase) setDb({ state: "fail", detail: "Supabase açarları yoxdur" });
    else {
      const { error } = await supabase.from("courses").select("id", { head: true, count: "exact" });
      setDb(error ? { state: "fail", detail: error.message } : { state: "ok", detail: "Oxuma və canlı yeniləmə işləyir" });
    }
    try {
      const res = await fetch("/api/ai-bala", { cache: "no-store" });
      const j = (await res.json()) as { ok?: boolean; model?: string; error?: string };
      setAi(j.ok ? { state: "ok", detail: `Süni intellekt cavab verir · model: ${j.model}` } : { state: "fail", detail: j.error });
    } catch {
      setAi({ state: "fail", detail: "Server cavab vermədi" });
    }
  }, []);

  useEffect(() => {
    void loadBookings();
    void loadReviews();
    void checkHealth();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const channel = supabase
      .channel("robobala-admin-dashboard")
      .on("postgres_changes", { event: "*", schema: "public", table: "booking_signal" }, () => void loadBookings())
      .on("postgres_changes", { event: "*", schema: "public", table: "reviews" }, () => void loadReviews())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadBookings, loadReviews, checkHealth]);

  const stats = useMemo(() => {
    const list = bookings ?? [];
    const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
    return {
      total: list.length,
      fresh: list.filter((b) => b.status === "Yeni").length,
      week: list.filter((b) => Date.now() - new Date(b.created_at).getTime() < 7 * 86400_000).length,
      seats: courses.reduce((s, c) => s + (Number(c.spots_left) || 0), 0),
      avg,
    };
  }, [bookings, reviews, courses]);

  const changeSeats = async (c: Course, delta: number) => {
    const next = Math.max(0, (Number(c.spots_left) || 0) + delta);
    if (!isSupabaseConfigured) return onError(new Error("Məlumat bazası qoşulmayıb."));
    setBusyId(c.id);
    try {
      await adminCall("upsert_course", { course: { ...c, spots_left: next } });
      await reload();
      notify({ kind: "ok", text: `“${c.title}”: ${next} boş yer ✓ Saytda yeniləndi.` });
    } catch (e) {
      onError(e);
    } finally {
      setBusyId(null);
    }
  };

  const Status = ({ h, label }: { h: Health; label: string }) => (
    <li className="flex items-start gap-2.5 py-1.5">
      <span
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
          h.state === "ok" ? "bg-emerald-50 text-[#047857]" : h.state === "fail" ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-500"
        }`}
      >
        {h.state === "ok" ? <Check className="h-3.5 w-3.5" /> : h.state === "fail" ? <X className="h-3.5 w-3.5" /> : <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      </span>
      <span>
        <b className="text-slate-800">{label}</b>
        <span className="block text-xs text-slate-500">{h.state === "checking" ? "Yoxlanılır…" : h.detail}</span>
      </span>
    </li>
  );

  const recent = (bookings ?? []).slice(0, 5);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-5">
        <Box title="Bir baxışda">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
            <button type="button" onClick={() => go("bookings")} className="flex items-center gap-2 text-left text-[#1D4ED8] hover:underline">
              <Inbox className="h-4 w-4 text-slate-500" /> {stats.total} müraciət
              {stats.fresh > 0 && <span className="rounded-full bg-red-600 px-1.5 text-[11px] font-bold text-white">{stats.fresh} yeni</span>}
            </button>
            <button type="button" onClick={() => go("courses")} className="flex items-center gap-2 text-left text-[#1D4ED8] hover:underline">
              <BookOpen className="h-4 w-4 text-slate-500" /> {courses.length} kurs
            </button>
            <button type="button" onClick={() => go("gallery")} className="flex items-center gap-2 text-left text-[#1D4ED8] hover:underline">
              <ImageIcon className="h-4 w-4 text-slate-500" /> {gallery.length} layihə
            </button>
            <button type="button" onClick={() => go("reviews")} className="flex items-center gap-2 text-left text-[#1D4ED8] hover:underline">
              <Star className="h-4 w-4 text-slate-500" /> {reviews.length} rəy{reviews.length > 0 && ` · ${stats.avg.toFixed(1)} ★`}
            </button>
          </div>
          <p className="mt-3 border-t border-slate-100 pt-3 text-slate-600">
            Son 7 gündə <b>{stats.week}</b> yeni müraciət · bütün kurslarda cəmi <b>{stats.seats}</b> boş yer.
          </p>
        </Box>

        <Box title="Fəaliyyət">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Son müraciətlər</p>
          {bookings === null ? (
            <p className="flex items-center gap-2 text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Yüklənir…
            </p>
          ) : recent.length === 0 ? (
            <p className="text-slate-500">Hələ heç bir sınaq dərsi müraciəti yoxdur.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-3 py-2">
                  <span className="w-28 shrink-0 text-xs text-slate-500">{timeAgo(b.created_at)}</span>
                  <button type="button" onClick={() => go("bookings")} className="min-w-0 flex-1 truncate text-left text-[#1D4ED8] hover:underline">
                    {b.parent_name} — {b.child_name}, {b.child_age} yaş
                    {b.custom_robot_name ? ` · robot: ${b.custom_robot_name}` : ""}
                  </button>
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-bold ${
                      b.status === "Yeni" ? "bg-trust-50 text-[#1D4ED8]" : b.status === "Təsdiqləndi" ? "bg-emerald-50 text-[#047857]" : "bg-energy-50 text-[#C2410C]"
                    }`}
                  >
                    {b.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Son rəylər</p>
          {reviews.length === 0 ? (
            <p className="text-slate-500">Hələ rəy yoxdur.</p>
          ) : (
            <ul className="space-y-2.5">
              {reviews.slice(0, 3).map((r) => (
                <li key={r.id} className="rounded bg-slate-50 p-2.5">
                  <p className="text-xs text-slate-500">
                    <b className="text-slate-700">{r.parent_name}</b> · {"★".repeat(r.rating)} · {timeAgo(r.created_at)}
                  </p>
                  <p className="mt-1 line-clamp-2">{r.comment}</p>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-3 flex gap-3 border-t border-slate-100 pt-2 text-xs">
            <button type="button" onClick={() => go("bookings")} className="text-[#1D4ED8] hover:underline">
              Bütün müraciətlər ({stats.total})
            </button>
            <span className="text-slate-300">|</span>
            <button type="button" onClick={() => go("reviews")} className="text-[#1D4ED8] hover:underline">
              Bütün rəylər ({reviews.length})
            </button>
          </div>
        </Box>
      </div>

      <div className="space-y-5">
        <Box title="Sayt sağlamlığı">
          <ul>
            <Status h={db} label="Məlumat bazası (Supabase)" />
            <Status h={ai} label="AI Bala (Gemini)" />
            <Status h={{ state: "ok", detail: "Sayt robobala.vercel.app ünvanında işləyir" }} label="Canlı sayt (Vercel)" />
          </ul>
          {ai.state === "fail" && (
            <p className="mt-2 flex items-start gap-2 rounded bg-amber-50 p-2.5 text-xs text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> AI cavab vermədikdə AI Bala ehtiyat cavablarla işləyir. Vercel-də GEMINI_API_KEY açarını yoxlayın.
            </p>
          )}
          <button type="button" onClick={() => void checkHealth()} className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#1D4ED8] hover:underline">
            <RefreshCw className="h-3.5 w-3.5" /> Yenidən yoxla
          </button>
        </Box>

        <Box title="Sürətli əməliyyat: boş yerlər">
          <p className="mb-2 text-slate-600">Dəyişiklik saytda, kurs kartında və AI Bala-nın cavablarında dərhal görünür.</p>
          <ul className="divide-y divide-slate-100">
            {courses.map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-2">
                <span className="min-w-0 flex-1">
                  <b className="block truncate text-slate-800">{c.title}</b>
                  <span className="text-xs text-slate-500">
                    {c.age_group} · {c.category === "online" ? "Online" : "Əyani"}
                  </span>
                </span>
                <span className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={busyId === c.id || c.spots_left <= 0}
                    onClick={() => void changeSeats(c, -1)}
                    aria-label={`${c.title}: bir yer azalt`}
                    className="flex h-8 w-8 items-center justify-center rounded border border-slate-300 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className={`w-9 text-center font-bold ${c.spots_left <= 2 ? "text-red-600" : "text-slate-800"}`}>
                    {busyId === c.id ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : c.spots_left}
                  </span>
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => void changeSeats(c, 1)}
                    aria-label={`${c.title}: bir yer artır`}
                    className="flex h-8 w-8 items-center justify-center rounded border border-slate-300 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </Box>

        <Box title="AI Bala haqqında">
          <p className="flex items-start gap-2 text-slate-600">
            <Bot className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
            AI Bala kursları, qiymətləri və layihələri hər sualda bazadan yenidən oxuyur. Uşaq rejimində qiymət demir, hər cavabda saytın uyğun bölməsinə yönləndirir.
          </p>
          <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
            <Activity className="h-3.5 w-3.5" /> Ziyarətçi sayta girəndən 6 saniyə sonra çat pəncərəsi özü açılır (sessiyada bir dəfə).
          </p>
        </Box>
      </div>
    </div>
  );
}
