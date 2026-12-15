-- ─────────────────────────────────────────────────────────────
-- PEDIDOS · tablas, seguridad y funciones
-- Ejecuta este script en Supabase → SQL Editor → New query → Run
-- DESPUÉS de schema.sql, products.sql y catalog.sql.
-- Se puede ejecutar varias veces sin duplicar nada.
--
-- Cómo funciona:
--   · El navegador NO inserta pedidos directamente (no tiene permiso).
--     Llama a la función create_order(), que valida todo y calcula el total
--     con los precios de la base de datos (products, boxes, districts, time_slots).
--   · Cada usuario solo puede LEER sus propios pedidos (RLS).
--   · Estados: 'borrador' (guardado, aún no enviado a WhatsApp) y
--     'enviado' (el cliente abrió WhatsApp con el detalle).
-- ─────────────────────────────────────────────────────────────

-- 1) Contador del número de pedido (AD-1000, AD-1001, ...)
create sequence if not exists public.order_number_seq start 1000;

-- 2) Pedidos. Guardan una "foto" de nombres y precios del momento:
--    si mañana cambias un precio, los pedidos viejos no se alteran.
create table if not exists public.orders (
  id               uuid primary key default gen_random_uuid(),
  order_number     text not null unique,
  user_id          uuid not null references auth.users (id) on delete cascade,
  idempotency_key  uuid not null,                       -- evita pedidos duplicados por doble clic o reintento
  status           text not null default 'borrador' check (status in ('borrador', 'enviado')),
  sent_at          timestamptz,                         -- cuándo se abrió WhatsApp
  created_at       timestamptz not null default now(),

  -- Cofre
  box_id           text not null references public.boxes (id),
  box_name         text not null,
  box_color        text not null,
  box_design       text not null,
  box_price        numeric(10, 2) not null,

  -- Carta
  card_motive      text not null,
  card_script      text not null,
  card_seal        text not null,
  card_to          text not null,
  card_from        text not null,
  card_message     text not null,

  -- Entrega
  delivery_date    date not null,
  slot_id          text not null references public.time_slots (id),
  slot_name        text not null,
  slot_time        text not null,
  slot_extra       numeric(10, 2) not null,
  recipient        text not null,
  recipient_phone  text not null,
  address          text not null,
  district_id      text not null references public.districts (id),
  district_name    text not null,
  shipping_fee     numeric(10, 2) not null,
  reference        text,
  surprise         boolean not null default true,
  invoice          boolean not null default false,
  ruc              text,
  business_name    text,
  payment_method   text not null check (payment_method in ('yape', 'transferencia', 'link')),

  -- Remitente (sale del perfil, no del navegador)
  sender_name      text not null,
  sender_phone     text not null,
  sender_email     text,

  -- Totales
  items_total      numeric(10, 2) not null,
  total            numeric(10, 2) not null,             -- ya incluye IGV
  igv_included     numeric(10, 2) not null,             -- parte del total que corresponde al IGV (18 %)

  unique (user_id, idempotency_key)
);

create index if not exists orders_user_created_idx on public.orders (user_id, created_at desc);

-- 3) Productos de cada pedido (una fila por producto distinto, con su cantidad)
create table if not exists public.order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders (id) on delete cascade,
  position    int not null,                              -- orden en que se eligieron
  product_id  uuid references public.products (id) on delete set null,
  name        text not null,
  subtitle    text not null,
  category    text not null,
  unit_price  numeric(10, 2) not null,
  qty         int not null check (qty > 0)
);

create index if not exists order_items_order_idx on public.order_items (order_id, position);

-- 4) Seguridad: solo lectura de lo propio. Nadie escribe directo desde el navegador.
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

revoke all on public.orders, public.order_items from anon, authenticated;
grant select on public.orders, public.order_items to authenticated;

drop policy if exists "Ver mis pedidos" on public.orders;
create policy "Ver mis pedidos"
  on public.orders for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Ver los productos de mis pedidos" on public.order_items;
create policy "Ver los productos de mis pedidos"
  on public.order_items for select
  to authenticated
  using (exists (
    select 1 from public.orders o
    where o.id = order_id and o.user_id = (select auth.uid())
  ));

-- 5) create_order: valida, calcula precios y guarda el pedido. Devuelve el id.
--    "security definer" = corre con permisos del dueño, por eso puede insertar.
--    Los mensajes que empiezan con "ELORA:" se muestran tal cual al cliente.
create or replace function public.create_order(payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  c_uuid  constant text := '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$';
  c_slug  constant text := '^[a-z0-9-]{1,30}$';

  v_uid        uuid := auth.uid();
  v_key        uuid;
  v_existing   uuid;
  v_today      date := (now() at time zone 'America/Lima')::date;  -- "hoy" en Perú
  v_min        date;
  v_max        date;
  v_date       date;

  v_card       jsonb := payload -> 'card';
  v_del        jsonb := payload -> 'delivery';
  v_items      jsonb := payload -> 'items';

  v_box        public.boxes%rowtype;
  v_slot       public.time_slots%rowtype;
  v_district   public.districts%rowtype;
  v_rules      public.delivery_rules%rowtype;
  v_profile    public.profiles%rowtype;

  v_slots      int;
  v_missing    int;
  v_items_total numeric(10, 2);
  v_total      numeric(10, 2);
  v_igv        numeric(10, 2);

  v_to         text;
  v_from       text;
  v_message    text;
  v_recipient  text;
  v_phone      text;
  v_address    text;
  v_reference  text;
  v_invoice    boolean;
  v_ruc        text;
  v_business   text;
  v_payment    text;

  v_id         uuid := gen_random_uuid();
begin
  if v_uid is null then
    raise exception 'ELORA: Inicia sesión para guardar tu pedido.';
  end if;

  -- coalesce: si falta una parte del pedido, jsonb_typeof devuelve null y la comparación no se cumpliría
  if coalesce(jsonb_typeof(payload), '') <> 'object'
     or coalesce(jsonb_typeof(v_card), '') <> 'object'
     or coalesce(jsonb_typeof(v_del), '') <> 'object'
     or coalesce(jsonb_typeof(v_items), '') <> 'array' then
    raise exception 'ELORA: El pedido llegó incompleto. Revisa tus datos e inténtalo de nuevo.';
  end if;

  -- ── Idempotencia: la misma clave devuelve el pedido que ya se creó ──
  if coalesce(payload ->> 'idempotency_key', '') !~ c_uuid then
    raise exception 'ELORA: El pedido llegó incompleto. Revisa tus datos e inténtalo de nuevo.';
  end if;
  v_key := (payload ->> 'idempotency_key')::uuid;

  select id into v_existing from public.orders where user_id = v_uid and idempotency_key = v_key;
  if found then return v_existing; end if;

  -- ── Cofre ──
  select * into v_box from public.boxes where id = payload ->> 'box_id' and is_active;
  if not found then
    raise exception 'ELORA: La caja elegida ya no está disponible.';
  end if;
  if coalesce(payload ->> 'box_color', '') !~ c_slug or coalesce(payload ->> 'box_design', '') !~ c_slug then
    raise exception 'ELORA: El color o el diseño de la caja no son válidos.';
  end if;

  -- ── Productos: precios SIEMPRE desde la tabla products ──
  if jsonb_array_length(v_items) not between 1 and 30 then
    raise exception 'ELORA: Tu cofre está vacío.';
  end if;
  if exists (
    select 1 from jsonb_array_elements(v_items) e
    where jsonb_typeof(e) <> 'object'
       or coalesce(e ->> 'product_id', '') !~ c_uuid
       or coalesce(e ->> 'qty', '') !~ '^[1-9][0-9]?$'
  ) then
    raise exception 'ELORA: Hay un producto con datos inválidos.';
  end if;

  select coalesce(sum(i.qty), 0),
         coalesce(sum(i.qty * p.price), 0),
         count(*) filter (where p.id is null)
    into v_slots, v_items_total, v_missing
  from (
    select (e ->> 'product_id')::uuid as product_id, sum((e ->> 'qty')::int) as qty
    from jsonb_array_elements(v_items) e
    group by 1
  ) i
  left join public.products p on p.id = i.product_id and p.is_active;

  if v_missing > 0 then
    raise exception 'ELORA: Uno de los productos ya no está disponible. Vuelve al paso 2 para cambiarlo.';
  end if;
  if v_slots > v_box.max_items then
    raise exception 'ELORA: Los productos no caben en la caja elegida.';
  end if;

  -- ── Carta ──
  v_to      := btrim(coalesce(v_card ->> 'to', ''));
  v_from    := btrim(coalesce(v_card ->> 'from', ''));
  v_message := btrim(coalesce(v_card ->> 'message', ''));
  if char_length(v_to) not between 1 and 40 or char_length(v_from) not between 1 and 40
     or char_length(v_message) not between 1 and 300 then
    raise exception 'ELORA: Revisa la carta: faltan datos o son demasiado largos.';
  end if;
  if coalesce(v_card ->> 'motive', '') !~ c_slug or coalesce(v_card ->> 'script', '') !~ c_slug
     or coalesce(v_card ->> 'seal', '') !~ c_slug then
    raise exception 'ELORA: Revisa el motivo, la caligrafía y el sello de tu carta.';
  end if;

  -- ── Entrega: reglas del calendario desde delivery_rules ──
  select * into v_rules from public.delivery_rules limit 1;
  if not found then
    raise exception 'ELORA: No pudimos validar la fecha de entrega. Inténtalo más tarde.';
  end if;

  if coalesce(v_del ->> 'date', '') !~ '^\d{4}-\d{2}-\d{2}$' then
    raise exception 'ELORA: Elige una fecha de entrega.';
  end if;
  v_date := (v_del ->> 'date')::date;
  v_min  := v_today + v_rules.min_lead_days;
  v_max  := (date_trunc('month', v_today::timestamp) + make_interval(months => v_rules.max_months_ahead + 1) - interval '1 day')::date;
  if v_date < v_min or v_date > v_max then
    raise exception 'ELORA: Esa fecha ya no está disponible. Elige otra en el calendario.';
  end if;

  select * into v_slot from public.time_slots where id = v_del ->> 'slot' and is_active;
  if not found then
    raise exception 'ELORA: La franja horaria elegida no está disponible.';
  end if;

  select * into v_district from public.districts where id = v_del ->> 'district' and is_active;
  if not found then
    raise exception 'ELORA: El distrito elegido no está disponible.';
  end if;

  v_recipient := btrim(coalesce(v_del ->> 'recipient', ''));
  v_phone     := coalesce(v_del ->> 'phone', '');
  v_address   := btrim(coalesce(v_del ->> 'address', ''));
  v_reference := nullif(btrim(coalesce(v_del ->> 'reference', '')), '');
  v_payment   := coalesce(v_del ->> 'payment', '');
  v_invoice   := coalesce((v_del ->> 'invoice')::boolean, false);
  v_ruc       := nullif(coalesce(v_del ->> 'ruc', ''), '');
  v_business  := nullif(btrim(coalesce(v_del ->> 'business_name', '')), '');

  if char_length(v_recipient) not between 2 and 60 then
    raise exception 'ELORA: Indica quién recibe el regalo.';
  end if;
  if v_phone !~ '^9[0-9]{8}$' then
    raise exception 'ELORA: El teléfono de recepción debe tener 9 dígitos y empezar con 9.';
  end if;
  if char_length(v_address) not between 5 and 140 or char_length(coalesce(v_reference, '')) > 140 then
    raise exception 'ELORA: Revisa la dirección y las referencias.';
  end if;
  if v_payment not in ('yape', 'transferencia', 'link') then
    raise exception 'ELORA: Elige una preferencia de pago.';
  end if;
  if v_invoice then
    if v_ruc is null or v_ruc !~ '^(10|20)[0-9]{9}$' then
      raise exception 'ELORA: El RUC debe tener 11 dígitos y empezar con 10 o 20.';
    end if;
    if v_business is null or char_length(v_business) not between 3 and 100 then
      raise exception 'ELORA: Escribe la razón social.';
    end if;
  else
    v_ruc := null;
    v_business := null;
  end if;

  -- ── Remitente: del perfil guardado, no del navegador ──
  select * into v_profile from public.profiles where id = v_uid;
  if not found then
    raise exception 'ELORA: No encontramos tu perfil. Vuelve a iniciar sesión.';
  end if;

  -- ── Totales (los precios ya incluyen IGV) ──
  v_total := v_box.price + v_items_total + v_district.fee + v_slot.extra;
  v_igv   := v_total - round(v_total / 1.18, 2);

  insert into public.orders (
    id, order_number, user_id, idempotency_key,
    box_id, box_name, box_color, box_design, box_price,
    card_motive, card_script, card_seal, card_to, card_from, card_message,
    delivery_date, slot_id, slot_name, slot_time, slot_extra,
    recipient, recipient_phone, address, district_id, district_name, shipping_fee,
    reference, surprise, invoice, ruc, business_name, payment_method,
    sender_name, sender_phone, sender_email,
    items_total, total, igv_included
  ) values (
    v_id, 'AD-' || nextval('public.order_number_seq'), v_uid, v_key,
    v_box.id, v_box.name, payload ->> 'box_color', payload ->> 'box_design', v_box.price,
    v_card ->> 'motive', v_card ->> 'script', v_card ->> 'seal', v_to, v_from, v_message,
    v_date, v_slot.id, v_slot.name, v_slot.time_label, v_slot.extra,
    v_recipient, v_phone, v_address, v_district.id, v_district.name, v_district.fee,
    v_reference, coalesce((v_del ->> 'surprise')::boolean, true), v_invoice, v_ruc, v_business, v_payment,
    v_profile.full_name, v_profile.phone, auth.jwt() ->> 'email',
    v_items_total, v_total, v_igv
  );

  insert into public.order_items (order_id, position, product_id, name, subtitle, category, unit_price, qty)
  select v_id, row_number() over (order by i.first_pos), p.id, p.name, p.subtitle, p.category, p.price, i.qty
  from (
    select (e.value ->> 'product_id')::uuid as product_id,
           sum((e.value ->> 'qty')::int)    as qty,
           min(e.ordinality)                as first_pos
    from jsonb_array_elements(v_items) with ordinality as e(value, ordinality)
    group by 1
  ) i
  join public.products p on p.id = i.product_id;

  return v_id;

exception
  -- Dos envíos casi simultáneos con la misma clave: gana el primero y el otro recibe ese mismo pedido
  when unique_violation then
    select id into v_existing from public.orders where user_id = v_uid and idempotency_key = v_key;
    if found then return v_existing; end if;
    raise;
  when invalid_text_representation or invalid_datetime_format or datetime_field_overflow
       or numeric_value_out_of_range or invalid_parameter_value then
    raise exception 'ELORA: Hay datos inválidos en el pedido. Revisa los campos e inténtalo de nuevo.';
end;
$$;

-- 6) mark_order_sent: el cliente abrió WhatsApp → el pedido pasa de 'borrador' a 'enviado'
create or replace function public.mark_order_sent(p_order_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.orders
  set status = 'enviado', sent_at = coalesce(sent_at, now())
  where id = p_order_id and user_id = (select auth.uid());
$$;

-- 7) Solo usuarios con sesión pueden llamar a las funciones
revoke execute on function public.create_order(jsonb)   from public, anon;
revoke execute on function public.mark_order_sent(uuid) from public, anon;
grant  execute on function public.create_order(jsonb)   to authenticated;
grant  execute on function public.mark_order_sent(uuid) to authenticated;
