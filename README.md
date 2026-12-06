# Brahma Muhurta Calculator

Live: https://brahmamuhurta.ajaydevelops.in/

Shows your next Brahma Muhurta (96 to 48 minutes before your local sunrise) from your device's location, with a guide to what it means, what happens at this hour and how to wake up for it naturally. Teachings are Sadhguru's ([Isha Foundation](https://isha.sadhguru.org/), [Save Soil](https://consciousplanet.org/)), in the site's own words. Sunrise data by [Sunrise-Sunset.org](https://sunrise-sunset.org/).

Developer: [Ajay Kumar](https://ajaydevelops.in). More from the developer: [navior.tech](https://navior.tech).

## Design

The page follows one day in the order its content does. Brahma Muhurta and sunrise come first, the evening habits (dinner by 7 PM, bed by 9:30 PM) further down, and night at the end.

- **Sky.** As you scroll, the background moves from first light through a rust sunrise and plum dusk to night. The colours stay deep enough that light text keeps at least 4.5:1 contrast everywhere.
- **Day rail.** A line on the left marks the start and end of Brahma Muhurta, sunrise, dinner, bed and night beside the sections they belong to. A marker moves along it as you scroll and reaches each mark as its section comes into view: a moon before dawn, a sun that rises, turns gold by midday and sets red by dinner, then the moon again by bedtime. Once the calculator knows your sunrise, the rail shows your own times. Below 1100 px wide it becomes a thin bar along the top of the screen.
- **Hero.** The watercolour figure with a slow 4-second breathing glow. On first load, the chakra points light up from base to crown. Beside it, the start of your Brahma Muhurta is set large with its end, a line says when it is and how long until it begins, and a short timeline shows the window: the 48 minutes of Brahma Muhurta, then the 48 minutes to sunrise. Before your location is known, the same timeline explains the rule. "Add to my calendar" downloads a calendar file for that one window, with a reminder 10 minutes before.
- **Type.** Tiro Devanagari Sanskrit for headings and the time (with ब्राह्म मुहूर्त above the title); Mukta for body text. Both are downloaded from Google Fonts when the site is built and served from the site itself, with fallback fonts sized to match so text doesn't move when they load.
- **Colour.** Refined from the watercolour backgrounds of the original infographics: night `#1e1b2e`, plum `#4a3358`, ember `#c5532f`, rust `#8e4426`, olive `#77722e`, gold `#edc25a`, and mist `#eee8f3` for text.
- **Layout.** One centred column, shared by the header, hero, reading sections and footer, with no cards. On phones the title and your time come first and the figure follows. The three habits are laid out as an evening schedule, and FAQ answers slide open and closed.

Motion uses [GSAP](https://gsap.com/) with ScrollTrigger and is an enhancement only:

- It loads after the page has finished loading, so it never delays the first view. The file is about 117 KB, or about 45 KB compressed.
- It never loads for visitors who have turned on reduced motion.
- No content is hidden by CSS. Without the script, the page shows a static first-light-to-night colour wash, and every word is still there for readers, search engines and AI crawlers.

## Develop

Built with [Astro](https://astro.build/) as a static site.

```bash
npm install
npm run dev      # local dev server
npm run build    # writes the site to dist/
```

| File | What it holds |
| --- | --- |
| `src/data/content.js` | Page copy, the evening schedule and the FAQs (shared with the JSON-LD) |
| `src/pages/index.astro` | Page markup, structured data and the day rail |
| `src/styles/global.css` | Colour tokens, type, layout and the static sky fallback |
| `src/scripts/calculator.js` | Location, the Sunrise-Sunset.org v2 API, the on-device cache, the hero timeline and countdown, the calendar file, errors and retry |
| `src/scripts/motion.js` | GSAP motion: sky, rail, breathing hero, time reveal, FAQ |
| `design/og.html` | Layout of the share card. Open it in a browser at 1200×630, screenshot the card to `src/assets/og.png`; the build saves it as a JPEG for `og:image` |

## Deploy

Hosted on [Vercel](https://vercel.com/) (Hobby plan), with the subdomain `brahmamuhurta.ajaydevelops.in` pointed at it by a CNAME record at the domain's DNS provider.

- Every push to `main` deploys production. Every other branch and pull request gets its own preview URL.
- Vercel compresses responses. `vercel.json` marks the build's fingerprinted files (`/_astro/*`) as cacheable for a year; their names change whenever their content does.
