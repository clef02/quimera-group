import { defineConfig } from '@playwright/test'

// Corre contra un server que se levanta a mano (build + nginx-sim + API), NO
// contra `npm run dev` ni `vite preview` — ese último hace SPA fallback y
// esconde justo los bugs de ruteo (404 reales, redirects) que importa cazar.
//
// Pasos para reproducir (ver e2e/nginx-sim.mjs):
//   1. cd ../quimera-group-api && npm run build
//   2. DB_SYNC=false PORT=3010 node dist/main            (puerto libre, nunca 3001)
//   3. cd quimera-group && npm run build
//   4. SIM_ROOT="$(pwd)/dist" SIM_API_PORT=3010 SIM_PORT=4200 node e2e/nginx-sim.mjs
//   5. npm run test:e2e
//
// channel: 'chrome' usa el Chrome del sistema en vez de la build aislada de
// Playwright: el 31/07/2026 el CDN de distribución de Microsoft
// (playwright.download.prss.microsoft.com) devolvía 400 con
// X-DSGatewayServiceAPI-ErrorCode 20012 para el chromium bundleado — un
// problema del lado de Microsoft, no de esta red. Si en el futuro
// `npx playwright install chromium` funciona sin drama, se puede sacar esta
// línea y usar el navegador propio de Playwright.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4200',
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
})
