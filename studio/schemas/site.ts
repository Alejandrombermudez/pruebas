import { defineArrayMember, defineField, defineType } from "sanity";
import { localized } from "./localized.ts";

const FIGURES_HINT =
  "Escribe {years} donde vayan los años de experiencia y {projects} donde vayan los proyectos: se reemplazan por las cifras de esta página.";

/** Lista de tarjetas de cantidad fija: el diseño tiene un lugar para cada una. */
const cards = (name: string, title: string, count: number, description: string, sortable: boolean) =>
  defineField({
    name,
    title,
    description,
    type: "array",
    of: [defineArrayMember({ type: "card" })],
    options: {
      sortable,
      disableActions: ["add", "addBefore", "addAfter", "duplicate", "copy", "remove"],
    },
    validation: (rule) => rule.required().length(count).error(`Deben ser ${count}.`),
  });

const figure = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    description,
    type: "number",
    validation: (rule) => rule.required().integer().positive(),
  });

export const card = defineType({
  name: "card",
  title: "Tarjeta",
  type: "object",
  fields: [
    localized("title", "Título", { max: 50 }),
    localized("text", "Texto", { max: 280, long: true }),
  ],
  preview: { select: { title: "title.es", subtitle: "text.es" } },
});

export const site = defineType({
  name: "site",
  title: "Contenido del sitio",
  type: "document",
  groups: [
    { name: "hero", title: "Inicio", default: true },
    { name: "services", title: "Servicios" },
    { name: "about", title: "Nosotros" },
    { name: "experience", title: "Experiencia" },
    { name: "contact", title: "Contacto" },
    { name: "seo", title: "Buscadores" },
  ],
  fields: [
    defineField({
      name: "hero",
      title: "Inicio",
      type: "object",
      group: "hero",
      fields: [
        localized("eyebrow", "Texto pequeño superior", { max: 60 }),
        localized("line1", "Título, línea 1", { max: 18 }),
        localized("line2", "Título, línea 2", { max: 18 }),
        localized("line3", "Título, línea 3 (en color)", { max: 18 }),
        localized("text", "Descripción", { max: 160, long: true }),
      ],
    }),
    defineField({
      name: "services",
      title: "Servicios",
      type: "object",
      group: "services",
      fields: [
        localized("eyebrow", "Texto pequeño superior", { max: 40 }),
        localized("line1", "Título, línea 1", { max: 34 }),
        localized("line2", "Título, línea 2", { max: 34 }),
        cards(
          "items",
          "Servicios",
          4,
          "Son cuatro. El orden es fijo porque cada uno tiene su propio ícono.",
          false,
        ),
      ],
    }),
    defineField({
      name: "about",
      title: "Nosotros",
      type: "object",
      group: "about",
      description: FIGURES_HINT,
      fields: [
        localized("eyebrow", "Texto pequeño superior", { max: 40 }),
        localized("title", "Título", { max: 60 }),
        localized("value1", "Punto 1", { max: 34 }),
        localized("value2", "Punto 2", { max: 34 }),
        localized("value3", "Punto 3", { max: 34 }),
        localized("lead", "Frase destacada", { max: 130, long: true }),
        localized("text1", "Párrafo 1", { max: 260, long: true }),
        localized("text2", "Párrafo 2", { max: 320, long: true }),
        localized("text3", "Párrafo 3", { max: 320, long: true }),
        figure("years", "Cifra: años de experiencia"),
        localized("yearsTitle", "Años de experiencia: título", { max: 50 }),
        localized("yearsText", "Años de experiencia: texto", { max: 200, long: true }),
        figure("projects", "Cifra: proyectos realizados"),
        localized("projectsTitle", "Proyectos: título", { max: 50 }),
        localized("projectsText", "Proyectos: texto", { max: 220, long: true }),
        figure(
          "areas",
          "Cifra: áreas de optimización",
          "El texto de abajo nombra cada área. Si cambias la cifra, revísalo también.",
        ),
        localized("areasTitle", "Áreas: título", { max: 50 }),
        localized("areasText", "Áreas: texto", { max: 220, long: true }),
      ],
    }),
    defineField({
      name: "experience",
      title: "Experiencia",
      type: "object",
      group: "experience",
      fields: [
        localized("eyebrow", "Texto pequeño superior", { max: 40 }),
        localized("title", "Título", { max: 70 }),
        localized("text1", "Introducción, párrafo 1", { max: 300, long: true }),
        localized("text2", "Introducción, párrafo 2", { max: 300, long: true }),
        cards("sectors", "Industrias", 6, "Son seis. Arrástralas para cambiar el orden.", true),
      ],
    }),
    defineField({
      name: "contact",
      title: "Contacto",
      type: "object",
      group: "contact",
      fields: [
        localized("eyebrow", "Texto pequeño superior", { max: 40 }),
        localized("title", "Título", { max: 60 }),
        localized("text", "Descripción", { max: 220, long: true }),
        defineField({
          name: "whatsappNumber",
          title: "Número de WhatsApp",
          description: "Con el indicativo del país y solo números. Ejemplo: 573001234567",
          type: "string",
          validation: (rule) =>
            rule
              .required()
              .regex(/^\d{8,15}$/, { name: "solo números" })
              .error("Escribe entre 8 y 15 números, sin +, espacios ni guiones."),
        }),
        localized("whatsappMessage", "Mensaje inicial de WhatsApp", { max: 120, long: true }),
      ],
    }),
    defineField({
      name: "seo",
      title: "Buscadores",
      type: "object",
      group: "seo",
      fields: [
        localized("description", "Descripción del sitio", {
          max: 170,
          long: true,
          description: "Texto que Google puede mostrar debajo del nombre del sitio.",
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Contenido del sitio" }) },
});
