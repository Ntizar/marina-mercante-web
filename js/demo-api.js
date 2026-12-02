/* Demo estática: en GitHub Pages no hay servidor, así que se sirve una copia
   congelada de la API real (js/demo-datos.js) con seis expedientes de ejemplo.
   Sirve para enseñar el sistema; los cambios no se guardan en ningún sitio. */
(() => {
  "use strict";
  if (!/\.github\.io$/.test(location.hostname)) return;   // en local manda el servidor de verdad
  if (!window.MM_DEMO) return;

  const D = window.MM_DEMO;
  const PRIMERA = (D.expedientes.expedientes[0] || {}).ref;
  const ahora = () => new Date().toISOString().slice(0, 19).replace("T", " ");
  const json = (cuerpo, status = 200) =>
    new Response(JSON.stringify(cuerpo), { status, headers: { "Content-Type": "application/json" } });

  // El formulario necesita un expediente en la URL: en la demo se abre el de ejemplo.
  if (/solicitud\.html$/.test(location.pathname)) {
    const p = new URLSearchParams(location.search);
    if (!p.get("ref") && !p.get("t") && !p.get("k")) {
      location.replace("solicitud.html?ref=" + encodeURIComponent(PRIMERA) + "&t=demo");
      return;
    }
  }

  // El panel exige una clave para arrancar; en la demo vale cualquiera.
  try { localStorage.setItem("mm-clave", "demo"); } catch { /* modo privado */ }

  const realFetch = window.fetch.bind(window);
  const rutaDe = (u) => {
    const s = typeof u === "string" ? u : (u && u.url) || "";
    try { return new URL(s, location.href).pathname; } catch { return s; }
  };

  window.fetch = async (entrada, opt = {}) => {
    const ruta = rutaDe(entrada);
    if (!ruta.startsWith("/api/")) return realFetch(entrada, opt);
    const metodo = (opt.method || "GET").toUpperCase();
    const cuerpo = (() => {
      try { return opt.body && typeof opt.body === "string" ? JSON.parse(opt.body) : {}; } catch { return {}; }
    })();

    // --- lecturas: copia congelada -------------------------------------------
    if (metodo === "GET") {
      if (ruta === "/api/formulario") return json(D.formulario);
      if (ruta === "/api/expedientes") return json(D.expedientes);
      if (ruta === "/api/metricas") return json(D.metricas);
      if (ruta === "/api/mi-expediente") return json({ ref: PRIMERA, rol: "solicitante" });
      if (ruta === "/api/export.xlsx")
        return json({ error: "El Excel se genera en el servidor: no está disponible en la copia estática." }, 503);
      const m = ruta.match(/^\/api\/expediente\/([^/]+)/);
      if (m) {
        const ref = decodeURIComponent(m[1]);
        const det = D.detalle[ref] || D.detalle[PRIMERA];
        if (!det) return json({ error: "Expediente no encontrado" }, 404);
        return json(det);
      }
    }

    // --- escrituras: se aceptan y se descartan -------------------------------
    if (ruta === "/api/expedientes") return json({ ref: PRIMERA, token: "demo", aviso: "copia estática" });
    if (/\/enviar$/.test(ruta)) return json({ estado: "enviada", ref: PRIMERA });
    if (/\/estado$/.test(ruta)) return json({ estado: cuerpo.estado || "en revisión" });
    if (/\/documentos\//.test(ruta)) return json({ codigo: "demo", estado: "validado" });
    if (/\/firma$/.test(ruta)) return json({ firmado: true, hash: "demo-sin-servidor", fecha: ahora() });
    if (/\/requerimiento$/.test(ruta))
      return json({ id: 1, plazo_fin: new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10) });
    if (metodo === "PATCH") return json({ guardado: Object.keys(cuerpo || {}).length, updated_at: ahora() });

    return json({ aviso: "Acción no disponible en la copia estática" }, 200);
  };
})();
