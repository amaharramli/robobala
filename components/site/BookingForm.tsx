"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, CheckCircle2, Loader2, PartyPopper, Phone, ShieldCheck, Sparkles, X } from "lucide-react";
import { getBrowserSupabase } from "@/lib/supabase";
import { INTERESTS, formatPrice, type BookingFormat, type NewTrialBooking } from "@/lib/types";
import { localizeCourse } from "@/lib/localize";
import type { Dict } from "@/lib/i18n";
import { DominoGrid, DominoItem } from "./Domino";
import { useHome, type BookingPrefill } from "./context";

/** Stored value (Azerbaijani) when the parent is not sure which course to pick. */
const ADVICE = "Hələ bilmirəm — məsləhət lazımdır";

type Fields = {
  parent_name: string;
  phone: string;
  child_name: string;
  child_age: string;
  format: BookingFormat;
  interest: string;
  selected_course: string;
  custom_robot_name: string;
};

const EMPTY: Fields = {
  parent_name: "",
  phone: "",
  child_name: "",
  child_age: "",
  format: "Əyani",
  interest: "",
  selected_course: "",
  custom_robot_name: "",
};

type Errors = Partial<Record<keyof Fields, string>>;

function fromPrefill(p: BookingPrefill): Partial<Fields> {
  return {
    ...(p.format ? { format: p.format } : {}),
    ...(p.course ? { selected_course: p.course } : {}),
    ...(p.robot ? { custom_robot_name: p.robot } : {}),
  };
}

function validate(f: Fields, B: Dict["booking"]): Errors {
  const e: Errors = {};
  if (f.parent_name.trim().length < 2) e.parent_name = B.errParent;
  const digits = f.phone.replace(/\D/g, "");
  if (!/^\+?[0-9 ()-]{9,20}$/.test(f.phone.trim()) || digits.length < 9 || digits.length > 12) e.phone = B.errPhone;
  if (f.child_name.trim().length < 2) e.child_name = B.errChild;
  if (!f.child_age) e.child_age = B.errAge;
  if (!f.interest) e.interest = B.errInterest;
  if (!f.selected_course) e.selected_course = B.errCourse;
  return e;
}

export default function BookingForm() {
  const { courses, prefill, t, lang } = useHome();
  const B = t.booking;
  // Mounts when a parent switches to Parent Mode — pick up a robot the child designed earlier.
  const [f, setF] = useState<Fields>(() => ({ ...EMPTY, ...fromPrefill(prefill) }));
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState<{ parent: string; child: string; phone: string; demo: boolean } | null>(null);
  const [flash, setFlash] = useState(false);
  const seenNonce = useRef(prefill.nonce);

  // Later prefills (course card "Book a trial lesson" buttons).
  useEffect(() => {
    if (prefill.nonce === seenNonce.current) return;
    seenNonce.current = prefill.nonce;
    setDone(null);
    setF((prev) => ({ ...prev, ...fromPrefill(prefill) }));
    setFlash(true);
    const timer = setTimeout(() => setFlash(false), 1600);
    return () => clearTimeout(timer);
  }, [prefill]);

  const options = useMemo(() => {
    const cat = f.format === "Online" ? "online" : "eyani";
    return courses.filter((c) => c.category === cat).map((c) => localizeCourse(c, lang));
  }, [courses, f.format, lang]);

  // If the format changes and the chosen course is not in the new list, clear it.
  useEffect(() => {
    if (f.selected_course && f.selected_course !== ADVICE && !options.some((c) => c.az_title === f.selected_course)) {
      setF((prev) => ({ ...prev, selected_course: "" }));
    }
  }, [options, f.selected_course]);

  const set = <K extends keyof Fields>(k: K, v: Fields[K]) => {
    setF((prev) => ({ ...prev, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setServerError(null);
    const e = validate(f, B);
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`bf-${Object.keys(e)[0]}`)?.focus();
      return;
    }

    const payload: NewTrialBooking = {
      parent_name: f.parent_name.trim(),
      phone: f.phone.trim(),
      child_name: f.child_name.trim(),
      child_age: Number(f.child_age),
      format: f.format,
      interest: f.interest,
      selected_course: f.selected_course,
      custom_robot_name: f.custom_robot_name.trim() || null,
    };

    setSubmitting(true);
    const supabase = getBrowserSupabase();
    let demo = false;
    if (supabase) {
      // Insert only — the public can't read bookings back (privacy).
      const { error } = await supabase.from("trial_bookings").insert(payload);
      if (error) {
        console.error("[booking]", error.message);
        setSubmitting(false);
        setServerError(B.serverError);
        return;
      }
    } else {
      demo = true;
      await new Promise((r) => setTimeout(r, 600));
    }
    setSubmitting(false);
    setDone({ parent: payload.parent_name, child: payload.child_name, phone: payload.phone, demo });
    setF(EMPTY);
    setErrors({});
  };

  const err = (k: keyof Fields) =>
    errors[k] ? (
      <p id={`bf-${k}-err`} className="mt-1.5 text-xs font-medium text-red-600">
        {errors[k]}
      </p>
    ) : null;

  const aria = (k: keyof Fields) => ({
    id: `bf-${k}`,
    "aria-invalid": Boolean(errors[k]),
    "aria-describedby": errors[k] ? `bf-${k}-err` : undefined,
  });

  const perkIcons = [Phone, Sparkles, ShieldCheck];

  return (
    <section id="sinaq" className="section-y bg-surface">
      <div className="container-x">
        <DominoGrid className="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <span className="eyebrow">{B.eyebrow}</span>
            <h2 className="h2 mt-4">{B.title}</h2>
            <p className="lead mt-4">{B.lead}</p>
            <ul className="mt-8 space-y-4">
              {B.perks.map((perk, n) => {
                const Icon = perkIcons[n];
                return (
                  <DominoItem as="li" key={n} index={n} className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-trust-50 text-trust">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span>
                      <b className="block font-heading text-navy">{perk.title}</b>
                      <span className="text-sm text-slate-600">{perk.text}</span>
                    </span>
                  </DominoItem>
                );
              })}
            </ul>
          </div>

          <DominoItem index={3}>
            <motion.div
              animate={flash ? { boxShadow: ["0 0 0 0 rgba(37,99,235,0)", "0 0 0 6px rgba(37,99,235,0.18)", "0 0 0 0 rgba(37,99,235,0)"] } : {}}
              transition={{ duration: 1.4 }}
              className="card p-5 sm:p-8"
            >
              <AnimatePresence mode="wait">
                {done ? (
                  <motion.div key="done" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="py-8 text-center" role="status">
                    <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                      <PartyPopper className="h-8 w-8" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-heading text-2xl font-bold text-navy">{B.doneTitle(done.parent)}</h3>
                    <p className="mx-auto mt-3 max-w-md text-slate-600">
                      {B.doneA(done.child)} <b className="whitespace-nowrap text-navy">{done.phone}</b> {B.doneB}
                    </p>
                    {done.demo && <p className="mx-auto mt-3 max-w-md rounded-lg bg-energy-50 px-3 py-2 text-xs text-energy-600">{B.demo}</p>}
                    <button type="button" onClick={() => setDone(null)} className="btn-ghost mt-6">
                      {B.again}
                    </button>
                  </motion.div>
                ) : (
                  <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={onSubmit} noValidate>
                    {f.custom_robot_name && (
                      <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border-2 border-energy/40 bg-gradient-to-r from-energy-50 to-trust-50 px-4 py-3">
                        <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-navy">
                          <Bot className="h-4 w-4 shrink-0 text-energy" aria-hidden="true" />
                          <span className="truncate">
                            {B.robot}: {f.custom_robot_name}
                          </span>
                        </span>
                        <button type="button" onClick={() => set("custom_robot_name", "")} className="rounded-md p-1 text-slate-500 hover:bg-white" aria-label={B.removeRobot}>
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="bf-parent_name" className="label">{B.parent}</label>
                        <input {...aria("parent_name")} className="field" autoComplete="name" placeholder={B.parentPh} value={f.parent_name} onChange={(e) => set("parent_name", e.target.value)} maxLength={80} />
                        {err("parent_name")}
                      </div>
                      <div>
                        <label htmlFor="bf-phone" className="label">{B.phone}</label>
                        <input {...aria("phone")} className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="+994 50 000 00 00" value={f.phone} onChange={(e) => set("phone", e.target.value)} maxLength={20} />
                        {err("phone")}
                      </div>
                      <div>
                        <label htmlFor="bf-child_name" className="label">{B.child}</label>
                        <input {...aria("child_name")} className="field" placeholder={B.childPh} autoComplete="off" value={f.child_name} onChange={(e) => set("child_name", e.target.value)} maxLength={60} />
                        {err("child_name")}
                      </div>
                      <div>
                        <label htmlFor="bf-child_age" className="label">{B.age}</label>
                        <select {...aria("child_age")} className="field" value={f.child_age} onChange={(e) => set("child_age", e.target.value)}>
                          <option value="">{B.agePh}</option>
                          {Array.from({ length: 8 }, (_, i) => i + 7).map((a) => (
                            <option key={a} value={a}>
                              {B.ageOpt(a)}
                            </option>
                          ))}
                        </select>
                        {err("child_age")}
                      </div>
                    </div>

                    <fieldset className="mt-5">
                      <legend className="label">{B.format}</legend>
                      <div className="grid grid-cols-2 gap-2">
                        {(["Əyani", "Online"] as BookingFormat[]).map((fmt) => (
                          <label
                            key={fmt}
                            className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 text-sm font-semibold transition ${
                              f.format === fmt ? "border-trust bg-trust-50 text-trust" : "border-slate-200 text-slate-600 hover:border-slate-300"
                            }`}
                          >
                            <input type="radio" name="format" value={fmt} checked={f.format === fmt} onChange={() => set("format", fmt)} className="sr-only" />
                            {fmt === "Əyani" ? B.formatOnsite : B.formatOnline}
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="bf-interest" className="label">{B.interest}</label>
                        <select {...aria("interest")} className="field" value={f.interest} onChange={(e) => set("interest", e.target.value)}>
                          <option value="">{B.choose}</option>
                          {INTERESTS.map((i) => (
                            <option key={i} value={i}>
                              {B.interests[i] ?? i}
                            </option>
                          ))}
                        </select>
                        {err("interest")}
                      </div>
                      <div>
                        <label htmlFor="bf-selected_course" className="label">{B.course}</label>
                        <select {...aria("selected_course")} className="field" value={f.selected_course} onChange={(e) => set("selected_course", e.target.value)}>
                          <option value="">{B.choose}</option>
                          {options.map((c) => (
                            <option key={c.id} value={c.az_title}>
                              {c.title} — {formatPrice(c.price)} {c.price_unit}
                            </option>
                          ))}
                          <option value={ADVICE}>{B.advice}</option>
                        </select>
                        {err("selected_course")}
                      </div>
                    </div>

                    {serverError && (
                      <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
                        {serverError}
                      </p>
                    )}

                    <button type="submit" disabled={submitting} className="btn-primary mt-6 w-full py-3.5 text-base">
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> {B.sending}
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> {B.submit}
                        </>
                      )}
                    </button>
                    <p className="mt-3 text-center text-xs text-slate-400">{B.privacy}</p>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          </DominoItem>
        </DominoGrid>
      </div>
    </section>
  );
}
