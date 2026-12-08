import HomeClient from "@/components/site/HomeClient";
import { fetchCourses, fetchGallery } from "@/lib/data";

// Always render with the latest prices, spots and projects.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ courses, live }, gallery] = await Promise.all([fetchCourses(), fetchGallery()]);
  return <HomeClient initialCourses={courses} initialGallery={gallery} live={live} />;
}
