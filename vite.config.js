import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      devOptions: {
        enabled: false,
      },
      includeAssets: [
        'favicon.svg',
        'favicon-32x32.png',
        'apple-touch-icon.png',
        'pwa-192x192.png',
        'pwa-512x512.png',
        'pwa-maskable-512x512.png',
      ],
      manifest: {
        id: '/',
        scope: '/',
        start_url: '/home',
        name: 'WardrobeX — Campus Fashion Rental',
        short_name: 'WardrobeX',
        description:
          'Peer-to-peer campus fashion rental marketplace for Parul University students.',
        lang: 'en',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#FAFAFA',
        background_color: '#FAFAFA',
        categories: ['shopping', 'lifestyle'],
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
        shortcuts: [
          {
            name: 'Explore',
            short_name: 'Explore',
            description: 'Browse verified campus outfits',
            url: '/explore',
            icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
          },
          {
            name: 'List a Piece',
            short_name: 'List',
            description: 'Publish an outfit from your hostel closet',
            url: '/listing/new',
            icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
          },
          {
            name: 'Messages',
            short_name: 'Chat',
            description: 'Coordinate campus handover in chat',
            url: '/chat',
            icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
          },
        ],
      },
      workbox: {
        // Precache app shell only; exclude large hero & avatar images
        globPatterns: ['**/*.{js,css,html,ico,svg}', 'pwa-*.png', 'apple-touch-icon.png', 'favicon-32x32.png'],
        globIgnores: [
          '**/node_modules/**/*',
          '**/assets/*hero*',
          '**/assets/*avatar*',
          '**/assets/*editorial*',
          '**/assets/*logo*',
        ],
        maximumFileSizeToCacheInBytes: 2 * 1024 * 1024,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/__/],
        cleanupOutdatedCaches: true,
        skipWaiting: false,
        clientsClaim: false,
        runtimeCaching: [
          // Strict NetworkOnly rules for Firebase Auth/Firestore, Cloudinary uploads, EmailJS
          {
            urlPattern: ({ url }) =>
              url.hostname.includes('firestore.googleapis.com') ||
              url.hostname.includes('identitytoolkit.googleapis.com') ||
              url.hostname.includes('securetoken.googleapis.com') ||
              url.hostname.includes('firebaseio.com') ||
              url.hostname.includes('firebasestorage.googleapis.com') ||
              url.hostname.endsWith('.firebaseapp.com') ||
              url.hostname === 'api.emailjs.com' ||
              url.hostname === 'api.cloudinary.com',
            handler: 'NetworkOnly',
            method: 'GET',
          },
          {
            urlPattern: ({ url }) =>
              url.hostname === 'api.cloudinary.com' ||
              url.hostname === 'api.emailjs.com' ||
              url.hostname.includes('firestore.googleapis.com') ||
              url.hostname.includes('identitytoolkit.googleapis.com') ||
              url.hostname.includes('securetoken.googleapis.com'),
            handler: 'NetworkOnly',
            method: 'POST',
          },
          // Google Fonts stylesheets
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'google-fonts-stylesheets',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          // Google Fonts files
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.gstatic.com',
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webfonts',
              cacheableResponse: { statuses: [0, 200] },
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
          // Local bundled images + Cloudinary/Unsplash GET images only
          {
            urlPattern: ({ request, url }) =>
              request.method === 'GET' &&
              (request.destination === 'image' ||
                url.hostname === 'res.cloudinary.com' ||
                url.hostname === 'images.unsplash.com'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'wardrobex-images',
              cacheableResponse: { statuses: [0, 200] },
              expiration: {
                maxEntries: 80,
                maxAgeSeconds: 60 * 60 * 24 * 30,
                purgeOnQuotaError: true,
              },
            },
          },
        ],
      },
    }),
  ],
});
