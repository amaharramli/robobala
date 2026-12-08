"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Minus, Pencil, Plus, Trash2, X } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase";
import { formatPrice, type Course } from "@/lib/types";
import { adminCall } from "./api";
import type { Toast } from "./AdminApp";

type Draft = {
  id?: string;
  title: string;
  category: "eyani" | "online";
  age_group: string;
  duration: string;
  price: string;
  price_unit: string;
  spots_left: string;
  badge: string;
  description: string;
  features: string;
  sort_order: string;
};

const NEW: Draft = {
  title: "",
  category: "eyani",
  age_group: "7–14 yaş",
  duration: "",
  price: "",
  price_unit: "AZN/ay",
  spots_left: "5",
  badge: "",
  description: "",
  features: "",
  sort_order: "10",
};

function toDraft(c: Course): Draft {
  return {
    id: c.id,
    title: c.title,
    category: c.category,
    age_group: c.age_group,
    duration: c.duration,
    price: String(c.price),
    price_unit: c.price_unit,
    spots_left: String(c.spots_left),
    badge: c.badge ?? "",
    description: c.description,
    features: c.features.join("\n"),
    sort_order: String(c.sort_order ?? 1),
  };
}

function toPayload(d: Draft) {
  return {
    ...d,
    features: d.features
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
  };
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

function Editor({
  draft,
  onClose,
  onSaved,
  onError,
}: {
  draft: Draft;
  onClose: () => void;
  onSaved: (msg: string) => void;
  onError: (e: unknown) => void;
}) {
  const [d, setD] = useState<Draft>(draft);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      onError(new Error("Məlumat bazası qoşulmayıb — dəyişiklik yadda saxlanmadı."));
      return;
    }
    setSaving(true);
    try {
      await adminCall("upsert_course", { course: toPayload(d) });
      onSaved(d.id ? "Kurs yeniləndi ✓ Saytda və AI Bala-da artıq görünür." : "Yeni kurs əlavə olundu ✓");
    } catch (err) {
      onError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-end justify-center bg-navy/40 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.form
        onSubmit={save}
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-6 shadow-lift sm:rounded-2xl"
        role="dialog"
        aria-label={d.id ? "Kursu redaktə et" : "Yeni kurs"}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-navy">{d.id ? "Kursu redaktə et" : "Yeni kurs / xidmət"}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" aria-label="Bağla">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Ad" className="sm:col-span-2">
            <input className="field" required value={d.title} onChange={(e) => set("title", e.target.value)} maxLength={160} />
          </Field>
          <Field label="Kateqoriya">
            <select className="field" value={d.category} onChange={(e) => set("category", e.target.value as Draft["category"])}>
              <option value="eyani">Əyani (Bakı)</option>
              <option value="online">Online</option>
            </select>
          </Field>
          <Field label="Nişan (badge)">
            <input className="field" value={d.badge} onChange={(e) => set("badge", e.target.value)} placeholder="məs: Ən populyar" maxLength={40} />
          </Field>
          <Field label="Yaş qrupu">
            <input className="field" required value={d.age_group} onChange={(e) => set("age_group", e.target.value)} placeholder="məs: 10–12 yaş" />
          </Field>
          <Field label="Müddət">
            <input className="field" required value={d.duration} onChange={(e) => set("duration", e.target.value)} placeholder="məs: 4 ay" />
          </Field>
          <Field label="Qiymət">
            <input className="field" required inputMode="decimal" value={d.price} onChange={(e) => set("price", e.target.value.replace(",", "."))} placeholder="85" />
          </Field>
          <Field label="Qiymət vahidi">
            <select className="field" value={d.price_unit} onChange={(e) => set("price_unit", e.target.value)}>
              <option>AZN/ay</option>
              <option>AZN/paket</option>
              <option>AZN/dərs</option>
            </select>
          </Field>
          <Field label="Boş yer sayı">
            <input className="field" required inputMode="numeric" value={d.spots_left} onChange={(e) => set("spots_left", e.target.value.replace(/\D/g, ""))} />
          </Field>
          <Field label="Sıra (kiçik rəqəm əvvəl)">
            <input className="field" inputMode="numeric" value={d.sort_order} onChange={(e) => set("sort_order", e.target.value.replace(/\D/g, ""))} />
          </Field>
          <Field label="Təsvir" className="sm:col-span-2">
            <textarea className="field min-h-[90px]" required value={d.description} onChange={(e) => set("description", e.target.value)} maxLength={600} />
          </Field>
          <Field label="Üstünlüklər (hər sətirdə bir)" className="sm:col-span-2">
            <textarea className="field min-h-[100px]" value={d.features} onChange={(e) => set("features", e.target.value)} placeholder={"Həftədə 2 dəfə\nMaksimum 6 uşaq"} />
          </Field>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-ghost">
            Ləğv et
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} Yadda saxla
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}

export default function CoursesTab({
  courses,
  reload,
  onError,
  notify,
}: {
  courses: Course[];
  reload: () => Promise<void>;
  onError: (e: unknown) => void;
  notify: (t: Toast) => void;
}) {
  const [editing, setEditing] = useState<Draft | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const quickSpots = async (c: Course, delta: number) => {
    const next = Math.max(0, c.spots_left + delta);
    if (next === c.spots_left) return;
    if (!isSupabaseConfigured) return onError(new Error("Məlumat bazası qoşulmayıb."));
    setBusyId(c.id);
    try {
      await adminCall("upsert_course", { course: toPayload({ ...toDraft(c), spots_left: String(next) }) });
      await reload();
    } catch (e) {
      onError(e);
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (c: Course) => {
    if (!window.confirm(`“${c.title}” silinsin? Bu, saytdan və AI Bala-dan da yox olacaq.`)) return;
    if (!isSupabaseConfigured) return onError(new Error("Məlumat bazası qoşulmayıb."));
    setBusyId(c.id);
    try {
      await adminCall("delete_course", { id: c.id });
      await reload();
      notify({ kind: "ok", text: "Kurs silindi" });
    } catch (e) {
      onError(e);
    } finally {
      setBusyId(null);
    }
  };

  const groups: { key: Course["category"]; title: string }[] = [
    { key: "eyani", title: "Əyani kurslar (Bakı)" },
    { key: "online", title: "Online xidmətlər" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">Qiymət və ya yer sayını dəyişən kimi sayt və AI Bala avtomatik yenilənir.</p>
        <button type="button" onClick={() => setEditing(NEW)} className="btn-primary">
          <Plus className="h-4 w-4" /> Yeni kurs / xidmət
        </button>
      </div>

      {groups.map((g) => {
        const list = courses.filter((c) => c.category === g.key);
        return (
          <section key={g.key} className="mt-7">
            <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-slate-500">
              {g.title} ({list.length})
            </h2>
            <div className="mt-3 space-y-3">
              {list.length === 0 && <div className="card p-6 text-center text-sm text-slate-500">Hələ heç nə yoxdur.</div>}
              {list.map((c) => (
                <div key={c.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading font-bold text-navy">{c.title}</h3>
                      {c.badge && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">{c.badge}</span>}
                    </div>
                    <p className="mt-0.5 text-sm text-slate-500">
                      {c.age_group} · {c.duration}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-heading text-xl font-bold text-navy">{formatPrice(c.price)}</p>
                      <p className="text-xs text-slate-500">{c.price_unit}</p>
                    </div>
                    <div className="flex items-center rounded-xl border border-slate-200">
                      <button type="button" onClick={() => void quickSpots(c, -1)} disabled={busyId === c.id || c.spots_left === 0} className="p-2 text-slate-500 hover:text-navy disabled:opacity-40" aria-label="Bir yer azalt">
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-[64px] text-center text-sm">
                        {busyId === c.id ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : <><b className="text-navy">{c.spots_left}</b> <span className="text-slate-500">yer</span></>}
                      </span>
                      <button type="button" onClick={() => void quickSpots(c, 1)} disabled={busyId === c.id} className="p-2 text-slate-500 hover:text-navy disabled:opacity-40" aria-label="Bir yer artır">
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <button type="button" onClick={() => setEditing(toDraft(c))} className="btn-ghost px-3 py-2" aria-label={`${c.title} redaktə et`}>
                      <Pencil className="h-4 w-4" /> <span className="hidden md:inline">Redaktə</span>
                    </button>
                    <button type="button" onClick={() => void remove(c)} disabled={busyId === c.id} className="rounded-lg p-2 text-slate-300 hover:bg-red-50 hover:text-red-600" aria-label={`${c.title} sil`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      <AnimatePresence>
        {editing && (
          <Editor
            key={editing.id ?? "new"}
            draft={editing}
            onClose={() => setEditing(null)}
            onError={onError}
            onSaved={async (msg) => {
              setEditing(null);
              await reload();
              notify({ kind: "ok", text: msg });
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
