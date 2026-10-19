# ÉLORA · El arte de regalar

React + Vite + Tailwind v4 + Supabase.

## Arrancar
```bash
npm install
cp .env.example .env   # pega tu URL y anon key
npm run dev
```
Sin `.env` la app corre en **modo demo** (la sesión se guarda en localStorage).

## Supabase (una sola vez)
1. Authentication → Sign In / Providers → activar **Allow anonymous sign-ins**.
2. SQL Editor → ejecutar `supabase/schema.sql`.

## Imágenes
Colócalas en `public/images/`:
- `hero.jpg` (portada)
- `inspiracion-1.jpg`, `inspiracion-2.jpg` (sección Inspiración)

Los textos de las secciones están en `src/data/content.js`.
