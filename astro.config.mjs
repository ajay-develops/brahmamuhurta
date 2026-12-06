// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  // Canonical URL: used for the canonical link, Open Graph image URLs and the sitemap.
  site: "https://brahmamuhurta.amplify.app",
  integrations: [sitemap()],
  // Rasterise our own og.svg into the PNG social preview image. Only our own SVGs are processed.
  image: { dangerouslyProcessSVG: true },
});
