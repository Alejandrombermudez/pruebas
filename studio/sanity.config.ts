import { esESLocale } from "@sanity/locale-es-es";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schemas/index.ts";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
if (!projectId) {
  throw new Error("Falta SANITY_STUDIO_PROJECT_ID. Copia .env.example a .env (ver README.md).");
}

// El sitio es un solo documento: se edita y se publica, pero no se duplica ni se borra.
const SITE_ACTIONS = new Set(["publish", "discardChanges", "restore"]);

export default defineConfig({
  name: "vireo",
  title: "Vireo",
  projectId,
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [
    esESLocale(),
    structureTool({
      title: "Contenido",
      structure: (S) =>
        S.list()
          .title("Vireo")
          .items([
            S.listItem()
              .id("site")
              .title("Contenido del sitio")
              .child(S.document().schemaType("site").documentId("site").title("Contenido del sitio")),
          ]),
    }),
  ],
  // Panel solo en español, sin depender del idioma del navegador.
  i18n: { locales: (locales) => locales.filter(({ id }) => id === "es-ES") },
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({ schemaType }) => schemaType !== "site"),
  },
  document: {
    newDocumentOptions: () => [],
    actions: (actions, { schemaType }) =>
      schemaType === "site"
        ? actions.filter(({ action }) => action !== undefined && SITE_ACTIONS.has(action))
        : actions,
  },
});
