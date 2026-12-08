"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CalendarDays, Check, MapPin, Monitor, Users } from "lucide-react";
import { formatPrice } from "@/lib/types";
import { localizeCourse, type ViewCourse } from "@/lib/localize";
import { SectionHeader } from "./Reveal";
import { DominoGrid, DominoItem } from "./Domino";
import ParentLock from "./ParentLock";
import { scrollToId, useHome } from "./context";

type Filter = "all" | "eyani" | "online";

function SpotsPill({ spots }: { spots: number }) {
  const { t } = useHome();
  if (spots <= 0) return <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">{t.courses.noSpots}</span>;
  const urgent = spots <= 3;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        urgent ? "bg-energy-50 text-energy-600" : "bg-emerald-50 text-emerald-600"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${urgent ? "bg-energy" : "bg-emerald"}`} />
      {t.courses.spotsLeft(spots)}
    </span>
  );
}

function CourseCard({ course }: { course: ViewCourse }) {
  const { prefillBooking, t } = useHome();
  const online = course.category === "online";
  return (
    <article className="card group flex h-full flex-col p-6 transition-shadow hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
            online ? "bg-emerald-50 text-emerald-600" : "bg-trust-50 text-trust"
          }`}
        >
          {online ? <Monitor className="h-3.5 w-3.5" aria-hidden="true" /> : <MapPin className="h-3.5 w-3.5" aria-hidden="true" />}
          {online ? t.courses.online : t.courses.onsite}
        </span>
        {course.badge ? <span className="rounded-full bg-navy px-2.5 py-1 text-xs font-semibold text-white">{course.badge}</span> : null}
      </div>

      <h3 className="mt-4 font-heading text-xl font-bold leading-snug text-navy">{course.title}</h3>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Users className="h-4 w-4" aria-hidden="true" /> {course.age_group}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4" aria-hidden="true" /> {course.duration}
        </span>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-slate-600">{course.description}</p>

      <ul className="mt-5 space-y-2.5">
        {course.features.map((f) => (
          <li key={f} className="flex items-start gap-2.5 text-sm text-slate-700">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            {f}
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-6">
        <div className="flex items-end justify-between gap-3 border-t border-slate-100 pt-5">
          <div>
            <span className="font-heading text-3xl font-bold text-navy">{formatPrice(course.price)}</span>
            <span className="ml-1 text-sm font-medium text-slate-500">{course.price_unit}</span>
          </div>
          <SpotsPill spots={course.spots_left} />
        </div>
        <button
          type="button"
          onClick={() => {
            // The booking form stores the original Azerbaijani course title.
            prefillBooking({ course: course.az_title, format: online ? "Online" : "Əyani" });
            scrollToId("sinaq");
          }}
          className={`${online ? "btn-ghost" : "btn-primary"} mt-4 w-full`}
        >
          {t.courses.cta}
        </button>
      </div>
    </article>
  );
}

export default function Courses() {
  const { courses, lang, t } = useHome();
  const [filter, setFilter] = useState<Filter>("all");
  const view = useMemo(() => courses.map((c) => localizeCourse(c, lang)), [courses, lang]);
  const visible = useMemo(() => (filter === "all" ? view : view.filter((c) => c.category === filter)), [view, filter]);

  const tabs: { value: Filter; label: string }[] = [
    { value: "all", label: t.courses.tabAll },
    { value: "eyani", label: t.courses.tabOnsite },
    { value: "online", label: t.courses.tabOnline },
  ];

  return (
    <section id="kurslar" className="section-y bg-surface">
      <div className="container-x">
        <ParentLock hint={t.courses.lockHint}>
          <SectionHeader eyebrow={t.courses.eyebrow} title={t.courses.title} lead={t.courses.lead} />

          <div className="mt-10 flex justify-center">
            <div role="tablist" aria-label={t.courses.filterLabel} className="flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50 p-1">
              {tabs.map((tab) => {
                const active = filter === tab.value;
                return (
                  <button
                    key={tab.value}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.value)}
                    className={`relative whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                      active ? "text-navy" : "text-slate-500 hover:text-navy"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="course-tab"
                        className="absolute inset-0 -z-0 rounded-xl bg-white shadow-soft"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter change → replay: --domino-index is recalculated 0, 1, 2… for the visible cards. */}
          <DominoGrid className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3" replayKey={`${filter}-${lang}`}>
            {visible.map((c, i) => (
              <DominoItem key={c.id} index={i}>
                <CourseCard course={c} />
              </DominoItem>
            ))}
          </DominoGrid>
          {visible.length === 0 ? <p className="mt-10 text-center text-slate-500">{t.courses.empty}</p> : null}
        </ParentLock>
      </div>
    </section>
  );
}
