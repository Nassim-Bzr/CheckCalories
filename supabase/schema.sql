-- CoachCalories — Schéma Supabase
-- À exécuter dans l'éditeur SQL de Supabase

-- Extension UUID
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────
-- TABLE: profiles
-- ─────────────────────────────────────────
create table if not exists public.profiles (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid references auth.users(id) on delete cascade not null unique,
  first_name    text not null,
  age           int not null check (age > 0 and age < 120),
  sex           text not null check (sex in ('male', 'female')),
  weight_kg     numeric(5,2) not null check (weight_kg > 0),
  height_cm     numeric(5,1) not null check (height_cm > 0),
  goal          text not null check (goal in ('lose', 'maintain', 'gain')),
  activity_level text not null check (activity_level in ('sedentary','light','moderate','active','very_active')),
  tdee          int not null,
  protein_g     int not null,
  carbs_g       int not null,
  fat_g         int not null,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- ─────────────────────────────────────────
-- TABLE: weight_logs
-- ─────────────────────────────────────────
create table if not exists public.weight_logs (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid references auth.users(id) on delete cascade not null,
  weight_kg  numeric(5,2) not null check (weight_kg > 0),
  logged_at  timestamptz default now()
);

-- ─────────────────────────────────────────
-- TABLE: meals
-- ─────────────────────────────────────────
create table if not exists public.meals (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  meal_type   text not null check (meal_type in ('breakfast','lunch','dinner','snack')),
  description text not null,
  logged_at   timestamptz default now()
);

-- ─────────────────────────────────────────
-- TABLE: meal_items (analysés par IA)
-- ─────────────────────────────────────────
create table if not exists public.meal_items (
  id          uuid primary key default uuid_generate_v4(),
  meal_id     uuid references public.meals(id) on delete cascade not null,
  name        text not null,
  quantity_g  numeric(7,1) not null default 100,
  calories    numeric(7,1) not null default 0,
  protein_g   numeric(6,1) not null default 0,
  carbs_g     numeric(6,1) not null default 0,
  fat_g       numeric(6,1) not null default 0
);

-- ─────────────────────────────────────────
-- TABLE: workouts
-- ─────────────────────────────────────────
create table if not exists public.workouts (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid references auth.users(id) on delete cascade not null,
  workout_type    text not null check (workout_type in ('weightlifting','swimming','running','cycling','tennis','paddle','other')),
  muscles_worked  text[] default '{}',
  duration_min    int not null check (duration_min > 0),
  calories_burned int not null default 0,
  notes           text,
  logged_at       timestamptz default now()
);

-- ─────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ─────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.weight_logs enable row level security;
alter table public.meals enable row level security;
alter table public.meal_items enable row level security;
alter table public.workouts enable row level security;

-- Profiles
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = user_id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = user_id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = user_id);

-- Weight logs
create policy "Users can manage own weight logs" on public.weight_logs for all using (auth.uid() = user_id);

-- Meals
create policy "Users can manage own meals" on public.meals for all using (auth.uid() = user_id);

-- Meal items (via meal ownership)
create policy "Users can manage own meal items" on public.meal_items for all
  using (exists (select 1 from public.meals where meals.id = meal_items.meal_id and meals.user_id = auth.uid()));

-- Workouts
create policy "Users can manage own workouts" on public.workouts for all using (auth.uid() = user_id);

-- ─────────────────────────────────────────
-- TRIGGER: updated_at auto
-- ─────────────────────────────────────────
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- ─────────────────────────────────────────
-- INDEX
-- ─────────────────────────────────────────
create index if not exists meals_user_date on public.meals(user_id, logged_at desc);
create index if not exists workouts_user_date on public.workouts(user_id, logged_at desc);
create index if not exists weight_logs_user_date on public.weight_logs(user_id, logged_at desc);
