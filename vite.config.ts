import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer'

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [
    react(),
    tailwindcss(),
    ViteImageOptimizer({
      // Los .webp ya salen comprimidos de scripts/images-to-webp.mjs. Volver a
      // codificarlos acá sería una segunda pasada con pérdida, sin ganancia.
      test: /\.(jpe?g|png|gif|tiff|svg|avif)$/i,
      png: { quality: 80 },
      jpeg: { quality: 78, mozjpeg: true },
      jpg: { quality: 78, mozjpeg: true },
      svg: {
        multipass: true,
        plugins: [
          {
            name: 'preset-default',
            params: { overrides: { removeViewBox: false } },
          } as never,
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      // Solo en el build de cliente: en SSR react y compañía se resuelven como
      // externos y Rollup rechaza agruparlos.
      // Sin esto todo lo compartido cae en un único chunk de ~690 KB que
      // bloquea la interactividad en cada ruta. Separado, el navegador
      // descarga los tres en paralelo y cachea vendor entre despliegues.
      output: isSsrBuild
        ? {}
        : {
            manualChunks: {
              vendor: ['react', 'react-dom', 'react-router'],
              animation: ['gsap', '@gsap/react', 'motion', 'lenis'],
            },
          },
    },
  },
}))
