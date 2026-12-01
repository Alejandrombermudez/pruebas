# Panel de contenido de Vireo

Panel de Sanity para editar los textos del sitio en español, inglés e italiano, las cifras
y el WhatsApp. El diseño, el menú, los botones y el formulario siguen en el código.

El sitio lee el contenido **al compilar**. Al publicar en Sanity, un aviso (webhook) le pide
a Vercel que vuelva a compilar. Si Sanity falla o falta un texto, la compilación se detiene
y sigue en línea la versión anterior. Sin `SANITY_PROJECT_ID`, el sitio usa los textos de
`app/(site)/copy.ts`.

## Antes de importar o publicar: revisa la cuenta

La sesión de Sanity es una sola para todo el computador, aunque cambies de carpeta. Mira
con qué correo está abierta antes de cada paso:

```bash
npx sanity debug
```

Si no es la cuenta de este proyecto, cámbiala con `npx sanity logout` y `npx sanity login`.

## 1. Preparar el proyecto

1. En [sanity.io/manage](https://www.sanity.io/manage), crea un proyecto `Vireo` con un
   dataset público `production`. Es solo para contenido del sitio: nada privado.
2. Copia `.env.example` a `.env` y escribe el Project ID. No hacen falta tokens.
3. Instala, revisa y carga los textos actuales:

```bash
npm install
npm run check
npm run content
npx sanity datasets import content/site.ndjson -p PROJECT_ID -d production --missing
```

`--missing` no toca lo que ya existe. **No uses `--replace`**: borraría los cambios hechos
en el panel.

4. Pruébalo con `npm run dev` (http://localhost:3333) y publícalo con `npm run deploy`.
   Guarda en `.env` el identificador que entrega (`SANITY_STUDIO_APP_ID`).

El nombre `*.sanity.studio` no se puede pasar a otra cuenta: usa uno de prueba
(`vireo-pruebas`) y deja el definitivo para la cuenta del cliente.

## 2. Conectar Vercel

1. En *Settings > Environment Variables*, crea `SANITY_PROJECT_ID` de tipo Config. Para
   probar, ponla solo en **Preview** y en la rama `sanity`.
2. En *Settings > Git > Deploy Hooks*, crea un hook para la rama que quieras actualizar.
   **Su dirección es privada**: quien la tenga puede lanzar compilaciones.
3. En Sanity, *API > Webhooks*, crea uno con esa dirección: dataset `production`, método
   POST, al crear y actualizar, con el filtro `_id == "site"` y sin borradores.
4. Publica un cambio pequeño y confirma que aparezca en la vista previa.

## 3. Pasar a la cuenta del cliente

1. El cliente crea su proyecto y te invita como administrador. No hace falta su contraseña.
2. Avisa que nadie edite el panel de prueba y exporta el contenido, con el `.env` todavía
   en el proyecto de prueba: `npx sanity datasets export production vireo.tar.gz`
3. Impórtalo en el proyecto del cliente, que debe estar vacío:
   `npx sanity datasets import vireo.tar.gz -p PROJECT_ID_CLIENTE -d production`
4. En `.env`, cambia el Project ID y el nombre del panel, y deja vacío
   `SANITY_STUDIO_APP_ID`. Publica con `npm run deploy`.
5. Cambia `SANITY_PROJECT_ID` en Vercel y vuelve a desplegar. El webhook y los usuarios no
   se copian: créalos otra vez.
6. Publica un cambio desde la cuenta del cliente y comprueba que llegue al sitio. Solo
   después retira el proyecto de prueba.

## Cambiar los campos

Los campos están en `schemas/site.ts` y su equivalencia con el sitio en
`app/(site)/content.ts`: si cambia uno, cambia el otro. `npm run content` comprueba que
coincidan con los textos del código.
