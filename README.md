<a href="https://motionforge-gamma.vercel.app/workshop/oleacarb">
<picture>
  <source media="(prefers-color-scheme: dark) and (prefers-reduced-motion: reduce)" srcset="docs/readme/banner-dark.webp">
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/banner-light.webp">
  <source type="image/avif" media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.avif">
  <source type="image/avif" srcset="docs/readme/banner-light.avif">
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.webp">
  <img src="docs/readme/banner-light.webp" width="100%" alt="Scale model of the process: olive pits climb a belt into a rotary kiln with glowing bands, the carbon falls into a tray, and next to it a battery charges.">
</picture>
</a>

# Oleacarb

**From olive pits to hard carbon for sodium-ion batteries: the website of an industrial plant project.**

[Website](https://oleacarb.vercel.app/en) &nbsp;·&nbsp; [Video](https://oleacarb.vercel.app/en/video) &nbsp;·&nbsp; [Case study](docs/CASE_STUDY.md) &nbsp;·&nbsp; [En español](README.es.md)

[Open the machine in 3D](https://motionforge-gamma.vercel.app/workshop/oleacarb): turn it, stop it and get close to [the olive pits](https://motionforge-gamma.vercel.app/workshop/oleacarb#1), [the kiln](https://motionforge-gamma.vercel.app/workshop/oleacarb#2), [the hard carbon](https://motionforge-gamma.vercel.app/workshop/oleacarb#3), [the battery](https://motionforge-gamma.vercel.app/workshop/oleacarb#4) and [the sums](https://motionforge-gamma.vercel.app/workshop/oleacarb#5).

## What it is

A team project at ETSII-UPM (Madrid): the basic engineering of a plant in Mancha Real (Jaén, Spain) that turns olive pits into hard carbon, the anode material of sodium-ion batteries. The plant and its figures are the work of Group T1 of the course *Proyectos*, in a long report. This repository is the website where those figures can be explored:

- [Follow one tonne of pits](https://oleacarb.vercel.app/en#viaje) through the seven stages, down to 168.5 kg of hard carbon.
- [Tap a stream or a stage](https://oleacarb.vercel.app/en#proceso) of the process diagram to see its flow, temperature and equipment.
- [Walk the plant](https://oleacarb.vercel.app/en#planta) on the site plan, or in 3D.
- [Move the price, the yields or the investment](https://oleacarb.vercel.app/en#simulador) and see what happens to the NPV, the IRR and the payback, with a tornado chart and a 4,000-run Monte Carlo.
- [Watch the two-minute video](https://oleacarb.vercel.app/en/video), with English subtitles.

<a href="https://oleacarb.vercel.app/en#planta">
<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/planta-3d.webp">
  <source type="image/avif" srcset="docs/readme/planta-3d.avif">
  <img src="docs/readme/planta-3d.webp" width="100%" alt="The 3D model of the website turning a full circle: process buildings in olive green with solar panels, silos and warehouse in ochre, utilities in grey, safety in terracotta and people in blue, on a plot of 200 by 200 metres.">
</picture>
</a>

The plant as the site shows it, with the heights the report assumes. Olive green, process; ochre, storage; grey, utilities; terracotta, safety; blue, people.

## What it says

The realistic case of the final report, in constant 2026 euros:

<a href="https://oleacarb.vercel.app/en#simulador">
<picture>
  <source media="(max-width: 600px)" srcset="docs/readme/simulator-tall.webp">
  <img src="docs/readme/simulator-wide.webp" width="100%" alt="The simulator of the website in the realistic case: an NPV of plus 30.4 million euros, an IRR of 13.6%, payback in 6.5 years and a lowest price of 6.30 euros per kilo, with the yearly and the cumulative cash flow from 2027 to 2051.">
</picture>
</a>

- **Olive pits in:** 24,157 t a year.
- **Hard carbon out, from three kilns:** 4,071 t a year.
- **Investment in the plant:** €71.24M (±30%).
- **Real NPV at 8%, selling at €8/kg and with no grants:** +€30.39M.
- **Real IRR:** 13.59%.
- **Lowest price for an NPV of zero:** €6.30/kg.
- **Direct jobs:** 61.
- **Chance of a positive NPV (Monte Carlo):** 79.35% today, 99.925% if the milestones are met.

They come from [`key-figures.json`](src/data/key-figures.json), written by the Python model of the report, which is not in this repository.

## It cannot disagree with the report

A slider that says one thing while the report says another does more harm than no slider. So each promise has a test:

- **The economic model:** 11 cases worked out in Python and run again in the browser's code, [to one euro](tests/model.test.ts).
- **The Monte Carlo:** within 2 points of the report, or 1 if the milestones are met, [with other random numbers](tests/montecarlo.test.ts).
- **The two languages:** [the same figures](tests/idiomas.test.ts), section by section, and no Spanish left in the English one.
- **The QR codes printed in the report:** their addresses are opened cold, in two engines and two screen sizes, and the heading has to be in view.

[The case study](docs/CASE_STUDY.md) tells how, in five short parts.

## Run it

Node 22.23.4 or later.

```bash
npm ci
npm run dev
```

It opens at `http://localhost:4321/en`. The rest:

- `npm run build` and `npm run preview`<br>The static site, in `dist/`, and a look at it.
- `npm test`<br>Vitest: the model, the formats, the Monte Carlo and the figures of both languages.
- `npm run check`<br>`astro check`, with strict TypeScript.
- `npm run test:e2e`<br>Playwright, in Chromium, WebKit and Firefox, against the build.
- `npm run lhci`<br>Lighthouse for phones over `dist/`.

## How it is made

- **Static pages with a few live parts.** Astro 7, with Svelte 5 for the simulator, the plant's data sheet, the Sankey diagrams and the video player. The diagrams, the map, the site plan and the calendar are drawn while the site is built.
- **The simulator** ([`Simulator.svelte`](src/components/Simulator.svelte), [`model.ts`](src/lib/model.ts)). The economic model of the report, translated line by line, with its scenarios, sliders, cash flow and tornado.
- **The Monte Carlo** ([`montecarlo.ts`](src/lib/montecarlo.ts)). Triangular distributions and a seeded generator, outside the main thread.
- **The 3D plant** ([`plant3d.ts`](src/scripts/plant3d.ts)). Plain three.js, fetched only when somebody asks for it.
- **Two languages** ([`src/i18n`](src/i18n)). Both versions of a text sit side by side: `t('Índice', 'Contents')`.

**On a phone** (Lighthouse, simulated slow 4G, three runs, 28 December 2026), `/` gets 96–97 for performance and `/en` 97–98. Both get 100 for accessibility, best practices and SEO, with the largest content in 1.3 to 1.4 s. The first load brings 63 kB of JavaScript. No cookies and no trackers.

The code and its comments are in Spanish. [The technical notes](docs/TECNICA.md), in Spanish too, go further: every file, the data formats, the deployment and the options.

## Credits

Project of Group T1 of *Proyectos* (55000037), GITI, ETSII, Universidad Politécnica de Madrid, December 2026. The technical content and the figures come from the group's final report, a basic engineering study with the investment at ±30%.

As the site itself says, its content was made with the help of Claude Code and of GitHub repositories, and the information was checked against research done with Claude. [The full bibliography is there](https://oleacarb.vercel.app/en#fuentes).

Cover photo: Veinticuatro de Jahén, CC BY-SA 4.0, in duotone. Typefaces under the SIL Open Font License 1.1: Syne, Instrument Sans, IBM Plex and Source Serif 4 ([licences](src/fonts)).

## License

The code is [MIT](LICENSE) © 2026 Carlos López Parga. The content is not part of it: the texts, the figures, the drawings and the video are the work of Group T1. The cover photo and the typefaces keep their own licences.
