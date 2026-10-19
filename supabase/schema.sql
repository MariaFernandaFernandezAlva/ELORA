-- Ejecuta este script en Supabase → SQL Editor → New query → Run

-- Tabla de perfiles: un registro por usuario (nombre/apodo + celular)
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null check (char_length(full_name) between 2 and 80),
  phone       text not null check (phone ~ '^\+519[0-9]{8}$'),  -- formato +51 9XXXXXXXX
  created_at  timestamptz not null default now()
);

-- RLS (Row Level Security): cada usuario solo puede ver y editar SU propia fila.
alter table public.profiles enable row level security;

create policy "Ver mi perfil"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Crear mi perfil"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Editar mi perfil"
  on public.profiles for update
  using (auth.uid() = id);
