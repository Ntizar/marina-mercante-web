/* Aviso de versión estática: en GitHub Pages no hay servidor, así que el
   formulario y el panel no pueden leer /api. En vez de un error seco, se
   explica qué es cada pantalla y se vuelve a la guía. */
(() => {
  "use strict";
  const estatico = /\.github\.io$/.test(location.hostname) || location.protocol === "file:";
  if (!estatico) return;

  const esPanel = /panel\.html$/.test(location.pathname);
  const caja = document.createElement("div");
  caja.setAttribute("role", "status");
  caja.style.cssText = [
    "position:sticky", "top:0", "z-index:9999",
    "display:flex", "gap:12px", "align-items:flex-start", "flex-wrap:wrap",
    "padding:14px 18px", "margin:0",
    "background:#0b3d5c", "color:#fff",
    "font:500 14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif",
    "border-bottom:1px solid rgba(255,255,255,.25)",
  ].join(";");

  caja.innerHTML =
    '<strong style="font-weight:700">Versión de consulta.</strong>' +
    '<span style="flex:1;min-width:240px">' +
      (esPanel
        ? "El panel de gestión lee de una base de datos (FastAPI + SQLite) que aquí no está publicada: muestra estados, plazos, documentos que faltan, firmas y exporta a Excel. En esta copia estática solo se explica qué mide."
        : "El formulario de 7 pasos guarda cada respuesta en una base de datos (FastAPI + SQLite) que aquí no está publicada. En esta copia estática se ve la estructura y la ayuda de cada campo, pero no se guarda nada.") +
    "</span>" +
    '<a href="index.html" style="color:#fff;text-decoration:underline;white-space:nowrap">← Volver a la guía</a>';

  document.body.insertBefore(caja, document.body.firstChild);

  // Evita el error de API dejando la pantalla en su estado vacío.
  window.addEventListener("error", (e) => { if (String(e.message || "").includes("fetch")) e.preventDefault(); }, true);
})();
