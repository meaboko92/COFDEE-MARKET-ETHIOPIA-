import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages uses a repository subpath; Capacitor apps load from their local
// WebView root, so native builds must use a relative asset base.
const isNativeBuild = process.env.CAPACITOR_BUILD === '1'

export default defineConfig({
  plugins: [react()],
  base: isNativeBuild ? './' : '/COFDEE-MARKET-ETHIOPIA-/',
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        sellRent: 'sell-rent.html',
        machinery: 'machinery.html',
        vehicles: 'vehicles.html',
        realEstate: 'real-estate.html',
        mining: 'mining.html',
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
  },
})
