# Vireo — sitio web

Sitio de Vireo S.A.S. en Next.js (App Router, TypeScript). Equivalente a la versión
HTML/CSS/JS `Vireo_Website_071126`: Home, Servicios, About, Experiencia y Contacto,
en EN/IT/ES, con logo animado en partículas y formulario vía Web3Forms.

Rutas:

- `/` — el sitio completo.
- `/preview` — dirección usada antes del lanzamiento; redirige a `/`.

La página "Coming Soon" se retiró con el lanzamiento y sigue en el historial de Git.

En escritorio, cada gesto de rueda o touchpad lleva a la sección siguiente
(`useSectionWheel` en `motion.ts`, más `scroll-snap` en CSS), con puntos de navegación a la
derecha. Las animaciones de entrada usan `[data-reveal]` y se desactivan con "reducir movimiento".

## Desarrollo

```bash
npm install
cp .env.example .env.local   # y completa NEXT_PUBLIC_WEB3FORMS_KEY
npm run dev
```

## Despliegue

Vercel: importar el repositorio y añadir `NEXT_PUBLIC_WEB3FORMS_KEY` en
Settings > Environment Variables. Cada rama genera su propia vista previa; la rama de
producción (normalmente `main`) es la que sirve el dominio.

## Contenido con Sanity (opcional)

Con `SANITY_PROJECT_ID`, el sitio lee de Sanity los textos, las cifras y el WhatsApp al
compilar. Sin esa variable usa los textos del código. El panel está en `studio/`, con su
propio `package.json` y su guía: [studio/README.md](studio/README.md).

## Estructura

- `app/(site)/site.tsx` — cabecera, menú, idioma, secciones y pie
- `app/(site)/sections.tsx` — Servicios, About (contadores) y Experiencia
- `app/(site)/contact-form.tsx` — formulario de contacto y botón de WhatsApp
- `app/(site)/hero-animation.tsx` + `hero-points.ts` — logo animado en canvas
- `app/(site)/copy.ts` — textos del sitio en los tres idiomas
- `app/(site)/content.ts` — contenido editable y su equivalencia con Sanity
- `app/(site)/get-content.ts` — lee el contenido al compilar
- `studio/` — panel de Sanity (proyecto aparte; no se instala con el sitio)
- `app/(site)/globals.css` — estilos del sitio (paleta Vireo)
- `app/fonts.ts` y `app/fonts/` — Open Sauce Sans (licencia OFL)
