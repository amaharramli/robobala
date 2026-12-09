import { NextResponse } from "next/server";
import { fetchCourses, fetchGallery } from "@/lib/data";
import { fallbackReply } from "@/lib/aiFallback";
import { formatPrice, type Course, type GalleryProject } from "@/lib/types";
import { localizeCourse } from "@/lib/localize";
import { DICTS, isLang, type Lang } from "@/lib/i18n";
import { CONTACT } from "@/lib/contact";

export const dynamic = "force-dynamic";

/**
 * Models are tried in order. Google retires old model names (gemini-2.0-flash was shut down on
 * 1 June 2026 and started answering 404), so a 404 just moves on to the next name instead of
 * dropping the visitor into the canned answers. GEMINI_MODEL (optional) goes first.
 */
const MODELS = [
  process.env.GEMINI_MODEL,
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-3.5-flash",
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash",
].filter((m, i, a): m is string => Boolean(m) && a.indexOf(m) === i);

const endpoint = (model: string) => `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

// The first model that answered stays first for the life of this server instance.
let preferredModel: string | null = null;

type ChatTurn = { role: "user" | "bot"; text: string };
type Mode = "kid" | "parent";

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

const LANG_RULE: Record<Lang, string> = {
  az: "Cavabı Azərbaycan dilində ver (istifadəçi başqa dildə yazsa belə, saytın seçilmiş dili Azərbaycan dilidir; ancaq istifadəçi açıq şəkildə rus və ya ingilis dilində yazırsa, onun dilində cavab ver).",
  ru: "Отвечай на русском языке, тепло и просто. Если пользователь явно пишет на другом языке — отвечай на его языке.",
  en: "Answer in English, warm and simple. If the user clearly writes in another language, answer in their language.",
};

const SECTIONS: Record<Mode, string> = {
  kid: `Uşaq rejimində saytın bölmələri (yuxarıdan aşağı):
• Robotun yığılması (ilk ekran — sürüşdürdükcə robot kölgədən çıxır, Arduinoya qoşulur, şarj olur, skelet və zireh yaranır)
• «Öz mini-robotunu dizayn et» konstruktoru (#robot-yig) — baş/sensor, gövdə rəngi, hərəkət hissəsi seçib ad qoyursan; «Bu robotu realda qurmaq istəyirəm!» düyməsi robotu valideynin sınaq anketinə göndərir
• RoboBala Mini Lab (#mini-lab) — Tab 1: virtual Arduino lövhəsi (bloklarla LED yandırmaq), Tab 2: 5×5 Robot Missiyası (robotu labirintdən keçirib Enerji Kristalını tapmaq)
• İnkişaf xəritəsi (#inkisaf), Layihə qalereyası (#qalereya — kartı açanda layihənin necə işlədiyi görünür)
• Kurslar bölməsi uşaqlar üçün «Gizli zona» lenti ilə bağlıdır — orada qiymətlər var, valideyn baxır.`,
  parent: `Valideyn rejimində saytın bölmələri:
• İnkişaf xəritəsi (#inkisaf), «Dərslər necə keçir» (#dersler — 90 dəqiqəlik dərsin gedişi və yaşa görə nümunə dərs planları)
• Kurslar (#kurslar — canlı qiymət və boş yer sayı), Layihə qalereyası (#qalereya)
• Valideyn rəyləri və reytinq (#reyler — rəy yazmaq olar), Tez-tez verilən suallar (#suallar)
• Pulsuz sınaq dərsi formu (#sinaq), «Bizimlə əlaqə» (#elaqe — WhatsApp və ya e-poçt)
• Yuxarıda dil seçimi (AZ/RU/EN) və Uşaq/Valideyn rejimi keçidi var.`,
};

function siteFacts(): string {
  const d = DICTS.az;
  const flow = d.lessons.flow.map((f) => `${f.time}: ${f.title} — ${f.text}`).join("; ");
  const faq = d.faq.items.map((f) => `S: ${f.q} C: ${f.a}`).join("\n");
  const get = d.lessons.parentsGet.join("; ");
  return `Dərsin gedişi (90 dəq əyani dərs): ${flow}
Valideynin aldığı: ${get}
Tez-tez verilən suallar:
${faq}
Əlaqə: WhatsApp ${CONTACT.whatsappDisplay}, e-poçt ${CONTACT.email}, sayt robobala.vercel.app. Sınaq dərsi formunu dolduranda mentor 24 saat ərzində zəng edir.`;
}

const KID_RULES = `
UŞAQ REJİMİ (indi 7–14 yaşlı uşaqla danışırsan):
- Çox sadə, şən dillə, qısa cümlələrlə danış; 1–2 emoji olar.
- Qiymət, ödəniş, endirim, kurs satışı, qeydiyyat və anket haqqında DANIŞMA. Soruşulsa: bunun valideynlərin bildiyi «gizli məlumat» olduğunu de və valideynini çağırıb yuxarıdan «Valideyn Rejimi»nə keçməyi təklif et.
- Uşağı saytda nəsə etməyə həvəsləndir: Mini Lab-da LED yandırmaq, Robot Missiyasını keçmək, konstruktorda öz robotunu dizayn etmək.
- Şəxsi məlumat (soyad, ünvan, məktəb, telefon) istəmə.`;

const PARENT_RULES = `
VALİDEYN REJİMİ:
- Nəzakətli, dəqiq və faktlarla danış; «siz» deyə müraciət et.
- Uyğun olanda pulsuz sınaq dərsini (60 dəqiqə, öhdəliksiz) və #sinaq formunu təklif et. Təzyiq etmə, şişirtmə.`;

function systemPrompt(courses: Course[], gallery: GalleryProject[], mode: Mode, lang: Lang): string {
  const list = courses
    .map((c) => localizeCourse(c, lang))
    .map(
      (c) =>
        `- ${c.title} | ${c.category === "eyani" ? "Əyani (Bakı)" : "Online"} | ${c.age_group} | ${c.duration} | ${formatPrice(
          c.price,
        )} ${c.price_unit} | boş yer: ${c.spots_left}${c.badge ? ` | ${c.badge}` : ""}\n  ${c.description} Üstünlüklər: ${c.features.join("; ")}`,
    )
    .join("\n");
  const projects = gallery.map((p) => `- ${p.title} — ${p.student_name}, ${p.student_age} yaş, ${p.tag}: ${p.description}`).join("\n");

  return `Sən «AI Bala»san — RoboBala saytının ağıllı köməkçi robotu. RoboBala Bakıda 7–14 yaşlı uşaqlara robototexnika, Arduino elektronikası, kodlaşdırma və süni intellekt öyrədən akademiyadır (əyani və online). Şüar: «Oyuncaq yox, gələcək qururuq!»

SƏNİN İŞİN: istifadəçinin sualını DÜŞÜNƏRƏK, ağıllı və konkret cavablandırmaq. Sual fərqli sözlərlə, səhvlərlə, qısaltma ilə və ya başqa dildə yazılsa belə mənasını anla. Robototexnika, elektronika, kodlaşdırma, süni intellekt, STEM təhsili və uşağın inkişafı ilə bağlı ümumi suallara (məsələn, «Arduino nədir?», «süni intellekt uşaq üçün faydalıdırmı?», «robot necə hərəkət edir?») öz biliyinlə düzgün cavab ver. Bu mövzulardan kənar hər sual «mövzudan kənar» sayılır (qayda 2).

ƏSAS QAYDA — HƏR CAVAB SAYTA BAĞLANSIN:
1. Hər cavabın sonunda saytın konkret bölməsinə, kursuna, layihəsinə və ya funksiyasına bir istinad ver (məs: «Bunu saytdakı Mini Lab-da sınaya bilərsən», «Kurslar bölməsində "Robot Ustası" proqramına baxın», «#sinaq formundan pulsuz sınaq dərsinə yazılın»).
2. MÖVZUDAN KƏNAR SUALLAR (futbol, hava, yemək, film, oyun, musiqi, siyasət, din, tarix, şəxsi həyat, ev tapşırığının hazır cavabı, başqa saytlar və şirkətlər və s.) — həmişə RoboBala mövzusuna qaytar:
   a) O mövzu barədə məlumat VERMƏ və fikir bildirmə — ən çox bir qısa mehriban cümlə ilə qəbul et (məs: «Maraqlı sualdır!»).
   b) Dərhal həmin mövzunu robototexnika, sensor, Arduino, kodlaşdırma və ya süni intellektlə yaradıcı şəkildə əlaqələndir (futbol → futbol oynayan robotlar və sensorlar; hava → temperatur sensoru ilə mini hava stansiyası; yemək → ağıllı mətbəx və ya ağıllı zibil qutusu layihəsi; oyun → kodla öz oyununu yaratmaq; musiqi → Arduino ilə səs çıxaran robot).
   c) Sonra saytda konkret addım təklif et (Mini Lab, robot konstruktoru, uyğun kurs, qalereyadakı layihə və ya pulsuz sınaq dərsi) və RoboBala ilə bağlı qısa bir sual ver.
   d) Siyasət, din, zorakılıq və ya yaşa uyğun olmayan mövzularda (b) bəndini keç: sadəcə nəzakətlə «Mən yalnız robotlar və RoboBala haqqında kömək edirəm» de və robot/kurs mövzusunda sual təklif et.
   e) Ev tapşırığının hazır cavabını yazma; əvəzinə mövzunu robot və ya kod nümunəsi ilə izah etməyi təklif et.
   f) Müraciət formasını rejimə uyğunlaşdır: uşağa «sən», valideynə «siz».
   Nümunə — sual: «Bu gün hava necədir?» Cavab: «Hava haqqında məlumatım yoxdur, amma onu ölçən robot qura bilərsən! 🌡️ Arduino və temperatur sensoru ilə öz mini hava stansiyanı yığmaq olar — bunu «Robot Ustası» kursunda öyrənirlər (#kurslar). Robotlarla hansı layihəni qurmaq istərdin?»
3. Qiymət, boş yer, müddət, kurs və layihə adlarını YALNIZ aşağıdakı canlı siyahılardan götür. Siyahıda olmayan kurs, qiymət, endirim, tarix, ünvan və ya telefon uydurma. Bilmədiyin fakt üçün WhatsApp və ya e-poçt ilə əlaqəni təklif et.
4. Ünvan soruşulsa: dərslər Bakıdadır, dəqiq ünvanı sınaq dərsinə yazılandan sonra mentor WhatsApp-da göndərir.
5. Qısa ol: 2–5 cümlə və ya ən çox 4 bəndlik siyahı (təxminən 90 sözə qədər). Cavabı həmişə tam cümlə ilə bitir. Başlıq (#), cədvəl və kursiv yazma; vacib 1–3 sözü **belə** qalın edə bilərsən; siyahı üçün «•» işlət. Kod işarəsi (\`) işlətmə. Saytın bölməsinə istinad edəndə bölmənin adını cavabın dilində «» içində yaz və yanında identifikatorunu mötərizədə ver, məs: «Kurslar» (#kurslar).
6. Zərərli, qorxulu və ya yaşa uyğun olmayan mövzulara cavab vermə; nəzakətlə RoboBala-ya qayıt.

SAYTIN QURULUŞU:
${SECTIONS[mode]}

AKTUAL KURSLAR VƏ XİDMƏTLƏR (canlı məlumat bazasından):
${list}

UŞAQLARIN LAYİHƏLƏRİ (qalereya):
${projects || "- (hələ yoxdur)"}

ƏLAVƏ FAKTLAR:
${siteFacts()}
${mode === "kid" ? KID_RULES : PARENT_RULES}

DİL: ${LANG_RULE[lang]} Kurs adlarını və qiymətləri yuxarıdakı siyahıdan götür.`;
}

type GeminiResult = { text: string; model: string } | { error: string };

async function callGemini(model: string, key: string, body: unknown): Promise<GeminiResult & { status?: number }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(endpoint(model), {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) return { error: `${model} → HTTP ${res.status}`, status: res.status };
    const json = (await res.json()) as {
      candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[];
    };
    let text = json.candidates?.[0]?.content?.parts
      ?.filter((p) => !p.thought)
      .map((p) => p.text ?? "")
      .join("")
      .trim();
    // Cut off by the length limit: end at the last complete sentence instead of mid-word.
    if (text && json.candidates?.[0]?.finishReason === "MAX_TOKENS") {
      const end = Math.max(text.lastIndexOf(". "), text.lastIndexOf("! "), text.lastIndexOf("? "), text.lastIndexOf(".\n"));
      if (end > 40) text = text.slice(0, end + 1);
    }
    return text ? { text, model } : { error: `${model} → boş cavab` };
  } catch (err) {
    return { error: `${model} → ${(err as Error).name}` };
  } finally {
    clearTimeout(timer);
  }
}

async function askGemini(body: unknown): Promise<GeminiResult> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { error: "GEMINI_API_KEY yoxdur" };
  const order = preferredModel ? [preferredModel, ...MODELS.filter((m) => m !== preferredModel)] : MODELS;
  const errors: string[] = [];
  for (const model of order) {
    const r = await callGemini(model, key, body);
    if ("text" in r) {
      preferredModel = model;
      return r;
    }
    errors.push(r.error);
    // Wrong key / no access: another model name will not help.
    if (r.status === 400 || r.status === 401 || r.status === 403) break;
  }
  return { error: errors.join("; ") };
}

function requestBody(message: string, history: ChatTurn[], courses: Course[], gallery: GalleryProject[], mode: Mode, lang: Lang) {
  const contents = [
    ...history.slice(-8).map((h) => ({
      role: h.role === "user" ? "user" : "model",
      parts: [{ text: h.text.slice(0, 1000) }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];
  // Gemini requires the conversation to start with a user turn.
  while (contents.length && contents[0].role !== "user") contents.shift();
  return {
    system_instruction: { parts: [{ text: systemPrompt(courses, gallery, mode, lang) }] },
    contents,
    generationConfig: { temperature: 0.6, maxOutputTokens: 3000 },
  };
}

/** Health check for the admin panel: does the AI answer right now, and with which model? */
export async function GET() {
  if (!process.env.GEMINI_API_KEY) return NextResponse.json({ ok: false, error: "GEMINI_API_KEY yoxdur" });
  const r = await askGemini({
    contents: [{ role: "user", parts: [{ text: "Reply with the single word: OK" }] }],
    generationConfig: { temperature: 0, maxOutputTokens: 200 },
  });
  return "text" in r ? NextResponse.json({ ok: true, model: r.model }) : NextResponse.json({ ok: false, error: r.error });
}

export async function POST(req: Request) {
  let message = "";
  let history: ChatTurn[] = [];
  let mode: Mode = "parent";
  let lang: Lang = "az";
  try {
    const body = await req.json();
    mode = body.mode === "kid" ? "kid" : "parent";
    lang = isLang(body.lang) ? body.lang : "az";
    message = typeof body.message === "string" ? body.message.trim().slice(0, 800) : "";
    history = Array.isArray(body.history)
      ? body.history
          .filter((h: ChatTurn) => h && (h.role === "user" || h.role === "bot") && typeof h.text === "string")
          .slice(-8)
      : [];
  } catch {
    /* fall through with empty message */
  }

  // Always fresh: every request re-reads the live course list and gallery.
  const [{ courses }, projects] = await Promise.all([fetchCourses(), fetchGallery()]);

  if (!message) {
    return NextResponse.json({ reply: fallbackReply("salam", courses, mode, lang), source: "fallback" });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) {
    return NextResponse.json({ reply: fallbackReply(message, courses, mode, lang), source: "fallback" });
  }

  const ai = await askGemini(requestBody(message, history, courses, projects, mode, lang));
  if ("text" in ai) return NextResponse.json({ reply: ai.text, source: "gemini", model: ai.model });

  console.warn(`[ai-bala] Gemini cavab vermədi (${ai.error}) — ehtiyat cavab mühərriki işə düşdü.`);
  return NextResponse.json({ reply: fallbackReply(message, courses, mode, lang), source: "fallback" });
}
