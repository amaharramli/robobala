"use client";

import { useState } from "react";
import { KeyRound, Loader2, Mail, ShieldCheck } from "lucide-react";
import type { Toast } from "./AdminApp";

export default function SettingsTab({ email, notify }: { email: string; notify: (t: Toast) => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (next.length < 10) return setError("Yeni şifrə ən azı 10 simvol olmalıdır.");
    if (next !== repeat) return setError("Yeni şifrələr eyni deyil.");
    setBusy(true);
    try {
      const res = await fetch("/api/admin-auth", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: current, newPassword: next }),
      });
      const j = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !j.ok) throw new Error(j.error || "Şifrə dəyişmədi.");
      setCurrent("");
      setNext("");
      setRepeat("");
      notify({ kind: "ok", text: "Şifrə dəyişdirildi ✓ Növbəti girişdə yeni şifrəni istifadə edin." });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="border border-slate-300 bg-white p-5">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-800">
          <ShieldCheck className="h-5 w-5 text-slate-500" /> Hesab
        </h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div>
            <dt className="text-slate-500">E-poçt</dt>
            <dd className="flex items-center gap-2 font-medium text-slate-800">
              <Mail className="h-4 w-4 text-slate-400" /> {email || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Rol</dt>
            <dd className="font-medium text-slate-800">Administrator (Supabase Auth)</dd>
          </div>
          <div>
            <dt className="text-slate-500">Sessiya</dt>
            <dd className="text-slate-800">12 saat etibarlıdır, brauzer tabı bağlananda bitir.</dd>
          </div>
        </dl>
      </section>

      <form onSubmit={submit} className="border border-slate-300 bg-white p-5">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-800">
          <KeyRound className="h-5 w-5 text-slate-500" /> Şifrəni dəyiş
        </h2>
        <p className="mt-1 text-sm text-slate-500">Ən azı 10 simvol: hərf, rəqəm və işarə qarışığı tövsiyə olunur.</p>
        <label htmlFor="pw-current" className="label mt-4">
          Hazırkı şifrə
        </label>
        <input id="pw-current" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} className="field" />
        <label htmlFor="pw-new" className="label mt-3">
          Yeni şifrə
        </label>
        <input id="pw-new" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} className="field" />
        <label htmlFor="pw-repeat" className="label mt-3">
          Yeni şifrə (təkrar)
        </label>
        <input id="pw-repeat" type="password" autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} className="field" />
        {error && (
          <p className="mt-2 text-sm font-medium text-red-600" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy || !current || !next || !repeat} className="btn-primary mt-4">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Şifrəni yenilə
        </button>
      </form>
    </div>
  );
}
