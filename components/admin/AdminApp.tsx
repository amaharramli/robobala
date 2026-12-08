"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowLeft, Eye, EyeOff, Loader2, Lock, LogOut } from "lucide-react";
import { LogoMark } from "@/components/art/Logo";
import { getBrowserSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { normalizeCourse } from "@/lib/data";
import { SEED_COURSES, SEED_GALLERY } from "@/lib/seed";
import type { Course, GalleryProject } from "@/lib/types";
import { AuthError, getToken, setToken } from "./api";
import BookingsTab from "./BookingsTab";
import CoursesTab from "./CoursesTab";
import GalleryTab from "./GalleryTab";
import ReviewsTab from "./ReviewsTab";

type Tab = "bookings" | "courses" | "gallery" | "reviews";

const TABS: { value: Tab; label: string }[] = [
  { value: "bookings", label: "📋 Sınaq Dərsi Müraciətləri" },
  { value: "courses", label: "📚 Kurslar və Online Xidmətlər" },
  { value: "gallery", label: "🏆 Layihə Qalereyası" },
  { value: "reviews", label: "⭐ Valideyn Rəyləri" },
];

export type Toast = { kind: "ok" | "err"; text: string } | null;

function Login({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pw) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw }),
      });
      const json = (await res.json()) as { ok?: boolean; token?: string; error?: string };
      if (!res.ok || !json.ok || !json.token) throw new Error(json.error || "Giriş alınmadı.");
      setToken(json.token);
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="card w-full max-w-sm p-7"
      >
        <div className="flex items-center gap-3">
          <LogoMark className="h-11 w-11" />
          <div>
            <h1 className="font-heading text-xl font-bold text-navy">İdarə Otağı</h1>
            <p className="text-sm text-slate-500">RoboBala sahibi üçün panel</p>
          </div>
        </div>
        <label htmlFor="admin-pw" className="label mt-7">
          Şifrə
        </label>
        <div className="relative">
          <input
            id="admin-pw"
            type={show ? "text" : "password"}
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            className="field pr-11"
            autoComplete="current-password"
            autoFocus
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-slate-700"
            aria-label={show ? "Şifrəni gizlət" : "Şifrəni göstər"}
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {error && (
          <p className="mt-2 text-sm font-medium text-red-600" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy || !pw} className="btn-primary mt-5 w-full">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />} Daxil ol
        </button>
        <Link href="/" className="mt-4 flex items-center justify-center gap-1.5 text-sm text-slate-500 hover:text-navy">
          <ArrowLeft className="h-4 w-4" /> Sayta qayıt
        </Link>
      </motion.form>
    </div>
  );
}

export default function AdminApp() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("bookings");
  const [courses, setCourses] = useState<Course[]>([]);
  const [gallery, setGallery] = useState<GalleryProject[]>([]);
  const [toast, setToastState] = useState<Toast>(null);

  useEffect(() => setAuthed(Boolean(getToken())), []);

  const notify = useCallback((t: Toast) => {
    setToastState(t);
    if (t) setTimeout(() => setToastState((cur) => (cur === t ? null : cur)), 3200);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setAuthed(false);
  }, []);

  const handleError = useCallback(
    (err: unknown) => {
      if (err instanceof AuthError) {
        logout();
        return;
      }
      notify({ kind: "err", text: (err as Error).message });
    },
    [logout, notify],
  );

  const loadCourses = useCallback(async () => {
    const supabase = getBrowserSupabase();
    if (!supabase) return setCourses(SEED_COURSES);
    const { data } = await supabase
      .from("courses")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (data) setCourses((data as Course[]).map(normalizeCourse));
  }, []);

  const loadGallery = useCallback(async () => {
    const supabase = getBrowserSupabase();
    if (!supabase) return setGallery(SEED_GALLERY);
    const { data } = await supabase.from("gallery_projects").select("*").order("created_at", { ascending: true });
    if (data) setGallery(data as GalleryProject[]);
  }, []);

  useEffect(() => {
    if (!authed) return;
    void loadCourses();
    void loadGallery();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const channel = supabase
      .channel("robobala-admin-content")
      .on("postgres_changes", { event: "*", schema: "public", table: "courses" }, () => void loadCourses())
      .on("postgres_changes", { event: "*", schema: "public", table: "gallery_projects" }, () => void loadGallery())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [authed, loadCourses, loadGallery]);

  if (authed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }
  if (!authed) return <Login onDone={() => setAuthed(true)} />;

  return (
    <div>
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <LogoMark className="h-9 w-9" />
            <div className="leading-tight">
              <p className="font-heading font-bold text-navy">İdarə Otağı</p>
              <p className="text-xs text-slate-500">RoboBala · sahib paneli</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className="btn-ghost hidden px-3 py-2 sm:inline-flex">
              Sayta bax
            </Link>
            <button type="button" onClick={logout} className="btn-ghost px-3 py-2">
              <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Çıxış</span>
            </button>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div role="tablist" className="-mb-px flex gap-1 overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t.value}
                role="tab"
                aria-selected={tab === t.value}
                onClick={() => setTab(t.value)}
                className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm font-semibold transition ${
                  tab === t.value ? "border-trust text-trust" : "border-transparent text-slate-500 hover:text-navy"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {!isSupabaseConfigured && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-energy/30 bg-energy-50 p-4 text-sm text-energy-600">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>
              Məlumat bazası (Supabase) hələ qoşulmayıb. Aşağıda nümunə məlumatlar görünür; dəyişikliklər yadda saxlanmayacaq.
              <b> .env.local</b> faylında Supabase açarlarını doldurun.
            </span>
          </div>
        )}

        {tab === "bookings" && <BookingsTab courses={courses} onError={handleError} notify={notify} />}
        {tab === "courses" && <CoursesTab courses={courses} reload={loadCourses} onError={handleError} notify={notify} />}
        {tab === "gallery" && <GalleryTab projects={gallery} reload={loadGallery} onError={handleError} notify={notify} />}
        {tab === "reviews" && <ReviewsTab onError={handleError} notify={notify} />}
      </main>

      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className={`rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lift ${
                toast.kind === "ok" ? "bg-navy" : "bg-red-600"
              }`}
              role="status"
            >
              {toast.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
