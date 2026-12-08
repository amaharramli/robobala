import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/adminAuth";
import { getServerSupabase } from "@/lib/supabase";
import { STATUSES, THEMES } from "@/lib/types";

export const dynamic = "force-dynamic";

type Body = { action?: string; [key: string]: unknown };

function fail(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

function friendly(message: string): string {
  if (/İcazə yoxdur|42501/.test(message)) return "Məlumat bazası admin şifrəsini qəbul etmədi (ADMIN_PASSWORD bazadakı ilə eyni olmalıdır).";
  if (/check constraint/i.test(message)) return "Daxil edilən məlumatlardan biri qaydaya uyğun deyil. Sahələri yoxlayın.";
  if (/invalid input syntax/i.test(message)) return "Rəqəm sahələrinə yalnız rəqəm yazın.";
  return "Əməliyyat alınmadı. Bir az sonra yenidən cəhd edin.";
}

const str = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = (v: unknown) => (v === "" || v === null || v === undefined ? NaN : Number(v));

export async function POST(req: Request) {
  if (!verifyToken(req.headers.get("authorization"))) {
    return fail("Sessiyanın vaxtı bitib. Yenidən daxil olun.", 401);
  }
  const supabase = getServerSupabase();
  if (!supabase) return fail("Məlumat bazası (Supabase) hələ qoşulmayıb.", 503);

  const pw = process.env.ADMIN_PASSWORD!;
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return fail("Sorğu düzgün deyil.");
  }

  const run = async (fn: string, args: Record<string, unknown>) => {
    const { data, error } = await supabase.rpc(fn, { p_password: pw, ...args });
    if (error) {
      console.error(`[admin] ${fn}:`, error.message);
      return fail(friendly(error.message), 500);
    }
    return NextResponse.json({ ok: true, data });
  };

  switch (body.action) {
    case "list_bookings":
      return run("admin_list_bookings", {});

    case "set_status": {
      const status = str(body.status);
      if (!STATUSES.includes(status as (typeof STATUSES)[number])) return fail("Status düzgün deyil.");
      return run("admin_set_booking_status", { p_id: str(body.id), p_status: status });
    }

    case "delete_booking":
      return run("admin_delete_booking", { p_id: str(body.id) });

    case "upsert_course": {
      const c = (body.course ?? {}) as Record<string, unknown>;
      const course = {
        id: str(c.id) || undefined,
        title: str(c.title, 160),
        category: str(c.category) === "online" ? "online" : "eyani",
        age_group: str(c.age_group, 40),
        duration: str(c.duration, 60),
        price: num(c.price),
        price_unit: str(c.price_unit, 30) || "AZN/ay",
        spots_left: num(c.spots_left),
        description: str(c.description, 600),
        features: Array.isArray(c.features)
          ? c.features.map((f) => str(f, 120)).filter(Boolean).slice(0, 8)
          : [],
        badge: str(c.badge, 40) || null,
        sort_order: Number.isFinite(num(c.sort_order)) ? num(c.sort_order) : 1,
      };
      if (!course.title || !course.age_group || !course.duration || !course.description) {
        return fail("Ad, yaş qrupu, müddət və təsvir boş ola bilməz.");
      }
      if (!Number.isFinite(course.price) || course.price < 0) return fail("Qiymət düzgün rəqəm olmalıdır.");
      if (!Number.isInteger(course.spots_left) || course.spots_left < 0) return fail("Boş yer sayı 0 və ya daha çox tam ədəd olmalıdır.");
      return run("admin_upsert_course", { p_course: course });
    }

    case "delete_course":
      return run("admin_delete_course", { p_id: str(body.id) });

    case "insert_gallery": {
      const p = (body.project ?? {}) as Record<string, unknown>;
      const project = {
        title: str(p.title, 160),
        student_name: str(p.student_name, 60),
        student_age: num(p.student_age),
        description: str(p.description, 600),
        tag: str(p.tag, 60),
        theme: str(p.theme),
        accent_color: str(p.accent_color, 7),
      };
      if (!project.title || !project.student_name || !project.description || !project.tag) {
        return fail("Bütün sahələri doldurun.");
      }
      if (!THEMES.some((t) => t.value === project.theme)) return fail("Mövzu (illüstrasiya) seçin.");
      if (!/^#[0-9A-Fa-f]{6}$/.test(project.accent_color)) return fail("Rəng #RRGGBB formatında olmalıdır.");
      if (!Number.isInteger(project.student_age) || project.student_age < 5 || project.student_age > 18) {
        return fail("Şagirdin yaşı 5–18 arası olmalıdır.");
      }
      return run("admin_insert_gallery", { p_project: project });
    }

    case "delete_gallery":
      return run("admin_delete_gallery", { p_id: str(body.id) });

    case "delete_review":
      return run("admin_delete_review", { p_id: str(body.id) });

    default:
      return fail("Naməlum əməliyyat.");
  }
}
