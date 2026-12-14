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

El registro e inicio de sesión usan correo y contraseña.

---

## Estado actual (14/12/2026)

### ▶ Por aquí se continúa

**Siguiente punto: "Sellar y preparar el pedido"** (ver Pendiente 2): tablas de pedidos en Supabase → animación con carga 0–100 % → boleta → botón a WhatsApp. Después, el historial (Pendiente 3).

Antes de empezar, revisar las **Preguntas abiertas** del final. La más importante es el número real de WhatsApp.

Rama: `paso4`. Al cierre del 14/12 el paso 4 y los arreglos de móvil **no tenían commit** (comprobar con `git status`).

Probado en modo demo (escritorio en el paso 4; móvil a 390 px en el header y los pasos). Falta probar el paso 4 con el Supabase real.

| Parte | Estado |
|---|---|
| Inicio (hero, ritual, inspiración, sellos, footer) | ✅ Hecho |
| Registro / inicio de sesión, rutas privadas | ✅ Hecho |
| Paso 1 · Elige tu caja | ✅ Hecho |
| Paso 2 · Añadir productos | ✅ Hecho |
| Paso 3 · Personaliza tu carta | ✅ Hecho |
| Paso 4 · Confirma (entrega) | ✅ Hecho (con valores de ejemplo, ver abajo) |
| Móvil: menú del header y "Listo" en pasos completados | ✅ Hecho |
| Animación de armado + boleta + WhatsApp | ❌ Pendiente |
| Guardar pedido en Supabase | ❌ Pendiente |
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
| Envíos, horarios, pagos y reglas de fecha | `src/data/delivery.js` |
| Header y menú móvil | `src/components/layout/Navbar.jsx` y `MobileMenu.jsx` |
| Barra de pasos | `src/components/builder/Stepper.jsx` |
| Historial (temporal) | `src/pages/Orders.jsx` |

Notas:

- El borrador del regalo se guarda en `sessionStorage` (`elora-gift-draft`).
- El total que se ve hoy es **estimado**. El total real debe calcularlo la base de datos al crear el pedido.
- Colores y fuentes: `src/index.css` (`primary` #4a1e2d, `secondary` rosa, `tertiary` dorado; Playfair Display + Plus Jakarta Sans). Clases propias: `.card`, `.eyebrow`, `.btn-primary`.
- El código está comentado en español.

---

## Paso 4 "Confirma / Entrega" (hecho)

El botón "Sellar y preparar pedido" solo valida los datos y muestra un aviso; todavía no anima, ni guarda, ni abre WhatsApp. El número de pedido aún no se muestra (lo generará la base de datos).

**Valores de ejemplo por confirmar** (`src/data/delivery.js`): distritos y costos de envío, anticipación mínima (1 día), máximo 3 meses, "Alta demanda" (domingos, 24/12 y 14/02).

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

## Pendiente 2 · Al presionar "Sellar y preparar pedido"

1. La pantalla cambia por completo a una **animación de armado del pedido**.
2. **Barra de carga de 0 % a 100 %**.
3. Debajo de la animación aparece la **boleta de compra**.
4. **Botón a WhatsApp** con un mensaje que ya trae todos los datos de la caja, para que el usuario solo lo envíe al número registrado.
5. El pedido **se guarda en una tabla de Supabase** durante la animación o antes de abrir WhatsApp.

## Pendiente 3 · Historial de pedidos

- Se entra desde el header ("Historial de pedidos", `/historial`).
- Muestra todos los pedidos que el usuario hizo hasta la fecha.
- Diseño: el usuario puede enviar uno después; si no, seguir el estilo actual de la web.

---

## Detalles técnicos a resolver en la implementación

- Crear `supabase/orders.sql`: tablas de pedidos y detalle, con RLS para que cada usuario vea solo los suyos.
- Calcular precios, envío y total en la base de datos (función RPC), no confiar en el navegador.
- Generar el número de pedido en la base de datos.
- Vaciar el borrador (`reset`) después de guardar el pedido, evitando pedidos duplicados.

## Preguntas abiertas

1. **Número de WhatsApp del negocio:** `src/data/content.js` tiene `51987654321`, que parece de ejemplo. ¿Cuál es el real?
2. **Costo de envío por distrito:** el diseño solo muestra San Isidro = S/ 20. ¿Qué distritos se atienden y cuánto cuesta cada uno?
3. **Reglas del calendario:** ¿con cuántos días de anticipación se puede pedir? ¿Qué días son de "Alta demanda"? ¿Hay días sin reparto?
4. **Factura con RUC:** se piden RUC y razón social. ¿Está bien así?

---

## Imágenes

En `public/images/`: `hero.jpg`, `maison-interior.jpg`, `petite-interior.jpg`, `royale-interior.jpg`.
Las fotos de productos van en Supabase Storage (instrucciones al final de `supabase/products.sql`).
