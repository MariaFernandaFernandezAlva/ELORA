import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Tailwind v4 ya no usa tailwind.config.js: se conecta como plugin de Vite
// y toda la configuración (colores, fuentes) vive en src/index.css.
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
