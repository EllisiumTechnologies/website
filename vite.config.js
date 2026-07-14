import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api/leetcode': {
        target: 'https://leetcode.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/leetcode/, '/graphql'),
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 750,
    target: 'esnext',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('framer-motion') || id.includes('react-router-dom')) {
              return 'vendor'
            }
            if (id.includes('gsap') || id.includes('lenis')) {
              return 'animations'
            }
            if (id.includes('three')) {
              return 'three'
            }
          }
        },
      },
    },
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'gsap', 'lenis', 'framer-motion'],
  },
})
