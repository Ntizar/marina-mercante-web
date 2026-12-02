/* Formulario de solicitud: pinta los pasos desde data/formulario.json,
   guarda solo y calcula los importes. Sin frameworks. */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const eur = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  const num = (v) => (v === "" || v === null || v === undefined ? null : Number(v));

  const params = new URLSearchParams(location.search);
  const TOKEN = params.get("t") || "";
  const CLAVE = params.get("k") || "";
  let REF = params.get("ref") || "";
  const AUTORIZACION = TOKEN || CLAVE;

  let F = null;          // definición del formulario
  let D = null;          // datos del expediente
  let paso = 0;
  let guardando = false;
  let pendienteGuardado = null;
  let soloLectura = false;

  const BLOQUES = { empresas: "empresas", buques: "buques", actuaciones: "actuaciones" };

  // ------------------------------------------------------------------ API

  async function api(metodo, ruta, cuerpo) {
    const opt = { method: metodo, headers: {} };
    if (AUTORIZACION) opt.headers["X-Token"] = AUTORIZACION;
    if (cuerpo instanceof FormData) opt.body = cuerpo;
    else if (cuerpo !== undefined) {
      opt.headers["Content-Type"] = "application/json";
      opt.body = JSON.stringify(cuerpo);
    }
    const r = await fetch(ruta, opt);
    const texto = await r.text();
    let datos = null;
    try { datos = texto ? JSON.parse(texto) : null; } catch { datos = { error: texto }; }
    if (!r.ok) {
      const err = new Error((datos && (datos.error || datos.detail)) || `Error ${r.status}`);
      err.datos = datos;
      err.status = r.status;
      throw err;
    }
    return datos;
  }

  // --------------------------------------------------------------- arranque

  async function inicio() {
    try {
      const f = await api("GET", "/api/formulario");
      F = f.formulario;
      F.catalogo = f.documentos || [];
    } catch (e) {
      return error("No se pudo cargar el formulario", e.message);
    }

    if (!REF) {
      if (!AUTORIZACION) return error("Este enlace no lleva a ninguna solicitud",
        "Pide a la oficina un enlace nuevo: caduca o está incompleto.");
      try {
        const quien = await api("GET", "/api/mi-expediente");
        REF = quien.ref;
      } catch (e) {
        return error("Este enlace no lleva a ninguna solicitud",
          "Puede que se haya revocado. Pide uno nuevo a la oficina.");
      }
    }
    if (!REF && CLAVE) return pantallaNueva();
    try {
      await cargar();
    } catch (e) {
      return error("No se pudo abrir la solicitud", e.message);
    }
    pintar();
  }

  async function cargar() {
    D = await api("GET", `/api/expediente/${encodeURIComponent(REF)}`);
    // El API devuelve las filas en singular; el formulario las llama en plural.
    // Son el mismo objeto: así guardar y pintar trabajan sobre una sola copia.
    D.empresas = D.empresa || (D.empresas = {});
    D.buques = D.buque || (D.buques = {});
    D.actuaciones = D.actuacion || (D.actuaciones = {});
    soloLectura = !["borrador", "subsanacion"].includes(D.expediente.estado) && D.rol !== "gestor";
    $("#ref").textContent = D.expediente.ref;
    pintarEstado();
    if (soloLectura) {
      const info = D.estado_info || {};
      mostrarAviso(`Esta solicitud está en estado «${info.etiqueta || D.expediente.estado}». Se puede consultar, pero no modificar.`, "info");
    } else if (D.expediente.estado === "subsanacion") {
      mostrarAviso("Hay requerimientos abiertos. Revisa el aviso de la oficina, corrige lo que falte y vuelve a enviar.", "danger");
    }
  }

  function pintarEstado() {
    const info = D.estado_info || {};
    const b = $("#estado");
    b.textContent = info.etiqueta || D.expediente.estado;
    b.className = "nz-badge nz-badge--" + tono(estadoTono());
  }

  function estadoTono() { return (D.estado_info && D.estado_info.tono) || "neutral"; }
  const tono = (t) => ({ neutral: "neutral", info: "accent", warning: "warning", danger: "danger", success: "success" }[t] || "neutral");

  function pantallaNueva() {
    $("#paso").innerHTML = `
      <div class="nz-empty nz-empty--bordered">
        <div class="nz-empty__body">
          <h1 class="nz-title nz-title--2">Nueva solicitud</h1>
          <p class="nz-text--muted">Crea un expediente en blanco y te doy el enlace para rellenarlo o pasárselo a la empresa.</p>
          <button class="nz-btn nz-btn--brand" id="crear">Crear solicitud</button>
        </div>
      </div>`;
    $("#crear").addEventListener("click", async () => {
      try {
        const r = await api("POST", "/api/expedientes", {});
        location.href = `solicitud.html?t=${encodeURIComponent(r.token)}`;
      } catch (e) { error("No se pudo crear", e.message); }
    });
    $("#stepper").innerHTML = "";
    $("#lado").hidden = true;
    $(".mm-sol-pie").hidden = true;
  }

  function error(titulo, texto) {
    $("#paso").innerHTML = `
      <div class="nz-alert nz-alert--danger nz-alert--lg" role="alert">
        <div><strong>${esc(titulo)}</strong><br>${esc(texto || "")}</div>
      </div>`;
    $("#stepper").innerHTML = "";
    $("#lado").hidden = true;
    $(".mm-sol-pie").hidden = true;
  }

  function mostrarAviso(texto, tipo) {
    const a = $("#aviso");
    a.hidden = false;
    a.innerHTML = `<div class="nz-alert nz-alert--${tipo}" role="status"><div>${esc(texto)}</div></div>`;
  }

  // ---------------------------------------------------------------- pintado

  function pintar() {
    pintarStepper();
    pintarPaso();
    pintarLado();
    pintarPie();
    actualizarProgreso();
  }

  function pintarStepper() {
    const st = $("#stepper");
    st.innerHTML = F.pasos.map((p, i) => {
      const hecho = i < paso;
      const actual = i === paso;
      return `<button type="button" class="nz-stepper__step${actual ? " nz-stepper__step--activo" : ""}" data-ir="${i}"
        ${soloLectura && i > 0 ? "" : ""} aria-current="${actual ? "step" : "false"}">
        <span class="nz-stepper__num">${hecho ? "✓" : p.n}</span>
        <span class="nz-text--small">${esc(p.titulo)}</span>
      </button>`;
    }).join('<span class="nz-text--muted" aria-hidden="true">·</span>');
    $$("[data-ir]", st).forEach((b) => b.addEventListener("click", () => { leerPaso(); ir(Number(b.dataset.ir)); }));
    const activo = st.querySelector('[aria-current="step"]');
    if (activo && activo.scrollIntoView) activo.scrollIntoView({ inline: "center", block: "nearest" });
  }

  function ir(n) {
    if (n < 0 || n >= F.pasos.length) return;
    paso = n;
    pintar();
    $("#paso").scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function valorDe(campo) {
    const b = BLOQUES[campo.bloque];
    const v = b ? (D[b] || {})[campo.id] : (D.expediente || {})[campo.id];
    return v === undefined ? null : v;
  }

  function pintarPaso() {
    const p = F.pasos[paso];
    const cont = $("#paso");
    let html = `<div class="nz-stack">
      <span class="nz-eyebrow">Paso ${p.n} de ${F.pasos.length}</span>
      <h1 class="nz-title nz-title--2">${esc(p.titulo)}</h1>
      <p class="nz-text--muted">${esc(p.resumen || "")}</p>
    </div>`;

    if (p.id === "documentos") html += tablaDocumentos();
    else if (p.id === "firma") html += bloqueFirma(p);
    else {
      html += `<div class="mm-campos">`;
      for (const c of p.campos) {
        if (!visible(c)) continue;
        html += campoHTML(c);
      }
      html += `</div>`;
      if (paso === 3) html += resumenDinero();
    }
    cont.innerHTML = html;
    sincronizarCalculados();

    if (!soloLectura) {
      $$("[data-campo]", cont).forEach((el) => {
        el.addEventListener("input", (ev) => { escribirCampo(ev.target); recalcular(); programarGuardado(); });
        el.addEventListener("change", (ev) => { escribirCampo(ev.target); pintarPasoSiCondicional(ev.target); recalcular(); programarGuardado(); });
        el.addEventListener("blur", () => validarCampo(el.dataset.campo));
      });
    } else {
      $$("input, select, textarea, button", cont).forEach((el) => { el.disabled = true; });
    }
    if (p.id === "documentos") engancharDocumentos();
    if (p.id === "firma") engancharFirma();
  }

  function visible(c) {
    if (!c.condicion) return true;
    const v = valorDe({ id: c.condicion.campo, bloque: c.bloque });
    if (c.condicion.es !== undefined) return v === c.condicion.es;
    if (c.condicion.no_es !== undefined) return v !== c.condicion.no_es;
    return true;
  }

  function pintarPasoSiCondicional(el) {
    const campo = F.pasos[paso].campos.find((c) => c.id === el.dataset.campo);
    if (campo && F.pasos[paso].campos.some((c) => c.condicion && c.condicion.campo === campo.id)) pintarPaso();
  }

  function campoHTML(c) {
    const v = valorDe(c);
    const ancho = c.ancho === "doble" ? " mm-ancho-doble" : "";
    const id = `f-${c.id}`;
    let control = "";

    if (c.tipo === "select") {
      control = `<select class="nz-select" id="${id}" data-campo="${c.id}" ${c.obligatorio ? "required" : ""}>
        <option value="">— elige —</option>
        ${(c.opciones || []).map((o) => `<option value="${esc(o)}" ${String(v) === String(o) ? "selected" : ""}>${esc(o)}</option>`).join("")}
      </select>`;
    } else if (c.tipo === "radio") {
      const marcado = (o) => {
        const val = c.mapa ? c.mapa[o] : o;
        return v !== null && v !== undefined && String(v) === String(val);
      };
      control = `<div class="nz-stack nz-stack--tight">${(c.opciones || []).map((o) => `
        <label class="nz-radio nz-radio--card">
          <input type="radio" name="${id}" value="${esc(o)}" data-campo="${c.id}" ${marcado(o) ? "checked" : ""} ${c.obligatorio ? "required" : ""}>
          <span class="nz-radio__dot"></span>
          <span>${esc(o)}</span>
        </label>`).join("")}</div>`;
    } else if (c.tipo === "checkbox") {
      control = `<label class="nz-checkbox nz-checkbox--card">
          <input type="checkbox" data-campo="${c.id}" ${v ? "checked" : ""}>
          <span class="nz-checkbox__box"></span>
          <span>${esc(c.etiqueta)}</span>
        </label>`;
    } else if (c.tipo === "textarea") {
      control = `<textarea class="nz-input" id="${id}" rows="3" data-campo="${c.id}" ${c.obligatorio ? "required" : ""}>${esc(v ?? "")}</textarea>`;
    } else {
      const tipo = { money: "number", number: "number", date: "date", email: "email", tel: "tel" }[c.tipo] || "text";
      const extra = c.tipo === "money" || c.tipo === "number" ? ` step="${c.paso || (c.tipo === "money" ? "0.01" : "1")}" min="0"` : "";
      control = `<input class="nz-input${c.calculado ? " mm-solo-lectura" : ""}" type="${tipo}" id="${id}" data-campo="${c.id}" value="${esc(v ?? "")}"
        ${c.placeholder ? `placeholder="${esc(c.placeholder)}"` : ""} ${extra} ${c.obligatorio ? "required" : ""}
        ${c.calculado ? "readonly" : ""}>`;
    }

    const etiquetaVisible = c.tipo !== "checkbox";
    const ayuda = c.ayuda ? `<p class="mm-campo__ayuda">${esc(c.ayuda)}</p>` : "";
    const faq = (c.faq || []).length
      ? `<details class="mm-campo__faq"><summary>Dudas frecuentes</summary>${c.faq.map((f) => `<p><strong>${esc(f.p)}</strong><br>${esc(f.r)}</p>`).join("")}</details>`
      : "";

    return `<div class="nz-field mm-campo${ancho}" data-envoltorio="${c.id}">
      ${etiquetaVisible ? `<label class="nz-field__label" for="${id}">${esc(c.etiqueta)}${c.obligatorio ? "" : ' <span class="nz-field__label--optional">(opcional)</span>'}</label>` : ""}
      ${control}
      ${ayuda}${faq}
      <p class="mm-error" data-error="${c.id}" hidden></p>
    </div>`;
  }

  function escribirCampo(el) {
    const id = el.dataset.campo;
    const campo = F.pasos[paso].campos.find((c) => c.id === id) || buscarCampo(id);
    if (!campo) return;
    let v;
    if (campo.tipo === "checkbox") v = el.checked ? 1 : 0;
    else if (campo.tipo === "radio") {
      v = el.value;
      if (campo.mapa) v = campo.mapa[v] ?? v;
    } else if (campo.tipo === "money" || campo.tipo === "number") v = num(el.value);
    else v = el.value.trim() === "" ? null : el.value.trim();

    if (campo.fuera_bd) {
      D.declaraciones = D.declaraciones || {};
      D.declaraciones[id] = v;
      return;
    }
    const bloque = campo.bloque || "actuaciones";
    D[bloque] = D[bloque] || {};
    D[bloque][id] = v;
    if (id === "medida") D.expediente.medida = v;
  }

  function buscarCampo(id) {
    for (const p of F.pasos) for (const c of p.campos) if (c.id === id) return c;
    return null;
  }

  // ------------------------------------------------------------- cálculos

  function recalcular() {
    const a = D.actuaciones || {};
    const b = D.buques || {};
    const inv = num(a.inversion_total);
    const conv = num(a.coste_convencional);
    if (inv !== null && conv !== null) {
      a.coste_subvencionable = Math.max(0, inv - conv);
      const cero = b.cero_emisiones === "Sí, en toda su operación";
      a.intensidad = cero ? 100 : 80;
      a.ayuda_solicitada = Math.round(a.coste_subvencionable * (a.intensidad / 100) * 100) / 100;
      const maxAnticipo = Math.round(a.ayuda_solicitada * 0.3 * 100) / 100;
      const cajaAnt = $("#f-anticipo_solicitado");
      if (cajaAnt && num(cajaAnt.value) > maxAnticipo) {
        a.anticipo_solicitado = maxAnticipo;
        cajaAnt.value = maxAnticipo;
        avisarCampo("anticipo_solicitado", `El máximo es el 30 % de la ayuda: ${eur.format(maxAnticipo)}`);
      }
      const r = $("#resumen-dinero");
      if (r) r.innerHTML = resumenDineroHTML();
      $$("[data-calculo]").forEach((el) => { el.value = a[el.dataset.calculo] ?? ""; });
      sincronizarCalculados();
    }
  }

  /* Los importes que salen de una cuenta se pintan en campos de solo lectura:
     si el usuario los edita, el siguiente recálculo los pisa y no hay quien lo entienda. */
  function sincronizarCalculados() {
    for (const c of F.pasos[paso].campos) {
      if (!c.calculado) continue;
      const el = document.getElementById(`f-${c.id}`);
      if (el) el.value = valorDe(c) ?? "";
    }
  }

  function resumenDineroHTML() {
    const a = D.actuaciones || {};
    const items = [
      ["Inversión", a.inversion_total],
      ["Coste convencional", a.coste_convencional],
      ["Sobre coste subvencionable", a.coste_subvencionable],
      ["Intensidad", a.intensidad ? a.intensidad + " %" : null],
      ["Ayuda solicitada", a.ayuda_solicitada],
      ["Anticipo máximo (30 %)", a.ayuda_solicitada ? Math.round(a.ayuda_solicitada * 0.3) : null],
    ];
    return items.map(([k, v]) => `<div class="mm-resumen__item">
      <div class="nz-text--small nz-text--muted">${esc(k)}</div>
      <div class="mm-resumen__valor">${typeof v === "number" ? eur.format(v) : (v ?? "—")}</div>
    </div>`).join("");
  }

  function resumenDinero() {
    return `<div class="nz-article nz-stack" id="caja-dinero">
      <span class="nz-eyebrow">Lo que sale</span>
      <div class="mm-resumen" id="resumen-dinero">${resumenDineroHTML()}</div>
      <p class="nz-text--small nz-text--muted">Los importes se recalculan solos. El mínimo por proyecto es 10.000 €.</p>
    </div>`;
  }

  // ------------------------------------------------------------ validación

  function validarCampo(id) {
    const campo = buscarCampo(id);
    if (!campo) return true;
    const v = valorDe(campo);
    const caja = $(`[data-error="${id}"]`);
    const env = $(`[data-envoltorio="${id}"]`);
    let msg = "";
    if (campo.obligatorio && (v === null || v === "" || v === 0) && campo.id !== "en_crisis") msg = "Este dato es necesario para poder enviar.";
    if (!msg && campo.validacion === "nif" && v) {
      const t = String(v).replace(/[\s.-]/g, "").toUpperCase();
      if (!/^[0-9XYZ][0-9]{7}[A-Z]$|^[A-Z][0-9]{7}[0-9A-Z]$/.test(t)) msg = "No tiene forma de NIF (letra + 8 cifras).";
      else if (/^[0-9]/.test(t)) {
        const letra = "TRWAGMYFPDXBNJZSQVHLCKE"[Number(t.slice(0, 8)) % 23];
        if (t[8] !== letra) msg = `La letra no cuadra: para ese número sería «${letra}».`;
      }
    }
    if (!msg && campo.validacion === "cp" && v && !/^[0-9]{5}$/.test(String(v))) msg = "El código postal tiene 5 cifras.";
    if (!msg && campo.id === "imo" && v && !/^[0-9]{7}$/.test(String(v).replace(/\s/g, ""))) msg = "El OMI son 7 cifras.";
    if (!msg && campo.tipo === "date" && v && campo.id === "fecha_fin_prevista" && v > "2031-12-31") msg = "Tiene que ser antes del 31/12/2031.";
    if (!msg && campo.tipo === "money" && v !== null && v < 0) msg = "No puede ser negativo.";
    if (!msg && campo.id === "ayuda_solicitada" && v !== null && v > 0 && v < 10000) msg = "La ayuda mínima por proyecto es 10.000 €.";

    if (caja) { caja.hidden = !msg; caja.textContent = msg; }
    if (env) env.classList.toggle("mm-campo--error", !!msg);
    return !msg;
  }

  function avisarCampo(id, texto) {
    const caja = $(`[data-error="${id}"]`);
    if (caja) { caja.hidden = false; caja.textContent = texto; }
  }

  function validarPaso() {
    const p = F.pasos[paso];
    let ok = true;
    for (const c of p.campos) {
      if (!visible(c)) continue;
      if (!validarCampo(c.id)) ok = false;
    }
    return ok;
  }

  // ------------------------------------------------------------ guardado

  function programarGuardado() {
    clearTimeout(pendienteGuardado);
    pendienteGuardado = setTimeout(guardar, 1200);
  }

  async function guardar(silencioso) {
    if (soloLectura) return;
    if (guardando) return;
    guardando = true;
    const antes = $("#guardado").textContent;
    $("#guardado").textContent = "Guardando…";
    try {
      const cuerpo = {
        empresas: D.empresas || {},
        buques: D.buques || {},
        actuaciones: D.actuaciones || {},
        expediente: { medida: (D.expediente || {}).medida, titulo: (D.actuaciones || {}).descripcion },
      };
      await api("PATCH", `/api/expediente/${encodeURIComponent(REF)}`, cuerpo);
      const h = new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
      $("#guardado").textContent = `Guardado a las ${h}`;
      const r = await api("GET", `/api/expediente/${encodeURIComponent(REF)}`);
      D.completitud = r.completitud;
      D.bloqueos = r.bloqueos;
      actualizarProgreso();
      if (!silencioso) pintarLado();
    } catch (e) {
      $("#guardado").textContent = "Sin guardar";
      mostrarAviso("No se pudo guardar: " + e.message, "danger");
      $("#guardado").textContent = antes;
    } finally {
      guardando = false;
    }
  }

  function leerPaso() {
    if (soloLectura) return;
    $$("[data-campo]", $("#paso")).forEach((el) => {
      if (el.type === "radio" && !el.checked) return;
      escribirCampo(el);
    });
  }

  // ------------------------------------------------------------ navegación

  function pintarPie() {
    const ultimo = paso === F.pasos.length - 1;
    $("#anterior").disabled = paso === 0 || soloLectura;
    $("#siguiente").hidden = ultimo;
    $("#enviar").hidden = !ultimo;
    $("#enviar").disabled = soloLectura;
    const p = F.pasos[paso];
    $("#pie-estado").textContent = `${p.n} de ${F.pasos.length}`;
    $("#siguiente").textContent = paso === F.pasos.length - 2 ? "Revisar y firmar" : "Continuar";
  }

  $("#anterior").addEventListener("click", () => { leerPaso(); ir(paso - 1); });
  $("#siguiente").addEventListener("click", () => {
    leerPaso();
    if (!validarPaso()) {
      mostrarAviso("Revisa los datos marcados en rojo: falta algún obligatorio o hay un número que no cuadra.", "warning");
      return;
    }
    guardar(true);
    ir(paso + 1);
  });
  $("#guardar").addEventListener("click", () => { leerPaso(); guardar(); $("#guardado").textContent = "Guardado"; });
  $("#enviar").addEventListener("click", enviar);

  async function enviar() {
    leerPaso();
    await guardar(true);
    try {
      const r = await api("POST", `/api/expediente/${encodeURIComponent(REF)}/enviar`);
      mostrarAviso(`Solicitud enviada. Referencia ${REF}. Te hemos dejado constancia en el historial.`, "info");
      await cargar();
      pintar();
    } catch (e) {
      const motivos = (e.datos && e.datos.motivos) || [];
      if (motivos.length) {
        $("#aviso").hidden = false;
        $("#aviso").innerHTML = `<div class="nz-alert nz-alert--danger" role="alert"><div>
          <strong>Falta esto para poder enviar</strong>
          <ul class="mm-lista-falta">${motivos.map((m) => `<li>${esc(m)}</li>`).join("")}</ul></div></div>`;
        $("#aviso").scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        mostrarAviso(e.message, "danger");
      }
    }
  }

  // --------------------------------------------------------- progreso / lado

  function actualizarProgreso() {
    const c = (D && D.completitud) || null;
    if (!c) return;
    const pct = c.global.porcentaje;
    const barra = $("#progreso .nz-progress__bar");
    if (barra) barra.style.width = pct + "%";
    $("#progreso").setAttribute("aria-valuenow", pct);
    $("#progreso-texto").textContent = `${c.global.hechos} de ${c.global.total} datos (${pct} %)`;
    pintarLado();
  }

  function pintarLado() {
    const c = (D && D.completitud) || null;
    if (!c) return;
    const bloques = [
      ["empresa", "Empresa"], ["buque", "Buque"], ["actuacion", "Actuación"], ["documentos", "Documentos"],
    ];
    $("#pendiente").innerHTML = bloques.map(([k, t]) => {
      const b = c[k];
      const ok = b.faltan.length === 0;
      return `<div class="nz-cluster" style="justify-content:space-between">
        <span class="nz-text--small">${t}</span>
        <span class="nz-badge nz-badge--${ok ? "success" : "neutral"} nz-badge--sm">${ok ? "completo" : `${b.hechos}/${b.total}`}</span>
      </div>`;
    }).join("");

    const faltan = [];
    for (const [k, t] of bloqueosTexto()) if (faltan.length < 6) faltan.push(t);
    if (faltan.length) {
      $("#pendiente").innerHTML += `<div><span class="nz-eyebrow">Te falta</span>
        <ul class="mm-lista-falta">${faltan.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div>`;
    }

    const hitos = (D.hitos || []).filter((h) => h.fecha_prevista);
    if (hitos.length) {
      $("#hitos-caja").innerHTML = `<span class="nz-eyebrow">Plazos</span>` + hitos.slice(0, 4).map((h) => `
        <div class="nz-cluster" style="justify-content:space-between;gap:.5rem">
          <span class="nz-text--small">${esc(h.nombre)}</span>
          <span class="nz-badge nz-badge--${h.estado === "vencido" ? "danger" : "outline"} nz-badge--sm">${fecha(h.fecha_prevista)}</span>
        </div>`).join("");
    } else {
      $("#hitos-caja").innerHTML = "";
    }
  }

  function bloqueosTexto() {
    const c = D.completitud;
    const out = [];
    for (const [k, t] of [["empresa", "Empresa"], ["buque", "Buque"], ["actuacion", "Actuación"]]) {
      for (const f of c[k].faltan) out.push(f);
    }
    return out.map((x) => [null, x]);
  }

  const fecha = (s) => (s ? new Date(s + "T00:00:00").toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" }) : "—");

  // ------------------------------------------------------------ documentos

  function tablaDocumentos() {
    const docs = D.documentos || [];
    if (!docs.length) return `<div class="nz-empty">No hay documentos definidos.</div>`;
    const filas = docs.map((d) => `
      <tr data-doc="${esc(d.codigo)}">
        <td><span class="nz-text--small nz-text--muted">${esc(d.parte || "")}</span><br><strong>${esc(d.codigo)}</strong></td>
        <td>${esc(d.nombre)}${d.obligatorio ? ' <span class="nz-badge nz-badge--warning nz-badge--sm">obligatorio</span>' : ""}</td>
        <td><select class="nz-select nz-select--sm" data-estado-doc="${esc(d.codigo)}">
          ${["pendiente", "recibido", "validado", "rechazado", "no_aplica"].map((e) =>
            `<option value="${e}" ${d.estado === e ? "selected" : ""}>${ETIQ_DOC[e]}</option>`).join("")}
        </select></td>
        <td><div class="mm-doc-acciones">
          <input type="file" hidden id="sub-${esc(d.codigo)}" accept=".pdf,.docx,.xlsx,.jpg,.png,.zip">
          <button class="nz-btn nz-btn--ghost nz-btn--sm" type="button" data-subir="${esc(d.codigo)}">Subir</button>
        </div></td>
      </tr>`).join("");
    return `<div class="nz-table-wrap mm-tabla-ancha">
      <table class="nz-table nz-table--comfortable mm-docs">
        <colgroup><col style="width:90px"><col><col style="width:150px"><col style="width:120px"></colgroup>
        <thead><tr><th>Parte</th><th>Documento</th><th>Estado</th><th>Archivo</th></tr></thead>
        <tbody>${filas}</tbody>
      </table></div>
      <p class="nz-text--small nz-text--muted">Al subir un archivo se guarda con su huella SHA-256 y el documento pasa a «recibido». Formatos: PDF, Word, Excel, imagen o ZIP, hasta 25 MB.</p>`;
  }

  const ETIQ_DOC = { pendiente: "Pendiente", recibido: "Recibido", validado: "Validado", rechazado: "Rechazado", no_aplica: "No aplica" };

  function engancharDocumentos() {
    $$("[data-estado-doc]").forEach((s) => s.addEventListener("change", async () => {
      try {
        await api("POST", `/api/expediente/${encodeURIComponent(REF)}/documentos/${s.dataset.estadoDoc}`, { estado: s.value });
        const d = D.documentos.find((x) => x.codigo === s.dataset.estadoDoc);
        if (d) d.estado = s.value;
        await refrescar();
      } catch (e) { mostrarAviso(e.message, "danger"); }
    }));
    $$("[data-subir]").forEach((b) => b.addEventListener("click", () => {
      $(`#sub-${b.dataset.subir}`).click();
    }));
    $$("input[type=file]").forEach((i) => i.addEventListener("change", async () => {
      const codigo = i.id.replace("sub-", "");
      const f = i.files[0];
      if (!f) return;
      const fd = new FormData();
      fd.append("archivo", f);
      try {
        await api("POST", `/api/expediente/${encodeURIComponent(REF)}/documentos/${codigo}/adjunto`, fd);
        await refrescar();
      } catch (e) { mostrarAviso("No se pudo subir: " + e.message, "danger"); }
    }));
  }

  async function refrescar() {
    const r = await api("GET", `/api/expediente/${encodeURIComponent(REF)}`);
    D.documentos = r.documentos;
    D.completitud = r.completitud;
    pintarPaso();
    actualizarProgreso();
  }

  // ----------------------------------------------------------------- firma

  function bloqueFirma(p) {
    const ya = D.firma;
    const items = [
      ["Medida", D.expediente.medida || "—"],
      ["Empresa", (D.empresas || {}).razon_social || "—"],
      ["Buque", (D.buques || {}).nombre || "—"],
      ["Ayuda solicitada", (D.actuaciones || {}).ayuda_solicitada ? eur.format(D.actuaciones.ayuda_solicitada) : "—"],
    ];
    return `<div class="nz-stack">
      <div class="mm-resumen">${items.map(([k, v]) => `<div class="mm-resumen__item">
        <div class="nz-text--small nz-text--muted">${esc(k)}</div><div class="mm-resumen__valor">${esc(v)}</div></div>`).join("")}</div>
      <div class="mm-campos">${p.campos.map((c) => campoHTML(c)).join("")}</div>
      ${D.bloqueos && D.bloqueos.length ? `<div class="nz-alert nz-alert--warning"><div>
        <strong>Todavía no se puede enviar</strong>
        <ul class="mm-lista-falta">${D.bloqueos.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div></div>` : ""}
      <div class="mm-firma-caja nz-stack">
        ${ya ? `<div class="nz-cluster" style="justify-content:space-between">
            <div><strong>Firmado</strong> <span class="nz-text--small nz-text--muted">el ${new Date(ya.fecha).toLocaleString("es-ES")}</span></div>
            <span class="nz-badge nz-badge--${D.firma_alterada ? "danger" : "success"}">${D.firma_alterada ? "Datos modificados después de firmar" : "Huella válida"}</span>
          </div>
          <code class="nz-text--small" style="word-break:break-all">${esc(ya.hash)}</code>`
        : `<p class="nz-text--small nz-text--muted">Al firmar se calcula una huella digital del contenido del expediente. Si algo cambia después, la huella deja de coincidir y el sistema lo avisa.</p>
           <div class="nz-field"><label class="nz-field__label" for="firmante">Nombre de quien firma</label>
             <input class="nz-input" id="firmante" value="${esc((D.empresas || {}).representante || "")}"></div>
           <button class="nz-btn nz-btn--brand" id="firmar" type="button">Firmar la solicitud</button>`}
      </div>
    </div>`;
  }

  function engancharFirma() {
    const b = $("#firmar");
    if (!b) return;
    b.addEventListener("click", async () => {
      const decl = D.declaraciones || {};
      const faltan = F.pasos[F.pasos.length - 1].campos.filter((c) => c.obligatorio && !decl[c.id]);
      if (faltan.length) { mostrarAviso("Marca las tres declaraciones antes de firmar.", "warning"); return; }
      try {
        await api("POST", `/api/expediente/${encodeURIComponent(REF)}/firma`, { firmante: $("#firmante").value });
        await cargar();
        pintar();
        mostrarAviso("Firmado. Ya puedes enviar la solicitud.", "info");
      } catch (e) { mostrarAviso("No se pudo firmar: " + e.message, "danger"); }
    });
  }

  document.addEventListener("DOMContentLoaded", inicio);
})();
