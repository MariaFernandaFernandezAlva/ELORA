-- Ejecuta este script en Supabase → SQL Editor → New query → Run
-- El correo y la contraseña los guarda Supabase en auth.users (tabla interna).
-- Aquí solo creamos los campos EXTRA: nombre/apodo y celular.

-- 1) Tabla de perfiles: una fila por usuario
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null check (char_length(full_name) between 2 and 80),
  phone       text not null check (phone ~ '^\+519[0-9]{8}$'),  -- formato +519XXXXXXXX
  created_at  timestamptz not null default now()
);

-- 2) RLS: cada usuario solo puede ver y editar SU propia fila
alter table public.profiles enable row level security;

create policy "Ver mi perfil"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Editar mi perfil"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- 3) Permisos explícitos para la API (necesarios si desmarcaste
--    "Automatically expose new tables" al crear el proyecto; si no, no estorban)
grant select, update on public.profiles to authenticated;

-- 4) Trigger: cuando alguien se registra, la base de datos crea su perfil sola,
--    copiando el nombre y celular que el frontend envía en signUp({ options: { data } }).
--    "security definer" = la función corre con permisos del dueño, por eso puede
--    insertar aunque el usuario aún no tenga sesión (por ejemplo, si falta confirmar el correo).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'phone'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
