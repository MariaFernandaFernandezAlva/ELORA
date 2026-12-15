-- ─────────────────────────────────────────────────────────────
-- CATÁLOGO DE PRECIOS Y REGLAS (fuente única de verdad)
-- Ejecuta este script en Supabase → SQL Editor → New query → Run
-- ANTES de supabase/orders.sql.
--
-- Aquí viven TODOS los números que afectan al dinero y a las fechas:
--   · cajas (precio y capacidad)
--   · distritos (costo de envío)
--   · franjas horarias (extra)
--   · reglas del calendario (anticipación, meses máximos, "Alta demanda")
-- La web los lee de aquí y la función create_order (orders.sql) los usa para
-- calcular el total, así que lo que ve el cliente y lo que se guarda NUNCA difieren.
--
-- Para cambiar un precio o un costo de envío: Table Editor → edita la fila. Nada más.
-- Se puede ejecutar varias veces: el seed usa "on conflict do nothing", así que
-- NO pisa los cambios que hayas hecho a mano.
-- ─────────────────────────────────────────────────────────────

-- 1) Cajas ("id" es el mismo de src/data/boxes.js: petite, maison, grand)
create table if not exists public.boxes (
  id          text primary key,
  name        text not null,
  price       numeric(10, 2) not null check (price > 0),
  max_items   int not null check (max_items > 0),       -- ranuras del cofre
  is_active   boolean not null default true,
  sort_order  int not null default 0
);

-- 2) Distritos con su costo de envío
create table if not exists public.districts (
  id          text primary key,
  name        text not null,
  fee         numeric(10, 2) not null check (fee >= 0),
  is_active   boolean not null default true,
  sort_order  int not null default 0
);

-- 3) Franjas horarias ("extra" = recargo; 0 = sin recargo)
create table if not exists public.time_slots (
  id          text primary key,
  name        text not null,
  time_label  text not null,
  hint        text not null,
  extra       numeric(10, 2) not null default 0 check (extra >= 0),
  is_active   boolean not null default true,
  sort_order  int not null default 0
);

-- 4) Reglas del calendario: una sola fila (id = true)
create table if not exists public.delivery_rules (
  id                    boolean primary key default true check (id),   -- fuerza una sola fila
  min_lead_days         int not null default 1 check (min_lead_days >= 0),    -- días mínimos de anticipación
  max_months_ahead      int not null default 3 check (max_months_ahead >= 0), -- meses hacia adelante
  high_demand_weekdays  int[] not null default '{0}',                  -- 0 = domingo ... 6 = sábado
  high_demand_dates     text[] not null default '{12-24,02-14}'        -- fechas fijas cada año, formato MM-DD
);

-- 5) RLS: todo es de lectura pública; solo tú los editas desde el panel de Supabase
alter table public.boxes          enable row level security;
alter table public.districts      enable row level security;
alter table public.time_slots     enable row level security;
alter table public.delivery_rules enable row level security;

drop policy if exists "Cajas públicas"     on public.boxes;
drop policy if exists "Distritos públicos" on public.districts;
drop policy if exists "Franjas públicas"   on public.time_slots;
drop policy if exists "Reglas públicas"    on public.delivery_rules;

create policy "Cajas públicas"     on public.boxes          for select to anon, authenticated using (is_active);
create policy "Distritos públicos" on public.districts      for select to anon, authenticated using (is_active);
create policy "Franjas públicas"   on public.time_slots     for select to anon, authenticated using (is_active);
create policy "Reglas públicas"    on public.delivery_rules for select to anon, authenticated using (true);

grant select on public.boxes, public.districts, public.time_slots, public.delivery_rules to anon, authenticated;

-- 6) Datos iniciales (los mismos valores de ejemplo que había en el código)
insert into public.boxes (id, name, price, max_items, sort_order) values
  ('petite', 'Petite Coffret',   45.00, 3, 10),
  ('maison', 'Maison Signature', 75.00, 5, 20),
  ('grand',  'Grand Royale',    115.00, 9, 30)
on conflict (id) do nothing;

insert into public.districts (id, name, fee, sort_order) values
  ('san-isidro',   'San Isidro',        20.00, 10),
  ('miraflores',   'Miraflores',        20.00, 20),
  ('san-borja',    'San Borja',         20.00, 30),
  ('surco',        'Santiago de Surco', 25.00, 40),
  ('barranco',     'Barranco',          25.00, 50),
  ('la-molina',    'La Molina',         30.00, 60),
  ('magdalena',    'Magdalena del Mar', 22.00, 70),
  ('jesus-maria',  'Jesús María',       22.00, 80),
  ('lince',        'Lince',             22.00, 90),
  ('pueblo-libre', 'Pueblo Libre',      22.00, 100)
on conflict (id) do nothing;

insert into public.time_slots (id, name, time_label, hint, extra, sort_order) values
  ('matutino', 'Matutino Atelier',  '09:00 – 13:00', 'Hidratación y floración óptima matinal.',        0.00, 10),
  ('tarde',    'Tarde Dorada',      '14:00 – 18:30', 'Ideal para veladas y celebraciones en cena.',    0.00, 20),
  ('preciso',  'Preciso Concierge', 'Ventana 30 min', 'Sincronización milimétrica vía WhatsApp.',     15.00, 30)
on conflict (id) do nothing;

insert into public.delivery_rules (id) values (true)
on conflict (id) do nothing;
