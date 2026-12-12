import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// This repository builds only MEA BOKO Coffee Ethiopia.
// Other MEA BOKO products are deployed from their own application repositories.
const isNativeBuild = process.env.CAPACITOR_BUILD === '1'

export default defineConfig({
  plugins: [react()],
  base: isNativeBuild ? './' : '/COFDEE-MARKET-ETHIOPIA-/',
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
  },
})
