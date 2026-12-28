[← README](../README.es.md) &nbsp;·&nbsp; [In English](CASE_STUDY.md)

# Una web que dice lo mismo que su memoria

Oleacarb es un proyecto en equipo: la ingeniería básica de una planta que convierte hueso de aceituna en material para baterías, escrita en una memoria larga. La planta, la memoria y sus cifras son obra del Grupo T1 de la asignatura Proyectos, en la ETSII-UPM. Este repositorio es la web, donde esas cifras se pueden mover.

Ese es el riesgo. Un deslizador que da un VAN de 30,1 M€ cuando la página de la memoria dice 30,4 M€ hace más daño que no tener deslizador. Así que la web tiene una tarea antes que la de quedar bien: no contradecir nunca al documento del que sale.

| Qué tiene que coincidir | Con cuánta precisión |
|---|---|
| El modelo económico | **Al euro.** 11 casos resueltos en Python y vueltos a calcular con el código del navegador: VAN, TIR, recuperación, inversión, ventas, EBITDA, precio mínimo y 25 años de flujo de caja |
| El Monte Carlo | **A 2 puntos,** o a 1 si se cumplen los hitos. 4.000 tiradas, con números aleatorios distintos de los de la memoria |
| Los dos idiomas | **Exacta.** Cada cifra de la página, sección a sección |
| Los códigos QR impresos en la memoria | **El titular, a la vista.** Sus direcciones se abren en frío, en dos motores y dos tamaños de pantalla |

<picture>
  <source media="(max-width: 600px)" srcset="readme/two-languages-tall.webp">
  <img src="readme/two-languages-wide.webp" width="100%" alt="Los cuatro resultados del simulador en el caso realista, en español y en inglés: VAN de +30,4 M€ y +€30.4M, TIR del 13,6 % y 13.6%, recuperación en 6,5 años y 6.5 years, precio mínimo de 6,30 €/kg y €6.30/kg.">
</picture>

## 1. Manda la memoria

- **Su propio modelo en Python escribe los datos.** La web lee esos JSON, y las pocas cifras que saca de ellos se calculan junto a un comentario con su fórmula.
- **El modelo se traduce, no se reescribe.** [`model.ts`](../src/lib/model.ts) sigue al original línea a línea. Los cambios de la memoria final viven en [otro archivo](../src/lib/realista.ts), y así cada uno se puede comparar con su fuente.
- **Las respuestas también salen del original:** 11 casos, resueltos por el modelo en Python. La versión del navegador tiene que llegar a ellas [con un margen de una millonésima](../tests/model.test.ts), y en millones de euros eso es un euro.

## 2. Azar, pero el mismo cada vez

Python y JavaScript no sacan los mismos números aleatorios, así que los dos Monte Carlo no pueden coincidir en todos los decimales. La memoria da un 79,35 % de probabilidad de un VAN positivo; la web, un 80,2 %. Lo que se comprueba es la distancia entre los dos.

La semilla es fija, y por eso todo el que entra ve el mismo histograma. Se calcula fuera del hilo principal de la página y llega por tandas, así que se ve cómo se llena.

## 3. Dos idiomas, unas solas cifras

- **Las dos versiones de un texto van juntas** en la plantilla: `t('Índice', 'Contents')`. Quien cambia una está viendo la otra.
- **Los nombres que vienen de los datos** se traducen en una lista. Si la memoria cambia uno y nadie lo traduce, la web no se compila, y dice cuál falta.
- **Una prueba lee las dos páginas como una persona,** cada una con su puntuación. «24.157 t» y «24,157 t» son la misma cifra; cualquier otra cosa falla.

## 4. Un código QR abre una página que todavía se mueve

Alguien lee la memoria, apunta con el móvil al código del simulador y llega a `/#simulador`. El navegador salta allí en el acto, y se equivoca dos veces: más arriba hay una sección que se queda fija mientras avanzas por ella, lo que alarga la página varias pantallas, y después llegan las letras y vuelven a cambiar todas las alturas.

Por eso la página salta cuando esa sección está lista, otra vez cuando llegan las letras y, durante diez segundos más, cada vez que cambia su altura. Se detiene a la primera señal de que [quien lee la ha movido](../src/lib/anchors.ts).

## 5. Lo que se puede dibujar una vez se dibuja una vez

Los dos diagramas de Sankey, el mapa, el diagrama de proceso, el plano y el calendario se calculan al compilar la web y llegan como dibujos terminados. Al móvil no viaja ninguna biblioteca de gráficos: el simulador, que tiene que redibujarse mientras arrastras, trae las escalas de d3 y nada más. La maqueta 3D de la planta sí pesa, así que solo se descarga cuando alguien la pide.

La primera carga trae 63 kB de JavaScript. En un móvil con conexión lenta, simulada, Lighthouse da a la portada 96 o 97 en rendimiento y 100 en todo lo demás.

## Lo que hace falta

1. **Una sola fuente,** y todo lo demás hecho a partir de ella.
2. **Una prueba por cada promesa** que la página le hace a la memoria.
3. **Una tolerancia escrita.** «Lo mismo» quiere decir un euro, dos puntos o nada en absoluto, según lo que se compare.
4. **Fallar pronto.** Una web que no se compila es un problema menor que una que se equivoca.
