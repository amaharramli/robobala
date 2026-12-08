import { NextResponse } from "next/server";
import { fetchCourses } from "@/lib/data";
import { fallbackReply } from "@/lib/aiFallback";
import { formatPrice, type Course } from "@/lib/types";
import { localizeCourse } from "@/lib/localize";
import { isLang, type Lang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

type ChatTurn = { role: "user" | "bot"; text: string };

// Tiny per-IP limiter so the Gemini key can't be drained by one visitor.
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 20;
}

const KID_RULES = `
UŞAQ REJİMİ (indi uşaqla danışırsan, 7–14 yaş):
- Çox sadə, şən dillə, qısa cümlələrlə danış, 1-2 emoji istifadə et.
- Qiymət, ödəniş, kurs satışı, sınaq dərsi anketi və ya qeydiyyat haqqında DANIŞMA. Bunlar soruşulsa: "Bu, valideynlərin bildiyi gizli məlumatdır — valideynini çağır və Valideyn Rejiminə keçin" de.
- Robotlar, Arduino, sensorlar, kodlaşdırma, saytdakı Mini Lab və robot dizaynı haqqında maraqlı izah ver.`;

const LANG_RULE: Record<Lang, string> = {
  az: "Cavabı Azərbaycan dilində ver.",
  ru: "Отвечай на русском языке (простым, тёплым языком).",
  en: "Answer in English (simple, warm language).",
};

function systemPrompt(courses: Course[], mode: "kid" | "parent" = "parent", lang: Lang = "az"): string {
  const list = courses
    .map((c) => localizeCourse(c, lang))
    .map(
      (c) =>
        `- ${c.title} | ${c.category === "eyani" ? "Əyani (Bakı)" : "Online"} | ${c.age_group} | ${c.duration} | ${formatPrice(
          c.price,
        )} ${c.price_unit} | boş yer: ${c.spots_left}${c.badge ? ` | nişan: ${c.badge}` : ""}\n  Təsvir: ${c.description}\n  Üstünlüklər: ${c.features.join("; ")}`,
    )
    .join("\n");

  return `Sən "AI Bala"san — Bakıdakı RoboBala robototexnika və STEM akademiyasının (7–14 yaş) mehriban köməkçi robotusan.

QAYDALAR:
1. Yalnız Azərbaycan dilində, səmimi, aydın və qısa cavab ver (maksimum 5-6 cümlə və ya qısa siyahı).
2. Qiymət, boş yer, müddət və kurs adlarını YALNIZ aşağıdakı aktual siyahıdan götür. Siyahıda olmayan kurs, qiymət, endirim, ünvan və ya telefon nömrəsi uydurma.
3. Ünvan soruşulsa: dərslərin Bakıda keçirildiyini, dəqiq ünvanı sınaq dərsinə yazıldıqdan sonra mentorun WhatsApp-da göndərəcəyini de.
4. Uyğun olanda valideyni səhifədəki "Pulsuz Sınaq Dərsi" formunu doldurmağa dəvət et.
5. Mövzudan kənar suallara nəzakətlə qısa cavab ver və söhbəti RoboBala-ya qaytar.
6. Markdown başlıqları istifadə etmə; sadə mətn, lazım olsa "•" ilə siyahı və 1-2 emoji.

AKTUAL KURSLAR VƏ XİDMƏTLƏR (canlı məlumat bazasından):
${list}${mode === "kid" ? KID_RULES : ""}

DİL: ${LANG_RULE[lang]} Kurs adlarını və qiymətləri yuxarıdakı siyahıdan götür.`;
}

async function askGemini(message: string, history: ChatTurn[], courses: Course[], mode: "kid" | "parent", lang: Lang): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;

  const contents = [
    ...history.slice(-6).map((h) => ({
      role: h.role === "user" ? "user" : "model",
      parts: [{ text: h.text.slice(0, 800) }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];
  // Gemini requires the conversation to start with a user turn.
  while (contents.length && contents[0].role !== "user") contents.shift();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt(courses, mode, lang) }] },
        contents,
        generationConfig: { temperature: 0.4, maxOutputTokens: 450 },
      }),
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) {
      console.warn(`[ai-bala] Gemini ${res.status} — ehtiyat cavab mühərriki işə düşdü.`);
      return null;
    }
    const json = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
    return text || null;
  } catch (err) {
    console.warn("[ai-bala] Gemini əlçatan deyil — ehtiyat cavab mühərriki işə düşdü.", (err as Error).name);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: Request) {
  let message = "";
  let history: ChatTurn[] = [];
  let mode: "kid" | "parent" = "parent";
  let lang: Lang = "az";
  try {
    const body = await req.json();
    mode = body.mode === "kid" ? "kid" : "parent";
    lang = isLang(body.lang) ? body.lang : "az";
    message = typeof body.message === "string" ? body.message.trim().slice(0, 500) : "";
    history = Array.isArray(body.history)
      ? body.history
          .filter((h: ChatTurn) => h && (h.role === "user" || h.role === "bot") && typeof h.text === "string")
          .slice(-6)
      : [];
  } catch {
    /* fall through with empty message */
  }

  // Always fresh: every request re-reads the live course list.
  const { courses } = await fetchCourses();

  if (!message) {
    return NextResponse.json({ reply: fallbackReply("salam", courses, mode, lang), source: "fallback" });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) {
    return NextResponse.json({ reply: fallbackReply(message, courses, mode, lang), source: "fallback" });
  }

  const ai = await askGemini(message, history, courses, mode, lang);
  if (ai) return NextResponse.json({ reply: ai, source: "gemini" });

  return NextResponse.json({ reply: fallbackReply(message, courses, mode, lang), source: "fallback" });
}
