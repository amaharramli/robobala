import { getServerSupabase } from "./supabase";
import { SEED_COURSES, SEED_GALLERY } from "./seed";
import type { Course, GalleryProject } from "./types";

export function normalizeCourse(row: Course): Course {
  return { ...row, price: Number(row.price), features: row.features ?? [] };
}

export async function fetchCourses(): Promise<{ courses: Course[]; live: boolean }> {
  const supabase = getServerSupabase();
  if (!supabase) return { courses: SEED_COURSES, live: false };
  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error || !data) {
    console.error("[courses] Supabase oxuma xətası:", error?.message);
    return { courses: SEED_COURSES, live: false };
  }
  return { courses: (data as Course[]).map(normalizeCourse), live: true };
}

export async function fetchGallery(): Promise<GalleryProject[]> {
  const supabase = getServerSupabase();
  if (!supabase) return SEED_GALLERY;
  const { data, error } = await supabase
    .from("gallery_projects")
    .select("*")
    .order("created_at", { ascending: true });
  if (error || !data) {
    console.error("[gallery] Supabase oxuma xətası:", error?.message);
    return SEED_GALLERY;
  }
  return data as GalleryProject[];
}
