/**
 * Public-site translations: Azerbaijani (default), Russian, English.
 * The admin panel stays in Azerbaijani. Values stored in the database (booking format,
 * interest, course title) stay in Azerbaijani — only their on-screen labels are translated.
 */
export type Lang = "az" | "ru" | "en";

export const LANGS: { code: Lang; label: string; name: string }[] = [
  { code: "az", label: "AZ", name: "Azərbaycan dili" },
  { code: "ru", label: "RU", name: "Русский" },
  { code: "en", label: "EN", name: "English" },
];

type Hl = { title: string; text: string };
type ModeCopy = {
  eyebrow: string;
  titleA: string;
  titleHi: string;
  titleB: string;
  lead: string;
  badges: string[];
  primary: string;
  secondary: string;
  highlights: [Hl, Hl, Hl];
};
type ProjectInfo = { components: string[]; skills: string[]; how: [string, string, string]; time: string };

export interface Dict {
  langLabel: string;
  nav: {
    home: string;
    courses: string;
    miniLab: string;
    robot: string;
    gallery: string;
    trial: string;
    roadmap: string;
    contact: string;
    lessons: string;
    reviews: string;
    faq: string;
    openMenu: string;
    closeMenu: string;
    modeGroup: string;
    kid: string;
    kidShort: string;
    parent: string;
    parentShort: string;
    footerNav: string;
  };
  hero: {
    sceneLabel: string;
    robotAria: string;
    kid: ModeCopy;
    parent: ModeCopy;
    steps: [string, string, string, string, string];
    scrollHint: string;
  };
  level: { kidTitle: string; kidText: string; parentTitle: string; parentText: string };
  roadmap: { eyebrow: string; title: string; lead: string; steps: { month: string; title: string; text: string }[] };
  courses: {
    eyebrow: string;
    title: string;
    lead: string;
    filterLabel: string;
    tabAll: string;
    tabOnsite: string;
    tabOnline: string;
    online: string;
    onsite: string;
    spotsLeft: (n: number) => string;
    noSpots: string;
    cta: string;
    empty: string;
    lockHint: string;
  };
  lab: {
    eyebrow: string;
    titleA: string;
    titleHi: string;
    lead: string;
    tabsLabel: string;
    tabArduino: string;
    tabMission: string;
    status: string;
  };
  arduino: {
    blocks: { green: string; red: string; beep: string; servo: string; wait: string };
    step1: string;
    step2: string;
    sample: string;
    clear: string;
    empty: string;
    remove: (label: string) => string;
    run: string;
    stop: string;
    running: (step: string) => string;
    done: string;
    idle: string;
    rerun: string;
    boardAria: string;
  };
  mission: {
    cmds: { forward: string; right: string; left: string };
    step1: string;
    step2: string;
    hint: string;
    hintText: string;
    clear: string;
    empty: string;
    remove: (label: string) => string;
    reset: string;
    run: string;
    msgs: { idle: string; running: string; win: string; bump: string; short: string };
    badgeTitle: string;
    badgeText: (n: number) => string;
    wall: string;
    crystal: string;
    start: string;
    direction: string;
    dirs: [string, string, string, string];
  };
  builder: {
    eyebrow: string;
    titleA: string;
    titleHi: string;
    lead: string;
    step1: string;
    step2: string;
    step3: string;
    heads: [Hl, Hl, Hl];
    colors: [string, string, string];
    moves: [Hl, Hl, Hl];
    nameLabel: string;
    namePh: string;
    cta: string;
    sentKid: (name: string) => string;
    preview: string;
    specSensor: string;
    specColor: string;
    specMove: string;
    defaultName: string;
    unnamed: string;
  };
  gallery: {
    eyebrow: string;
    title: string;
    lead: string;
    age: (n: number) => string;
    empty: string;
    open: string;
    close: string;
    prev: string;
    next: string;
    student: string;
    ageLabel: string;
    tech: string;
    time: string;
    components: string;
    learned: string;
    how: string;
    ctaKid: string;
    ctaParent: string;
    counter: (i: number, n: number) => string;
    themes: { smart_bin: ProjectInfo; solar_tracker: ProjectInfo; rover: ProjectInfo; smart_home: ProjectInfo };
  };
  booking: {
    eyebrow: string;
    title: string;
    lead: string;
    perks: [Hl, Hl, Hl];
    parent: string;
    parentPh: string;
    phone: string;
    child: string;
    childPh: string;
    age: string;
    agePh: string;
    ageOpt: (n: number) => string;
    format: string;
    formatOnsite: string;
    formatOnline: string;
    interest: string;
    course: string;
    choose: string;
    advice: string;
    interests: Record<string, string>;
    robot: string;
    optional: string;
    robotPh: string;
    removeRobot: string;
    errParent: string;
    errPhone: string;
    errChild: string;
    errAge: string;
    errInterest: string;
    errCourse: string;
    serverError: string;
    submit: string;
    sending: string;
    privacy: string;
    doneTitle: (name: string) => string;
    doneA: (child: string) => string;
    doneB: string;
    demo: string;
    again: string;
    lockHint: string;
  };
  contact: {
    button: string;
    title: string;
    subtitle: string;
    whatsapp: string;
    email: string;
    close: string;
    sectionEyebrow: string;
    sectionTitle: string;
    sectionText: string;
    waMessage: string;
    mailSubject: string;
  };
  lock: { title: string; tape: string };
  cta: {
    seatsLeft: (n: number) => string;
    seatsHint: string;
    trial: string;
    whatsapp: string;
    kidBuild: string;
    kidHint: string;
    exitBadge: string;
    exitTitle: string;
    exitText: string;
    exitPoints: string[];
    exitPrimary: string;
    exitWa: string;
    exitLater: string;
  };
  lessons: {
    eyebrow: string;
    title: string;
    lead: string;
    flow: { time: string; title: string; text: string }[];
    open: string;
    modalTitle: string;
    modalLead: string;
    sampleNote: string;
    goal: string;
    plan: string;
    result: string;
    close: string;
    examples: { tab: string; title: string; goal: string; plan: string[]; result: string }[];
    parentsTitle: string;
    parentsGet: string[];
  };
  faq: { eyebrow: string; title: string; items: { q: string; a: string }[] };
  reviews: {
    eyebrow: string;
    title: string;
    lead: string;
    average: string;
    count: (n: number) => string;
    none: string;
    beFirst: string;
    formTitle: string;
    formLead: string;
    name: string;
    namePh: string;
    child: string;
    childPh: string;
    rating: string;
    star: (n: number) => string;
    comment: string;
    commentPh: string;
    submit: string;
    sending: string;
    thanks: string;
    errName: string;
    errRating: string;
    errComment: string;
    errServer: string;
    showMore: string;
    demo: string;
  };
  footer: { about: string; rights: string; madeBy: string };
  ai: {
    greetingKid: string;
    greetingParent: string;
    chipsKid: { label: string; text: string }[];
    chipsParent: { label: string; text: string }[];
    bubbleTitle: string;
    bubbleKid: string;
    bubbleParent: string;
    closeBubble: string;
    online: string;
    mute: string;
    unmute: string;
    close: string;
    open: string;
    dialog: string;
    placeholder: string;
    message: string;
    send: string;
    typing: string;
    error: string;
    netError: string;
  };
}

const az: Dict = {
  langLabel: "Dil",
  nav: {
    home: "RoboBala — ana səhifə",
    courses: "Kurslar",
    miniLab: "Mini Lab",
    robot: "Robot Yığ",
    gallery: "Qalereya",
    trial: "Sınaq Dərsi",
    roadmap: "İnkişaf Xəritəsi",
    contact: "Bizimlə əlaqə",
    lessons: "Dərslər necə keçir",
    reviews: "Rəylər",
    faq: "Suallar",
    openMenu: "Menyunu aç",
    closeMenu: "Menyunu bağla",
    modeGroup: "Saytın rejimi",
    kid: "Uşaq Rejimi",
    kidShort: "Uşaq",
    parent: "Valideyn Rejimi",
    parentShort: "Valideyn",
    footerNav: "Alt menyu",
  },
  hero: {
    sceneLabel: "RoboBala — robot yığılması",
    robotAria: "RoboBala robotu yığılır",
    kid: {
      eyebrow: "🚀 Missiya başlayır",
      titleA: "Oyuncaq yox, ",
      titleHi: "öz robotunu",
      titleB: " qur!",
      lead: "Blokları düz, düyməni bas — robotun işə düşsün! Mini Lab-da indi sına, sonra öz robotunu dizayn et və onu realda bizimlə yığ.",
      badges: ["🧩 Blok kodlaşdırma", "💡 LED və sensorlar", "🏆 Missiyalar və nişanlar"],
      primary: "Mini Lab-ı sına",
      secondary: "Robotunu dizayn et",
      highlights: [
        { title: "Mini Lab", text: "Arduino lövhəsini blokla proqramla, LED-ləri yandır." },
        { title: "Robot Missiyası", text: "Robotu labirintdən keçir, Enerji Kristalını tap." },
        { title: "Öz robotun", text: "Başını, rəngini, təkərlərini seç — adını qoy!" },
      ],
    },
    parent: {
      eyebrow: "🎓 7–14 yaş üçün STEM proqramı",
      titleA: "Övladınızın ekran vaxtını ",
      titleHi: "real mühəndislik bacarığına",
      titleB: " çevirin",
      lead: "Strukturlaşdırılmış kurikulum, kiçik qruplar və sertifikatlı mentorlar. Hər ay görünən nəticə: işləyən dövrə, hərəkət edən robot, müdafiə olunan layihə.",
      badges: ["👥 Maksimum 6 uşaq", "🛡️ Təhlükəsiz avadanlıq", "📈 Aylıq inkişaf hesabatı"],
      primary: "Pulsuz sınaq dərsi",
      secondary: "Kurslara bax",
      highlights: [
        { title: "Kiçik qruplar", text: "Hər qrupda ən çox 6 uşaq — hər biri diqqətdə." },
        { title: "Təhlükəsizlik", text: "Aşağı gərginlikli, uşaq üçün sertifikatlı dəstlər." },
        { title: "Sertifikatlı mentorlar", text: "Mühəndis və pedaqoq təcrübəli komanda." },
      ],
    },
    steps: ["Arduino qoşulur", "Enerji yığılır", "Skelet qurulur", "Zireh taxılır", "Robot hazırdır!"],
    scrollHint: "Aşağı sürüşdür — robotu qur",
  },
  level: { kidTitle: "Səviyyə 1", kidText: "İlk LED-ini yandır!", parentTitle: "6 ayda", parentText: "şəxsi layihə + sertifikat" },
  roadmap: {
    eyebrow: "İnkişaf Xəritəsi",
    title: "6 ayda nə öyrənəcək?",
    lead: "Hər mərhələnin sonunda görünən, toxunula bilən nəticə var — sadəcə “dərs keçdik” yox, “robot qurduq”.",
    steps: [
      { month: "1-ci Ay", title: "İlk İşıqlı Arduino Dövrəsi", text: "Elektronika əsasları və ilk işləyən kod. Uşaq LED-i öz kodu ilə yandırır." },
      { month: "3-cü Ay", title: "Sensorlu Hərəkətli Robot", text: "Maneələri tanıyan və reaksiya verən robot. Sensorlar, mühərriklər, alqoritmlər." },
      { month: "6-cı Ay", title: "Şəxsi Layihə və Sertifikat", text: "Müstəqil layihənin valideynlər qarşısında müdafiəsi və RoboBala diplomu." },
    ],
  },
  courses: {
    eyebrow: "Kurslar və Online Xidmətlər",
    title: "Hər yaşa və formata uyğun proqram",
    lead: "Bakıda əyani dərslər, evdən canlı online qruplar, fərdi mentorluq və ya evə çatdırılan robot dəsti — seçim sizindir.",
    filterLabel: "Kurs filtri",
    tabAll: "Hamısı",
    tabOnsite: "Əyani Kurslar (Bakı)",
    tabOnline: "Online Xidmətlər",
    online: "Online",
    onsite: "Əyani · Bakı",
    spotsLeft: (n) => `${n} yer qalıb`,
    noSpots: "Yer qalmayıb",
    cta: "Sınaq dərsinə yazıl",
    empty: "Bu bölmədə hazırda kurs yoxdur.",
    lockHint: "Burada kurslar və qiymətlər var — bunu valideynlərin seçir. Valideynini çağır və birlikdə bax! 👀",
  },
  lab: {
    eyebrow: "RoboBala Mini Lab",
    titleA: "Kodla, işə sal, ",
    titleHi: "gör!",
    lead: "Real dərslərdə istifadə etdiyimiz blok-kodlaşdırmanın mini versiyası. Heç nə yükləmək lazım deyil — elə burada sına.",
    tabsLabel: "Mini Lab rejimi",
    tabArduino: "🔌 Arduino Lövhəsi",
    tabMission: "🤖 Robot Missiyası",
    status: "Simulyator onlayndır · səsi açın 🔊",
  },
  arduino: {
    blocks: { green: "Yaşıl LED yandır", red: "Qırmızı LED yandır", beep: "Siqnal səsi çal", servo: "Motoru 90° fırlat", wait: "1 san gözlə" },
    step1: "1. Blok seç",
    step2: "2. Proqram",
    sample: "Nümunə proqram",
    clear: "Hamısını sil",
    empty: "Yuxarıdan blok seç və ya “Nümunə proqram”a bas 👆",
    remove: (l) => `${l} blokunu sil`,
    run: "İşə sal ▶️",
    stop: "Dayandır",
    running: (s) => `Proqram işləyir… addım ${s}`,
    done: "🎉 Əla! Proqramın uğurla işlədi. Bir blok dəyiş və yenidən sına!",
    idle: "Lövhə hazırdır — proqramı qur və “İşə sal” düyməsini bas.",
    rerun: "Yenidən işə sal",
    boardAria: "Arduino UNO lövhəsi, LED-lər, səs siqnalı və servo motor",
  },
  mission: {
    cmds: { forward: "İrəli get", right: "Sağa dön", left: "Sola dön" },
    step1: "1. Əmr seç",
    step2: "2. Marşrut",
    hint: "İpucu",
    hintText: "Robot sağa baxır (narıncı ox). Əvvəl 1 addım irəli, sonra sola dön və yuxarı qalx… Qalanını sən tap! 😉",
    clear: "Hamısını sil",
    empty: "Əmrləri seç — robotun marşrutu burada görünəcək 👆",
    remove: (l) => `${l} əmrini sil`,
    reset: "Sıfırla",
    run: "İşə sal ▶️",
    msgs: {
      idle: "Robotu Enerji Kristalına ⚡ apar. Divarlardan 🧱 qaç!",
      running: "Robot hərəkətdədir…",
      win: "🏆 Missiya tamamlandı! Enerji Kristalı səndədir — sən əsl mühəndissən!",
      bump: "Ups! Robot divara dəydi 🧱 Narahat olma — blokları bir az dəyiş və yenidən sına.",
      short: "Robot dayandı, amma kristala çatmadı. Daha bir neçə blok əlavə et! 💪",
    },
    badgeTitle: "Kristal Ovçusu nişanı!",
    badgeText: (n) => `${n} əmrlə missiyanı tamamladın`,
    wall: "divar",
    crystal: "Enerji Kristalı",
    start: "start",
    direction: "Robotun istiqaməti",
    dirs: ["yuxarı", "sağ", "aşağı", "sol"],
  },
  builder: {
    eyebrow: "🎁 Gizli sürpriz",
    titleA: "Öz mini-robotunu ",
    titleHi: "dizayn et",
    lead: "3 addımda xəyalındakı robotu yarat və ona ad qoy. Bəyəndin? Valideynlərinə göstər — sınaq dərsində onu realda qurmağa başlayaq!",
    step1: "Baş və Sensor",
    step2: "Gövdə Rəngi",
    step3: "Hərəkət Hissəsi",
    heads: [
      { title: "Ultrasəs Göz", text: "Məsafəni ölçür" },
      { title: "Kiber Vizor", text: "Skan edir" },
      { title: "Radar Antenna", text: "Siqnal tutur" },
    ],
    colors: ["Kosmik Göy", "Turbo Narıncı", "Zümrüd Yaşıl"],
    moves: [
      { title: "4x4 Təkərlər", text: "Hər yolda gedir" },
      { title: "Mexaniki Ayaqlar", text: "Pilləkən çıxır" },
      { title: "Turbo Pər", text: "Havada süzür" },
    ],
    nameLabel: "Robotuna ad qoy ✍️",
    namePh: "məsələn: Turbo-X",
    cta: "Bu robotu realda qurmaq istəyirəm!",
    sentKid: (n) => `✓ “${n}” yadda saxlanıldı! Valideynin “Valideyn Rejimi”nə keçəndə onu sınaq anketində görəcək 👨‍👩‍👧`,
    preview: "Canlı önizləmə",
    specSensor: "Sensor",
    specColor: "Rəng",
    specMove: "Hərəkət",
    defaultName: "Mənim Robotum",
    unnamed: "Adsız robot",
  },
  gallery: {
    eyebrow: "Layihə Qalereyası",
    title: "Şagirdlərimizin real layihələri",
    lead: "Hər layihə uşağın öz fikri, öz kodu və öz əlləri ilə yığılıb. Kartı bas — layihənin içinə bax!",
    age: (n) => `${n} yaş`,
    empty: "Tezliklə yeni layihələr burada olacaq.",
    open: "Ətraflı bax",
    close: "Bağla",
    prev: "Əvvəlki layihə",
    next: "Növbəti layihə",
    student: "Şagird",
    ageLabel: "Yaş",
    tech: "Texnologiya",
    time: "Hazırlanma",
    components: "Komponentlər",
    learned: "Nə öyrəndi",
    how: "Necə işləyir",
    ctaKid: "Mini Lab-da özün sına 🎮",
    ctaParent: "Övladınız da belə layihə qura bilər — sınaq dərsi",
    counter: (i, n) => `${i} / ${n}`,
    themes: {
      smart_bin: {
        components: ["Arduino UNO", "HC-SR04 ultrasəs sensoru", "SG90 servo", "3 LED", "Rezistorlar"],
        skills: ["Məsafənin ölçülməsi", "if / else qərarları", "Servo ilə mexanizm"],
        how: ["Sensor əlin məsafəsini ölçür", "Arduino 15 sm-dən yaxın olduqda qərar verir", "Servo qapağı açır, LED-lər doluluğu göstərir"],
        time: "3 həftə",
      },
      solar_tracker: {
        components: ["Arduino UNO", "2 işıq sensoru (LDR)", "SG90 servo", "Mini günəş paneli"],
        skills: ["Analoq sensorlar", "Müqayisə alqoritmi", "Bərpa olunan enerji"],
        how: ["İki sensor işığı ölçür", "Arduino hansı tərəfin daha işıqlı olduğunu müqayisə edir", "Servo paneli günəşə tərəf çevirir"],
        time: "4 həftə",
      },
      rover: {
        components: ["LEGO motorları", "Məsafə sensoru", "4 təkər", "Akkumulyator bloku"],
        skills: ["Mühərrik idarəsi", "Dövrələr (loop)", "Maneədən qaçma"],
        how: ["Maşın irəli hərəkət edir", "Sensor divarı görəndə dayanır", "Yeni təhlükəsiz istiqamət seçib davam edir"],
        time: "2 həftə",
      },
      smart_home: {
        components: ["ESP32 (Wi-Fi)", "Səs sensoru", "Temperatur sensoru", "Rele modulu", "LED lent"],
        skills: ["IoT və Wi-Fi", "Telefonla idarə", "Hadisələrə reaksiya"],
        how: ["Alqış və ya telefon əmri gəlir", "ESP32 əmri tanıyır", "İşıq, istilik və siqnal yandırılır"],
        time: "5 həftə",
      },
    },
  },
  booking: {
    eyebrow: "Pulsuz Sınaq Dərsi",
    title: "İlk dərs bizdən — tamamilə pulsuz",
    lead: "Formu doldurun, mentorumuz 24 saat ərzində zəng edib uşağınıza ən uyğun qrupu və vaxtı birlikdə seçək.",
    perks: [
      { title: "24 saat ərzində zəng", text: "Sizə rahat vaxtı birlikdə seçirik." },
      { title: "60 dəqiqəlik real dərs", text: "Uşaq ilk robotunu elə ilk gün işə salır." },
      { title: "Heç bir öhdəlik yoxdur", text: "Bəyənməsəniz, heç nə ödəmirsiniz." },
    ],
    parent: "Valideynin adı",
    parentPh: "Adınız və soyadınız",
    phone: "Telefon nömrəsi",
    child: "Uşağın adı",
    childPh: "Uşağın adı",
    age: "Uşağın yaşı",
    agePh: "Yaşı seçin",
    ageOpt: (n) => `${n} yaş`,
    format: "Format",
    formatOnsite: "🏫 Əyani (Bakı)",
    formatOnline: "💻 Online",
    interest: "Maraq sahəsi",
    course: "Seçilən kurs / paket",
    choose: "Seçin",
    advice: "Hələ bilmirəm — məsləhət lazımdır",
    interests: {
      "Elektronika və Arduino": "Elektronika və Arduino",
      "Mexanika və Qurmaq": "Mexanika və Qurmaq",
      "Oyun və Kodlaşdırma": "Oyun və Kodlaşdırma",
      "Süni İntellekt": "Süni İntellekt",
    },
    robot: "Dizayn edilmiş robot",
    optional: "(istəyə bağlı)",
    robotPh: "Robot adı",
    removeRobot: "Robotu sil",
    errParent: "Adınızı yazın (ən azı 2 hərf).",
    errPhone: "Nömrəni düzgün yazın, məsələn: +994 50 000 00 00",
    errChild: "Uşağın adını yazın.",
    errAge: "Yaşı seçin.",
    errInterest: "Maraq sahəsini seçin.",
    errCourse: "Kurs və ya paket seçin.",
    serverError: "Müraciət göndərilmədi. İnternet bağlantısını yoxlayıb yenidən cəhd edin.",
    submit: "Pulsuz sınaq dərsinə yazıl",
    sending: "Göndərilir…",
    privacy: "Məlumatlarınız yalnız sizinlə əlaqə üçün istifadə olunur və üçüncü tərəflə paylaşılmır.",
    doneTitle: (n) => `Təşəkkür edirik, ${n}! 🎉`,
    doneA: (c) => `${c} üçün pulsuz sınaq dərsi müraciətiniz qəbul olundu. Mentorumuz 24 saat ərzində`,
    doneB: "nömrəsinə zəng edəcək.",
    demo: "Demo rejimi: məlumat bazası hələ qoşulmadığı üçün müraciət yadda saxlanmadı.",
    again: "Yeni müraciət göndər",
    lockHint: "Bu anketi valideynlər doldurur. Robotunu dizayn etmisənsə, o artıq burada gözləyir — valideyninə göstər! 🤖",
  },
  lessons: {
    eyebrow: "Dərslər necə keçir",
    title: "Bir dərsin içinə baxın",
    lead: "90 dəqiqəlik əyani dərs belə qurulub: az nəzəriyyə, çox praktika və hər dərsin sonunda işləyən nəticə.",
    flow: [
      { time: "0–10 dəq", title: "Salamlaşma və missiya", text: "Mentor günün missiyasını izah edir: bu gün nəyi quracağıq və niyə." },
      { time: "10–25 dəq", title: "Yeni mövzu", text: "Qısa və vizual izah: sensor, dövrə və ya yeni kod bloku." },
      { time: "25–70 dəq", title: "Praktika", text: "Uşaqlar kiçik qrupda öz robotunu yığır və proqramlaşdırır — mentor yanında." },
      { time: "70–85 dəq", title: "Sınaq və təqdimat", text: "Hər uşaq nəticəsini işə salıb qrupa göstərir, səhvləri birlikdə düzəldirik." },
      { time: "85–90 dəq", title: "Valideynə xülasə", text: "Dərsdə nə öyrənildiyi və növbəti addım haqqında qısa məlumat." },
    ],
    open: "Nümunə dərs planlarına bax",
    modalTitle: "Nümunə dərs planları",
    modalLead: "Hər yaş qrupu üçün bir dərsin necə keçdiyinə dair nümunələr.",
    sampleNote: "Nümunə plan — dəqiq mövzular qrupun səviyyəsinə görə dəyişir.",
    goal: "Dərsin məqsədi",
    plan: "Dərsin gedişi",
    result: "Dərsin sonunda",
    close: "Bağla",
    examples: [
      {
        tab: "7–9 yaş",
        title: "Kiçik Mühəndis: “Ağıllı fənər”",
        goal: "Sensorun nə olduğunu oyunla anlamaq və ilk blok proqramı yazmaq.",
        plan: ["LEGO WeDo ilə fənər korpusunu yığmaq", "Hərəkət sensorunu qoşmaq", "“Əl yaxınlaşanda işıq yansın” blok proqramı", "Kim fənəri daha ağıllı edəcək? — mini yarış"],
        result: "Uşaq əl yaxınlaşanda yanan fənəri evə gedəndə valideyninə göstərə bilir.",
      },
      {
        tab: "10–12 yaş",
        title: "Robot Ustası: “Maneədən qaçan robot”",
        goal: "Ultrasəs sensoru ilə məsafəni ölçmək və if / else qərarlarını öyrənmək.",
        plan: ["Arduino UNO və motor sürücüsünü qoşmaq", "HC-SR04 sensoru ilə məsafəni oxumaq", "C++-da “divar yaxındırsa — dön” qaydası", "Labirint testi və kodun yaxşılaşdırılması"],
        result: "Robot divara çatmadan dayanır və yeni istiqamət seçir.",
      },
      {
        tab: "13–14 yaş",
        title: "AI və Kodlaşdırma: “Telefonla idarə olunan işıq”",
        goal: "ESP32 ilə Wi-Fi əlaqəsi qurmaq və Python məntiqi ilə IoT layihəsi etmək.",
        plan: ["ESP32-ni Wi-Fi şəbəkəsinə qoşmaq", "Sadə veb-panel yaratmaq", "Telefondan əmr göndərib LED-i idarə etmək", "Layihəni GitHub portfoliosuna əlavə etmək"],
        result: "Şagird telefonundan otaqdakı işığı yandırıb-söndürə bilir.",
      },
    ],
    parentsTitle: "Valideynlər nə alır",
    parentsGet: ["Maksimum 6 uşaqlıq qrup — hər uşaq diqqətdə", "Aylıq inkişaf hesabatı", "Hər ay layihə təqdimatı", "6 ayın sonunda sertifikat"],
  },
  faq: {
    eyebrow: "Tez-tez verilən suallar",
    title: "Valideynlərin ən çox soruşduqları",
    items: [
      { q: "Uşağımın heç bir təcrübəsi yoxdur. Başlaya bilərmi?", a: "Bəli. Proqramlar yaşa görə qurulub və sıfırdan başlayır — 7–9 yaş üçün “Kiçik Mühəndis” oyunvari LEGO və blok kodlaşdırma ilə başlayır." },
      { q: "Avadanlıq almaq lazımdır?", a: "Əyani kurslarda bütün avadanlıqlar kurs tərəfindən verilir. Online qrup dərslərində fiziki detal lazım deyil — brauzer simulyatorları istifadə olunur. RoboBala Box seçsəniz, dəst evinizə çatdırılır." },
      { q: "Qruplarda neçə uşaq olur?", a: "Əyani qruplarda ən çox 6 uşaq, online qruplarda 4–6 nəfər. İstəsəniz, fərdi 1-ə-1 mentorluq da var." },
      { q: "Dərslər təhlükəsizdirmi?", a: "Aşağı gərginlikli, uşaqlar üçün sertifikatlı dəstlərdən istifadə edirik və bütün praktika mentorun nəzarəti altında keçir." },
      { q: "Övladımın inkişafını necə izləyəcəyəm?", a: "Aylıq inkişaf hesabatı, hər ay layihə təqdimatı və 6 ayın sonunda müstəqil layihənin müdafiəsi ilə sertifikat." },
      { q: "Sınaq dərsi necə keçir?", a: "Sınaq dərsi pulsuzdur və 60 dəqiqə çəkir. Uşaq ilk robotunu elə ilk gün işə salır. Heç bir öhdəlik yoxdur." },
    ],
  },
  reviews: {
    eyebrow: "Valideyn rəyləri",
    title: "Valideynlər nə deyir?",
    lead: "Rəylər birbaşa valideynlər tərəfindən yazılır və reytinq hər yeni rəylə avtomatik yenilənir.",
    average: "orta reytinq",
    count: (n) => `${n} rəy`,
    none: "Hələ rəy yoxdur",
    beFirst: "İlk rəyi siz yazın — digər valideynlərə seçim etməkdə kömək edin!",
    formTitle: "Rəyinizi bildirin",
    formLead: "RoboBala ilə təcrübənizi paylaşın.",
    name: "Adınız",
    namePh: "məs: Nigar",
    child: "Uşağınız (istəyə bağlı)",
    childPh: "məs: Kənan, 9 yaş",
    rating: "Qiymətiniz",
    star: (n) => `${n} ulduz`,
    comment: "Rəyiniz",
    commentPh: "Övladınız nəyi öyrəndi, nə xoşunuza gəldi?",
    submit: "Rəyi göndər",
    sending: "Göndərilir…",
    thanks: "Təşəkkürlər! Rəyiniz dərc olundu və reytinqə əlavə edildi.",
    errName: "Adınızı yazın (ən azı 2 hərf).",
    errRating: "Ulduzlarla qiymət verin.",
    errComment: "Rəy ən azı 10 simvol olmalıdır.",
    errServer: "Rəy göndərilmədi. Bir az sonra yenidən cəhd edin.",
    showMore: "Daha çox göstər",
    demo: "Demo rejimi: məlumat bazası qoşulmadığı üçün rəy yadda saxlanmadı.",
  },
  contact: {
    button: "Bizimlə əlaqə",
    title: "Bizimlə əlaqə",
    subtitle: "Sizə necə rahatdır? Adətən bir neçə saat ərzində cavab veririk.",
    whatsapp: "WhatsApp-da yaz",
    email: "E-poçt göndər",
    close: "Bağla",
    sectionEyebrow: "📞 Bizimlə əlaqə",
    sectionTitle: "Sualınız var? Yazın, kömək edək!",
    sectionText: "Kurslar, qrup vaxtları və ya RoboBala Box haqqında soruşun — WhatsApp-da və ya e-poçtla.",
    waMessage: "Salam! RoboBala haqqında məlumat almaq istəyirəm.",
    mailSubject: "RoboBala — sual",
  },
  lock: { title: "Gizli zona! 🕵️", tape: "⚠ YALNIZ VALİDEYNLƏR ÜÇÜN ⚠ GİRİŞ QADAĞANDIR ⚠ GİZLİ ZONA " },
  cta: {
    seatsLeft: (n) => `Bu ay cəmi ${n} boş yer qalıb`,
    seatsHint: "Qruplar ən çox 6 uşaqdan ibarətdir",
    trial: "Pulsuz sınaq dərsi",
    whatsapp: "WhatsApp",
    kidBuild: "Öz robotunu yarat",
    kidHint: "3 addım · 1 dəqiqə",
    exitBadge: "Gedirsiniz?",
    exitTitle: "İlk dərs bizdən — tamamilə pulsuz",
    exitText: "60 dəqiqəlik sınaq dərsində övladınız ilk robotunu elə ilk gün işə salacaq.",
    exitPoints: ["Heç bir öhdəlik yoxdur", "Mentor 24 saat ərzində zəng edir", "Qrupda ən çox 6 uşaq"],
    exitPrimary: "Pulsuz yer tut",
    exitWa: "WhatsApp-da soruş",
    exitLater: "Sonra baxaram",
  },
  footer: {
    about: "Bakıda 7–14 yaşlı uşaqlar üçün robototexnika, Arduino, kodlaşdırma və süni intellekt akademiyası. Əyani və online.",
    rights: "Bütün hüquqlar qorunur.",
    madeBy: "Cortex tərəfindən hazırlanıb",
  },
  ai: {
    greetingKid: "Salam, gələcəyin mühəndisi! Mən AI Bala-yam 🤖 Robotlar, Arduino və ya Mini Lab haqqında nə istəsən soruş!",
    greetingParent: "Salam! Mən AI Bala-yam 🤖 Kurslar, qiymətlər, online dərslər və ya sınaq dərsi haqqında nə istəsən soruşun!",
    chipsKid: [
      { label: "🤖 Robot necə işləyir?", text: "Robot necə işləyir?" },
      { label: "🔌 Arduino nədir?", text: "Arduino nədir?" },
      { label: "🎮 Mini Lab", text: "Mini Lab-da necə oynayım?" },
      { label: "🛠️ Robot dizaynı", text: "Öz robotumu necə dizayn edim?" },
    ],
    chipsParent: [
      { label: "💰 Qiymətlər", text: "Kursların qiymətləri nə qədərdir?" },
      { label: "🌐 Online xidmətlər", text: "Online xidmətləriniz hansılardır?" },
      { label: "🎯 Yaşa görə kurs tap", text: "Yaşa görə kurs tapmaq istəyirəm" },
      { label: "📅 Sınaq dərsi", text: "Pulsuz sınaq dərsinə necə yazılım?" },
    ],
    bubbleTitle: "Salam! 👋 Mən AI Bala-yam.",
    bubbleKid: "Robotlar haqqında sualın var? Soruş!",
    bubbleParent: "Kurs seçməkdə və ya qiymətlərdə kömək edim?",
    closeBubble: "Bildirişi bağla",
    online: "Onlayn · məlumatlar canlı yenilənir",
    mute: "Bildiriş səsini söndür",
    unmute: "Bildiriş səsini aç",
    close: "Çatı bağla",
    open: "AI Bala ilə danış",
    dialog: "AI Bala çat köməkçisi",
    placeholder: "Sualını yaz…",
    message: "Mesaj",
    send: "Göndər",
    typing: "AI Bala yazır",
    error: "Bir anlıq çaşdım 🙈 Yenidən soruşa bilərsən?",
    netError: "İnternet bağlantısında problem var kimi görünür 📶 Bir az sonra yenidən yoxla.",
  },
};

const ru: Dict = {
  langLabel: "Язык",
  nav: {
    home: "RoboBala — главная",
    courses: "Курсы",
    miniLab: "Мини-лаб",
    robot: "Собери робота",
    gallery: "Галерея",
    trial: "Пробный урок",
    roadmap: "Карта развития",
    contact: "Связаться с нами",
    lessons: "Как проходят уроки",
    reviews: "Отзывы",
    faq: "Вопросы",
    openMenu: "Открыть меню",
    closeMenu: "Закрыть меню",
    modeGroup: "Режим сайта",
    kid: "Детский режим",
    kidShort: "Ребёнок",
    parent: "Режим родителя",
    parentShort: "Родитель",
    footerNav: "Нижнее меню",
  },
  hero: {
    sceneLabel: "RoboBala — сборка робота",
    robotAria: "Робот RoboBala собирается",
    kid: {
      eyebrow: "🚀 Миссия начинается",
      titleA: "Не игрушку, а ",
      titleHi: "своего робота",
      titleB: " — собери!",
      lead: "Собери блоки, нажми кнопку — и робот оживёт! Попробуй в Мини-лабе, потом придумай своего робота и собери его вместе с нами по-настоящему.",
      badges: ["🧩 Блочное программирование", "💡 Светодиоды и датчики", "🏆 Миссии и награды"],
      primary: "Попробовать Мини-лаб",
      secondary: "Придумать робота",
      highlights: [
        { title: "Мини-лаб", text: "Программируй плату Arduino блоками, зажигай светодиоды." },
        { title: "Миссия робота", text: "Проведи робота через лабиринт к Кристаллу энергии." },
        { title: "Свой робот", text: "Выбери голову, цвет и колёса — и дай ему имя!" },
      ],
    },
    parent: {
      eyebrow: "🎓 STEM-программа для 7–14 лет",
      titleA: "Превратите экранное время ребёнка в ",
      titleHi: "настоящие инженерные навыки",
      titleB: "",
      lead: "Структурированная программа, маленькие группы и сертифицированные наставники. Результат виден каждый месяц: рабочая схема, движущийся робот, защищённый проект.",
      badges: ["👥 Не больше 6 детей", "🛡️ Безопасное оборудование", "📈 Ежемесячный отчёт"],
      primary: "Бесплатный пробный урок",
      secondary: "Смотреть курсы",
      highlights: [
        { title: "Маленькие группы", text: "Не больше 6 детей в группе — внимание каждому." },
        { title: "Безопасность", text: "Низковольтные наборы, сертифицированные для детей." },
        { title: "Сертифицированные наставники", text: "Команда инженеров и педагогов." },
      ],
    },
    steps: ["Подключаем Arduino", "Заряжаемся", "Строим скелет", "Надеваем броню", "Робот готов!"],
    scrollHint: "Листай вниз — собери робота",
  },
  level: { kidTitle: "Уровень 1", kidText: "Зажги первый светодиод!", parentTitle: "За 6 месяцев", parentText: "свой проект + сертификат" },
  roadmap: {
    eyebrow: "Карта развития",
    title: "Чему ребёнок научится за 6 месяцев?",
    lead: "В конце каждого этапа есть видимый результат — не просто «прошли урок», а «собрали робота».",
    steps: [
      { month: "1-й месяц", title: "Первая светящаяся схема на Arduino", text: "Основы электроники и первый рабочий код. Ребёнок сам зажигает светодиод своим кодом." },
      { month: "3-й месяц", title: "Движущийся робот с датчиками", text: "Робот, который видит препятствия и реагирует на них. Датчики, моторы, алгоритмы." },
      { month: "6-й месяц", title: "Свой проект и сертификат", text: "Защита самостоятельного проекта перед родителями и диплом RoboBala." },
    ],
  },
  courses: {
    eyebrow: "Курсы и онлайн-услуги",
    title: "Программа для любого возраста и формата",
    lead: "Очные занятия в Баку, живые онлайн-группы из дома, индивидуальный наставник или набор-робот с доставкой — выбор за вами.",
    filterLabel: "Фильтр курсов",
    tabAll: "Все",
    tabOnsite: "Очные курсы (Баку)",
    tabOnline: "Онлайн-услуги",
    online: "Онлайн",
    onsite: "Очно · Баку",
    spotsLeft: (n) => `Осталось мест: ${n}`,
    noSpots: "Мест нет",
    cta: "Записаться на пробный урок",
    empty: "В этом разделе пока нет курсов.",
    lockHint: "Здесь курсы и цены — их выбирают родители. Позови маму или папу и посмотрите вместе! 👀",
  },
  lab: {
    eyebrow: "RoboBala Мини-лаб",
    titleA: "Программируй, запускай, ",
    titleHi: "смотри!",
    lead: "Мини-версия блочного программирования, которое мы используем на настоящих уроках. Ничего не нужно скачивать — пробуй прямо здесь.",
    tabsLabel: "Режим Мини-лаба",
    tabArduino: "🔌 Плата Arduino",
    tabMission: "🤖 Миссия робота",
    status: "Симулятор онлайн · включите звук 🔊",
  },
  arduino: {
    blocks: { green: "Зажечь зелёный LED", red: "Зажечь красный LED", beep: "Сыграть сигнал", servo: "Повернуть мотор на 90°", wait: "Ждать 1 сек" },
    step1: "1. Выбери блок",
    step2: "2. Программа",
    sample: "Пример программы",
    clear: "Удалить всё",
    empty: "Выбери блок сверху или нажми «Пример программы» 👆",
    remove: (l) => `Удалить блок «${l}»`,
    run: "Запустить ▶️",
    stop: "Стоп",
    running: (s) => `Программа работает… шаг ${s}`,
    done: "🎉 Отлично! Программа сработала. Поменяй блок и попробуй ещё раз!",
    idle: "Плата готова — собери программу и нажми «Запустить».",
    rerun: "Запустить снова",
    boardAria: "Плата Arduino UNO, светодиоды, зуммер и серво-мотор",
  },
  mission: {
    cmds: { forward: "Вперёд", right: "Направо", left: "Налево" },
    step1: "1. Выбери команду",
    step2: "2. Маршрут",
    hint: "Подсказка",
    hintText: "Робот смотрит вправо (оранжевая стрелка). Сначала 1 шаг вперёд, потом налево и вверх… Остальное найди сам! 😉",
    clear: "Удалить всё",
    empty: "Выбирай команды — здесь появится маршрут робота 👆",
    remove: (l) => `Удалить команду «${l}»`,
    reset: "Сбросить",
    run: "Запустить ▶️",
    msgs: {
      idle: "Доведи робота до Кристалла энергии ⚡ Обходи стены 🧱!",
      running: "Робот в пути…",
      win: "🏆 Миссия выполнена! Кристалл энергии твой — ты настоящий инженер!",
      bump: "Ой! Робот врезался в стену 🧱 Ничего страшного — поменяй блоки и попробуй снова.",
      short: "Робот остановился, но не дошёл до кристалла. Добавь ещё несколько команд! 💪",
    },
    badgeTitle: "Значок «Охотник за кристаллами»!",
    badgeText: (n) => `Миссия пройдена за ${n} команд`,
    wall: "стена",
    crystal: "Кристалл энергии",
    start: "старт",
    direction: "Направление робота",
    dirs: ["вверх", "вправо", "вниз", "влево"],
  },
  builder: {
    eyebrow: "🎁 Секретный сюрприз",
    titleA: "Придумай своего ",
    titleHi: "мини-робота",
    lead: "Создай робота мечты за 3 шага и дай ему имя. Нравится? Начнём собирать его по-настоящему на пробном уроке!",
    step1: "Голова и датчик",
    step2: "Цвет корпуса",
    step3: "Чем двигается",
    heads: [
      { title: "Ультразвуковой глаз", text: "Измеряет расстояние" },
      { title: "Кибер-визор", text: "Сканирует" },
      { title: "Радар-антенна", text: "Ловит сигнал" },
    ],
    colors: ["Космический синий", "Турбо-оранжевый", "Изумрудный"],
    moves: [
      { title: "Колёса 4x4", text: "Едет по любой дороге" },
      { title: "Механические ноги", text: "Шагает по ступенькам" },
      { title: "Турбо-винт", text: "Парит в воздухе" },
    ],
    nameLabel: "Дай роботу имя ✍️",
    namePh: "например: Турбо-X",
    cta: "Хочу собрать этого робота по-настоящему!",
    sentKid: (n) => `✓ «${n}» сохранён! Родители увидят его в анкете, когда включат «Режим родителя» 👨‍👩‍👧`,
    preview: "Живой предпросмотр",
    specSensor: "Датчик",
    specColor: "Цвет",
    specMove: "Движение",
    defaultName: "Мой робот",
    unnamed: "Робот без имени",
  },
  gallery: {
    eyebrow: "Галерея проектов",
    title: "Настоящие проекты наших учеников",
    lead: "Каждый проект — это идея, код и руки самого ребёнка. Нажми на карточку и загляни внутрь проекта!",
    age: (n) => `${n} лет`,
    empty: "Скоро здесь появятся новые проекты.",
    open: "Подробнее",
    close: "Закрыть",
    prev: "Предыдущий проект",
    next: "Следующий проект",
    student: "Ученик",
    ageLabel: "Возраст",
    tech: "Технологии",
    time: "Сделан за",
    components: "Компоненты",
    learned: "Чему научился",
    how: "Как это работает",
    ctaKid: "Попробуй сам в Мини-лабе 🎮",
    ctaParent: "Ваш ребёнок тоже может собрать такой проект — пробный урок",
    counter: (i, n) => `${i} из ${n}`,
    themes: {
      smart_bin: {
        components: ["Arduino UNO", "Ультразвуковой датчик HC-SR04", "Серво SG90", "3 светодиода", "Резисторы"],
        skills: ["Измерение расстояния", "Условия if / else", "Механизм на серво"],
        how: ["Датчик измеряет расстояние до руки", "Arduino решает, ближе ли рука 15 см", "Серво открывает крышку, светодиоды показывают заполненность"],
        time: "3 недели",
      },
      solar_tracker: {
        components: ["Arduino UNO", "2 датчика света (LDR)", "Серво SG90", "Мини-солнечная панель"],
        skills: ["Аналоговые датчики", "Алгоритм сравнения", "Возобновляемая энергия"],
        how: ["Два датчика измеряют свет", "Arduino сравнивает, с какой стороны светлее", "Серво поворачивает панель к солнцу"],
        time: "4 недели",
      },
      rover: {
        components: ["Моторы LEGO", "Датчик расстояния", "4 колеса", "Блок аккумуляторов"],
        skills: ["Управление моторами", "Циклы (loop)", "Объезд препятствий"],
        how: ["Машина едет вперёд", "Датчик видит стену — машина останавливается", "Выбирает новое безопасное направление и едет дальше"],
        time: "2 недели",
      },
      smart_home: {
        components: ["ESP32 (Wi-Fi)", "Датчик звука", "Датчик температуры", "Модуль реле", "LED-лента"],
        skills: ["IoT и Wi-Fi", "Управление с телефона", "Реакция на события"],
        how: ["Хлопок или команда с телефона", "ESP32 распознаёт команду", "Включаются свет, обогрев или сигнализация"],
        time: "5 недель",
      },
    },
  },
  booking: {
    eyebrow: "Бесплатный пробный урок",
    title: "Первый урок — от нас и полностью бесплатно",
    lead: "Заполните форму — наставник позвонит в течение 24 часов, и вместе подберём ребёнку группу и удобное время.",
    perks: [
      { title: "Звонок в течение 24 часов", text: "Вместе подберём удобное время." },
      { title: "Настоящий урок 60 минут", text: "Ребёнок запускает первого робота уже в первый день." },
      { title: "Никаких обязательств", text: "Не понравится — ничего не платите." },
    ],
    parent: "Имя родителя",
    parentPh: "Ваше имя и фамилия",
    phone: "Номер телефона",
    child: "Имя ребёнка",
    childPh: "Имя ребёнка",
    age: "Возраст ребёнка",
    agePh: "Выберите возраст",
    ageOpt: (n) => `${n} лет`,
    format: "Формат",
    formatOnsite: "🏫 Очно (Баку)",
    formatOnline: "💻 Онлайн",
    interest: "Что интересно",
    course: "Курс / пакет",
    choose: "Выберите",
    advice: "Пока не знаю — нужна консультация",
    interests: {
      "Elektronika və Arduino": "Электроника и Arduino",
      "Mexanika və Qurmaq": "Механика и сборка",
      "Oyun və Kodlaşdırma": "Игры и программирование",
      "Süni İntellekt": "Искусственный интеллект",
    },
    robot: "Придуманный робот",
    optional: "(необязательно)",
    robotPh: "Имя робота",
    removeRobot: "Убрать робота",
    errParent: "Укажите имя (не меньше 2 букв).",
    errPhone: "Укажите номер правильно, например: +994 50 000 00 00",
    errChild: "Укажите имя ребёнка.",
    errAge: "Выберите возраст.",
    errInterest: "Выберите интерес.",
    errCourse: "Выберите курс или пакет.",
    serverError: "Заявка не отправилась. Проверьте интернет и попробуйте ещё раз.",
    submit: "Записаться на бесплатный урок",
    sending: "Отправляем…",
    privacy: "Ваши данные используются только для связи с вами и не передаются третьим лицам.",
    doneTitle: (n) => `Спасибо, ${n}! 🎉`,
    doneA: (c) => `Заявка на пробный урок для ${c} принята. Наставник в течение 24 часов позвонит на номер`,
    doneB: ".",
    demo: "Демо-режим: база данных ещё не подключена, поэтому заявка не сохранена.",
    again: "Отправить ещё одну заявку",
    lockHint: "Эту анкету заполняют родители. Если ты придумал робота, он уже ждёт здесь — покажи маме или папе! 🤖",
  },
  lessons: {
    eyebrow: "Как проходят уроки",
    title: "Загляните внутрь урока",
    lead: "Так устроено очное занятие на 90 минут: немного теории, много практики и рабочий результат в конце каждого урока.",
    flow: [
      { time: "0–10 мин", title: "Приветствие и миссия", text: "Наставник объясняет миссию дня: что строим сегодня и зачем." },
      { time: "10–25 мин", title: "Новая тема", text: "Короткое наглядное объяснение: датчик, схема или новый блок кода." },
      { time: "25–70 мин", title: "Практика", text: "Дети в маленькой группе собирают и программируют своего робота — рядом наставник." },
      { time: "70–85 мин", title: "Тест и презентация", text: "Каждый запускает результат и показывает группе, ошибки исправляем вместе." },
      { time: "85–90 мин", title: "Итог для родителя", text: "Коротко о том, что изучили на уроке, и о следующем шаге." },
    ],
    open: "Посмотреть примеры планов уроков",
    modalTitle: "Примеры планов уроков",
    modalLead: "Как проходит один урок в каждой возрастной группе.",
    sampleNote: "Пример плана — точные темы зависят от уровня группы.",
    goal: "Цель урока",
    plan: "Ход урока",
    result: "В конце урока",
    close: "Закрыть",
    examples: [
      {
        tab: "7–9 лет",
        title: "Юный инженер: «Умный фонарик»",
        goal: "Понять через игру, что такое датчик, и написать первую блочную программу.",
        plan: ["Собрать корпус фонарика из LEGO WeDo", "Подключить датчик движения", "Блочная программа «свет включается, когда подносишь руку»", "Мини-соревнование: чей фонарик умнее?"],
        result: "Ребёнок может показать родителям фонарик, который загорается от приближения руки.",
      },
      {
        tab: "10–12 лет",
        title: "Мастер роботов: «Робот, объезжающий препятствия»",
        goal: "Измерять расстояние ультразвуковым датчиком и освоить условия if / else.",
        plan: ["Подключить Arduino UNO и драйвер моторов", "Считать расстояние датчиком HC-SR04", "Правило на C++: «если стена близко — повернуть»", "Тест в лабиринте и улучшение кода"],
        result: "Робот останавливается перед стеной и выбирает новое направление.",
      },
      {
        tab: "13–14 лет",
        title: "ИИ и программирование: «Свет, управляемый с телефона»",
        goal: "Настроить Wi-Fi на ESP32 и сделать IoT-проект с логикой на Python.",
        plan: ["Подключить ESP32 к Wi-Fi", "Сделать простую веб-панель", "Управлять светодиодом командой с телефона", "Добавить проект в портфолио на GitHub"],
        result: "Ученик включает и выключает свет в комнате со своего телефона.",
      },
    ],
    parentsTitle: "Что получают родители",
    parentsGet: ["Группа не больше 6 детей — внимание каждому", "Ежемесячный отчёт о прогрессе", "Презентация проекта каждый месяц", "Сертификат через 6 месяцев"],
  },
  faq: {
    eyebrow: "Частые вопросы",
    title: "О чём чаще всего спрашивают родители",
    items: [
      { q: "У ребёнка нет никакого опыта. Можно начать?", a: "Да. Программы построены по возрасту и начинаются с нуля — для 7–9 лет «Юный инженер» стартует с игрового LEGO и блочного программирования." },
      { q: "Нужно ли покупать оборудование?", a: "На очных курсах всё оборудование даёт курс. В онлайн-группах детали не нужны — используются браузерные симуляторы. Если выберете RoboBala Box, набор привезут домой." },
      { q: "Сколько детей в группе?", a: "В очных группах не больше 6 детей, в онлайн-группах 4–6. Есть и индивидуальные занятия 1-на-1." },
      { q: "Это безопасно?", a: "Мы используем низковольтные наборы, сертифицированные для детей, и вся практика проходит под присмотром наставника." },
      { q: "Как я буду следить за прогрессом?", a: "Ежемесячный отчёт, презентация проекта каждый месяц и защита собственного проекта с сертификатом через 6 месяцев." },
      { q: "Как проходит пробный урок?", a: "Пробный урок бесплатный и длится 60 минут. Ребёнок запускает первого робота уже в первый день. Никаких обязательств." },
    ],
  },
  reviews: {
    eyebrow: "Отзывы родителей",
    title: "Что говорят родители?",
    lead: "Отзывы пишут сами родители, а рейтинг автоматически обновляется с каждым новым отзывом.",
    average: "средний рейтинг",
    count: (n) => `Отзывов: ${n}`,
    none: "Пока нет отзывов",
    beFirst: "Напишите первый отзыв — помогите другим родителям сделать выбор!",
    formTitle: "Оставьте отзыв",
    formLead: "Поделитесь опытом с RoboBala.",
    name: "Ваше имя",
    namePh: "например: Нигяр",
    child: "Ваш ребёнок (необязательно)",
    childPh: "например: Кянан, 9 лет",
    rating: "Ваша оценка",
    star: (n) => `${n} из 5`,
    comment: "Ваш отзыв",
    commentPh: "Чему научился ребёнок, что вам понравилось?",
    submit: "Отправить отзыв",
    sending: "Отправляем…",
    thanks: "Спасибо! Ваш отзыв опубликован и учтён в рейтинге.",
    errName: "Укажите имя (не меньше 2 букв).",
    errRating: "Поставьте оценку звёздами.",
    errComment: "Отзыв должен быть не короче 10 символов.",
    errServer: "Отзыв не отправился. Попробуйте чуть позже.",
    showMore: "Показать ещё",
    demo: "Демо-режим: база данных не подключена, отзыв не сохранён.",
  },
  contact: {
    button: "Связаться с нами",
    title: "Связаться с нами",
    subtitle: "Как вам удобнее? Обычно отвечаем в течение нескольких часов.",
    whatsapp: "Написать в WhatsApp",
    email: "Написать на почту",
    close: "Закрыть",
    sectionEyebrow: "📞 Связаться с нами",
    sectionTitle: "Есть вопросы? Напишите — поможем!",
    sectionText: "Спросите о курсах, расписании групп или RoboBala Box — в WhatsApp или по почте.",
    waMessage: "Здравствуйте! Хочу узнать подробнее о RoboBala.",
    mailSubject: "RoboBala — вопрос",
  },
  lock: { title: "Секретная зона! 🕵️", tape: "⚠ ТОЛЬКО ДЛЯ РОДИТЕЛЕЙ ⚠ ВХОД ВОСПРЕЩЁН ⚠ СЕКРЕТНАЯ ЗОНА " },
  cta: {
    seatsLeft: (n) => `В этом месяце осталось всего ${n} мест`,
    seatsHint: "В группе не больше 6 детей",
    trial: "Бесплатный пробный урок",
    whatsapp: "WhatsApp",
    kidBuild: "Создай своего робота",
    kidHint: "3 шага · 1 минута",
    exitBadge: "Уже уходите?",
    exitTitle: "Первый урок — полностью бесплатно",
    exitText: "За 60 минут пробного урока ваш ребёнок запустит своего первого робота в первый же день.",
    exitPoints: ["Никаких обязательств", "Ментор позвонит в течение 24 часов", "В группе не больше 6 детей"],
    exitPrimary: "Занять бесплатное место",
    exitWa: "Спросить в WhatsApp",
    exitLater: "Посмотрю позже",
  },
  footer: {
    about: "Академия робототехники, Arduino, программирования и искусственного интеллекта для детей 7–14 лет в Баку. Очно и онлайн.",
    rights: "Все права защищены.",
    madeBy: "Сделано в Cortex",
  },
  ai: {
    greetingKid: "Привет, будущий инженер! Я AI Bala 🤖 Спрашивай что угодно про роботов, Arduino или Мини-лаб!",
    greetingParent: "Здравствуйте! Я AI Bala 🤖 Спрашивайте о курсах, ценах, онлайн-уроках или пробном занятии!",
    chipsKid: [
      { label: "🤖 Как работает робот?", text: "Как работает робот?" },
      { label: "🔌 Что такое Arduino?", text: "Что такое Arduino?" },
      { label: "🎮 Мини-лаб", text: "Как играть в Мини-лабе?" },
      { label: "🛠️ Свой робот", text: "Как придумать своего робота?" },
    ],
    chipsParent: [
      { label: "💰 Цены", text: "Сколько стоят курсы?" },
      { label: "🌐 Онлайн-услуги", text: "Какие у вас онлайн-услуги?" },
      { label: "🎯 Курс по возрасту", text: "Хочу подобрать курс по возрасту" },
      { label: "📅 Пробный урок", text: "Как записаться на бесплатный пробный урок?" },
    ],
    bubbleTitle: "Привет! 👋 Я AI Bala.",
    bubbleKid: "Есть вопрос про роботов? Спрашивай!",
    bubbleParent: "Помочь выбрать курс или узнать цены?",
    closeBubble: "Закрыть подсказку",
    online: "Онлайн · данные обновляются вживую",
    mute: "Выключить звук уведомлений",
    unmute: "Включить звук уведомлений",
    close: "Закрыть чат",
    open: "Поговорить с AI Bala",
    dialog: "Чат-помощник AI Bala",
    placeholder: "Напиши вопрос…",
    message: "Сообщение",
    send: "Отправить",
    typing: "AI Bala печатает",
    error: "Я на секунду запутался 🙈 Спросишь ещё раз?",
    netError: "Похоже, проблемы с интернетом 📶 Попробуй чуть позже.",
  },
};

const en: Dict = {
  langLabel: "Language",
  nav: {
    home: "RoboBala — home",
    courses: "Courses",
    miniLab: "Mini Lab",
    robot: "Build a Robot",
    gallery: "Gallery",
    trial: "Trial Lesson",
    roadmap: "Learning Path",
    contact: "Contact us",
    lessons: "How lessons work",
    reviews: "Reviews",
    faq: "FAQ",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    modeGroup: "Site mode",
    kid: "Kid Mode",
    kidShort: "Kid",
    parent: "Parent Mode",
    parentShort: "Parent",
    footerNav: "Footer menu",
  },
  hero: {
    sceneLabel: "RoboBala — robot assembly",
    robotAria: "The RoboBala robot is being assembled",
    kid: {
      eyebrow: "🚀 Mission starting",
      titleA: "Not a toy — build ",
      titleHi: "your own robot",
      titleB: "!",
      lead: "Snap the blocks, press the button — and your robot comes alive! Try it in the Mini Lab, then design your own robot and build it for real with us.",
      badges: ["🧩 Block coding", "💡 LEDs and sensors", "🏆 Missions and badges"],
      primary: "Try the Mini Lab",
      secondary: "Design your robot",
      highlights: [
        { title: "Mini Lab", text: "Program an Arduino board with blocks and light up LEDs." },
        { title: "Robot Mission", text: "Guide the robot through the maze to the Energy Crystal." },
        { title: "Your own robot", text: "Pick the head, colour and wheels — and name it!" },
      ],
    },
    parent: {
      eyebrow: "🎓 STEM programme for ages 7–14",
      titleA: "Turn your child's screen time into ",
      titleHi: "real engineering skills",
      titleB: "",
      lead: "A structured curriculum, small groups and certified mentors. Visible results every month: a working circuit, a moving robot, a defended project.",
      badges: ["👥 Max 6 kids per group", "🛡️ Safe equipment", "📈 Monthly progress report"],
      primary: "Free trial lesson",
      secondary: "See courses",
      highlights: [
        { title: "Small groups", text: "At most 6 kids per group — everyone gets attention." },
        { title: "Safety", text: "Low-voltage kits certified for children." },
        { title: "Certified mentors", text: "A team of engineers and teachers." },
      ],
    },
    steps: ["Connecting Arduino", "Charging up", "Building skeleton", "Adding armour", "Robot ready!"],
    scrollHint: "Scroll down — build the robot",
  },
  level: { kidTitle: "Level 1", kidText: "Light your first LED!", parentTitle: "In 6 months", parentText: "own project + certificate" },
  roadmap: {
    eyebrow: "Learning Path",
    title: "What will they learn in 6 months?",
    lead: "Every stage ends with a visible, hands-on result — not just “we had a lesson”, but “we built a robot”.",
    steps: [
      { month: "Month 1", title: "First glowing Arduino circuit", text: "Electronics basics and the first working code. Your child lights an LED with their own code." },
      { month: "Month 3", title: "A moving robot with sensors", text: "A robot that detects obstacles and reacts. Sensors, motors, algorithms." },
      { month: "Month 6", title: "Own project and certificate", text: "Presenting an independent project to parents and a RoboBala diploma." },
    ],
  },
  courses: {
    eyebrow: "Courses & Online Services",
    title: "A programme for every age and format",
    lead: "In-person classes in Baku, live online groups from home, 1-to-1 mentoring or a robot kit delivered to your door — your choice.",
    filterLabel: "Course filter",
    tabAll: "All",
    tabOnsite: "In-person (Baku)",
    tabOnline: "Online services",
    online: "Online",
    onsite: "In person · Baku",
    spotsLeft: (n) => `${n} ${n === 1 ? "spot" : "spots"} left`,
    noSpots: "Fully booked",
    cta: "Book a trial lesson",
    empty: "No courses in this section yet.",
    lockHint: "Courses and prices live here — your parents choose these. Call your mum or dad and look together! 👀",
  },
  lab: {
    eyebrow: "RoboBala Mini Lab",
    titleA: "Code it, run it, ",
    titleHi: "see it!",
    lead: "A mini version of the block coding we use in real lessons. Nothing to install — try it right here.",
    tabsLabel: "Mini Lab mode",
    tabArduino: "🔌 Arduino Board",
    tabMission: "🤖 Robot Mission",
    status: "Simulator online · turn your sound on 🔊",
  },
  arduino: {
    blocks: { green: "Turn on green LED", red: "Turn on red LED", beep: "Play a beep", servo: "Turn motor 90°", wait: "Wait 1 sec" },
    step1: "1. Pick a block",
    step2: "2. Program",
    sample: "Sample program",
    clear: "Clear all",
    empty: "Pick a block above or press “Sample program” 👆",
    remove: (l) => `Remove “${l}” block`,
    run: "Run ▶️",
    stop: "Stop",
    running: (s) => `Program running… step ${s}`,
    done: "🎉 Great! Your program worked. Change a block and try again!",
    idle: "The board is ready — build a program and press “Run”.",
    rerun: "Run again",
    boardAria: "Arduino UNO board, LEDs, buzzer and servo motor",
  },
  mission: {
    cmds: { forward: "Move forward", right: "Turn right", left: "Turn left" },
    step1: "1. Pick a command",
    step2: "2. Route",
    hint: "Hint",
    hintText: "The robot faces right (orange arrow). First 1 step forward, then turn left and go up… Find the rest yourself! 😉",
    clear: "Clear all",
    empty: "Pick commands — the robot's route will appear here 👆",
    remove: (l) => `Remove “${l}” command`,
    reset: "Reset",
    run: "Run ▶️",
    msgs: {
      idle: "Take the robot to the Energy Crystal ⚡ Avoid the walls 🧱!",
      running: "The robot is moving…",
      win: "🏆 Mission complete! The Energy Crystal is yours — you're a real engineer!",
      bump: "Oops! The robot hit a wall 🧱 No worries — tweak your blocks and try again.",
      short: "The robot stopped before the crystal. Add a few more commands! 💪",
    },
    badgeTitle: "Crystal Hunter badge!",
    badgeText: (n) => `You completed the mission in ${n} commands`,
    wall: "wall",
    crystal: "Energy Crystal",
    start: "start",
    direction: "Robot direction",
    dirs: ["up", "right", "down", "left"],
  },
  builder: {
    eyebrow: "🎁 Secret surprise",
    titleA: "Design your own ",
    titleHi: "mini robot",
    lead: "Create your dream robot in 3 steps and give it a name. Like it? Let's start building it for real at a trial lesson!",
    step1: "Head & sensor",
    step2: "Body colour",
    step3: "Movement",
    heads: [
      { title: "Ultrasonic Eye", text: "Measures distance" },
      { title: "Cyber Visor", text: "Scans around" },
      { title: "Radar Antenna", text: "Catches signals" },
    ],
    colors: ["Space Blue", "Turbo Orange", "Emerald Green"],
    moves: [
      { title: "4x4 Wheels", text: "Goes anywhere" },
      { title: "Mechanical Legs", text: "Climbs stairs" },
      { title: "Turbo Propeller", text: "Hovers in the air" },
    ],
    nameLabel: "Name your robot ✍️",
    namePh: "e.g. Turbo-X",
    cta: "I want to build this robot for real!",
    sentKid: (n) => `✓ “${n}” is saved! Your parents will see it in the trial form when they switch to Parent Mode 👨‍👩‍👧`,
    preview: "Live preview",
    specSensor: "Sensor",
    specColor: "Colour",
    specMove: "Movement",
    defaultName: "My Robot",
    unnamed: "Nameless robot",
  },
  gallery: {
    eyebrow: "Project Gallery",
    title: "Real projects by our students",
    lead: "Every project is the child's own idea, code and hands. Tap a card to look inside the project!",
    age: (n) => `age ${n}`,
    empty: "New projects are coming soon.",
    open: "View details",
    close: "Close",
    prev: "Previous project",
    next: "Next project",
    student: "Student",
    ageLabel: "Age",
    tech: "Technology",
    time: "Built in",
    components: "Components",
    learned: "What they learned",
    how: "How it works",
    ctaKid: "Try it yourself in the Mini Lab 🎮",
    ctaParent: "Your child can build a project like this — book a trial lesson",
    counter: (i, n) => `${i} of ${n}`,
    themes: {
      smart_bin: {
        components: ["Arduino UNO", "HC-SR04 ultrasonic sensor", "SG90 servo", "3 LEDs", "Resistors"],
        skills: ["Measuring distance", "if / else decisions", "Servo mechanisms"],
        how: ["The sensor measures how close a hand is", "Arduino decides if it is closer than 15 cm", "The servo opens the lid, LEDs show how full it is"],
        time: "3 weeks",
      },
      solar_tracker: {
        components: ["Arduino UNO", "2 light sensors (LDR)", "SG90 servo", "Mini solar panel"],
        skills: ["Analog sensors", "Comparison algorithm", "Renewable energy"],
        how: ["Two sensors measure the light", "Arduino compares which side is brighter", "The servo turns the panel towards the sun"],
        time: "4 weeks",
      },
      rover: {
        components: ["LEGO motors", "Distance sensor", "4 wheels", "Battery pack"],
        skills: ["Motor control", "Loops", "Obstacle avoidance"],
        how: ["The car drives forward", "The sensor sees a wall and the car stops", "It picks a new safe direction and keeps going"],
        time: "2 weeks",
      },
      smart_home: {
        components: ["ESP32 (Wi-Fi)", "Sound sensor", "Temperature sensor", "Relay module", "LED strip"],
        skills: ["IoT and Wi-Fi", "Phone control", "Reacting to events"],
        how: ["A clap or a phone command arrives", "ESP32 recognises the command", "Lights, heating or the alarm switch on"],
        time: "5 weeks",
      },
    },
  },
  booking: {
    eyebrow: "Free Trial Lesson",
    title: "The first lesson is on us — completely free",
    lead: "Fill in the form and a mentor will call you within 24 hours to pick the best group and time for your child.",
    perks: [
      { title: "A call within 24 hours", text: "We pick a convenient time together." },
      { title: "A real 60-minute lesson", text: "Your child runs their first robot on day one." },
      { title: "No commitment", text: "If you don't like it, you pay nothing." },
    ],
    parent: "Parent's name",
    parentPh: "Your first and last name",
    phone: "Phone number",
    child: "Child's name",
    childPh: "Child's name",
    age: "Child's age",
    agePh: "Select age",
    ageOpt: (n) => `${n} years`,
    format: "Format",
    formatOnsite: "🏫 In person (Baku)",
    formatOnline: "💻 Online",
    interest: "Main interest",
    course: "Course / package",
    choose: "Select",
    advice: "Not sure yet — I need advice",
    interests: {
      "Elektronika və Arduino": "Electronics & Arduino",
      "Mexanika və Qurmaq": "Mechanics & Building",
      "Oyun və Kodlaşdırma": "Games & Coding",
      "Süni İntellekt": "Artificial Intelligence",
    },
    robot: "Designed robot",
    optional: "(optional)",
    robotPh: "Robot name",
    removeRobot: "Remove robot",
    errParent: "Enter your name (at least 2 letters).",
    errPhone: "Enter a valid number, e.g. +994 50 000 00 00",
    errChild: "Enter the child's name.",
    errAge: "Select the age.",
    errInterest: "Select an interest.",
    errCourse: "Select a course or package.",
    serverError: "The request was not sent. Check your internet connection and try again.",
    submit: "Book a free trial lesson",
    sending: "Sending…",
    privacy: "Your details are only used to contact you and are never shared with third parties.",
    doneTitle: (n) => `Thank you, ${n}! 🎉`,
    doneA: (c) => `Your free trial request for ${c} has been received. A mentor will call`,
    doneB: "within 24 hours.",
    demo: "Demo mode: the database is not connected yet, so the request was not saved.",
    again: "Send another request",
    lockHint: "Parents fill in this form. If you designed a robot, it's already waiting here — show it to your parents! 🤖",
  },
  lessons: {
    eyebrow: "How lessons work",
    title: "Take a look inside a lesson",
    lead: "Here's how a 90-minute in-person class is built: a little theory, lots of practice and a working result at the end of every lesson.",
    flow: [
      { time: "0–10 min", title: "Welcome & mission", text: "The mentor explains the mission of the day: what we build today and why." },
      { time: "10–25 min", title: "New topic", text: "A short, visual explanation: a sensor, a circuit or a new code block." },
      { time: "25–70 min", title: "Hands-on practice", text: "Kids build and program their own robot in a small group, with the mentor right beside them." },
      { time: "70–85 min", title: "Test & show", text: "Everyone runs their result and shows the group; we fix mistakes together." },
      { time: "85–90 min", title: "Summary for parents", text: "A short note on what was learned and the next step." },
    ],
    open: "See sample lesson plans",
    modalTitle: "Sample lesson plans",
    modalLead: "What one lesson looks like in each age group.",
    sampleNote: "Sample plan — exact topics depend on the group's level.",
    goal: "Lesson goal",
    plan: "Lesson flow",
    result: "By the end",
    close: "Close",
    examples: [
      {
        tab: "Ages 7–9",
        title: "Little Engineer: “Smart Flashlight”",
        goal: "Discover what a sensor is through play and write a first block program.",
        plan: ["Build the flashlight body with LEGO WeDo", "Connect a motion sensor", "Block program: “light turns on when a hand comes close”", "Mini contest: whose flashlight is smartest?"],
        result: "Your child can show you a flashlight that lights up when a hand comes near.",
      },
      {
        tab: "Ages 10–12",
        title: "Robot Master: “Obstacle-Dodging Robot”",
        goal: "Measure distance with an ultrasonic sensor and learn if / else decisions.",
        plan: ["Wire up Arduino UNO and a motor driver", "Read distance with the HC-SR04 sensor", "C++ rule: “if the wall is close — turn”", "Maze test and code improvements"],
        result: "The robot stops before the wall and picks a new direction.",
      },
      {
        tab: "Ages 13–14",
        title: "AI & Coding: “Phone-Controlled Light”",
        goal: "Set up Wi-Fi on an ESP32 and build an IoT project with Python logic.",
        plan: ["Connect the ESP32 to Wi-Fi", "Create a simple web panel", "Control an LED with a command from the phone", "Add the project to a GitHub portfolio"],
        result: "The student switches the room light on and off from their phone.",
      },
    ],
    parentsTitle: "What parents get",
    parentsGet: ["Groups of max 6 kids — attention for everyone", "Monthly progress report", "A project presentation every month", "Certificate after 6 months"],
  },
  faq: {
    eyebrow: "FAQ",
    title: "What parents ask most often",
    items: [
      { q: "My child has no experience. Can they start?", a: "Yes. Programmes are built by age and start from zero — for ages 7–9, “Little Engineer” begins with playful LEGO and block coding." },
      { q: "Do we need to buy equipment?", a: "For in-person courses, all equipment is provided. Online group classes need no hardware — they use browser simulators. With the RoboBala Box, the kit is delivered to your home." },
      { q: "How many children are in a group?", a: "In-person groups have at most 6 kids, online groups 4–6. 1-to-1 mentoring is also available." },
      { q: "Is it safe?", a: "We use low-voltage kits certified for children, and all practice happens under a mentor's supervision." },
      { q: "How will I follow my child's progress?", a: "A monthly progress report, a project presentation every month and, after 6 months, an independent project defence with a certificate." },
      { q: "How does the trial lesson work?", a: "The trial lesson is free and lasts 60 minutes. Your child runs their first robot on day one. No commitment." },
    ],
  },
  reviews: {
    eyebrow: "Parent reviews",
    title: "What do parents say?",
    lead: "Reviews are written by parents themselves, and the rating updates automatically with every new review.",
    average: "average rating",
    count: (n) => `${n} ${n === 1 ? "review" : "reviews"}`,
    none: "No reviews yet",
    beFirst: "Be the first to write one — help other parents choose!",
    formTitle: "Leave a review",
    formLead: "Share your experience with RoboBala.",
    name: "Your name",
    namePh: "e.g. Nigar",
    child: "Your child (optional)",
    childPh: "e.g. Kanan, 9",
    rating: "Your rating",
    star: (n) => `${n} out of 5`,
    comment: "Your review",
    commentPh: "What did your child learn, what did you like?",
    submit: "Post review",
    sending: "Posting…",
    thanks: "Thank you! Your review is published and counted in the rating.",
    errName: "Enter your name (at least 2 letters).",
    errRating: "Give a star rating.",
    errComment: "The review must be at least 10 characters.",
    errServer: "The review was not sent. Please try again shortly.",
    showMore: "Show more",
    demo: "Demo mode: the database is not connected, so the review was not saved.",
  },
  contact: {
    button: "Contact us",
    title: "Contact us",
    subtitle: "What works best for you? We usually reply within a few hours.",
    whatsapp: "Message on WhatsApp",
    email: "Send an email",
    close: "Close",
    sectionEyebrow: "📞 Contact us",
    sectionTitle: "Have a question? Write to us — we'll help!",
    sectionText: "Ask about courses, group times or the RoboBala Box — on WhatsApp or by email.",
    waMessage: "Hello! I'd like to know more about RoboBala.",
    mailSubject: "RoboBala — question",
  },
  lock: { title: "Secret zone! 🕵️", tape: "⚠ PARENTS ONLY ⚠ DO NOT CROSS ⚠ SECRET ZONE " },
  cta: {
    seatsLeft: (n) => `Only ${n} spots left this month`,
    seatsHint: "Groups have at most 6 kids",
    trial: "Free trial lesson",
    whatsapp: "WhatsApp",
    kidBuild: "Build your robot",
    kidHint: "3 steps · 1 minute",
    exitBadge: "Leaving already?",
    exitTitle: "The first lesson is on us — completely free",
    exitText: "In a 60-minute trial lesson your child gets their first robot running on day one.",
    exitPoints: ["No commitment", "A mentor calls within 24 hours", "At most 6 kids per group"],
    exitPrimary: "Book a free spot",
    exitWa: "Ask on WhatsApp",
    exitLater: "Maybe later",
  },
  footer: {
    about: "A robotics, Arduino, coding and AI academy for children aged 7–14 in Baku. In person and online.",
    rights: "All rights reserved.",
    madeBy: "Made by Cortex",
  },
  ai: {
    greetingKid: "Hi, future engineer! I'm AI Bala 🤖 Ask me anything about robots, Arduino or the Mini Lab!",
    greetingParent: "Hello! I'm AI Bala 🤖 Ask me about courses, prices, online lessons or the trial lesson!",
    chipsKid: [
      { label: "🤖 How do robots work?", text: "How does a robot work?" },
      { label: "🔌 What is Arduino?", text: "What is Arduino?" },
      { label: "🎮 Mini Lab", text: "How do I play in the Mini Lab?" },
      { label: "🛠️ My robot", text: "How do I design my own robot?" },
    ],
    chipsParent: [
      { label: "💰 Prices", text: "How much do the courses cost?" },
      { label: "🌐 Online services", text: "What online services do you offer?" },
      { label: "🎯 Course by age", text: "I want to find a course by age" },
      { label: "📅 Trial lesson", text: "How do I book a free trial lesson?" },
    ],
    bubbleTitle: "Hi! 👋 I'm AI Bala.",
    bubbleKid: "Got a question about robots? Ask me!",
    bubbleParent: "Can I help you pick a course or check prices?",
    closeBubble: "Dismiss",
    online: "Online · live data",
    mute: "Mute notification sound",
    unmute: "Unmute notification sound",
    close: "Close chat",
    open: "Talk to AI Bala",
    dialog: "AI Bala chat assistant",
    placeholder: "Type your question…",
    message: "Message",
    send: "Send",
    typing: "AI Bala is typing",
    error: "I got confused for a second 🙈 Could you ask again?",
    netError: "Looks like a connection problem 📶 Please try again in a moment.",
  },
};

export const DICTS: Record<Lang, Dict> = { az, ru, en };

export function isLang(v: unknown): v is Lang {
  return v === "az" || v === "ru" || v === "en";
}
