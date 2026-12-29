import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  plugins: [VitePWA({
    registerType: 'autoUpdate',
    manifest: {
      name: 'Anatomi 3D', short_name: 'Anatomi 3D', lang: 'ms', start_url: './', scope: './', display: 'standalone', orientation: 'any',
      background_color: '#133a3d', theme_color: '#1c4a4c', categories: ['education', 'medical'],
      description: 'Atlas anatomi manusia 3D: buka lapisan demi lapisan, lihat organ bergerak, terangkan kepada pesakit.',
      icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }]
    },
    workbox: { globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,bin,json}'], maximumFileSizeToCacheInBytes: 12e6 }
  })]
});
