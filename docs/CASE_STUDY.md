[← README](../README.md) &nbsp;·&nbsp; [En español](CASE_STUDY.es.md)

# A website that agrees with its report

Oleacarb is a team project: the basic engineering of a plant that turns olive pits into battery material, written up in a long report. The plant, the report and its figures are the work of Group T1 of the course *Proyectos* at ETSII-UPM. This repository is the website, where those figures can be moved.

That is the risk. A slider that gives an NPV of €30.1M when the page of the report says €30.4M does more harm than having no slider. So the site has one job before looking good: never to disagree with the document it comes from.

| What has to agree | How closely |
|---|---|
| The economic model | **To one euro.** 11 cases worked out in Python and run again in the browser's code: NPV, IRR, payback, investment, sales, EBITDA, lowest price and 25 years of cash flow |
| The Monte Carlo | **To 2 points,** or 1 if the milestones are met. 4,000 draws, with other random numbers than the report's |
| The two languages | **Exactly.** Every figure on the page, section by section |
| The QR codes printed in the report | **The heading is in view.** Their addresses are opened cold, in two engines and two screen sizes |

<picture>
  <source media="(max-width: 600px)" srcset="readme/two-languages-tall.webp">
  <img src="readme/two-languages-wide.webp" width="100%" alt="The four results of the simulator in the realistic case, in Spanish and in English: NPV of +30,4 M€ and +€30.4M, IRR of 13,6 % and 13.6%, payback in 6,5 years and 6.5 years, lowest price of 6,30 €/kg and €6.30/kg.">
</picture>

## 1. The report rules

- **Its own Python model writes the data.** The site reads those JSON files, and the few figures it derives are computed next to a comment with their formula.
- **The model is translated, not rewritten.** [`model.ts`](../src/lib/model.ts) follows the original line by line. The changes of the final report live in [another file](../src/lib/realista.ts), so either can be compared with its source.
- **The answers come from the original too:** 11 cases, worked out by the Python model. The browser's version has to reach them [to a millionth](../tests/model.test.ts), and in millions of euros that is one euro.

## 2. Chance, but the same one every time

Python and JavaScript do not draw the same random numbers, so the two Monte Carlos can never match to the digit. The report gives a 79.35% chance of a positive NPV; the site, 80.2%. What is tested is the distance between them.

The seed is fixed, which means that every visitor gets the same histogram. It runs outside the page's main thread and arrives in batches, so it can be watched as it fills.

## 3. Two languages, one set of figures

- **Both versions of a text sit side by side** in the template: `t('Índice', 'Contents')`. Whoever changes one is looking at the other.
- **Names that come from the data** are translated in a list. If the report changes one and nobody translates it, the site does not build, and says which.
- **A test reads both pages like a person would,** each with its own punctuation. "24.157 t" and "24,157 t" are the same figure; anything else fails.

## 4. A QR code opens a page that is still moving

Somebody reads the report, points a phone at the code of the simulator and lands on `/#simulador`. The browser jumps there at once, and it is wrong twice: higher up, one section is held in place while you scroll through it, which makes the page several screens taller, and then the typefaces arrive and change every height again.

So the page jumps when that section is ready, again when the typefaces are, and for ten seconds more each time its height changes. It stops at the first sign that [the reader has moved it](../src/lib/anchors.ts).

## 5. What can be drawn once is drawn once

The two Sankey diagrams, the map, the process diagram, the site plan and the calendar are worked out while the site is being built, and arrive as finished drawings. No chart library travels to the phone: the simulator, which has to redraw while you drag, brings the scales of d3 and nothing else. The 3D model of the plant does weigh, so it is fetched only when somebody asks for it.

The first load brings 63 kB of JavaScript. On a phone with a slow connection, simulated, Lighthouse gives the home page 96 or 97 for performance and 100 for everything else.

## What it takes

1. **One source,** and everything else made from it.
2. **A test for each promise** the page makes to the report.
3. **A tolerance written down.** "The same" means one euro, two points or nothing at all, depending on what is compared.
4. **Failing early.** A site that does not build is a smaller problem than one that is wrong.
