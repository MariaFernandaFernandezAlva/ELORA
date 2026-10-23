-- ─────────────────────────────────────────────────────────────
-- PASO 2 · Catálogo de productos de ÉLORA
-- Ejecuta este script en Supabase → SQL Editor → New query → Run
-- Se puede ejecutar varias veces sin duplicar nada ("if not exists" / "on conflict").
-- ─────────────────────────────────────────────────────────────

-- 1) Tabla del catálogo: una fila por producto que se puede meter al cofre
create table if not exists public.products (
  id           uuid primary key default gen_random_uuid(),   -- id único que genera la base de datos
  slug         text not null unique,                         -- nombre corto legible ("trufas-cacao"); sirve para que el seed no se duplique
  category     text not null                                 -- categoría para los filtros del paso 2
               check (category in ('flores', 'chocolates', 'velas', 'vino', 'accesorios')),
  subtitle     text not null,                                -- texto pequeño en mayúsculas sobre el título ("FLORES DE CORTE FRESCO")
  name         text not null check (char_length(name) between 2 and 120),
  description  text not null,
  price        numeric(10, 2) not null check (price > 0),    -- numeric = decimal exacto (evita errores de redondeo del dinero)
  image_url    text,                                         -- URL pública de la foto (Supabase Storage); puede quedar vacía
  tag          text,                                         -- etiqueta opcional sobre la foto ("375 ml · Método tradicional")
  is_active    boolean not null default true,                -- false = se oculta del catálogo sin borrarlo (los pedidos viejos siguen apuntando a él)
  sort_order   int not null default 0,                       -- orden en que aparecen en la tienda
  created_at   timestamptz not null default now()
);

-- Índice para que el filtro "solo activos, ordenados" sea rápido cuando el catálogo crezca
create index if not exists products_active_order_idx on public.products (is_active, sort_order);

-- 2) RLS: el catálogo es público para LEER (incluso sin iniciar sesión),
--    pero nadie puede insertar/editar/borrar desde el frontend.
--    Al no crear políticas de insert/update/delete, esas operaciones quedan bloqueadas.
--    Los productos los administras tú desde el panel de Supabase (Table Editor).
alter table public.products enable row level security;

drop policy if exists "Catálogo público" on public.products;
create policy "Catálogo público"
  on public.products for select
  to anon, authenticated
  using (is_active);   -- solo se ven los productos activos

grant select on public.products to anon, authenticated;

-- 3) Productos iniciales (seed). image_url queda en null: el frontend muestra un fondo
--    elegante mientras subes las fotos (ver instrucciones al final).
insert into public.products (slug, category, subtitle, name, description, price, tag, sort_order) values
  -- Flores
  ('bouquet-peonias-rosas', 'flores', 'Flores de corte fresco', 'Bouquet de peonías & rosas de jardín',
   'Peonías, rosas inglesas y eucalipto dólar atados a mano en papel de seda, con preservación hidratada para 48 horas.', 110.00, null, 10),
  ('ramo-tulipanes-blush', 'flores', 'Flores de temporada', 'Ramo de tulipanes blush',
   'Doce tulipanes en tonos rosa empolvado, envueltos en lino natural y cinta de algodón.', 95.00, null, 11),
  ('rosas-preservadas-cupula', 'flores', 'Flores liofilizadas', 'Rosas preservadas en cúpula',
   'Tres rosas preservadas que conservan su color hasta un año, bajo cúpula de vidrio soplado.', 120.00, 'Duran hasta 1 año', 12),

  -- Chocolates y dulces
  ('trufas-cacao-criollo', 'chocolates', 'Chocolatería de finca', 'Trufas belgas en cacao criollo',
   'Ocho trufas artesanales con ganache de espumante, flor de sal de Maras y praliné de almendra.', 85.00, '8 piezas', 20),
  ('macarons-seis', 'chocolates', 'Pastelería francesa', 'Caja de 6 macarons',
   'Frambuesa, pistacho, lúcuma, maracuyá, café y vainilla de Madagascar, hechos el mismo día.', 48.00, '6 piezas', 21),
  ('tableta-cacao-piura', 'chocolates', 'Cacao de origen único', 'Tableta de cacao blanco de Piura 70%',
   'Cacao fino de aroma con notas a frutos rojos y miel, en envoltura de papel algodón.', 32.00, '80 g', 22),

  -- Velas y aromas
  ('vela-azahar-ambar', 'velas', 'Aromaterapia & cera de soya', 'Vela aromática flor de azahar & ámbar',
   'Vaso de vidrio esmerilado con mecha de madera crepitante. Duración aproximada de 45 horas.', 70.00, '45 h', 30),
  ('vela-higo-cedro', 'velas', 'Cera de soya', 'Vela de higo & cedro',
   'Aroma cálido y amaderado en vaso de cerámica reutilizable. Duración aproximada de 30 horas.', 58.00, '30 h', 31),
  ('difusor-jazmin-te', 'velas', 'Aromas para casa', 'Difusor de varillas jazmín & té blanco',
   'Frasco de vidrio ámbar con varillas de ratán natural. Perfuma un ambiente por 8 semanas.', 65.00, '100 ml', 32),

  -- Vinos y espirituosos
  ('espumante-brut-375', 'vino', 'Cavas & espumantes', 'Espumante brut reserva',
   'Notas de brioche tostado, manzana asada y burbuja fina. Incluye funda de satén.', 135.00, '375 ml · Método tradicional', 40),
  ('malbec-reserva', 'vino', 'Vinos de autor', 'Tinto malbec reserva',
   'Doce meses en barrica francesa: ciruela madura, cacao y un final largo y sedoso.', 98.00, '750 ml', 41),
  ('pisco-acholado-ica', 'vino', 'Destilados peruanos', 'Pisco acholado de Ica',
   'Blend de uvas quebranta, italia y torontel. Ideal para un pisco sour de celebración.', 89.00, '500 ml · Ica', 42),

  -- Accesorios (libros, copas, joyas, cerámica)
  ('poemario-tela', 'accesorios', 'Lecturas para regalar', 'Poemario de bolsillo encuadernado en tela',
   'Antología de poesía amorosa en edición de bolsillo, con cinta de lectura y dedicatoria en blanco.', 45.00, null, 50),
  ('copas-cristal-par', 'accesorios', 'Para brindar', 'Par de copas de cristal tallado',
   'Dos copas de cristal sopladas y talladas a mano, protegidas en estuche de lino.', 80.00, 'Set de 2', 51),
  ('pulsera-plata-950', 'accesorios', 'Joyería de autor', 'Pulsera de plata 950 con dije',
   'Plata peruana 950 con dije de corazón grabable. Se entrega en bolsita de terciopelo.', 140.00, null, 52),
  ('taza-ceramica-esmaltada', 'accesorios', 'Cerámica artesanal', 'Taza de cerámica esmaltada a mano',
   'Pieza única torneada en taller limeño, con esmalte rosa empolvado y borde dorado.', 40.00, null, 53)
on conflict (slug) do nothing;   -- si el producto ya existe, no lo vuelve a insertar

-- ─────────────────────────────────────────────────────────────
-- CÓMO PONER LAS FOTOS (cuando las tengas):
-- 1. Storage → New bucket → nombre "products" → márcalo como Public.
-- 2. Sube la imagen (ej. trufas.webp) y copia su "public URL".
-- 3. Ejecuta, por cada producto:
--    update public.products
--    set image_url = 'https://TU-PROYECTO.supabase.co/storage/v1/object/public/products/trufas.webp'
--    where slug = 'trufas-cacao-criollo';
-- ─────────────────────────────────────────────────────────────
