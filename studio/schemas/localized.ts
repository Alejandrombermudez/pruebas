import { defineField, defineType } from "sanity";

const LANGUAGES = [
  { id: "es", title: "Español" },
  { id: "en", title: "Inglés" },
  { id: "it", title: "Italiano" },
] as const;

const languageFields = (type: "string" | "text") =>
  LANGUAGES.map(({ id, title }) =>
    defineField({
      name: id,
      title,
      type,
      ...(type === "text" ? { rows: 3 } : {}),
      validation: (rule) => rule.required().error(`Falta el texto en ${title.toLowerCase()}.`),
    }),
  );

export const localizedString = defineType({
  name: "localizedString",
  title: "Texto corto en tres idiomas",
  type: "object",
  fields: languageFields("string"),
});

export const localizedText = defineType({
  name: "localizedText",
  title: "Texto en tres idiomas",
  type: "object",
  fields: languageFields("text"),
});

type Options = {
  /** Largo recomendado: si se pasa avisa, pero deja publicar. */
  max: number;
  long?: boolean;
  group?: string;
  description?: string;
};

/** Campo con los tres idiomas juntos. */
export function localized(name: string, title: string, { max, long, group, description }: Options) {
  return defineField({
    name,
    title,
    description,
    group,
    type: long ? "localizedText" : "localizedString",
    validation: (rule) => [
      rule.required(),
      rule
        .custom((value) => {
          const texts = (value ?? {}) as Record<string, unknown>;
          const tooLong = LANGUAGES.filter(({ id }) => String(texts[id] ?? "").length > max);
          if (!tooLong.length) return true;
          const names = tooLong.map((language) => language.title).join(", ");
          return `Puede no caber bien en el diseño (recomendado: ${max} caracteres). Revisa: ${names}.`;
        })
        .warning(),
    ],
  });
}
