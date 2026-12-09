"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase";
import { normalizeCourse } from "@/lib/data";
import { DICTS, isLang, type Lang } from "@/lib/i18n";
import type { Course, GalleryProject } from "@/lib/types";
import { HomeContext, type AudienceMode, type BookingPrefill } from "./context";
import Navbar from "./Navbar";
import HeroScene from "./HeroScene";
import Roadmap from "./Roadmap";
import Courses from "./Courses";
import MiniLab from "@/components/lab/MiniLab";
import RobotBuilder from "./RobotBuilder";
import Gallery from "./Gallery";
import BookingForm from "./BookingForm";
import Footer from "./Footer";
import AiBala from "./AiBala";
import { ContactSection } from "./Contact";
import Lessons from "./Lessons";
import Reviews from "./Reviews";
import Faq from "./Faq";
import { ExitOffer, StickyCta } from "./CtaKit";

const LANG_KEY = "robobala_lang";

export default function HomeClient({
  initialCourses,
  initialGallery,
  live,
}: {
  initialCourses: Course[];
  initialGallery: GalleryProject[];
  live: boolean;
}) {
  const [mode, setMode] = useState<AudienceMode>("kid");
  const [lang, setLangState] = useState<Lang>("az");
  const [robotReady, setRobotReady] = useState(false);
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [gallery, setGallery] = useState<GalleryProject[]>(initialGallery);
  const [prefill, setPrefill] = useState<BookingPrefill>({ nonce: 0 });

  // Remember the chosen language between visits.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (isLang(saved)) setLangState(saved);
    } catch {
      /* storage blocked */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const prefillBooking = useCallback((p: Omit<BookingPrefill, "nonce">) => {
    setPrefill((prev) => ({ ...prev, ...p, nonce: prev.nonce + 1 }));
  }, []);

  // Live updates: course and gallery changes appear here within a second.
  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase || !live) return;

    const loadCourses = async () => {
      const { data } = await supabase
        .from("courses")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });
      if (data) setCourses((data as Course[]).map(normalizeCourse));
    };
    const loadGallery = async () => {
      const { data } = await supabase.from("gallery_projects").select("*").order("created_at", { ascending: true });
      if (data) setGallery(data as GalleryProject[]);
    };

    const channel = supabase
      .channel("robobala-public")
      .on("postgres_changes", { event: "*", schema: "public", table: "courses" }, loadCourses)
      .on("postgres_changes", { event: "*", schema: "public", table: "gallery_projects" }, loadGallery)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [live]);

  const t = DICTS[lang];
  const value = useMemo(
    () => ({ robotReady, setRobotReady, mode, setMode, lang, setLang, t, courses, prefill, prefillBooking }),
    [robotReady, mode, lang, setLang, t, courses, prefill, prefillBooking],
  );

  return (
    <HomeContext.Provider value={value}>
      <Navbar />
      <main>
        <HeroScene />
        {mode === "kid" ? (
          <>
            {/* Kids: robot builder right under the hero, then the playground. One hidden zone (prices). */}
            <RobotBuilder />
            <MiniLab />
            <Roadmap />
            <Gallery projects={gallery} />
            <Courses />
          </>
        ) : (
          <>
            {/* Parents: outcomes, how lessons work, courses, proof, answers, sign-up. */}
            <Roadmap />
            <Lessons />
            <Courses />
            <Gallery projects={gallery} />
            <Reviews />
            <Faq />
            <BookingForm />
          </>
        )}
        <ContactSection />
      </main>
      <Footer />
      <StickyCta />
      <ExitOffer />
      <AiBala visible mode={mode} />
    </HomeContext.Provider>
  );
}
