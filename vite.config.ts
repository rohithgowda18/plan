import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'p27/fit/protein-bowl-0.webp',
        'p27/fit/protein-bowl-1.webp',
        'p27/fit/protein-bowl-2.webp',
        'p27/fit/protein-bowl-3.webp',
        'audio/*.mp3',
      ],
      manifest: {
        name: 'My 2027',
        short_name: 'My 2027',
        description: 'A planner that keeps score for you, every day.',
        theme_color: '#0a1230',
        background_color: '#0a1230',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [
          {
            src: 'p27/icon-180.png',
            sizes: '180x180',
            type: 'image/png',
          },
          {
            src: 'p27/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
        shortcuts: [
          { name: 'Log Workout', short_name: 'Workout', url: './?go=fitness', icons: [{ src: 'p27/icon-180.png', sizes: '180x180' }] },
          { name: '+1 Water', short_name: 'Water', url: './?go=water', icons: [{ src: 'p27/icon-180.png', sizes: '180x180' }] },
          { name: 'Start Focus', short_name: 'Focus', url: './?go=focus', icons: [{ src: 'p27/icon-180.png', sizes: '180x180' }] },
        ],
      },
    }),
  ],
});
