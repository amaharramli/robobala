import { formatPrice, type Course, type TrialBooking } from "./types";

type CourseKind = "junior" | "arduino" | "ai" | "group_online" | "individual" | "box";

export interface Recommendation {
  course: Course;
  score: number; // 94–99
  rationale: string;
}

/** Works out what kind of programme a course is from its live title/description. */
export function courseKind(c: Course): CourseKind {
  const text = `${c.title} ${c.description}`.toLocaleLowerCase("az");
  if (c.category === "online") {
    if (/\bbox\b|qutu|kuryer|dəsti\b/.test(text)) return "box";
    if (/fərdi|1-ə-1|vip/.test(text)) return "individual";
    return "group_online";
  }
  if (/python|esp32|süni|\bai\b/.test(text)) return "ai";
  if (/arduino|c\+\+|ustası/.test(text)) return "arduino";
  return "junior";
}

/** Parses "7–9 yaş" / "10-12 yaş" into a range. */
export function parseAgeRange(ageGroup: string): [number, number] | null {
  const m = ageGroup.match(/(\d{1,2})\s*[–—-]\s*(\d{1,2})/);
  if (m) return [Number(m[1]), Number(m[2])];
  const single = ageGroup.match(/(\d{1,2})/);
  return single ? [Number(single[1]), Number(single[1])] : null;
}

export function ageFits(course: Course, age: number): boolean {
  const r = parseAgeRange(course.age_group);
  return r ? age >= r[0] && age <= r[1] : true;
}

const INTEREST_PREFERENCE: Record<string, CourseKind[]> = {
  "Mexanika və Qurmaq": ["junior", "box", "arduino"],
  "Elektronika və Arduino": ["arduino", "box", "junior"],
  "Oyun və Kodlaşdırma": ["group_online", "junior", "ai"],
  "Süni İntellekt": ["ai", "individual", "group_online"],
};

function interestRank(kind: CourseKind, interest: string): number {
  const prefs = INTEREST_PREFERENCE[interest];
  if (!prefs) return 0;
  const i = prefs.indexOf(kind);
  return i === -1 ? 0 : 3 - i; // 3, 2, 1 or 0
}

function rationaleFor(kind: CourseKind, b: Pick<TrialBooking, "child_age" | "interest">, title: string): string {
  const age = b.child_age;
  const interest = b.interest;
  switch (kind) {
    case "junior":
      return `${age} yaş və “${interest}” marağı üçün əyani “${title}” proqramı əllə qurma bacarıqlarını sürətlə inkişaf etdirir.`;
    case "arduino":
      return `${age} yaş və “${interest}” marağı üçün “${title}” real Arduino dövrələri ilə alqoritmik düşüncəni möhkəmləndirir.`;
    case "ai":
      return `${age} yaş və “${interest}” marağı üçün “${title}” Python və IoT layihələri ilə gələcəyin peşəsinə real başlanğıc verir.`;
    case "group_online":
      return `Online format və “${interest}” marağı üçün “${title}” kiçik qrupda canlı mentorla evdən rahat öyrənməyə imkan yaradır.`;
    case "individual":
      return `${age} yaş və “${interest}” marağı üçün “${title}” uşağın öz sürətinə uyğun fərdi planla ən sürətli nəticəni verir.`;
    case "box":
      return `Online format, amma “${interest}” marağı əllə işləmək istədiyi üçün “${title}” evdə real detallarla robot yığmağa imkan verir.`;
  }
}

/**
 * Deterministic recommendation: same booking + same course list → same answer.
 * Picks from the booking's format first, then scores age fit, interest fit and free spots.
 */
export function recommendCourse(
  booking: Pick<TrialBooking, "child_age" | "format" | "interest">,
  courses: Course[],
): Recommendation | null {
  if (!courses.length) return null;
  const wanted = booking.format === "Online" ? "online" : "eyani";
  const pool = courses.filter((c) => c.category === wanted);
  const candidates = pool.length ? pool : courses;

  let best: { course: Course; points: number; age: boolean; rank: number } | null = null;
  for (const course of candidates) {
    const kind = courseKind(course);
    const age = ageFits(course, booking.child_age);
    const rank = interestRank(kind, booking.interest);
    const points = (age ? 3 : 0) + rank + (course.spots_left > 0 ? 1 : 0);
    const better =
      !best ||
      points > best.points ||
      (points === best.points && (course.sort_order ?? 99) < (best.course.sort_order ?? 99));
    if (better) best = { course, points, age, rank };
  }
  if (!best) return null;

  const score = Math.min(
    99,
    94 + (best.age ? 2 : 0) + (best.rank >= 3 ? 2 : best.rank > 0 ? 1 : 0) + (best.course.spots_left > 0 ? 1 : 0),
  );

  return {
    course: best.course,
    score,
    rationale: rationaleFor(courseKind(best.course), booking, best.course.title),
  };
}

export function buildWhatsAppMessage(booking: TrialBooking, rec: Recommendation | null): string {
  const lines: string[] = [];
  lines.push(`Hörmətli ${booking.parent_name}, salam! 👋`);
  lines.push(
    `RoboBala akademiyasından yazırıq. ${booking.child_name} üçün pulsuz sınaq dərsinə müraciətinizi aldıq — çox sağ olun!`,
  );
  if (rec) {
    lines.push(
      `Yaşına və marağına görə ${booking.child_name} üçün ən uyğun proqram: “${rec.course.title}” — ${formatPrice(
        rec.course.price,
      )} ${rec.course.price_unit}.`,
    );
  }
  if (booking.custom_robot_name) {
    lines.push(
      `Saytımızda dizayn etdiyi “${booking.custom_robot_name}” robotunu da dərslərdə birlikdə realda qurmağa başlayacağıq 🤖🚀`,
    );
  }
  lines.push(`Sınaq dərsi üçün sizə hansı gün və saat rahatdır?`);
  lines.push(`Hörmətlə, RoboBala komandası`);
  return lines.join("\n\n");
}
