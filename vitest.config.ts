import { defineConfig } from 'vitest/config'

// Config separada de vite.config.ts a propósito: los tests no necesitan los
// plugins de React, Tailwind ni el optimizador de imágenes, y así no hay forma
// de que un cambio acá afecte al build de producción.
export default defineConfig({
  test: {
    // Entorno node: lo que se testea es lógica pura (armado de URLs). Sin DOM
    // no hace falta jsdom, que es una dependencia grande y lenta de arrancar.
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
