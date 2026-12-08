"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, Star, Trash2 } from "lucide-react";
import { getBrowserSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Review } from "@/lib/types";
import { adminCall } from "./api";
import type { Toast } from "./AdminApp";

const LANG_LABEL = { az: "AZ", ru: "RU", en: "EN" } as const;

/** Parent reviews are published right away; the owner can remove spam or unsuitable ones here. */
export default function ReviewsTab({ onError, notify }: { onError: (e: unknown) => void; notify: (t: Toast) => void }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = getBrowserSupabase();
    if (!supabase) return setLoading(false);
    const { data } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
    if (data) setReviews(data as Review[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const channel = supabase
      .channel("robobala-admin-reviews")
      .on("postgres_changes", { event: "*", schema: "public", table: "reviews" }, () => void load())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [load]);

  const avg = useMemo(() => (reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0), [reviews]);

  const remove = async (r: Review) => {
    if (!isSupabaseConfigured) return onError(new Error("Məlumat bazası qoşulmayıb."));
    setBusyId(r.id);
    try {
      await adminCall("delete_review", { id: r.id });
      setReviews((all) => all.filter((x) => x.id !== r.id));
      notify({ kind: "ok", text: "Rəy silindi — reytinq yeniləndi ✓" });
    } catch (e) {
      onError(e);
    } finally {
      setBusyId(null);
      setConfirmId(null);
    }
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="card p-4">
          <p className="text-xs font-medium text-slate-500">Orta reytinq</p>
          <p className="mt-1 flex items-center gap-2 font-heading text-3xl font-bold text-navy">
            {reviews.length ? avg.toFixed(1) : "—"} <Star className="h-6 w-6 fill-[#FACC15] text-[#FACC15]" />
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium text-slate-500">Cəmi rəy</p>
          <p className="mt-1 font-heading text-3xl font-bold text-navy">{reviews.length}</p>
        </div>
      </div>
      <p className="mt-4 text-sm text-slate-600">
        Rəylər saytda dərhal dərc olunur. Spam və ya uyğunsuz rəyi buradan silə bilərsiniz — reytinq avtomatik yenilənir.
      </p>

      <div className="mt-5 space-y-3">
        {loading ? (
          <div className="card flex items-center justify-center gap-2 p-10 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" /> Yüklənir…
          </div>
        ) : reviews.length === 0 ? (
          <div className="card p-10 text-center text-slate-500">Hələ heç bir rəy yoxdur.</div>
        ) : (
          reviews.map((r) => (
            <article key={r.id} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="flex">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className={`h-4 w-4 ${i <= r.rating ? "fill-[#FACC15] text-[#FACC15]" : "text-slate-300"}`} />
                    ))}
                  </span>
                  <b className="font-heading text-navy">{r.parent_name}</b>
                  {r.child_info && <span className="text-slate-500">· {r.child_info}</span>}
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">{LANG_LABEL[r.lang] ?? r.lang}</span>
                  <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString("az-AZ")}</span>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{r.comment}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {confirmId === r.id ? (
                  <>
                    <span className="text-xs font-semibold text-red-600">Silinsin?</span>
                    <button
                      type="button"
                      onClick={() => void remove(r)}
                      disabled={busyId === r.id}
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      Bəli, sil
                    </button>
                    <button type="button" onClick={() => setConfirmId(null)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">
                      Xeyr
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmId(r.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    {busyId === r.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />} Sil
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
