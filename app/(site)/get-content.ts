import { cacheLife } from "next/cache";
import { DEFAULT_FACTS, SITE_DOCUMENT_ID, fromDocument } from "./content";
import type { SiteContent } from "./content";
import { COPY } from "./copy";

/**
 * Contenido del sitio. Con SANITY_PROJECT_ID se lee de Sanity al compilar; sin
 * esa variable se usan los textos de copy.ts. Cada despliegue lo vuelve a leer.
 *
 * Si Sanity falla o falta un campo, la compilación se detiene a propósito y
 * Vercel mantiene en línea la versión anterior.
 */
export async function getContent(): Promise<SiteContent> {
  "use cache";
  cacheLife("max");

  const projectId = process.env.SANITY_PROJECT_ID;
  if (!projectId) return { copy: COPY, facts: DEFAULT_FACTS };

  const dataset = process.env.SANITY_DATASET || "production";
  const url = new URL(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}`);
  url.searchParams.set("query", "*[_id == $id][0]");
  url.searchParams.set("$id", JSON.stringify(SITE_DOCUMENT_ID));
  url.searchParams.set("perspective", "published");

  // "no-store": la caché de fetch se conserva entre compilaciones (también en Vercel)
  // y volvería a servir el contenido anterior. Lo que guarda la página es "use cache".
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`Sanity respondió ${response.status} al leer el contenido.`);

  const { result } = (await response.json()) as { result: unknown };
  return fromDocument(result, COPY);
}
