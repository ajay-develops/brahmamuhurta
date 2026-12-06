# Brahma Muhurta Calculator

Live: https://brahmamuhurta.amplify.app/

Shows your next Brahma Muhurta (96 to 48 minutes before your local sunrise) from your device's location, with a guide to what it means, what happens at this hour and how to wake up for it naturally. Teachings are Sadhguru's, as shared by [Yogi Re!](https://yogire.com/), in the site's own words. Sunrise data by [Sunrise-Sunset.org](https://sunrise-sunset.org/).

## Develop

Built with [Astro](https://astro.build/) as a static site.

```bash
npm install
npm run dev      # local dev server
npm run build    # writes the site to dist/
```

Page copy and FAQs live in `src/data/content.js`; the calculator is `src/scripts/calculator.js`.

## Deploy

Hosted on AWS Amplify. `amplify.jsonc` holds the build settings; every push to `main` deploys production.
