export type CourseCategory = "eyani" | "online";

export interface CourseText {
  title?: string;
  age_group?: string;
  duration?: string;
  description?: string;
  features?: string[];
  badge?: string | null;
}

export interface ProjectText {
  title?: string;
  tag?: string;
  description?: string;
}

export interface Course {
  id: string;
  title: string;
  category: CourseCategory;
  age_group: string;
  duration: string;
  price: number;
  price_unit: string;
  spots_left: number;
  description: string;
  features: string[];
  badge: string | null;
  sort_order: number | null;
  created_at?: string;
  /** Russian / English versions of the text fields (Azerbaijani lives in the main columns). */
  i18n?: Partial<Record<"ru" | "en", CourseText>>;
}

export type GalleryTheme = "smart_bin" | "solar_tracker" | "rover" | "smart_home";

export interface GalleryProject {
  id: string;
  title: string;
  student_name: string;
  student_age: number;
  description: string;
  tag: string;
  theme: GalleryTheme;
  accent_color: string;
  created_at?: string;
  i18n?: Partial<Record<"ru" | "en", ProjectText>>;
}

export interface Review {
  id: string;
  parent_name: string;
  child_info: string | null;
  rating: number;
  comment: string;
  lang: "az" | "ru" | "en";
  created_at: string;
}

export type BookingFormat = "Əyani" | "Online";
export type BookingStatus = "Yeni" | "Zəng edildi" | "Təsdiqləndi";

export interface TrialBooking {
  id: string;
  parent_name: string;
  phone: string;
  child_name: string;
  child_age: number;
  format: BookingFormat;
  interest: string;
  selected_course: string;
  custom_robot_name: string | null;
  status: BookingStatus;
  created_at: string;
}

export type NewTrialBooking = Omit<TrialBooking, "id" | "status" | "created_at">;

export const INTERESTS = [
  "Elektronika və Arduino",
  "Mexanika və Qurmaq",
  "Oyun və Kodlaşdırma",
  "Süni İntellekt",
] as const;

export const STATUSES: BookingStatus[] = ["Yeni", "Zəng edildi", "Təsdiqləndi"];

export const THEMES: { value: GalleryTheme; label: string }[] = [
  { value: "smart_bin", label: "Ağıllı zibil qutusu" },
  { value: "solar_tracker", label: "Günəş paneli" },
  { value: "rover", label: "Kəşfiyyat maşını" },
  { value: "smart_home", label: "Ağıllı ev" },
];

export function formatPrice(price: number | string): string {
  const n = Number(price);
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}
