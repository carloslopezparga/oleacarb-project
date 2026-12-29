/**
 * El traductor del navegador saca cada texto de la página y pone el suyo en un <font>. Svelte sigue escribiendo en el
 * que ya no está, y las cifras del simulador se quedaban quietas: con otro escenario puesto, las de antes. Aquí, cuando
 * cambia un texto que el traductor se llevó, vuelve a su sitio, y el traductor lo traduce otra vez.
 *
 * Dos cosas que quedan para los componentes: lo que cambia muchas veces por segundo lleva `translate="no"`, y un bloque
 * que aparece y desaparece ({#if}) empieza y acaba en un elemento, no en un texto.
 */
const away = new WeakMap<Node, Element>();

const isFont = (node: Node | null): node is Element => node?.nodeName === 'FONT';

const changed = new MutationObserver((records) => {
  for (const text of new Set(records.map((record) => record.target))) {
    const font = away.get(text);
    away.delete(text);
    if (font?.isConnected) font.replaceWith(text);
  }
});

export function keepUpWithTranslator() {
  new MutationObserver((records) => {
    for (const record of records) for (const text of record.removedNodes) {
      if (text.nodeType !== Node.TEXT_NODE || text.isConnected) continue;
      // de una vez, o primero uno y luego otro
      const font = [...record.addedNodes, record.previousSibling, record.nextSibling].find(isFont);
      if (!font) continue;
      away.set(text, font);
      changed.observe(text, { characterData: true });
    }
  }).observe(document.body, { childList: true, subtree: true });
}
