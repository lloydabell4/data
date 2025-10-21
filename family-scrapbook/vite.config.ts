import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // VitePWA({
    //   registerType: 'autoUpdate',
    //   manifest: {
    //     name: 'Modern Family Scrapbook',
    //     short_name: 'Scrapbook',
    //     theme_color: '#0b5bd3',
    //     background_color: '#0b5bd3',
    //     icons: [],
    //   },
    // })
  ],
})
