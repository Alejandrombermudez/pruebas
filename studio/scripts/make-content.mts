/*
 * Genera content/site.ndjson con los textos actuales del sitio (copy.ts) para
 * importarlos en Sanity. Al final convierte el resultado de vuelta y comprueba
 * que el sitio quede con exactamente los mismos textos.
 */
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import {
  DEFAULT_FACTS,
  NUMBER_FIELDS,
  SERVICES_LINES,
  SITE_DOCUMENT_ID,
  TEXT_FIELDS,
  WHATSAPP_FIELD,
  fromDocument,
} from "../../app/(site)/content.ts";
import type { TextKey } from "../../app/(site)/content.ts";
import { COPY, LANGUAGES } from "../../app/(site)/copy.ts";
import type { Language } from "../../app/(site)/copy.ts";

type Node = { [key: string]: unknown };

const document: Node = { _id: SITE_DOCUMENT_ID, _type: "site" };

// Textos que repiten una cifra: se guardan con la marca para que no se desfasen.
const FIGURES: Partial<Record<TextKey, readonly [string, string]>> = {
  about1: [String(DEFAULT_FACTS.years), "{years}"],
  projectsText: [String(DEFAULT_FACTS.projects), "{projects}"],
};

// Los textos largos usan el tipo de varias líneas; debe coincidir con schemas/site.ts.
const LONG = /\.(text\d?|lead|yearsText|projectsText|areasText|whatsappMessage|description)$/;

function write(path: string, value: unknown) {
  const keys = path.split(".");
  let node: Node | Node[] = document;
  keys.forEach((key, i) => {
    const target = node as Node;
    if (i === keys.length - 1) {
      target[key] = value;
      return;
    }
    const nextIsIndex = /^\d+$/.test(keys[i + 1]);
    if (target[key] === undefined) {
      if (nextIsIndex) target[key] = [];
      else if (/^\d+$/.test(key)) target[key] = { _key: `${keys[i - 1]}${Number(key) + 1}`, _type: "card" };
      else target[key] = {};
    }
    node = target[key] as Node | Node[];
  });
}

const localized = (path: string, text: (language: Language) => string) => ({
  _type: LONG.test(path) ? "localizedText" : "localizedString",
  ...Object.fromEntries(LANGUAGES.map((language) => [language, text(language)])),
});

for (const [key, path] of TEXT_FIELDS) {
  const figure = FIGURES[key];
  write(
    path,
    localized(path, (language) => {
      const text = COPY[language][key];
      if (!figure) return text;
      const [value, mark] = figure;
      assert.equal(text.split(value).length, 2, `${key} (${language}): la cifra debe aparecer una sola vez`);
      return text.replace(value, mark);
    }),
  );
}
SERVICES_LINES.forEach((path, i) => {
  write(path, localized(path, (language) => COPY[language].servicesLines[i]));
});
for (const [key, path] of NUMBER_FIELDS) write(path, DEFAULT_FACTS[key]);
write(WHATSAPP_FIELD, DEFAULT_FACTS.whatsapp);

assert.deepEqual(fromDocument(document, COPY), { copy: COPY, facts: DEFAULT_FACTS });

mkdirSync(new URL("../content/", import.meta.url), { recursive: true });
writeFileSync(new URL("../content/site.ndjson", import.meta.url), `${JSON.stringify(document)}\n`);
console.log(
  `content/site.ndjson: ${TEXT_FIELDS.length + SERVICES_LINES.length} textos en ${LANGUAGES.length} idiomas, ` +
    "3 cifras y el WhatsApp. Comprobado: son los mismos textos del sitio.",
);
