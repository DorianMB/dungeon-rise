import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { artAssetDiscoveryPlugin } from './build/artAssetDiscovery.js'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    artAssetDiscoveryPlugin(),
  ],
})
