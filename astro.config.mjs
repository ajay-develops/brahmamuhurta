// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  // Canonical URL: used for the canonical link, Open Graph image URLs and the sitemap.
  site: "https://brahmamuhurta.ajaydevelops.in",
  integrations: [sitemap()],
  // Rasterise our own og.svg into the PNG social preview image. Only our own SVGs are processed.
  image: { dangerouslyProcessSVG: true },
  // Fonts are downloaded at build time and served from this site, so the first paint doesn't wait on
  // Google's servers. Astro also generates fallbacks sized to match each font, so text doesn't move
  // when the real font arrives. Only the weights and styles the page uses are included.
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Tiro Devanagari Sanskrit",
      cssVariable: "--font-serif",
      weights: [400],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["Georgia", "serif"],
    },
    {
      // The Sanskrit line above the title (ब्राह्म मुहूर्त) is the only Devanagari on the page. The full
      // Devanagari file is 120 KB and competes with the hero image, so this is Tiro cut down to just the
      // glyphs that line needs (about 4 KB). If that line's text changes, regenerate it from the full
      // Devanagari woff2 with fontTools:
      //   pyftsubset <full.woff2> --text="ब्राह्म मुहूर्त" --layout-features='*' --flavor=woff2 \
      //     --output-file=src/assets/fonts/tiro-devanagari-sanskrit-heading.woff2
      provider: fontProviders.local(),
      name: "Tiro Devanagari Sanskrit Heading",
      cssVariable: "--font-devanagari",
      fallbacks: ["serif"],
      options: {
        variants: [
          { src: ["./src/assets/fonts/tiro-devanagari-sanskrit-heading.woff2"], weight: 400, style: "normal" },
        ],
      },
    },
    {
      provider: fontProviders.google(),
      name: "Mukta",
      cssVariable: "--font-sans",
      weights: [400, 500],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["Arial", "sans-serif"],
    },
  ],
});
