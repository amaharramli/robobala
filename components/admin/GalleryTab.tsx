"use client";

import { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import ProjectArt from "@/components/art/ProjectArt";
import { isSupabaseConfigured } from "@/lib/supabase";
import { THEMES, type GalleryProject, type GalleryTheme } from "@/lib/types";
import { adminCall } from "./api";
import type { Toast } from "./AdminApp";

const ACCENTS = ["#2563EB", "#F97316", "#10B981", "#8B5CF6", "#EC4899", "#0F172A"];

const EMPTY = {
  title: "",
  student_name: "",
  student_age: "10",
  tag: "",
  theme: "rover" as GalleryTheme,
  accent_color: "#2563EB",
  description: "",
};

export default function GalleryTab({
  projects,
  reload,
  onError,
  notify,
}: {
  projects: GalleryProject[];
  reload: () => Promise<void>;
  onError: (e: unknown) => void;
  notify: (t: Toast) => void;
}) {
  const [f, setF] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const set = <K extends keyof typeof EMPTY>(k: K, v: (typeof EMPTY)[K]) => setF((p) => ({ ...p, [k]: v }));

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) return onError(new Error("Məlumat bazası qoşulmayıb."));
    setSaving(true);
    try {
      await adminCall("insert_gallery", { project: { ...f, student_age: Number(f.student_age) } });
      setF(EMPTY);
      await reload();
      notify({ kind: "ok", text: "Layihə qalereyaya əlavə olundu ✓" });
    } catch (err) {
      onError(err);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p: GalleryProject) => {
    if (!window.confirm(`“${p.title}” layihəsi silinsin?`)) return;
    if (!isSupabaseConfigured) return onError(new Error("Məlumat bazası qoşulmayıb."));
    setBusyId(p.id);
    try {
      await adminCall("delete_gallery", { id: p.id });
      await reload();
      notify({ kind: "ok", text: "Layihə silindi" });
    } catch (err) {
      onError(err);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[380px_1fr]">
      <form onSubmit={add} className="card space-y-4 p-5 lg:sticky lg:top-36">
        <h2 className="font-heading text-lg font-bold text-navy">Yeni layihə əlavə et</h2>
        <label className="block">
          <span className="label">Layihənin adı</span>
          <input className="field" required value={f.title} onChange={(e) => set("title", e.target.value)} maxLength={160} />
        </label>
        <div className="grid grid-cols-[1fr_90px] gap-3">
          <label className="block">
            <span className="label">Şagirdin adı</span>
            <input className="field" required value={f.student_name} onChange={(e) => set("student_name", e.target.value)} maxLength={60} />
          </label>
          <label className="block">
            <span className="label">Yaşı</span>
            <input className="field" required inputMode="numeric" value={f.student_age} onChange={(e) => set("student_age", e.target.value.replace(/\D/g, "").slice(0, 2))} />
          </label>
        </div>
        <label className="block">
          <span className="label">Texnologiya etiketi</span>
          <input className="field" required value={f.tag} onChange={(e) => set("tag", e.target.value)} placeholder="məs: Arduino + Sensor" maxLength={60} />
        </label>
        <label className="block">
          <span className="label">İllüstrasiya</span>
          <select className="field" value={f.theme} onChange={(e) => set("theme", e.target.value as GalleryTheme)}>
            {THEMES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <div>
          <span className="label">Rəng</span>
          <div className="flex flex-wrap items-center gap-2">
            {ACCENTS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => set("accent_color", c)}
                className={`h-8 w-8 rounded-full ring-offset-2 transition ${f.accent_color === c ? "ring-2 ring-navy" : ""}`}
                style={{ background: c }}
                aria-label={`Rəng ${c}`}
                aria-pressed={f.accent_color === c}
              />
            ))}
            <input
              type="color"
              value={f.accent_color}
              onChange={(e) => set("accent_color", e.target.value.toUpperCase())}
              className="h-8 w-10 cursor-pointer rounded-lg border border-slate-200 bg-white"
              aria-label="Başqa rəng seç"
            />
          </div>
        </div>
        <label className="block">
          <span className="label">Təsvir</span>
          <textarea className="field min-h-[90px]" required value={f.description} onChange={(e) => set("description", e.target.value)} maxLength={600} />
        </label>
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <div className="aspect-[16/10]">
            <ProjectArt theme={f.theme} accent={f.accent_color} />
          </div>
        </div>
        <button type="submit" disabled={saving} className="btn-primary w-full">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Qalereyaya əlavə et
        </button>
      </form>

      <div>
        <p className="text-sm text-slate-600">Saytda görünən layihələr ({projects.length})</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {projects.map((p) => (
            <article key={p.id} className="card overflow-hidden">
              <div className="aspect-[16/10] border-b border-slate-100">
                <ProjectArt theme={p.theme} accent={p.accent_color} />
              </div>
              <div className="flex items-start gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <h3 className="font-heading font-bold text-navy">{p.title}</h3>
                  <p className="text-xs text-slate-500">
                    {p.student_name}, {p.student_age} yaş · {p.tag}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void remove(p)}
                  disabled={busyId === p.id}
                  className="rounded-lg p-2 text-slate-300 hover:bg-red-50 hover:text-red-600"
                  aria-label={`${p.title} sil`}
                >
                  {busyId === p.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
