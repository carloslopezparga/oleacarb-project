// Lo que hace con la página el traductor de Chrome: cada texto acaba dentro de <font><font>, también el que aparece
// después. Aquí las palabras no cambian, para que las pruebas las sigan encontrando.
(() => {
  const fuera = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "FONT", "OPTION", "TITLE"]);
  const envolver = (texto) => {
    const padre = texto.parentNode;
    if (!padre || !texto.nodeValue.trim() || fuera.has(padre.nodeName) || padre.closest("svg, [translate=no], .notranslate")) return;
    const [uno, otro] = [document.createElement("font"), document.createElement("font")];
    uno.style.verticalAlign = otro.style.verticalAlign = "inherit";
    otro.textContent = texto.nodeValue;
    uno.append(otro);
    texto.replaceWith(uno);
  };
  const todos = (raiz) => {
    const paso = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    const textos = [];
    while (paso.nextNode()) textos.push(paso.currentNode);
    textos.forEach(envolver);
  };
  const empezar = () => {
    todos(document.body);
    new MutationObserver((cambios) => {
      for (const nuevo of cambios.flatMap((cambio) => [...cambio.addedNodes])) {
        if (nuevo.nodeType === Node.TEXT_NODE) envolver(nuevo);
        else if (nuevo.nodeType === Node.ELEMENT_NODE && nuevo.nodeName !== "FONT") todos(nuevo);
      }
    }).observe(document.body, { childList: true, subtree: true });
  };
  addEventListener("load", () => setTimeout(empezar, 300));
})();
