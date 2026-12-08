# RoboBala — sayt + İdarə Otağı

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Supabase · Gemini

## İşə salmaq

```bash
npm install
npm run dev
```

- Sayt: http://localhost:3000
- İdarə Otağı: http://localhost:3000/admin (şifrə `.env.local` → `ADMIN_PASSWORD`)

## Məlumat bazası

`supabase/schema.sql` — cədvəllər, təhlükəsizlik (RLS), canlı yeniləmə və ilkin məlumatlar.
Supabase açarları `.env.local`-da boşdursa, sayt nümunə məlumatlarla "demo rejimində" işləyir.

## Təhlükəsizlik qeydləri

- Ziyarətçilər yalnız kursları/qalereyanı oxuya və sınaq müraciəti göndərə bilər.
  Müraciətləri (valideyn telefonları) heç kim açıq API ilə oxuya bilməz.
- Admin əməliyyatları yalnız server tərəfində (`/api/admin`) şifrə ilə yoxlanılan
  Postgres funksiyaları vasitəsilə işləyir. Bazadakı şifrə hash-i `ADMIN_PASSWORD` ilə eyni olmalıdır.
- `GEMINI_API_KEY` yalnız serverdə istifadə olunur. Gemini əlçatan olmasa, AI Bala
  canlı kurs məlumatları ilə öz cavab mühərrikindən istifadə edir.
