import type { Copy, Language } from "./copy";

/*
 * Contenido editable del sitio y su equivalencia con el documento de Sanity.
 * Este archivo no importa nada en ejecución: también lo usa el script que
 * genera el contenido inicial (studio/scripts/make-content.mts).
 */

/** Datos que no dependen del idioma. */
export type Facts = {
  years: number;
  projects: number;
  areas: number;
  /** Número de WhatsApp con indicativo, solo dígitos. */
  whatsapp: string;
};

export type SiteContent = { copy: Record<Language, Copy>; facts: Facts };

export const DEFAULT_FACTS: Facts = {
  years: 20,
  projects: 110,
  areas: 3,
  whatsapp: "573183323640",
};

/** Sin punto: Sanity no deja leer sin token los identificadores que lo llevan. */
export const SITE_DOCUMENT_ID = "site";

export type TextKey = Exclude<keyof Copy, "servicesLines">;

/** Cada texto editable y su ruta dentro del documento. */
export const TEXT_FIELDS: readonly (readonly [TextKey, string])[] = [
  ["heroSmall", "hero.eyebrow"],
  ["hero1", "hero.line1"],
  ["hero2", "hero.line2"],
  ["hero3", "hero.line3"],
  ["heroText", "hero.text"],

  ["servicesSmall", "services.eyebrow"],
  ["s1", "services.items.0.title"],
  ["s1Text", "services.items.0.text"],
  ["s2", "services.items.1.title"],
  ["s2Text", "services.items.1.text"],
  ["s3", "services.items.2.title"],
  ["s3Text", "services.items.2.text"],
  ["s4", "services.items.3.title"],
  ["s4Text", "services.items.3.text"],

  ["aboutSmall", "about.eyebrow"],
  ["aboutTitle", "about.title"],
  ["aboutValue1", "about.value1"],
  ["value2", "about.value2"],
  ["value3", "about.value3"],
  ["aboutLead", "about.lead"],
  ["about1", "about.text1"],
  ["about2", "about.text2"],
  ["about3", "about.text3"],
  ["aboutYearsTitle", "about.yearsTitle"],
  ["aboutYearsText", "about.yearsText"],
  ["projectsTitle", "about.projectsTitle"],
  ["projectsText", "about.projectsText"],
  ["resourcesTitle", "about.areasTitle"],
  ["resourcesText", "about.areasText"],

  ["experienceSmall", "experience.eyebrow"],
  ["experienceTitle", "experience.title"],
  ["experienceText", "experience.text1"],
  ["experienceText2", "experience.text2"],
  ["e1", "experience.sectors.0.title"],
  ["e1Text", "experience.sectors.0.text"],
  ["e2", "experience.sectors.1.title"],
  ["e2Text", "experience.sectors.1.text"],
  ["e3", "experience.sectors.2.title"],
  ["e3Text", "experience.sectors.2.text"],
  ["e4", "experience.sectors.3.title"],
  ["e4Text", "experience.sectors.3.text"],
  ["e5", "experience.sectors.4.title"],
  ["e5Text", "experience.sectors.4.text"],
  ["e6", "experience.sectors.5.title"],
  ["e6Text", "experience.sectors.5.text"],

  ["contactSmall", "contact.eyebrow"],
  ["contactTitle", "contact.title"],
  ["contactText", "contact.text"],
  ["whatsappMessage", "contact.whatsappMessage"],

  ["description", "seo.description"],
];

/** Las dos líneas del título de Servicios. */
export const SERVICES_LINES = ["services.line1", "services.line2"] as const;

/** Cada cifra y su ruta dentro del documento. */
export const NUMBER_FIELDS = [
  ["years", "about.years"],
  ["projects", "about.projects"],
  ["areas", "about.areas"],
] as const;

export const WHATSAPP_FIELD = "contact.whatsappNumber";

function read(source: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>((value, key) => (value as Record<string, unknown> | null | undefined)?.[key], source);
}

/**
 * Convierte el documento de Sanity en el contenido del sitio. Lo que no es
 * editable (menú, botones y mensajes del formulario) sale de `base`.
 * Lanza un error con la lista de campos que falten o no sean válidos.
 */
export function fromDocument(document: unknown, base: Record<Language, Copy>): SiteContent {
  if (!document) throw new Error(`Sanity: no hay un documento "${SITE_DOCUMENT_ID}" publicado.`);

  const problems: string[] = [];

  const number = (path: string) => {
    const value = read(document, path);
    if (typeof value === "number" && Number.isInteger(value) && value > 0) return value;
    problems.push(path);
    return 0;
  };

  const whatsapp = read(document, WHATSAPP_FIELD);
  if (typeof whatsapp !== "string" || !/^\d{8,15}$/.test(whatsapp)) problems.push(WHATSAPP_FIELD);

  const facts: Facts = {
    years: number("about.years"),
    projects: number("about.projects"),
    areas: number("about.areas"),
    whatsapp: String(whatsapp),
  };

  const text = (path: string, language: Language) => {
    const value = read(document, `${path}.${language}`);
    if (typeof value !== "string" || !value.trim()) {
      problems.push(`${path}.${language}`);
      return "";
    }
    // {years} y {projects} mantienen los textos iguales a las cifras.
    return value
      .trim()
      .replaceAll("{years}", String(facts.years))
      .replaceAll("{projects}", String(facts.projects));
  };

  const translate = (language: Language): Copy => {
    const copy: Copy = {
      ...base[language],
      servicesLines: [text(SERVICES_LINES[0], language), text(SERVICES_LINES[1], language)],
    };
    for (const [key, path] of TEXT_FIELDS) copy[key] = text(path, language);
    return copy;
  };

  const copy = { en: translate("en"), it: translate("it"), es: translate("es") };

  if (problems.length) {
    throw new Error(`Sanity: faltan o no son válidos estos campos: ${problems.join(", ")}`);
  }
  return { copy, facts };
}
