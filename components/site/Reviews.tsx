"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, MessageSquarePlus, Quote, Send, Star } from "lucide-react";
import { getBrowserSupabase } from "@/lib/supabase";
import type { Review } from "@/lib/types";
import { SectionHeader } from "./Reveal";
import { DominoGrid, DominoItem } from "./Domino";
import { useHome } from "./context";

const PAGE = 6;
const LOCALES = { az: "az-AZ", ru: "ru-RU", en: "en-GB" } as const;

function Stars({ value, size = "h-4 w-4" }: { value: number; size?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - (i - 1)));
        return (
          <span key={i} className={`relative ${size}`}>
            <Star className={`absolute inset-0 ${size} text-slate-300`} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={`${size} fill-[#FACC15] text-[#FACC15]`} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

function StarInput({ value, onChange, label, starLabel }: { value: number; onChange: (n: number) => void; label: string; starLabel: (n: number) => string }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={starLabel(n)}
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          className="rounded-md p-0.5 transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-trust"
        >
          <Star className={`h-8 w-8 transition-colors ${n <= shown ? "fill-[#FACC15] text-[#FACC15]" : "text-slate-300"}`} />
        </button>
      ))}
    </div>
  );
}

/** Parent mode: reviews written by parents. Every new review updates the average rating live. */
export default function Reviews() {
  const { t, lang } = useHome();
  const R = t.reviews;
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [shown, setShown] = useState(PAGE);

  const [name, setName] = useState("");
  const [child, setChild] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<{ name?: string; rating?: string; comment?: string; server?: string }>({});
  const [sending, setSending] = useState(false);
  const [thanks, setThanks] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = getBrowserSupabase();
    if (!supabase) {
      setLoading(false);
      return;
    }
    const { data } = await supabase.from("reviews").select("*").order("created_at", { ascending: false }).limit(200);
    if (data) setReviews(data as Review[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const channel = supabase
      .channel("robobala-reviews")
      .on("postgres_changes", { event: "*", schema: "public", table: "reviews" }, () => void load())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [load]);

  const stats = useMemo(() => {
    const n = reviews.length;
    const avg = n ? reviews.reduce((s, r) => s + r.rating, 0) / n : 0;
    const dist = [5, 4, 3, 2, 1].map((star) => ({ star, count: reviews.filter((r) => r.rating === star).length }));
    return { n, avg, dist };
  }, [reviews]);

  const fmtDate = (iso: string) => new Date(iso).toLocaleDateString(LOCALES[lang], { day: "numeric", month: "long", year: "numeric" });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = R.errName;
    if (rating < 1) next.rating = R.errRating;
    if (comment.trim().length < 10) next.comment = R.errComment;
    setErrors(next);
    if (Object.keys(next).length) return;

    const row = {
      parent_name: name.trim().slice(0, 60),
      child_info: child.trim().slice(0, 60) || null,
      rating,
      comment: comment.trim().slice(0, 800),
      lang,
    };

    setSending(true);
    const supabase = getBrowserSupabase();
    if (supabase) {
      const { error } = await supabase.from("reviews").insert(row);
      if (error) {
        console.error("[review]", error.message);
        setErrors({ server: R.errServer });
        setSending(false);
        return;
      }
      await load();
      setThanks(R.thanks);
    } else {
      setReviews((rs) => [{ ...row, id: `local-${Date.now()}`, created_at: new Date().toISOString() }, ...rs]);
      setThanks(R.demo);
    }
    setSending(false);
    setName("");
    setChild("");
    setRating(0);
    setComment("");
  };

  return (
    <section id="reyler" className="section-y">
      <div className="container-x">
        <SectionHeader eyebrow={R.eyebrow} title={R.title} lead={R.lead} />

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          {/* rating summary + form */}
          <div className="space-y-6 lg:sticky lg:top-24">
            <div className="rounded-3xl bg-navy p-6 text-white">
              {stats.n > 0 ? (
                <>
                  <div className="flex items-end gap-4">
                    <motion.span key={stats.avg.toFixed(1)} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="font-heading text-6xl font-bold leading-none">
                      {stats.avg.toFixed(1)}
                    </motion.span>
                    <div className="pb-1">
                      <Stars value={stats.avg} size="h-5 w-5" />
                      <p className="mt-1 text-sm text-slate-300">
                        {R.average} · {R.count(stats.n)}
                      </p>
                    </div>
                  </div>
                  <ul className="mt-5 space-y-1.5">
                    {stats.dist.map((d) => (
                      <li key={d.star} className="flex items-center gap-2 text-xs text-slate-300">
                        <span className="w-3 text-right">{d.star}</span>
                        <Star className="h-3.5 w-3.5 fill-[#FACC15] text-[#FACC15]" aria-hidden="true" />
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                          <motion.span
                            className="block h-full rounded-full bg-[#FACC15]"
                            initial={false}
                            animate={{ width: `${stats.n ? (d.count / stats.n) * 100 : 0}%` }}
                            transition={{ duration: 0.6 }}
                          />
                        </span>
                        <span className="w-6 text-right">{d.count}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <div className="text-center">
                  <Stars value={0} size="h-7 w-7" />
                  <p className="mt-3 font-heading text-lg font-bold">{R.none}</p>
                  <p className="mt-1 text-sm text-slate-300">{R.beFirst}</p>
                </div>
              )}
            </div>

            <form onSubmit={submit} noValidate className="card space-y-4 p-5 sm:p-6">
              <div>
                <h3 className="flex items-center gap-2 font-heading text-lg font-bold text-navy">
                  <MessageSquarePlus className="h-5 w-5 text-trust" aria-hidden="true" /> {R.formTitle}
                </h3>
                <p className="text-sm text-slate-500">{R.formLead}</p>
              </div>
              <div>
                <span className="label">{R.rating}</span>
                <StarInput
                  value={rating}
                  onChange={(n) => {
                    setRating(n);
                    setErrors((e) => ({ ...e, rating: undefined }));
                  }}
                  label={R.rating}
                  starLabel={R.star}
                />
                {errors.rating && <p className="mt-1 text-xs font-medium text-red-600">{errors.rating}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="label">{R.name}</span>
                  <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder={R.namePh} maxLength={60} autoComplete="given-name" aria-invalid={Boolean(errors.name)} />
                  {errors.name && <span className="mt-1 block text-xs font-medium text-red-600">{errors.name}</span>}
                </label>
                <label className="block">
                  <span className="label">{R.child}</span>
                  <input className="field" value={child} onChange={(e) => setChild(e.target.value)} placeholder={R.childPh} maxLength={60} />
                </label>
              </div>
              <label className="block">
                <span className="label">{R.comment}</span>
                <textarea
                  className="field min-h-[110px]"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={R.commentPh}
                  maxLength={800}
                  aria-invalid={Boolean(errors.comment)}
                />
                {errors.comment && <span className="mt-1 block text-xs font-medium text-red-600">{errors.comment}</span>}
              </label>
              {errors.server && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700" role="alert">
                  {errors.server}
                </p>
              )}
              <AnimatePresence>
                {thanks && (
                  <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700" role="status">
                    {thanks}
                  </motion.p>
                )}
              </AnimatePresence>
              <button type="submit" disabled={sending} className="btn-primary w-full">
                {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
                {sending ? R.sending : R.submit}
              </button>
            </form>
          </div>

          {/* review list */}
          <div>
            {loading ? (
              <div className="card flex items-center justify-center p-10 text-slate-400">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              </div>
            ) : reviews.length === 0 ? (
              <div className="card flex flex-col items-center p-10 text-center">
                <Quote className="h-10 w-10 text-slate-300" aria-hidden="true" />
                <p className="mt-3 font-heading text-lg font-bold text-navy">{R.none}</p>
                <p className="mt-1 max-w-sm text-sm text-slate-500">{R.beFirst}</p>
              </div>
            ) : (
              <>
                <DominoGrid className="grid gap-4 sm:grid-cols-2" replayKey={reviews.length}>
                  {reviews.slice(0, shown).map((r, i) => (
                    <DominoItem as="article" key={r.id} index={i % PAGE} className="card flex flex-col p-5">
                      <div className="flex items-center justify-between gap-2">
                        <Stars value={r.rating} />
                        <time className="text-xs text-slate-400" dateTime={r.created_at}>
                          {fmtDate(r.created_at)}
                        </time>
                      </div>
                      <p className="mt-3 flex-1 whitespace-pre-line text-sm leading-relaxed text-slate-700">“{r.comment}”</p>
                      <p className="mt-4 text-sm">
                        <b className="font-heading text-navy">{r.parent_name}</b>
                        {r.child_info ? <span className="text-slate-500"> · {r.child_info}</span> : null}
                      </p>
                    </DominoItem>
                  ))}
                </DominoGrid>
                {reviews.length > shown && (
                  <div className="mt-6 text-center">
                    <button type="button" onClick={() => setShown((s) => s + PAGE)} className="btn-ghost">
                      {R.showMore}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
