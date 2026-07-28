# Despliegue — groupquimera.com.bo

## El problema que esto resuelve

Hoy el servidor reescribe **cualquier** URL a `index.html`. Una URL inventada
devuelve los mismos bytes que la home con un `200`, así que Google ve la home en
todas las direcciones. `npm run build` ahora pre-renderiza cada ruta a su propio
HTML (ver `scripts/prerender.mjs`), pero eso **no sirve de nada hasta que el
servidor deje de reescribir**. Ese cambio es lo único que hace falta acá.

## Pasos

1. `npm run build` — genera `dist/` con un `index.html` por ruta más `404.html`.
2. Copiar el contenido de `dist/` a la raíz del sitio.
3. Aplicar `deploy/nginx.conf.example` (el cambio clave es `try_files $uri $uri/ =404`).
4. `sudo nginx -t && sudo systemctl reload nginx`.

## Verificación (después de desplegar)

```bash
# cada página con SU título, no el de la home
for u in / /servicios /proyectos /nosotros /contacto; do
  curl -sL "https://groupquimera.com.bo$u" | grep -o '<title>[^<]*</title>'
done

# una URL inventada DEBE dar 404 (hoy da 200)
curl -s -o /dev/null -w "%{http_code}\n" https://groupquimera.com.bo/no-existe-xyz

# canonical correcto
curl -sL https://groupquimera.com.bo/servicios | grep -o '<link rel="canonical"[^>]*>'
```

Validadores oficiales: `search.google.com/test/rich-results` (schemas) y
`pagespeed.web.dev` (velocidad).

## OJO — producción NO se construye desde este repo

El `index.html` en vivo fue editado a mano en el servidor sobre un build viejo:
tiene un `@graph` de Organization + LocalBusiness y etiquetas hreflang que hasta
ahora NO estaban en el repo. Ya se portaron a `index.html` (blindaje), así que
este build los conserva — pero el primer deploy hay que hacerlo comparando el
HTML servido contra `dist/index.html`, no a ciegas.

## Vercel

Producción es nginx. Si además hay previews en Vercel, `vercel.json` ya quedó
alineado: sin el rewrite catch-all, sirve los archivos pre-renderizados y
devuelve 404 real en rutas desconocidas, igual que nginx.
