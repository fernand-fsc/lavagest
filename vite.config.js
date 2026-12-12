import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Caminho onde o app é publicado. Padrão "/" (local e Netlify).
// No GitHub Pages o workflow define BASE_PATH=/lavagest/
const base = process.env.BASE_PATH || '/'

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'LavaGest - Gestão de Lava-Jato',
        short_name: 'LavaGest',
        description: 'Sistema de gerenciamento de lava-jato',
        lang: 'pt-BR',
        theme_color: '#14532d',
        background_color: '#f5f7f6',
        display: 'standalone',
        orientation: 'any',
        id: base,
        start_url: base,
        scope: base,
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Arquivos estáticos do build (JS, CSS, HTML, ícones, fontes) ficam em pré-cache:
        // o app abre mesmo sem conexão. Nenhum dado de negócio é sincronizado offline.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        navigateFallback: `${base}index.html`,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // Imagens e fontes adicionadas futuramente: cache-first
            urlPattern: ({ request }) => ['image', 'font'].includes(request.destination),
            handler: 'CacheFirst',
            options: {
              cacheName: 'lavagest-estaticos',
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
})
