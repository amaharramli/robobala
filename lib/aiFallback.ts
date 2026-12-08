import { ageFits, courseKind } from "./recommend";
import { formatPrice, type Course } from "./types";
import { localizeCourse } from "./localize";
import type { Lang } from "./i18n";

/** ə→e, ı→i, ş→s ... so "qiymet", "qiymət" and "QİYMƏT" all match. Russian/English just get lower-cased. */
export function normalizeAz(text: string): string {
  return text
    .toLocaleLowerCase("az")
    .replace(/ə/g, "e")
    .replace(/ı/g, "i")
    .replace(/̇/g, "")
    .replace(/ö/g, "o")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ё/g, "е");
}

const has = (t: string, words: string[]) => words.some((w) => t.includes(w));

/** Keywords in all three languages (already normalised). */
const K = {
  price: ["qiymet", "neceye", "nece manat", "pul", "odenis", "manat", "azn", "haqq", "цен", "стои", "сколько", "оплат", "плат", "price", "cost", "fee", "how much"],
  online: ["online", "onlayn", "evden", "uzaqdan", "internet", "онлайн", "из дома", "дистанц", "remote", "from home"],
  box: ["box", "qutu", "dest", "kuryer", "catdir", "набор", "коробк", "доставк", "курьер", "kit", "deliver"],
  individual: ["ferdi", "1-e-1", "1e1", "vip", "tek", "individual", "индивид", "1-на-1", "один на один", "personal", "1-to-1", "one-to-one"],
  group: ["qrup", "nefer", "nece usaq", "групп", "сколько детей", "group", "how many kids", "how many children"],
  address: ["unvan", "harada", "filial", "lokasiya", "metro", "адрес", "где находит", "где вы", "address", "where are you", "location"],
  spots: ["yer qal", "bos yer", "yer var", "мест", "свободн", "spots", "places left", "availability"],
  trial: ["sinaq", "pulsuz", "yazil", "qeydiyyat", "muraciet", "пробн", "бесплатн", "запис", "trial", "free lesson", "sign up", "book"],
  hello: ["salam", "hello", "privet", "sabahin", "axsamin", "привет", "здравств", "добрый", "hi ", "hey"],
  byAge: ["yasa gore", "yasina gore", "hansi kurs", "kurs tap", "по возраст", "какой курс", "подобрать курс", "by age", "which course", "find a course"],
  ageWord: ["yas", "лет", "год", "years", "year old", "age"],
  // kid mode
  kidPaid: ["qiymet", "neceye", "pul", "odenis", "manat", "azn", "kurs", "sinaq", "yazil", "qeydiyyat", "цен", "стои", "сколько", "плат", "курс", "запис", "пробн", "price", "cost", "how much", "course", "sign up", "trial"],
  arduino: ["arduino", "uno", "plata", "lovhe", "плат", "ардуино", "board"],
  lab: ["mini lab", "minilab", "oyna", "missiya", "kristal", "мини-лаб", "мини лаб", "игра", "миссия", "кристалл", "play", "mission", "crystal"],
  design: ["dizayn", "oz robot", "robotumu", "yig", "qur", "придума", "своего робот", "собрать", "design", "my robot", "build"],
  robot: ["robot", "nece isleyir", "sensor", "motor", "робот", "датчик", "мотор", "как работает", "how does", "how do"],
};

const S = {
  az: {
    spots: (n: number) => (n > 0 ? `${n} yer qalıb` : "hazırda yer yoxdur"),
    cta: "İstəsəniz, səhifədəki “Pulsuz Sınaq Dərsi” formunu doldurun — mentorumuz tezliklə zəng edəcək 📞",
    ageOut: (a: number) => `Proqramlarımız 7–14 yaşlı uşaqlar üçündür 🙂 ${a} yaş üçün hazırda uyğun qrupumuz yoxdur, amma sınaq dərsi formunda qeyd edin — yeni qrup açılanda sizə xəbər verərik.`,
    ageBest: (a: number) => `🎯 ${a} yaş üçün ən uyğun seçimlər:`,
    onsite: "Əyani (Bakı)",
    online: "Online",
    noneForAge: "Bu yaş üçün hazırda açıq qrup görünmür — sınaq formunda qeyd edin, sizə uyğun variant tapaq.",
    askAge: "Məmnuniyyətlə! 🎯 Uşağın neçə yaşı var? Sadəcə yaşı yazın (məsələn: “9 yaş”) — ən uyğun əyani və online variantları göstərim.",
    price: "Qiymət",
    spotsNow: (n: number) => `Hazırda ${n} yer qalıb.`,
    groups: "👥 Əyani qruplarımızda maksimum 6 uşaq olur — hər uşaq mentorun diqqətindədir.",
    onlineGroup: "Online qrup",
    onlineList: "🌐 Online xidmətlərimiz:",
    prices: "💰 Aktual qiymətlər:",
    onsiteCourses: "Əyani kurslar (Bakı):",
    onlineServices: "Online xidmətlər:",
    address: "📍 Əyani dərslərimiz Bakıda keçirilir. Dəqiq ünvanı və yol təsvirini sınaq dərsinə yazıldıqdan sonra mentorumuz WhatsApp-da göndərəcək. Uzaqdasınızsa, online xidmətlərimiz də var 🌐",
    freeSpots: "🪑 Hazırkı boş yerlər:",
    trial: "📅 Sınaq dərsi tamamilə pulsuzdur! Səhifənin aşağısındakı formu doldurun: valideynin adı, telefon, uşağın adı və yaşı. Mentorumuz 24 saat ərzində zəng edib uyğun vaxtı razılaşdıracaq.",
    hello: "Salam! Mən AI Bala-yam 🤖 RoboBala-nın köməkçi robotu. Qiymətlər, online xidmətlər, yaşa uyğun kurs və ya pulsuz sınaq dərsi haqqında soruşa bilərsiniz. Məsələn: “9 yaşlı uşaq üçün hansı kurs?”",
    unknown: "Bu sualı tam başa düşmədim 🙈 Amma kömək etməyə hazıram! Məsələn, belə soruşa bilərsiniz:\n• “10 yaş üçün hansı kurs?”\n• “Online dərslər var?”\n• “RoboBala Box nədir?”",
    kidPaid: "Bu, valideynlərin bildiyi gizli məlumatdır 🕵️ Valideynini çağır və yuxarıdan “Valideyn Rejimi”nə keçin — orada hər şey var!",
    kidArduino: "Arduino — robotun kiçik beynidir 🧠🔌 Ona kod yazırsan, o da LED yandırır, motor fırladır, sensorlarla “görür”. Mini Lab-da bloklarla sına: “Yaşıl LED yandır” blokunu seç və “İşə sal” bas!",
    kidLab: "Mini Lab-da 2 oyun var 🎮 1) Arduino Lövhəsi — blokları düz və LED-ləri yandır. 2) Robot Missiyası — robotu divarlardan keçirib Enerji Kristalına apar ⚡ İpucu: əvvəl 1 addım irəli, sonra sola dön!",
    kidDesign: "“Öz mini-robotunu dizayn et” bölməsinə get 🛠️ Başını, rəngini və təkərlərini seç, ona ad qoy — məsələn “Turbo-X” 🚀",
    kidRobot: "Robotun 3 əsas hissəsi var 🤖 Sensorlar (gözləri və qulaqları), beyin (Arduino) və motorlar (əzələləri). Sensor nəsə görür → beyin kodla qərar verir → motor hərəkət edir!",
    kidHello: "Salam! 👋 Mən AI Bala-yam. Robotlar, Arduino və ya Mini Lab haqqında soruş — birlikdə öyrənək!",
    kidUnknown: "Hmm, bunu bilmirəm 🙈 Amma robotlar, Arduino və Mini Lab haqqında çox şey bilirəm! Məsələn soruş: “Arduino nədir?”",
  },
  ru: {
    spots: (n: number) => (n > 0 ? `осталось мест: ${n}` : "сейчас мест нет"),
    cta: "Если хотите, заполните форму «Бесплатный пробный урок» на странице — наставник скоро позвонит 📞",
    ageOut: (a: number) => `Наши программы для детей 7–14 лет 🙂 Для возраста ${a} сейчас нет подходящей группы, но укажите это в форме пробного урока — мы сообщим, когда откроется новая группа.`,
    ageBest: (a: number) => `🎯 Лучшие варианты для ${a} лет:`,
    onsite: "Очно (Баку)",
    online: "Онлайн",
    noneForAge: "Для этого возраста сейчас нет открытых групп — укажите в форме пробного урока, и мы подберём вариант.",
    askAge: "С радостью! 🎯 Сколько лет ребёнку? Просто напишите возраст (например: «9 лет») — покажу лучшие очные и онлайн-варианты.",
    price: "Цена",
    spotsNow: (n: number) => `Сейчас осталось мест: ${n}.`,
    groups: "👥 В очных группах не больше 6 детей — каждый на виду у наставника.",
    onlineGroup: "Онлайн-группа",
    onlineList: "🌐 Наши онлайн-услуги:",
    prices: "💰 Актуальные цены:",
    onsiteCourses: "Очные курсы (Баку):",
    onlineServices: "Онлайн-услуги:",
    address: "📍 Очные занятия проходят в Баку. Точный адрес и как добраться наставник пришлёт в WhatsApp после записи на пробный урок. Если вы далеко — есть онлайн-услуги 🌐",
    freeSpots: "🪑 Свободные места сейчас:",
    trial: "📅 Пробный урок полностью бесплатный! Заполните форму внизу страницы: имя родителя, телефон, имя и возраст ребёнка. Наставник позвонит в течение 24 часов и согласует время.",
    hello: "Здравствуйте! Я AI Bala 🤖 — помощник RoboBala. Спрашивайте о ценах, онлайн-услугах, курсе по возрасту или бесплатном пробном уроке. Например: «Какой курс для ребёнка 9 лет?»",
    unknown: "Я не совсем понял вопрос 🙈 Но готов помочь! Например, спросите:\n• «Какой курс для 10 лет?»\n• «Есть онлайн-уроки?»\n• «Что такое RoboBala Box?»",
    kidPaid: "Это секретная информация для родителей 🕵️ Позови маму или папу, и включите сверху «Режим родителя» — там всё есть!",
    kidArduino: "Arduino — это маленький мозг робота 🧠🔌 Ты пишешь ему код, а он зажигает светодиоды, крутит моторы и «видит» датчиками. Попробуй в Мини-лабе: выбери блок «Зажечь зелёный LED» и нажми «Запустить»!",
    kidLab: "В Мини-лабе 2 игры 🎮 1) Плата Arduino — собирай блоки и зажигай светодиоды. 2) Миссия робота — проведи робота мимо стен к Кристаллу энергии ⚡ Подсказка: сначала 1 шаг вперёд, потом налево!",
    kidDesign: "Загляни в раздел «Придумай своего мини-робота» 🛠️ Выбери голову, цвет и колёса и дай ему имя — например «Турбо-X» 🚀",
    kidRobot: "У робота 3 главные части 🤖 Датчики (глаза и уши), мозг (Arduino) и моторы (мышцы). Датчик что-то видит → мозг решает по коду → мотор двигается!",
    kidHello: "Привет! 👋 Я AI Bala. Спрашивай про роботов, Arduino или Мини-лаб — будем учиться вместе!",
    kidUnknown: "Хм, этого я не знаю 🙈 Зато знаю много про роботов, Arduino и Мини-лаб! Например, спроси: «Что такое Arduino?»",
  },
  en: {
    spots: (n: number) => (n > 0 ? `${n} ${n === 1 ? "spot" : "spots"} left` : "fully booked"),
    cta: "If you like, fill in the “Free Trial Lesson” form on the page — a mentor will call you soon 📞",
    ageOut: (a: number) => `Our programmes are for children aged 7–14 🙂 We don't have a group for age ${a} right now, but mention it in the trial form and we'll let you know when one opens.`,
    ageBest: (a: number) => `🎯 Best options for age ${a}:`,
    onsite: "In person (Baku)",
    online: "Online",
    noneForAge: "No open group for this age right now — mention it in the trial form and we'll find an option.",
    askAge: "Happy to help! 🎯 How old is your child? Just type the age (e.g. “9”) and I'll show the best in-person and online options.",
    price: "Price",
    spotsNow: (n: number) => `${n} ${n === 1 ? "spot" : "spots"} left right now.`,
    groups: "👥 In-person groups have at most 6 kids — every child gets the mentor's attention.",
    onlineGroup: "Online group",
    onlineList: "🌐 Our online services:",
    prices: "💰 Current prices:",
    onsiteCourses: "In-person courses (Baku):",
    onlineServices: "Online services:",
    address: "📍 In-person classes are held in Baku. A mentor will send the exact address and directions on WhatsApp after you book a trial lesson. If you're far away, we also have online services 🌐",
    freeSpots: "🪑 Free spots right now:",
    trial: "📅 The trial lesson is completely free! Fill in the form at the bottom of the page: parent's name, phone, child's name and age. A mentor will call within 24 hours to agree on a time.",
    hello: "Hello! I'm AI Bala 🤖, RoboBala's helper robot. Ask me about prices, online services, a course for your child's age or the free trial lesson. For example: “Which course for a 9-year-old?”",
    unknown: "I didn't quite get that 🙈 But I'm happy to help! For example, ask:\n• “Which course for age 10?”\n• “Do you have online lessons?”\n• “What is the RoboBala Box?”",
    kidPaid: "That's secret info for parents 🕵️ Call your mum or dad and switch to “Parent Mode” at the top — it's all there!",
    kidArduino: "Arduino is the robot's little brain 🧠🔌 You write code for it, and it lights LEDs, spins motors and “sees” with sensors. Try it in the Mini Lab: pick “Turn on green LED” and press “Run”!",
    kidLab: "The Mini Lab has 2 games 🎮 1) Arduino Board — snap blocks and light up LEDs. 2) Robot Mission — steer the robot past the walls to the Energy Crystal ⚡ Hint: 1 step forward first, then turn left!",
    kidDesign: "Go to “Design your own mini robot” 🛠️ Pick the head, colour and wheels, and give it a name — like “Turbo-X” 🚀",
    kidRobot: "A robot has 3 main parts 🤖 Sensors (its eyes and ears), a brain (Arduino) and motors (its muscles). The sensor sees something → the brain decides with code → the motor moves!",
    kidHello: "Hi! 👋 I'm AI Bala. Ask me about robots, Arduino or the Mini Lab — let's learn together!",
    kidUnknown: "Hmm, I don't know that one 🙈 But I know lots about robots, Arduino and the Mini Lab! Try asking: “What is Arduino?”",
  },
} as const;

function kidReply(t: string, L: (typeof S)[Lang]): string {
  if (has(t, K.kidPaid)) return L.kidPaid;
  if (has(t, K.arduino)) return L.kidArduino;
  if (has(t, K.lab)) return L.kidLab;
  if (has(t, K.design)) return L.kidDesign;
  if (has(t, K.robot)) return L.kidRobot;
  if (has(t, K.hello)) return L.kidHello;
  return L.kidUnknown;
}

/**
 * Deterministic answer engine (AZ / RU / EN), used whenever Gemini is unavailable.
 * Always answers from the live course list. `courses` are the raw rows (Azerbaijani + i18n).
 */
export function fallbackReply(message: string, courses: Course[], mode: "kid" | "parent" = "parent", lang: Lang = "az"): string {
  const t = ` ${normalizeAz(message)} `;
  const L = S[lang];
  if (mode === "kid") return kidReply(t, L);

  const sorted = [...courses].sort((a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99));
  const eyani = sorted.filter((c) => c.category === "eyani");
  const online = sorted.filter((c) => c.category === "online");
  const view = (c: Course) => localizeCourse(c, lang);
  const line = (c: Course) => {
    const v = view(c);
    return `• ${v.title} (${v.age_group}, ${v.duration}) — ${formatPrice(v.price)} ${v.price_unit}, ${L.spots(v.spots_left)}`;
  };
  const parts: string[] = [];

  // 1. Age detection ("9 yaş", "9 лет", "age 9", or just a number 5–18)
  const ageMatch = t.match(/\b(\d{1,2})\b/);
  const age = ageMatch ? Number(ageMatch[1]) : null;
  const mentionsAge = age !== null && (has(t, K.ageWord) || has(t, K.byAge) || (age >= 5 && age <= 18));

  if (mentionsAge && age !== null) {
    if (age < 7 || age > 14) {
      parts.push(L.ageOut(age));
    } else {
      const fitE = eyani.filter((c) => ageFits(c, age));
      const fitO = online.filter((c) => ageFits(c, age));
      const out: string[] = [L.ageBest(age)];
      if (fitE.length) out.push(`${L.onsite}:\n${fitE.map(line).join("\n")}`);
      if (fitO.length) out.push(`${L.online}:\n${fitO.map(line).join("\n")}`);
      if (!fitE.length && !fitO.length) out.push(L.noneForAge);
      parts.push(out.join("\n\n"));
    }
  }

  if (age === null && has(t, K.byAge)) return L.askAge;

  // 2. Specific products (kind detection uses the original Azerbaijani text)
  if (parts.length === 0 && has(t, K.box)) {
    const box = online.find((c) => courseKind(c) === "box");
    if (box) {
      const v = view(box);
      parts.push(`📦 ${v.title}\n${v.description}\n\n${L.price}: ${formatPrice(v.price)} ${v.price_unit}\n${v.features.map((f) => `✓ ${f}`).join("\n")}`);
    }
  }
  if (parts.length === 0 && has(t, K.individual)) {
    const ind = online.find((c) => courseKind(c) === "individual");
    if (ind) {
      const v = view(ind);
      parts.push(`👤 ${v.title}\n${v.description}\n\n${L.price}: ${formatPrice(v.price)} ${v.price_unit} (${v.duration}). ${L.spotsNow(v.spots_left)}`);
    }
  }
  if (parts.length === 0 && has(t, K.group)) {
    const grp = online.find((c) => courseKind(c) === "group_online");
    const g = grp ? view(grp) : null;
    parts.push(`${L.groups}${g ? `\n${L.onlineGroup}: “${g.title}” — ${formatPrice(g.price)} ${g.price_unit}, ${g.duration}.` : ""}`);
  }

  // 3. Broad topics
  if (parts.length === 0 && has(t, K.online)) parts.push(`${L.onlineList}\n${online.map(line).join("\n")}`);
  if (parts.length === 0 && has(t, K.price)) {
    parts.push(`${L.prices}\n\n${L.onsiteCourses}\n${eyani.map(line).join("\n")}\n\n${L.onlineServices}\n${online.map(line).join("\n")}`);
  }
  if (parts.length === 0 && has(t, K.address)) parts.push(L.address);
  if (parts.length === 0 && has(t, K.spots)) parts.push(`${L.freeSpots}\n${sorted.map(line).join("\n")}`);

  if (parts.length === 0 && has(t, K.trial)) return L.trial;
  if (parts.length === 0 && has(t, K.hello)) return L.hello;
  if (parts.length === 0) return `${L.unknown}\n\n${L.cta}`;

  return `${parts.join("\n\n")}\n\n${L.cta}`;
}
