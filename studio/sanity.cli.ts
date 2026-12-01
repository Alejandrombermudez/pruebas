import { defineCliConfig } from "sanity/cli";

// Todo lo que depende de la cuenta viene de .env: al pasar a la cuenta del
// cliente no se toca el código.
const appId = process.env.SANITY_STUDIO_APP_ID;

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  studioHost: process.env.SANITY_STUDIO_HOST || "vireo-pruebas",
  ...(appId ? { deployment: { appId } } : {}),
});
