import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { issueToken } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Admin login: e-mail + password checked by Supabase Auth.
 * Only accounts whose app_metadata.role is "admin" get in (app_metadata can be changed only by the
 * project owner, never by the user). On success the browser receives a short-lived signed token;
 * Supabase session tokens and ADMIN_PASSWORD never leave the server.
 */
export async function POST(req: Request) {
  let email: unknown;
  let password: unknown;
  try {
    ({ email, password } = await req.json());
  } catch {
    return NextResponse.json({ ok: false, error: "Sorğu düzgün deyil." }, { status: 400 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon || !process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ ok: false, error: "Server tərəfində Supabase və ya ADMIN_PASSWORD təyin edilməyib." }, { status: 500 });
  }
  if (typeof email !== "string" || !EMAIL_RE.test(email.trim()) || typeof password !== "string" || !password) {
    return NextResponse.json({ ok: false, error: "E-poçt və şifrəni daxil edin." }, { status: 400 });
  }

  const supabase = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });

  const isAdmin = !error && data.user?.app_metadata?.role === "admin";
  if (!isAdmin) {
    if (data?.session) await supabase.auth.signOut().catch(() => {});
    await new Promise((r) => setTimeout(r, 600)); // slows down password guessing
    return NextResponse.json({ ok: false, error: "E-poçt və ya şifrə yanlışdır." }, { status: 401 });
  }

  await supabase.auth.signOut().catch(() => {});
  return NextResponse.json({ ok: true, token: issueToken(), email: data.user!.email });
}

/** Change the admin password: the current password is checked again by Supabase Auth first. */
export async function PUT(req: Request) {
  let email: unknown;
  let password: unknown;
  let newPassword: unknown;
  try {
    ({ email, password, newPassword } = await req.json());
  } catch {
    return NextResponse.json({ ok: false, error: "Sorğu düzgün deyil." }, { status: 400 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return NextResponse.json({ ok: false, error: "Supabase qoşulmayıb." }, { status: 500 });
  if (typeof email !== "string" || typeof password !== "string" || typeof newPassword !== "string") {
    return NextResponse.json({ ok: false, error: "Bütün sahələri doldurun." }, { status: 400 });
  }
  if (newPassword.length < 10) {
    return NextResponse.json({ ok: false, error: "Yeni şifrə ən azı 10 simvol olmalıdır." }, { status: 400 });
  }
  const supabase = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (error || data.user?.app_metadata?.role !== "admin") {
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ ok: false, error: "Hazırkı şifrə yanlışdır." }, { status: 401 });
  }
  const upd = await supabase.auth.updateUser({ password: newPassword });
  await supabase.auth.signOut().catch(() => {});
  if (upd.error) return NextResponse.json({ ok: false, error: upd.error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
