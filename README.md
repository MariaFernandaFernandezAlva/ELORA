# ÉLORA · El arte de regalar

Tienda de cofres de regalo personalizados. El usuario arma su cofre en 4 pasos, programa la entrega y coordina el pago por WhatsApp (**no hay cobros en la web**).

**Stack:** React 19 + Vite + Tailwind v4 + Supabase + React Router + lucide-react.

---

## Arrancar

```bash
npm install
npm run dev
```

Crea un archivo `.env` en la raíz (no se sube a git):

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

Sin `.env` la app corre en **modo demo** (sesión en localStorage), pero el catálogo del paso 2 no carga porque lee de Supabase.

## Supabase (una sola vez)

En SQL Editor, ejecutar:

1. `supabase/schema.sql` → tabla `profiles` (nombre y celular) + trigger de registro.
2. `supabase/products.sql` → tabla `products` (catálogo) con datos iniciales.
3. `supabase/catalog.sql` → **precios y reglas**: cajas, distritos (envío), franjas horarias y reglas del calendario.
4. `supabase/orders.sql` → pedidos (`orders`, `order_items`) y las funciones `create_order` y `mark_order_sent`.

Respetar el orden. Se pueden volver a ejecutar sin duplicar datos ni pisar los precios que ya editaste.

**Para cambiar un precio, un costo de envío o una regla del calendario:** Table Editor de Supabase (`boxes`, `districts`, `time_slots`, `delivery_rules`). No hay que tocar el código.

El registro e inicio de sesión usan correo y contraseña.

---

## Estado actual (15/12/2026)

### ▶ Por aquí se continúa

**Fases A y B hechas, falta probarlas con el Supabase real.** Pasos para probar: ejecutar `catalog.sql` y `orders.sql`, iniciar sesión, armar un cofre y pulsar "Sellar y preparar pedido".

Después sigue el **historial** (`/historial`, Pendiente 3). Se diseña más adelante.

**WhatsApp:** el número está en `src/data/content.js` (`WHATSAPP_URL`, hoy `51987654321`, de ejemplo). Se cambia a mano.

Rama: `paso4`. Las Fases A y B aún no tienen commit.

| Parte | Estado |
|---|---|
| Inicio, registro / sesión, rutas privadas | ✅ Hecho |
| Pasos 1 a 4 del armador | ✅ Hecho |
| Precios y reglas en Supabase (`catalog.sql`) | ✅ Hecho (por ejecutar en Supabase) |
| Guardar pedido en Supabase (`orders.sql`) | ✅ Hecho (por ejecutar en Supabase) |
| Animación de armado 0–100 % + boleta + botón a WhatsApp | ✅ Hecho |
| Animación del armado del regalo (cofre, carta, cierre y bolsa ÉLORA) | ✅ Hecho |
| Historial de pedidos (`/historial`) | ❌ Pendiente (página temporal vacía) |

---

## Dónde está cada cosa

| Tema | Archivo |
|---|---|
| Rutas | `src/App.jsx` |
| Armador y cambio de paso | `src/pages/BuildGift.jsx` |
| Estado del regalo (caja, productos, carta, paso) | `src/context/GiftBuilderContext.jsx` |
| Sesión y perfil del comprador | `src/context/AuthContext.jsx` |
| Cajas, colores, diseños, pasos, `formatPrice` | `src/data/boxes.js` |
| Motivos, caligrafías, sellos | `src/data/card.js` |
| Categorías | `src/data/categories.js` |
| Textos del Inicio y número de WhatsApp | `src/data/content.js` |
| Componentes de los pasos | `src/components/builder/` |
| Paso 4: pantalla, calendario y resumen | `src/components/builder/ConfirmStep.jsx` y `confirm/` |
| Precios y reglas (cajas, envíos, franjas, calendario) | Supabase: `supabase/catalog.sql`, leídos por `src/context/CatalogContext.jsx` |
| Métodos de pago, fechas y validación del paso 4 | `src/data/delivery.js` |
| Pantalla de sellado, barra de carga y boleta | `src/components/builder/seal/` |
| Animación del armado (4 escenas: curaduría, carta, cierre, bolsa) | `src/components/builder/pack/` (`PackingAnimation.jsx` une las escenas) |
| Productos del pedido → dibujo de cada regalo en la animación | `src/utils/packing.js` |
| Llamadas a Supabase de pedidos / mensaje de WhatsApp | `src/lib/orders.js`, `src/utils/orderMessage.js` |
| Header y menú móvil | `src/components/layout/Navbar.jsx` y `MobileMenu.jsx` |
| Barra de pasos | `src/components/builder/Stepper.jsx` |
| Historial (temporal) | `src/pages/Orders.jsx` |

Notas:

- El borrador del regalo se guarda en `sessionStorage` (`elora-gift-draft`).
- El total del armador es **estimado**. El total real lo calcula `create_order` en la base de datos y es el que sale en la boleta y en WhatsApp.
- Colores y fuentes: `src/index.css` (`primary` #4a1e2d, `secondary` rosa, `tertiary` dorado; Playfair Display + Plus Jakarta Sans). Clases propias: `.card`, `.eyebrow`, `.btn-primary`.
- El código está comentado en español.

---

## Paso 4 "Confirma / Entrega" (hecho)

El botón "Sellar y preparar pedido" valida los datos y pasa a la pantalla de armado (ver abajo).

Los distritos, costos de envío, franjas, anticipación (1 día), máximo 3 meses y "Alta demanda" (domingos, 24/12 y 14/02) son **valores de ejemplo** sembrados en `supabase/catalog.sql`. Se editan en Supabase.

Especificación original:

Dos columnas. **Ya NO lleva la barra inferior** (`ItemsBar`) de los pasos anteriores.

### Columna izquierda

**A. Programación de entrega ceremonial** (etiqueta "Logística de guante blanco")
- Calendario mensual con flechas, días pasados deshabilitados, día "Elegido" resaltado y aviso de "Alta demanda".
- Línea "Fecha fijada: …" con la etiqueta "Corte fresco confirmado".
- Franja horaria (se elige una):
  - Matutino Atelier · 09:00 – 13:00
  - Tarde Dorada · 14:00 – 18:30
  - Preciso Concierge · ventana de 30 min · **+S/ 15.00**

**B. Coordenadas del agasajo y entrega**
- Destinatario / quien recibe
- Teléfono discreto de recepción ("solo para aviso en puerta")
- Dirección completa
- Distrito / zona (lista desplegable)
- Referencias para el chofer
- Casilla "Protocolo de sorpresa absoluta"
- Casilla "Requiero factura comercial con RUC"
- Datos del remitente (nombre, teléfono, correo), tomados del perfil

**C. Preferencia de pago para coordinación**
- Yape / Plin (sin comisión extra)
- Transferencia (BCP, BBVA, Interbank)
- Link de pago (Visa / Mastercard, Niubiz / Izipay, enviado por WhatsApp)
- Nota "¿Cómo finaliza tu compra?": se redirige a WhatsApp con el detalle y ahí se confirman disponibilidad y cuentas.

### Columna derecha · "Resumen Maestro" (todo lo elegido hasta ahora)

- Cabecera burdeos con número de pedido (ej. `#AD-8492`).
- Módulo 01 · Cofre de base: imagen, nombre, medidas, descripción, precio.
- Módulo 02 · Curaduría: cada producto con foto, ranura y precio.
- Módulo 03 · Caligrafía y lacre (cortesía): sello, mensaje, destinatario y remitente.
- Desglose: cofre + complementos + papelería (S/ 0) + acondicionamiento (S/ 0) + envío según distrito (+ extra de franja si aplica).
- **Total maestro final** (incluye IGV).
- Botón **"Sellar y preparar pedido"**.
- Tres garantías (chofer, tracking GPS y foto de entrega, atención por WhatsApp).
- Tarjeta aparte: "¿Deseas personalizar algún detalle extra?" con botón **Chat**.

---

## Sellar y preparar el pedido (hecho)

1. "Sellar" valida y reemplaza todo el armador por la pantalla de armado (`OrderFlow`).
2. Se llama a `create_order` (valida y calcula precios, envío, total e IGV en la base de datos) mientras corre la barra 0–100 %. La barra espera en 92 % hasta que el servidor responde.
3. Al llegar a 100 %, en el lugar del cofre se reproduce solo la animación del armado (ver abajo). Debajo aparece la boleta con los datos guardados.
4. El botón abre WhatsApp con el mensaje armado y marca el pedido como `enviado` (`mark_order_sent`).
5. Al guardarse, el borrador se vacía y el id del pedido queda en `sessionStorage` (`elora-placed-order`). Si el usuario recarga, ve su boleta sin crear otro pedido. "Armar otro cofre" lo olvida.

**Animación del armado** (`pack/PackingAnimation.jsx`): 4 escenas seguidas, con puntos de progreso y botones "Ir al final" y "Repetir desde el inicio":
1. **Curaduría:** los regalos reales del pedido caen al cofre.
2. **Carta:** la carta entra al sobre, se cierra la solapa y cae el lacre elegido.
3. **Cierre:** el sobre entra al cofre, baja la tapa y se sella con el lacre.
4. **Entrega:** el cofre cerrado entra a la bolsa crema con el sello de ÉLORA al centro (`BagScene.jsx`).

- Solo recibe el `order` (con `order_items`), así que se puede reutilizar en el historial.
- Sin animaciones en el sistema (`prefers-reduced-motion`): se ve el estado final de cada escena.
- Si se recarga la página con un pedido ya guardado, se salta la barra de carga y la animación del armado arranca sola.
- La decisión de animar la barra se toma una sola vez al entrar (`useState` en `OrderFlow`). Antes, al guardarse el pedido, la barra se cortaba en ~9 %.

**Estados del pedido** (sin panel de administración): solo `borrador` (guardado, aún no enviado a WhatsApp) y `enviado`.

**Sin duplicados:** `create_order` recibe una `idempotency_key` (guardada en el borrador, se renueva si el borrador cambia). Repetir el envío devuelve el mismo pedido.

## Pendiente 3 · Historial de pedidos

- Se entra desde el header ("Historial de pedidos", `/historial`).
- Muestra todos los pedidos que el usuario hizo hasta la fecha.
- Cada pedido debe indicar si es **borrador** (guardado, aún no enviado a WhatsApp) o **enviado** a WhatsApp. Se toma de `orders.status`; la boleta (`OrderReceipt.jsx`) ya tiene esa etiqueta y se puede reutilizar.
- Se puede reutilizar `PackingAnimation` para volver a ver el armado de cada pedido.
- Diseño: el usuario puede enviar uno después; si no, seguir el estilo actual de la web.
- Se hará otro día.

---

## Decisiones tomadas

- **WhatsApp:** el número lo cambia el dueño a mano en `content.js`.
- **Envíos y calendario:** se mantienen los valores de ejemplo, editables en Supabase.
- **Factura con RUC:** se piden RUC y razón social.
- **Estados:** solo `borrador` y `enviado`; no habrá panel para la empresa.
- **Historial:** se diseña después; Claude propondrá el diseño.

---

## Imágenes

En `public/images/`: `hero.jpg`, `maison-interior.jpg`, `petite-interior.jpg`, `royale-interior.jpg`.
Las fotos de productos van en Supabase Storage (instrucciones al final de `supabase/products.sql`).
