"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  BookOpen,
  ChevronLeft,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Plus,
  Settings,
  Star,
} from "lucide-react";
import { LogoMark } from "@/components/art/Logo";
import { getBrowserSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { normalizeCourse } from "@/lib/data";
import { SEED_COURSES, SEED_GALLERY } from "@/lib/seed";
import type { Course, GalleryProject, TrialBooking } from "@/lib/types";
import { AuthError, adminCall, getToken, setToken } from "./api";
import BookingsTab from "./BookingsTab";
import CoursesTab from "./CoursesTab";
import GalleryTab from "./GalleryTab";
import ReviewsTab from "./ReviewsTab";
import Dashboard from "./Dashboard";
import SettingsTab from "./SettingsTab";

export type AdminTab = "dashboard" | "bookings" | "courses" | "gallery" | "reviews" | "settings";

const MENU: { value: AdminTab; label: string; title: string; icon: typeof Inbox }[] = [
  { value: "dashboard", label: "İdarə paneli", title: "İdarə paneli", icon: LayoutDashboard },
  { value: "bookings", label: "Müraciətlər", title: "Sınaq dərsi müraciətləri", icon: Inbox },
  { value: "courses", label: "Kurslar", title: "Kurslar və online xidmətlər", icon: BookOpen },
  { value: "gallery", label: "Qalereya", title: "Layihə qalereyası", icon: ImageIcon },
  { value: "reviews", label: "Rəylər", title: "Valideyn rəyləri", icon: Star },
  { value: "settings", label: "Parametrlər", title: "Parametrlər", icon: Settings },
];

const EMAIL_KEY = "robobala-admin-email";

export type Toast = { kind: "ok" | "err"; text: string } | null;

function Login({ onDone }: { onDone: (email: string) => void }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pw || !email) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pw }),
      });
      const json = (await res.json()) as { ok?: boolean; token?: string; email?: string; error?: string };
      if (!res.ok || !json.ok || !json.token) throw new Error(json.error || "Giriş alınmadı.");
      setToken(json.token);
      const who = json.email || email;
      try {
        sessionStorage.setItem(EMAIL_KEY, who);
      } catch {
        /* ignore */
      }
      onDone(who);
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
        <label htmlFor="admin-email" className="label mt-7">
          E-poçt
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="admin-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field pl-9"
            autoComplete="username"
            autoFocus
            placeholder="ad@nümunə.az"
          />
        </div>
        <label htmlFor="admin-pw" className="label mt-4">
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
        <button type="submit" disabled={busy || !pw || !email} className="btn-primary mt-5 w-full">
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
  const [email, setEmail] = useState("");
  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [gallery, setGallery] = useState<GalleryProject[]>([]);
  const [fresh, setFresh] = useState(0);
  const [newMenu, setNewMenu] = useState(false);
  const [toast, setToastState] = useState<Toast>(null);

  useEffect(() => {
    setAuthed(Boolean(getToken()));
    try {
      setEmail(sessionStorage.getItem(EMAIL_KEY) ?? "");
    } catch {
      /* ignore */
    }
  }, []);

  const notify = useCallback((t: Toast) => {
    setToastState(t);
    if (t) setTimeout(() => setToastState((cur) => (cur === t ? null : cur)), 3200);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    try {
      sessionStorage.removeItem(EMAIL_KEY);
    } catch {
      /* ignore */
    }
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

  const loadFresh = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const list = await adminCall<TrialBooking[]>("list_bookings");
      setFresh(list.filter((b) => b.status === "Yeni").length);
    } catch (e) {
      if (e instanceof AuthError) logout();
    }
  }, [logout]);

  useEffect(() => {
    if (!authed) return;
    void loadCourses();
    void loadGallery();
    void loadFresh();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const channel = supabase
      .channel("robobala-admin-content")
      .on("postgres_changes", { event: "*", schema: "public", table: "courses" }, () => void loadCourses())
      .on("postgres_changes", { event: "*", schema: "public", table: "gallery_projects" }, () => void loadGallery())
      .on("postgres_changes", { event: "*", schema: "public", table: "booking_signal" }, () => void loadFresh())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [authed, loadCourses, loadGallery, loadFresh]);

  if (authed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }
  if (!authed)
    return (
      <Login
        onDone={(who) => {
          setEmail(who);
          setTab("dashboard");
          setAuthed(true);
        }}
      />
    );

  const current = MENU.find((m) => m.value === tab) ?? MENU[0];
  const go = (t: AdminTab) => {
    setTab(t);
    setNewMenu(false);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-screen bg-[#F0F0F1] text-slate-800">
      {/* Top admin bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-10 items-center justify-between bg-[#0B1220] px-2 text-[13px] text-slate-200">
        <div className="flex items-center gap-1">
          <span className="flex items-center gap-2 px-2 font-semibold text-white">
            <LogoMark className="h-6 w-6" /> <span className="hidden sm:inline">RoboBala</span>
          </span>
          <Link href="/" target="_blank" className="flex items-center gap-1.5 rounded px-2 py-1.5 hover:bg-white/10 hover:text-white">
            <ExternalLink className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Sayta bax</span>
          </Link>
          <button type="button" onClick={() => go("bookings")} className="flex items-center gap-1.5 rounded px-2 py-1.5 hover:bg-white/10 hover:text-white" aria-label={`${fresh} yeni müraciət`}>
            <Bell className="h-3.5 w-3.5" /> {fresh}
          </button>
          <div className="relative">
            <button type="button" onClick={() => setNewMenu((v) => !v)} aria-expanded={newMenu} className="flex items-center gap-1.5 rounded px-2 py-1.5 hover:bg-white/10 hover:text-white">
              <Plus className="h-3.5 w-3.5" /> Yeni
            </button>
            {newMenu && (
              <div className="absolute left-0 top-9 w-44 rounded-b bg-[#1E293B] py-1 shadow-lg">
                <button type="button" onClick={() => go("courses")} className="block w-full px-3 py-2 text-left hover:bg-white/10">
                  Kurs
                </button>
                <button type="button" onClick={() => go("gallery")} className="block w-full px-3 py-2 text-left hover:bg-white/10">
                  Qalereya layihəsi
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <span className="hidden px-2 md:inline">
            Salam, <b className="text-white">{email || "admin"}</b>
          </span>
          <button type="button" onClick={logout} className="flex items-center gap-1.5 rounded px-2 py-1.5 hover:bg-white/10 hover:text-white">
            <LogOut className="h-3.5 w-3.5" /> Çıxış
          </button>
        </div>
      </div>

      {/* Left menu */}
      <aside
        className={`fixed bottom-0 left-0 top-10 z-30 flex flex-col bg-[#1E293B] text-slate-200 transition-[width] ${
          collapsed ? "w-12" : "w-12 md:w-52"
        }`}
      >
        <nav aria-label="İdarə menyusu" className="flex-1 py-2">
          {MENU.map((m) => {
            const active = m.value === tab;
            const Icon = m.icon;
            return (
              <div key={m.value}>
                {m.value === "settings" && <div className="mx-3 my-2 border-t border-white/10" />}
                <button
                  type="button"
                  onClick={() => go(m.value)}
                  aria-current={active ? "page" : undefined}
                  title={m.label}
                  className={`relative flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm transition ${
                    active ? "bg-trust font-semibold text-white" : "hover:bg-white/5 hover:text-[#93C5FD]"
                  }`}
                >
                  {active && <span className="absolute -right-px top-1/2 hidden h-0 w-0 -translate-y-1/2 border-y-8 border-r-8 border-y-transparent border-r-[#F0F0F1] md:block" />}
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span className={`${collapsed ? "hidden" : "hidden md:inline"} flex-1`}>{m.label}</span>
                  {m.value === "bookings" && fresh > 0 && (
                    <span className={`${collapsed ? "absolute right-1 top-1" : "md:static absolute right-1 top-1"} rounded-full bg-energy px-1.5 text-[11px] font-bold text-navy`}>
                      {fresh}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </nav>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="hidden items-center gap-2.5 px-3.5 py-3 text-sm text-slate-400 hover:text-[#93C5FD] md:flex"
          aria-label={collapsed ? "Menyunu aç" : "Menyunu yığ"}
        >
          <ChevronLeft className={`h-[18px] w-[18px] transition ${collapsed ? "rotate-180" : ""}`} />
          {!collapsed && "Menyunu yığ"}
        </button>
      </aside>

      <main className={`pt-10 transition-[padding] ${collapsed ? "pl-12" : "pl-12 md:pl-52"}`}>
        <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
          <h1 className="mb-5 font-heading text-2xl font-semibold text-slate-900">{current.title}</h1>

          {!isSupabaseConfigured && (
            <div className="mb-6 flex items-start gap-3 border-l-4 border-energy bg-white p-4 text-sm text-slate-700">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-energy" />
              <span>Məlumat bazası (Supabase) qoşulmayıb. Nümunə məlumatlar görünür; dəyişikliklər yadda saxlanmayacaq.</span>
            </div>
          )}

          {tab === "dashboard" && (
            <Dashboard courses={courses} gallery={gallery} reload={loadCourses} go={go} onError={handleError} notify={notify} />
          )}
          {tab === "bookings" && <BookingsTab courses={courses} onError={handleError} notify={notify} />}
          {tab === "courses" && <CoursesTab courses={courses} reload={loadCourses} onError={handleError} notify={notify} />}
          {tab === "gallery" && <GalleryTab projects={gallery} reload={loadGallery} onError={handleError} notify={notify} />}
          {tab === "reviews" && <ReviewsTab onError={handleError} notify={notify} />}
          {tab === "settings" && <SettingsTab email={email} notify={notify} />}
        </div>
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
