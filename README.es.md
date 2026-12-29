<a href="https://motionforge-gamma.vercel.app/taller/oleacarb">
<picture>
  <source media="(prefers-color-scheme: dark) and (prefers-reduced-motion: reduce)" srcset="docs/readme/banner-dark.webp">
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/banner-light.webp">
  <source type="image/avif" media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.avif">
  <source type="image/avif" srcset="docs/readme/banner-light.avif">
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.webp">
  <img src="docs/readme/banner-light.webp" width="100%" alt="Maqueta del proceso: los huesos de aceituna suben por una cinta a un horno rotatorio con bandas al rojo, el carbón cae en una bandeja y al lado se carga una batería.">
</picture>
</a>

# Oleacarb

**De hueso de aceituna a *hard carbon* para baterías de ion-sodio: la web de un proyecto de planta industrial.**

[Web](https://oleacarb.vercel.app) &nbsp;·&nbsp; [Vídeo](https://oleacarb.vercel.app/video) &nbsp;·&nbsp; [Cómo se hizo](docs/CASE_STUDY.es.md) &nbsp;·&nbsp; [In English](README.md)

[Abre la máquina en 3D](https://motionforge-gamma.vercel.app/taller/oleacarb): gírala, párala y mira de cerca [el hueso de aceituna](https://motionforge-gamma.vercel.app/taller/oleacarb#1), [el horno](https://motionforge-gamma.vercel.app/taller/oleacarb#2), [el *hard carbon*](https://motionforge-gamma.vercel.app/taller/oleacarb#3), [la batería](https://motionforge-gamma.vercel.app/taller/oleacarb#4) y [las cuentas](https://motionforge-gamma.vercel.app/taller/oleacarb#5).

## Qué es

Un proyecto en equipo de la ETSII-UPM (Madrid): la ingeniería básica de una planta en Mancha Real (Jaén) que convierte hueso de aceituna en *hard carbon*, el material del ánodo de las baterías de ion-sodio. La planta y sus cifras son obra del Grupo T1 de la asignatura Proyectos, en una memoria larga. Este repositorio es la web donde esas cifras se exploran:

- [Sigue una tonelada de hueso](https://oleacarb.vercel.app/#viaje) por las siete etapas, hasta los 168,5 kg de *hard carbon*.
- [Toca una corriente o una etapa](https://oleacarb.vercel.app/#proceso) del diagrama de proceso para ver su caudal, su temperatura y sus equipos.
- [Recorre la planta](https://oleacarb.vercel.app/#planta) en el plano o en 3D.
- [Mueve el precio, los rendimientos o la inversión](https://oleacarb.vercel.app/#simulador) y mira qué pasa con el VAN, la TIR y la recuperación, con un gráfico de tornado y un Monte Carlo de 4.000 tiradas.
- [Mira el vídeo de dos minutos](https://oleacarb.vercel.app/video), con locución y subtítulos.

<a href="https://oleacarb.vercel.app/#planta">
<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/planta-3d.webp">
  <source type="image/avif" srcset="docs/readme/planta-3d.avif">
  <img src="docs/readme/planta-3d.webp" width="100%" alt="La maqueta 3D de la web dando una vuelta completa: naves de proceso en oliva con placas solares, silos y almacén en ocre, servicios en gris, seguridad en terracota y personas en azul, sobre la parcela de 200 × 200 metros.">
</picture>
</a>

La planta tal y como se ve en la web, con las alturas que supone la memoria. Oliva, proceso; ocre, almacenes; gris, servicios; terracota, seguridad; azul, personas.

## Qué dice

El caso realista de la memoria final, en euros constantes de 2026:

<a href="https://oleacarb.vercel.app/#simulador">
<picture>
  <source media="(max-width: 600px)" srcset="docs/readme/simulador-tall.webp">
  <img src="docs/readme/simulador-wide.webp" width="100%" alt="El simulador de la web en el caso realista: VAN de más 30,4 millones de euros, TIR del 13,6 %, recuperación en 6,5 años y precio mínimo de 6,30 euros por kilo, con el flujo anual y el acumulado de 2027 a 2051.">
</picture>
</a>

- **Entra hueso de aceituna:** 24.157 t al año.
- **Sale *hard carbon*, de tres hornos:** 4.071 t al año.
- **Inversión en la planta:** 71,24 M€ (±30 %).
- **VAN real al 8 %, vendiendo a 8 €/kg y sin ayudas:** +30,39 M€.
- **TIR real:** 13,59 %.
- **Precio mínimo para un VAN de cero:** 6,30 €/kg.
- **Empleos directos:** 61.
- **Probabilidad de un VAN positivo (Monte Carlo):** 79,35 % hoy, 99,925 % si se cumplen los hitos.

Salen de [`key-figures.json`](src/data/key-figures.json), que escribe el modelo en Python de la memoria. Ese modelo no está en este repositorio.

## No puede contradecir a la memoria

Un deslizador que dice una cosa mientras la memoria dice otra hace más daño que no tener deslizador. Así que cada promesa tiene su prueba:

- **El modelo económico:** 11 casos resueltos en Python y vueltos a calcular con el código del navegador, [al euro](tests/model.test.ts).
- **El Monte Carlo:** a menos de 2 puntos de la memoria, o de 1 si se cumplen los hitos, [con otros números aleatorios](tests/montecarlo.test.ts).
- **Los dos idiomas:** [las mismas cifras](tests/idiomas.test.ts), sección a sección, y ningún resto de español en la versión inglesa.
- **Los códigos QR impresos en la memoria:** sus direcciones se abren en frío, en dos motores y dos tamaños de pantalla, y el titular tiene que quedar a la vista.

[Cómo se hizo](docs/CASE_STUDY.es.md) lo cuenta en cinco partes cortas.

## Ponerlo en marcha

Node 22.23.4 o posterior.

```bash
npm ci
npm run dev
```

Se abre en `http://localhost:4321`. Lo demás:

- `npm run build` y `npm run preview`<br>La web estática, en `dist/`, y verla.
- `npm test`<br>Vitest: el modelo, los formatos, el Monte Carlo y las cifras de los dos idiomas.
- `npm run check`<br>`astro check`, con TypeScript estricto.
- `npm run test:e2e`<br>Playwright, en Chromium, WebKit y Firefox, contra la versión compilada.
- `npm run lhci`<br>Lighthouse de móvil sobre `dist/`.

## Cómo está hecha

- **Páginas estáticas con unas pocas partes vivas.** Astro 7, con Svelte 5 para el simulador, la ficha de la planta, los diagramas de Sankey y el reproductor de vídeo. Los diagramas, el mapa, el plano y el calendario se dibujan al compilar la web.
- **El simulador** ([`Simulator.svelte`](src/components/Simulator.svelte), [`model.ts`](src/lib/model.ts)). El modelo económico de la memoria, traducido línea a línea, con sus escenarios, deslizadores, flujo de caja y tornado.
- **El Monte Carlo** ([`montecarlo.ts`](src/lib/montecarlo.ts)). Distribuciones triangulares y un generador con semilla, fuera del hilo principal.
- **La planta en 3D** ([`plant3d.ts`](src/scripts/plant3d.ts)). three.js a pelo, que solo se descarga cuando alguien la pide.
- **Dos idiomas** ([`src/i18n`](src/i18n)). Las dos versiones de un texto van juntas: `t('Índice', 'Contents')`.

**En un móvil** (Lighthouse, 4G lento simulado, tres pasadas, 28 de diciembre de 2026), `/` saca 96–97 en rendimiento y `/en` 97–98. Las dos sacan 100 en accesibilidad, buenas prácticas y SEO, con el contenido principal a la vista en 1,3 a 1,4 s. La primera carga trae 63 kB de JavaScript. Sin cookies ni rastreadores.

El código y sus comentarios están en español. [Las notas técnicas](docs/TECNICA.md) van más allá: cada archivo, el formato de los datos, el despliegue y las opciones.

## Créditos

Proyecto del Grupo T1 de Proyectos (55000037), GITI, ETSII, Universidad Politécnica de Madrid, diciembre de 2026. El contenido técnico y las cifras salen de la memoria final del grupo, una ingeniería básica con la inversión a ±30 %.

Como dice la propia web, su contenido se hizo con ayuda de Claude Code y de repositorios de GitHub, y la información se contrastó con investigaciones hechas con Claude. [La bibliografía completa está allí](https://oleacarb.vercel.app/#fuentes).

Foto de portada: Veinticuatro de Jahén, CC BY-SA 4.0, virada a duotono. Letras con licencia SIL Open Font License 1.1: Syne, Instrument Sans, IBM Plex y Source Serif 4 ([licencias](src/fonts)).

## Licencia

El código es [MIT](LICENSE) © 2026 Carlos López Parga. El contenido no entra: los textos, las cifras, los dibujos y el vídeo son trabajo del Grupo T1. La foto de portada y las letras conservan la suya.
