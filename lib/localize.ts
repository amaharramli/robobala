import type { Lang } from "./i18n";
import type { Course, GalleryProject } from "./types";

/** A course ready for display: text fields in the visitor's language, original Azerbaijani title kept. */
export type ViewCourse = Course & { az_title: string };
export type ViewProject = GalleryProject & { az_title: string };

const UNITS: Record<"ru" | "en", Record<string, string>> = {
  ru: { "AZN/ay": "AZN/мес", "AZN/paket": "AZN/пакет", "AZN/dərs": "AZN/урок" },
  en: { "AZN/ay": "AZN/month", "AZN/paket": "AZN/package", "AZN/dərs": "AZN/lesson" },
};

export function localizeCourse(c: Course, lang: Lang): ViewCourse {
  const tr = lang === "az" ? undefined : c.i18n?.[lang];
  return {
    ...c,
    az_title: c.title,
    title: tr?.title || c.title,
    age_group: tr?.age_group || c.age_group,
    duration: tr?.duration || c.duration,
    description: tr?.description || c.description,
    features: tr?.features?.length ? tr.features : c.features,
    badge: tr?.badge ?? c.badge,
    price_unit: lang === "az" ? c.price_unit : UNITS[lang][c.price_unit] ?? c.price_unit,
  };
}

export function localizeProject(p: GalleryProject, lang: Lang): ViewProject {
  const tr = lang === "az" ? undefined : p.i18n?.[lang];
  return {
    ...p,
    az_title: p.title,
    title: tr?.title || p.title,
    tag: tr?.tag || p.tag,
    description: tr?.description || p.description,
  };
}
