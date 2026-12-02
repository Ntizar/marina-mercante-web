/* Panel de gestión: indicadores, tabla de expedientes y ficha con acciones. */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const eur = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  const fecha = (s, conHora) => {
    if (!s) return "—";
    const d = new Date(s.length === 10 ? s + "T00:00:00" : s);
    return d.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" }) +
      (conHora ? " " + d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) : "");
  };

  const params = new URLSearchParams(location.search);
  let CLAVE = params.get("k") || localStorage.getItem("mm-clave") || "";
  if (params.get("k")) { localStorage.setItem("mm-clave", CLAVE); history.replaceState({}, "", "panel.html"); }

  let EXP = [];
  let MET = null;
  let filtroEstado = "";
  let busqueda = "";

  async function api(metodo, ruta, cuerpo) {
    const opt = { method: metodo, headers: { "X-Token": CLAVE } };
    if (cuerpo !== undefined) {
      opt.headers["Content-Type"] = "application/json";
      opt.body = JSON.stringify(cuerpo);
    }
    const r = await fetch(ruta, opt);
    if (!r.ok) {
      let d = {};
      try { d = await r.json(); } catch { /* vacío */ }
      throw new Error(d.error || d.detail || `Error ${r.status}`);
    }
    return r.json();
  }

  async function cargar() {
    if (!CLAVE) return sinClave();
    try {
      const [e, m] = await Promise.all([api("GET", "/api/expedientes"), api("GET", "/api/metricas")]);
      EXP = e.expedientes;
      MET = m;
      pintarKPIs();
      pintarFiltros();
      pintarTabla();
      $("#actualizado").textContent = "Actualizado a las " + new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      sinClave(e.message);
    }
  }

  function sinClave(msg) {
    $("#tabla-caja").innerHTML = `<div class="nz-alert nz-alert--danger"><div>
      <strong>No se puede abrir el panel</strong><br>
      ${esc(msg || "Falta la clave de gestor.")} Abre el enlace que imprime el servidor al arrancar:
      <code>python3 -m app.servidor</code></div></div>`;
    $("#kpis").innerHTML = "";
    $("#filtro-estado").innerHTML = "";
  }

  // ------------------------------------------------------------------ KPIs

  function pintarKPIs() {
    const m = MET;
    const items = [
      ["Expedientes", m.total, ""],
      ["Ayuda solicitada", eur.format(m.solicitado), ""],
      ["Concedida", eur.format(m.concedido), ""],
      ["Docs pendientes", (m.documentos.pendiente || 0), "alerta"],
      ["Hitos vencidos", (m.hitos.vencido || 0), "alerta"],
      ["Requerimientos abiertos", m.requerimientos_abiertos, "alerta"],
      ["Sin firmar", m.sin_firmar, ""],
    ];
    $("#kpis").innerHTML = items.map(([k, v, clase]) => `
      <div class="mm-kpi ${clase ? "mm-kpi--" + clase : ""}">
        <span class="mm-kpi__cifra">${esc(v)}</span>
        <span class="mm-kpi__etiqueta">${esc(k)}</span>
      </div>`).join("");
  }

  function pintarFiltros() {
    const est = MET.por_estado || {};
    const orden = ["borrador", "enviada", "en_revision", "subsanacion", "admitida", "denegada", "seguimiento", "justificacion", "cerrada", "desistida"];
    const total = MET.total;
    $("#filtro-estado").innerHTML =
      `<button class="mm-cuenta-estado" data-estado="" aria-pressed="${filtroEstado === ""}">Todos · ${total}</button>` +
      orden.filter((k) => est[k]).map((k) => {
        const e = EXP.find((x) => x.estado === k)?.estado_info || {};
        return `<button class="mm-cuenta-estado" data-estado="${k}" aria-pressed="${filtroEstado === k}">${esc(e.etiqueta || k)} · ${est[k]}</button>`;
      }).join("");
    $$("[data-estado]").forEach((b) => b.addEventListener("click", () => {
      filtroEstado = b.dataset.estado;
      pintarFiltros();
      pintarTabla();
    }));
  }

  // ------------------------------------------------------------------ tabla

  function visibles() {
    const t = busqueda.toLowerCase().trim();
    return EXP.filter((e) => {
      if (filtroEstado && e.estado !== filtroEstado) return false;
      if (!t) return true;
      return [e.ref, e.razon_social, e.nif, e.buque, e.titulo].filter(Boolean).join(" ").toLowerCase().includes(t);
    });
  }

  function pintarTabla() {
    const filas = visibles();
    $("#cuenta").textContent = `${filas.length} de ${EXP.length} expedientes`;
    if (!filas.length) {
      $("#tabla-caja").innerHTML = `<div class="nz-empty nz-empty--bordered"><div class="nz-empty__body">
        <div class="nz-empty__title">Ningún expediente con esos filtros</div>
        <p class="nz-text--muted">Crea uno con «Nueva solicitud» o quita el filtro.</p></div></div>`;
      return;
    }
    const cuerpo = filas.map((e) => {
      const alertas = [];
      if (e.docs_pendientes) alertas.push(`<span class="nz-badge nz-badge--warning nz-badge--sm">${e.docs_pendientes} docs</span>`);
      if (e.reqs_abiertos) alertas.push(`<span class="nz-badge nz-badge--danger nz-badge--sm">${e.reqs_abiertos} req.</span>`);
      if (e.hitos_vencidos) alertas.push(`<span class="nz-badge nz-badge--danger nz-badge--sm">${e.hitos_vencidos} vencidos</span>`);
      if (!e.ultima_firma && e.estado !== "borrador") alertas.push(`<span class="nz-badge nz-badge--outline nz-badge--sm">sin firma</span>`);
      return `<tr data-ref="${esc(e.ref)}">
        <td><strong>${esc(e.ref)}</strong><br><span class="nz-text--small nz-text--muted">${fecha(e.updated_at)}</span></td>
        <td>${esc(e.razon_social || "—")}<br><span class="nz-text--small nz-text--muted">${esc(e.nif || "")}</span></td>
        <td>${esc(e.buque || "—")}</td>
        <td>${esc(e.medida || "—")}</td>
        <td style="text-align:right;font-variant-numeric:tabular-nums">${e.ayuda_solicitada ? eur.format(e.ayuda_solicitada) : "—"}</td>
        <td><span class="nz-badge nz-badge--${tono(e.estado_info.tono)}">${esc(e.estado_info.etiqueta || e.estado)}</span></td>
        <td><div class="mm-celda-alerta">${alertas.join("") || '<span class="nz-text--small nz-text--muted">—</span>'}</div></td>
      </tr>`;
    }).join("");

    $("#tabla-caja").innerHTML = `<table class="nz-table nz-table--comfortable mm-tabla-exp">
      <colgroup><col style="width:130px"><col style="width:220px"><col style="width:160px"><col style="width:70px"><col style="width:130px"><col style="width:150px"><col></colgroup>
      <thead><tr><th>Referencia</th><th>Empresa</th><th>Buque</th><th>Medida</th><th style="text-align:right">Ayuda</th><th>Estado</th><th>Alertas</th></tr></thead>
      <tbody>${cuerpo}</tbody></table>`;

    $$("#tabla-caja tbody tr").forEach((tr) => tr.addEventListener("click", () => abrirDetalle(tr.dataset.ref)));
  }

  const tono = (t) => ({ neutral: "neutral", info: "accent", warning: "warning", danger: "danger", success: "success" }[t] || "neutral");

  // ---------------------------------------------------------------- detalle

  async function abrirDetalle(ref) {
    $("#dr-detalle").checked = true;
    $("#detalle").classList.add("mm-abierto");
    $("#det-ref").textContent = ref;
    $("#det-titulo").textContent = "Cargando…";
    $("#det-cuerpo").innerHTML = "";
    try {
      const d = await api("GET", `/api/expediente/${encodeURIComponent(ref)}`);
      pintarDetalle(d);
    } catch (e) {
      $("#det-titulo").textContent = "No se pudo abrir";
      $("#det-cuerpo").innerHTML = `<div class="nz-alert nz-alert--danger"><div>${esc(e.message)}</div></div>`;
    }
  }

  function pintarDetalle(d) {
    const e = d.expediente, em = d.empresa || {}, b = d.buque || {}, a = d.actuacion || {};
    $("#det-titulo").textContent = em.razon_social || "Expediente " + e.ref;

    const datos = [
      ["Estado", d.estado_info.etiqueta], ["Medida", e.medida || "—"], ["Buque", b.nombre || "—"],
      ["OMI", b.imo || "—"], ["GT", b.gt ?? "—"], ["NIF", em.nif || "—"],
      ["Ayuda solicitada", a.ayuda_solicitada ? eur.format(a.ayuda_solicitada) : "—"],
      ["Inversión", a.inversion_total ? eur.format(a.inversion_total) : "—"],
      ["Completitud", d.completitud.global.porcentaje + " %"],
      ["Alta", fecha(e.created_at)],
    ];

    const acciones = (d.siguientes || []).map((s) => {
      const et = (EXP.find((x) => x.estado === s)?.estado_info?.etiqueta) || s;
      return `<button class="nz-btn nz-btn--outline nz-btn--sm" data-cambiar="${s}">Pasar a ${esc(et)}</button>`;
    }).join("");

    const docsPend = d.documentos.filter((x) => x.estado === "pendiente" && x.obligatorio).length;

    $("#det-cuerpo").innerHTML = `
      <div class="mm-detalle-datos">
        ${datos.map(([k, v]) => `<div><div class="mm-dato__etiqueta">${esc(k)}</div><div class="mm-dato__valor">${esc(v)}</div></div>`).join("")}
      </div>

      <div class="mm-enlace-caja">
        <input class="nz-input" readonly value="${esc(location.origin)}/solicitud.html?t=${esc(d.acceso_token || "")}" id="enlace-empresa" placeholder="Enlace de la empresa">
        <button class="nz-btn nz-btn--outline nz-btn--sm" id="copiar" type="button" data-enlace="${esc(location.origin)}/solicitud.html?t=${esc(d.acceso_token || "")}">Copiar enlace</button>
        <a class="nz-btn nz-btn--ghost nz-btn--sm" href="solicitud.html?k=${encodeURIComponent(CLAVE)}&ref=${encodeURIComponent(e.ref)}" target="_blank">Abrir como gestor</a>
      </div>

      <div class="mm-detalle-seccion nz-stack">
        <span class="nz-eyebrow">Cambiar de estado</span>
        <div class="nz-cluster">${acciones || '<span class="nz-text--small nz-text--muted">Estado final: no hay transiciones.</span>'}</div>
      </div>

      <div class="mm-detalle-seccion nz-stack">
        <div class="nz-cluster" style="justify-content:space-between">
          <span class="nz-eyebrow">Documentación (${docsPend} pendientes)</span>
        </div>
        <div class="nz-table-wrap">
          <table class="nz-table nz-table--sm">
            <thead><tr><th>Doc</th><th>Estado</th><th>Acción</th></tr></thead>
            <tbody>${d.documentos.map((x) => `<tr>
              <td><span class="nz-text--small nz-text--muted">${esc(x.codigo)}</span> ${esc(x.nombre)}</td>
              <td><span class="nz-badge nz-badge--${x.estado === "pendiente" ? "warning" : x.estado === "validado" ? "success" : "neutral"} nz-badge--sm">${esc(x.estado)}</span></td>
              <td>${x.estado === "recibido" ? `<button class="nz-btn nz-btn--ghost nz-btn--sm" data-validar="${esc(x.codigo)}">Marcar validado</button>` : ""}</td>
            </tr>`).join("")}</tbody>
          </table>
        </div>
      </div>

      <div class="mm-detalle-seccion nz-stack">
        <span class="nz-eyebrow">Requerimientos</span>
        ${(d.requerimientos || []).map((r) => `<div class="nz-alert nz-alert--${r.estado === "abierto" ? "warning" : "neutral"} nz-alert--sm"><div>
          ${esc(r.texto)}<br><span class="nz-text--small">Plazo: ${fecha(r.plazo_fin)} · ${esc(r.estado)}</span></div></div>`).join("") || '<p class="nz-text--small nz-text--muted">Sin requerimientos.</p>'}
        <div class="nz-cluster">
          <input class="nz-input" id="req-texto" placeholder="Qué tiene que subsanar" style="flex:1 1 18rem">
          <button class="nz-btn nz-btn--outline nz-btn--sm" id="crear-req" type="button">Crear requerimiento (10 días hábiles)</button>
        </div>
      </div>

      <div class="mm-detalle-seccion nz-stack">
        <span class="nz-eyebrow">Plazos</span>
        <table class="nz-table nz-table--sm">
          <thead><tr><th>Hito</th><th>Previsto</th><th>Estado</th></tr></thead>
          <tbody>${(d.hitos || []).map((h) => `<tr>
            <td>${esc(h.nombre)}</td><td>${fecha(h.fecha_prevista)}</td>
            <td><span class="nz-badge nz-badge--${h.estado === "vencido" ? "danger" : h.estado === "cumplido" ? "success" : "neutral"} nz-badge--sm">${esc(h.estado)}</span></td>
          </tr>`).join("") || '<tr><td colspan="3" class="nz-text--small nz-text--muted">Se generan al enviar la solicitud.</td></tr>'}</tbody>
        </table>
      </div>

      <div class="mm-detalle-seccion nz-stack">
        <span class="nz-eyebrow">Firmas</span>
        ${d.firma ? `<div class="nz-alert nz-alert--${d.firma_alterada ? "danger" : "neutral"} nz-alert--sm"><div>
          ${esc(d.firma.firmante || "—")} · ${fecha(d.firma.fecha, true)} · <code>${esc((d.firma.hash || "").slice(0, 16))}…</code><br>
          <span class="nz-text--small">${d.firma_alterada ? "El contenido cambió después de firmar." : "Huella válida: no ha cambiado nada desde la firma."}</span>
        </div></div>` : '<p class="nz-text--small nz-text--muted">Sin firmar.</p>'}
      </div>

      <div class="mm-detalle-seccion nz-stack">
        <span class="nz-eyebrow">Historial</span>
        <ul class="mm-historial">${(d.historial || []).slice(0, 12).map((h) => `
          <li><time>${fecha(h.fecha, true)}</time><span>${esc(h.accion)}${h.detalle ? " · " + esc(h.detalle) : ""}</span></li>`).join("")}</ul>
      </div>`;

    // acciones
    $$("[data-cambiar]").forEach((b) => b.addEventListener("click", async () => {
      try {
        await api("POST", `/api/expediente/${encodeURIComponent(e.ref)}/estado`, { estado: b.dataset.cambiar });
        await cargar();
        abrirDetalle(e.ref);
      } catch (err) { alert(err.message); }
    }));
    $$("[data-validar]").forEach((b) => b.addEventListener("click", async () => {
      try {
        await api("POST", `/api/expediente/${encodeURIComponent(e.ref)}/documentos/${b.dataset.validar}`, { estado: "validado" });
        await cargar();
        abrirDetalle(e.ref);
      } catch (err) { alert(err.message); }
    }));
    const cr = $("#crear-req");
    if (cr) cr.addEventListener("click", async () => {
      const texto = $("#req-texto").value.trim();
      if (!texto) return;
      try {
        await api("POST", `/api/expediente/${encodeURIComponent(e.ref)}/requerimiento`, { texto });
        await cargar();
        abrirDetalle(e.ref);
      } catch (err) { alert(err.message); }
    });
    const cop = $("#copiar");
    if (cop) cop.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(cop.dataset.enlace);
        cop.textContent = "Copiado";
        setTimeout(() => (cop.textContent = "Copiar enlace"), 2000);
      } catch {
        $("#enlace-empresa").select();
      }
    });
  }

  // ---------------------------------------------------------------- acciones

  $("#recargar").addEventListener("click", cargar);
  $("#buscar").addEventListener("input", (e) => { busqueda = e.target.value; pintarTabla(); });

  $("#exportar").addEventListener("click", async () => {
    try {
      const r = await fetch("/api/export.xlsx", { headers: { "X-Token": CLAVE } });
      if (!r.ok) throw new Error("No se pudo exportar");
      const blob = await r.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `expedientes-${new Date().toISOString().slice(0, 10)}.xlsx`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) { alert(e.message); }
  });

  $("#nueva").addEventListener("click", async () => {
    try {
      const r = await api("POST", "/api/expedientes", {});
      const enlace = `${location.origin}/solicitud.html?t=${encodeURIComponent(r.token)}`;
      await navigator.clipboard.writeText(enlace).catch(() => {});
      alert(`Solicitud ${r.ref} creada.\n\nEnlace para la empresa (copiado al portapapeles):\n${enlace}`);
      cargar();
    } catch (e) { alert(e.message); }
  });

  $("#dr-detalle").addEventListener("change", function () {
    if (!this.checked) $("#detalle").classList.remove("mm-abierto");
  });

  document.addEventListener("DOMContentLoaded", cargar);
})();
