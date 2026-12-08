import { NextResponse } from "next/server";
import { checkPassword, issueToken } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let password: unknown;
  try {
    ({ password } = await req.json());
  } catch {
    return NextResponse.json({ ok: false, error: "Sorğu düzgün deyil." }, { status: 400 });
  }

  if (!process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ ok: false, error: "Server tərəfində ADMIN_PASSWORD təyin edilməyib." }, { status: 500 });
  }

  if (!checkPassword(password)) {
    // Small delay makes password guessing slower.
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ ok: false, error: "Şifrə yanlışdır. Yenidən yoxlayın." }, { status: 401 });
  }

  return NextResponse.json({ ok: true, token: issueToken() });
}
