-- =====================================================================
-- RoboBala — database schema, security, realtime and seed data
-- Safe to run once on an empty Supabase project.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  category text not null check (category in ('eyani', 'online')),
  age_group text not null,
  duration text not null,
  price numeric not null check (price >= 0),
  price_unit text not null,
  spots_left int not null default 5 check (spots_left >= 0),
  description text not null,
  features text[] not null default '{}',
  badge text,
  sort_order int default 1,
  created_at timestamptz default now()
);

create table if not exists public.gallery_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  student_name text not null,
  student_age int not null check (student_age between 5 and 18),
  description text not null,
  tag text not null,
  theme text not null check (theme in ('smart_bin', 'solar_tracker', 'rover', 'smart_home')),
  accent_color text not null check (accent_color ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz default now()
);

create table if not exists public.trial_bookings (
  id uuid primary key default gen_random_uuid(),
  parent_name text not null check (char_length(parent_name) between 2 and 80),
  phone text not null check (phone ~ '^\+?[0-9 ()-]{9,20}$'),
  child_name text not null check (char_length(child_name) between 2 and 60),
  child_age int not null check (child_age between 7 and 14),
  format text not null check (format in ('Əyani', 'Online')),
  interest text not null check (char_length(interest) <= 60),
  selected_course text not null check (char_length(selected_course) <= 160),
  custom_robot_name text check (custom_robot_name is null or char_length(custom_robot_name) <= 120),
  status text not null default 'Yeni' check (status in ('Yeni', 'Zəng edildi', 'Təsdiqləndi')),
  created_at timestamptz default now()
);

create index if not exists trial_bookings_created_at_idx on public.trial_bookings (created_at desc);
create index if not exists courses_sort_idx on public.courses (sort_order, created_at);

-- A tiny "something changed" signal for the admin panel's live updates.
-- It holds no personal data, so it can be public; the bookings themselves stay private.
create table if not exists public.booking_signal (
  id int primary key default 1 check (id = 1),
  bumped_at timestamptz not null default now()
);
insert into public.booking_signal (id) values (1) on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 2. Row Level Security
--    Public: read courses + gallery, create a booking. Nothing else.
--    Admin: every write goes through password-checked functions below.
-- ---------------------------------------------------------------------
alter table public.courses enable row level security;
alter table public.gallery_projects enable row level security;
alter table public.trial_bookings enable row level security;
alter table public.booking_signal enable row level security;

drop policy if exists "Hamı kursları görə bilər" on public.courses;
create policy "Hamı kursları görə bilər" on public.courses
  for select to anon, authenticated using (true);

drop policy if exists "Hamı qalereyanı görə bilər" on public.gallery_projects;
create policy "Hamı qalereyanı görə bilər" on public.gallery_projects
  for select to anon, authenticated using (true);

drop policy if exists "Hamı sınaq dərsinə yazıla bilər" on public.trial_bookings;
create policy "Hamı sınaq dərsinə yazıla bilər" on public.trial_bookings
  for insert to anon, authenticated with check (status = 'Yeni');

drop policy if exists "Siqnal hamıya açıqdır" on public.booking_signal;
create policy "Siqnal hamıya açıqdır" on public.booking_signal
  for select to anon, authenticated using (true);

-- Column-level hardening: the public role may only insert booking fields, not set ids/dates.
revoke all on public.trial_bookings from anon, authenticated;
grant insert (parent_name, phone, child_name, child_age, format, interest, selected_course, custom_robot_name)
  on public.trial_bookings to anon, authenticated;

revoke all on public.courses, public.gallery_projects, public.booking_signal from anon, authenticated;
grant select on public.courses, public.gallery_projects, public.booking_signal to anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. Admin secret (private schema — not reachable through the API)
-- ---------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.admin_config (
  id int primary key default 1 check (id = 1),
  password_hash text not null
);
-- The hash must match ADMIN_PASSWORD in .env.local.
insert into private.admin_config (id, password_hash)
values (1, extensions.crypt('CHANGE_ME_ADMIN_PASSWORD', extensions.gen_salt('bf')))  -- set your real admin password here; never commit it
on conflict (id) do nothing;

create or replace function private.assert_admin(p_password text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_password is null or not exists (
    select 1 from private.admin_config c
    where c.password_hash = extensions.crypt(p_password, c.password_hash)
  ) then
    raise exception 'İcazə yoxdur' using errcode = '42501';
  end if;
end;
$$;
revoke all on function private.assert_admin(text) from public, anon, authenticated;

-- Bump the live-update signal whenever bookings change.
create or replace function private.bump_booking_signal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.booking_signal set bumped_at = now() where id = 1;
  return null;
end;
$$;

drop trigger if exists trial_bookings_signal on public.trial_bookings;
create trigger trial_bookings_signal
  after insert or update or delete on public.trial_bookings
  for each statement execute function private.bump_booking_signal();

-- ---------------------------------------------------------------------
-- 4. Admin functions (called only from the Next.js server, /api/admin)
-- ---------------------------------------------------------------------
create or replace function public.admin_list_bookings(p_password text)
returns setof public.trial_bookings
language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_admin(p_password);
  return query select * from public.trial_bookings order by created_at desc;
end; $$;

create or replace function public.admin_set_booking_status(p_password text, p_id uuid, p_status text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_admin(p_password);
  update public.trial_bookings set status = p_status where id = p_id;
end; $$;

create or replace function public.admin_delete_booking(p_password text, p_id uuid)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_admin(p_password);
  delete from public.trial_bookings where id = p_id;
end; $$;

create or replace function public.admin_upsert_course(p_password text, p_course jsonb)
returns public.courses
language plpgsql security definer set search_path = '' as $$
declare
  result public.courses;
begin
  perform private.assert_admin(p_password);
  if p_course ? 'id' and nullif(p_course->>'id', '') is not null then
    update public.courses set
      title = p_course->>'title',
      category = p_course->>'category',
      age_group = p_course->>'age_group',
      duration = p_course->>'duration',
      price = (p_course->>'price')::numeric,
      price_unit = p_course->>'price_unit',
      spots_left = (p_course->>'spots_left')::int,
      description = p_course->>'description',
      features = coalesce(array(select jsonb_array_elements_text(p_course->'features')), '{}'),
      badge = nullif(p_course->>'badge', ''),
      sort_order = coalesce((p_course->>'sort_order')::int, 1)
    where id = (p_course->>'id')::uuid
    returning * into result;
  else
    insert into public.courses
      (title, category, age_group, duration, price, price_unit, spots_left, description, features, badge, sort_order)
    values (
      p_course->>'title',
      p_course->>'category',
      p_course->>'age_group',
      p_course->>'duration',
      (p_course->>'price')::numeric,
      p_course->>'price_unit',
      (p_course->>'spots_left')::int,
      p_course->>'description',
      coalesce(array(select jsonb_array_elements_text(p_course->'features')), '{}'),
      nullif(p_course->>'badge', ''),
      coalesce((p_course->>'sort_order')::int, 1)
    )
    returning * into result;
  end if;
  return result;
end; $$;

create or replace function public.admin_delete_course(p_password text, p_id uuid)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_admin(p_password);
  delete from public.courses where id = p_id;
end; $$;

create or replace function public.admin_insert_gallery(p_password text, p_project jsonb)
returns public.gallery_projects
language plpgsql security definer set search_path = '' as $$
declare
  result public.gallery_projects;
begin
  perform private.assert_admin(p_password);
  insert into public.gallery_projects (title, student_name, student_age, description, tag, theme, accent_color)
  values (
    p_project->>'title',
    p_project->>'student_name',
    (p_project->>'student_age')::int,
    p_project->>'description',
    p_project->>'tag',
    p_project->>'theme',
    p_project->>'accent_color'
  )
  returning * into result;
  return result;
end; $$;

create or replace function public.admin_delete_gallery(p_password text, p_id uuid)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_admin(p_password);
  delete from public.gallery_projects where id = p_id;
end; $$;

do $$
declare f text;
begin
  foreach f in array array[
    'public.admin_list_bookings(text)',
    'public.admin_set_booking_status(text, uuid, text)',
    'public.admin_delete_booking(text, uuid)',
    'public.admin_upsert_course(text, jsonb)',
    'public.admin_delete_course(text, uuid)',
    'public.admin_insert_gallery(text, jsonb)',
    'public.admin_delete_gallery(text, uuid)'
  ] loop
    execute format('revoke all on function %s from public', f);
    execute format('grant execute on function %s to anon, authenticated', f);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 5. Realtime
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['courses', 'gallery_projects', 'trial_bookings', 'booking_signal'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 6. Seed data (only when tables are empty)
-- ---------------------------------------------------------------------
insert into public.courses (title, category, age_group, duration, price, price_unit, spots_left, badge, description, features, sort_order)
select * from (values
  ('Kiçik Mühəndis', 'eyani', '7–9 yaş', '3 ay', 85::numeric, 'AZN/ay', 4, 'Ən populyar',
   'LEGO WeDo, vizual blok kodlaşdırma və ilk mexaniki sensorlarla oyunvari mühəndislik başlanğıcı.',
   array['Həftədə 2 dəfə (90 dəq)', 'Maksimum 6 uşaqlıq qrup', 'Bütün avadanlıqlar kurs tərəfindən verilir'], 1),
  ('Robot Ustası', 'eyani', '10–12 yaş', '4 ay', 105::numeric, 'AZN/ay', 3, 'Arduino & C++',
   'Arduino UNO lövhəsi, real elektron dövrələr, ultrasəs sensorlar və avtonom hərəkət edən robotların yığılması.',
   array['Real elektron komponentlərlə iş', 'Alqoritmik düşüncə və C++ əsasları', 'Hər ay şəxsi mini-layihə təqdimatı'], 2),
  ('AI və Kodlaşdırma', 'eyani', '13–14 yaş', '4 ay', 125::numeric, 'AZN/ay', 5, 'Gələcəyin peşəsi',
   'Python, ESP32 Wi-Fi modulları, ağıllı ev sistemləri və kompüter görməsi (AI) əsaslı layihələr.',
   array['Python və IoT texnologiyaları', 'Olimpiada və startap hazırlığı', 'Sertifikat və GitHub portfolio'], 3),
  ('Canlı Online Qrup Dərsləri', 'online', '7–14 yaş', 'Həftədə 2 dəfə', 70::numeric, 'AZN/ay', 6, 'Evdən qoşul',
   '4–6 nəfərlik kiçik qruplarla canlı mentor dəstəyi və brauzer əsaslı virtual simulyatorlarla robot kodlaşdırma.',
   array['Fiziki detal almağa ehtiyac yoxdur', 'Yaş qrupuna uyğun bölünmüş qruplar', 'Dərs qeydləri və ev tapşırıqları'], 4),
  ('Fərdi 1-ə-1 Mentorluq', 'online', '7–14 yaş', 'Həftədə 2 dəfə', 120::numeric, 'AZN/ay', 2, 'VIP Fərdi',
   'Müəllimin yalnız bir şagirdlə onun öyrənmə sürətinə və marağına uyğun fərdi proqramla işləməsi.',
   array['100% fərdi tədris planı', 'STEAM müsabiqələrinə xüsusi hazırlıq', 'Valideynə aylıq detallı inkişaf hesabatı'], 5),
  ('RoboBala Box — Evə Çatdırılan Dəst + Video Akademiya', 'online', '7–14 yaş', 'Tam paket', 95::numeric, 'AZN/paket', 10, 'Bakı daxili kuryer',
   'Bakı daxili kuryerlə evə real Arduino dəsti, sensorlar və detallar göndərilir; uşaq addım-addım video dərslərlə robotunu yığır.',
   array['Real Arduino və sensor qutusu hədiyyə qalır', '30+ addım-addım Azərbaycan dilində video dərs', 'Həftəsonu canlı mentor sual-cavab sessiyası'], 6)
) as v
where not exists (select 1 from public.courses);

insert into public.gallery_projects (title, student_name, student_age, tag, theme, accent_color, description)
select * from (values
  ('Ağıllı Zibil Qutusu', 'Murad', 10, 'Arduino + Ultrasəs', 'smart_bin', '#2563EB',
   'Əl yaxınlaşdıqda qapağı avtomatik açılan və doluluq səviyyəsini LED işıqla göstərən ekoloji robot.'),
  ('Günəş İzləyən Panel', 'Aylin', 12, 'Servo + İşıq Sensoru', 'solar_tracker', '#F97316',
   'İşıq sensorları vasitəsilə günəşin bucağını ölçərək maksimum enerji toplamaq üçün fırlanan ağıllı panel.'),
  ('Maneədən Qaçan Kəşfiyyatçı', 'Ömər', 8, 'LEGO + Sensor', 'rover', '#10B981',
   'Qarşısına divar çıxdıqda 0.5 saniyədə dayanıb yeni təhlükəsiz marşrut seçən 4 təkərli kəşfiyyat maşını.'),
  ('Səslə İdarə Olunan Ağıllı Ev', 'Leyla', 13, 'ESP32 + IoT', 'smart_home', '#8B5CF6',
   'Alqış və telefon əmrləri ilə işıqları, temperaturu və təhlükəsizlik siqnalını idarə edən maket.')
) as v
where not exists (select 1 from public.gallery_projects);

-- trial_bookings starts empty: real bookings arrive from the website form.

-- ---------------------------------------------------------------------
-- 7. Translations + parent reviews (applied as migration "i18n_and_reviews")
-- ---------------------------------------------------------------------
-- Russian / English text for courses and gallery projects lives in an i18n jsonb column:
--   { "ru": { "title": ..., "age_group": ..., "duration": ..., "badge": ..., "description": ..., "features": [...] },
--     "en": { ... } }
alter table public.courses add column if not exists i18n jsonb not null default '{}'::jsonb;
alter table public.gallery_projects add column if not exists i18n jsonb not null default '{}'::jsonb;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  parent_name text not null check (char_length(btrim(parent_name)) between 2 and 60),
  child_info text check (child_info is null or char_length(child_info) <= 60),
  rating int not null check (rating between 1 and 5),
  comment text not null check (char_length(btrim(comment)) between 10 and 800),
  lang text not null default 'az' check (lang in ('az', 'ru', 'en')),
  created_at timestamptz not null default now()
);
alter table public.reviews enable row level security;
create policy "Hamı rəyləri görə bilər" on public.reviews for select to anon, authenticated using (true);
create policy "Hamı rəy yaza bilər" on public.reviews for insert to anon, authenticated with check (true);
revoke all on public.reviews from anon, authenticated;
grant select on public.reviews to anon, authenticated;
grant insert (parent_name, child_info, rating, comment, lang) on public.reviews to anon, authenticated;

create or replace function public.admin_delete_review(p_password text, p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_admin(p_password);
  delete from public.reviews where id = p_id;
end; $$;
revoke all on function public.admin_delete_review(text, uuid) from public;
grant execute on function public.admin_delete_review(text, uuid) to anon, authenticated;
alter publication supabase_realtime add table public.reviews;
