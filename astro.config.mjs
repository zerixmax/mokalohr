import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import AstroPWA from '@vite-pwa/astro';
import node from '@astrojs/node';

export default defineConfig({
  output: 'server',
  adapter: node({
    mode: 'standalone',
  }),
  site: 'https://mokalo.hr',
  image: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cms.mokalo.hr',
      },
    ],
  },
  vite: {
    plugins: [tailwindcss()],
  },
  redirects: {
    // Stari QR linkovi → kanonski slugovi iz CMS-a (slugovi se nikad ne mijenjaju)
    '/QRvina/buraplavac.html': '/hr/vina/bura-plavac',
    '/QRvina/RukatacBura.html': '/hr/vina/bura-rukatac',
    '/en/QRvina/buraplavac.html': '/en/vina/bura-plavac',
    '/en/QRvina/RukatacBura.html': '/en/vina/bura-rukatac',

    // Legacy -2024 putanje (nema ih u CMS-u) → kanonski slugovi
    '/hr/vina/bura-plavac-2024': '/hr/vina/bura-plavac',
    '/hr/vina/bura-rukatac-2024': '/hr/vina/bura-rukatac',
    '/en/vina/bura-plavac-2024': '/en/vina/bura-plavac',
    '/en/vina/bura-rukatac-2024': '/en/vina/bura-rukatac',
    '/vina/bura-plavac-2024': '/hr/vina/bura-plavac',
    '/vina/bura-rukatac-2024': '/hr/vina/bura-rukatac',
  },
  i18n: {
    defaultLocale: 'hr',
    locales: ['hr', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    AstroPWA({
      mode: 'production',
      base: '/',
      scope: '/',
      registerType: 'autoUpdate',
      manifest: {
        name: 'Mrgudić Bura Vina',
        short_name: 'Bura Vina',
        description: 'Digitalne etikete vrhunskih peljeških vina',
        theme_color: '#f7f3e9',
        background_color: '#f7f3e9',
        display: 'standalone',
        icons: [
          {
            src: 'favicon.svg',
            sizes: '48x48 72x72 96x96 128x128 256x256 512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        navigateFallback: '/404',
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,webp}'],
      },
    }),
  ],
});