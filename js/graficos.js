/* Marina Mercante · grafos.
   Diagramas dibujados a mano en SVG con los datos de js/datos.js.
   Nada de librerías, nada de CDN: los números del dibujo son los del texto. */
(function () {
  'use strict';
  var MM = window.MM;
  if (!MM) return;

  var TINTA = '#171a1e', SUAVE = '#4c525a', TENUE = '#8f959c', REGLA = '#dcd8ce';
  var ACENTO = '#14486b', ACENTO_CLARO = '#b9cbd6', PAPEL = '#ffffff';
  var AVISO = '#8a4a1f', MAL = '#8c2f2a', OK = '#2f5d46';
  var MONO = 'ui-monospace,SFMono-Regular,Menlo,monospace';
  var SANS = 'ui-sans-serif,-apple-system,Segoe UI,Roboto,sans-serif';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function svg(w, h, cuerpo, etiqueta) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(etiqueta) + '" ' +
      'style="font-family:' + SANS + ';color:' + TINTA + '">' + cuerpo + '</svg>';
  }
  function t(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" fill="' + (o.fill || TINTA) + '" font-size="' + (o.size || 12) +
      '" font-family="' + (o.mono ? MONO : SANS) + '"' +
      (o.weight ? ' font-weight="' + o.weight + '"' : '') +
      (o.anchor ? ' text-anchor="' + o.anchor + '"' : '') +
      (o.letter ? ' letter-spacing="' + o.letter + '"' : '') +
      (o.opacity ? ' opacity="' + o.opacity + '"' : '') + '>' + esc(s) + '</text>';
  }
  function rect(x, y, w, h, o) {
    o = o || {};
    return '<rect x="' + x + '" y="' + y + '" width="' + Math.max(0, w) + '" height="' + h + '"' +
      ' fill="' + (o.fill || 'none') + '"' +
      (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="' + (o.sw || 1) + '"' : '') +
      (o.r ? ' rx="' + o.r + '"' : '') +
      (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>';
  }
  function linea(x1, y1, x2, y2, color, dash) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (color || REGLA) +
      '" stroke-width="1"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>';
  }
  function flecha(x1, y1, x2, y2, color) {
    return '<g stroke="' + (color || TENUE) + '" stroke-width="1.2" fill="none">' +
      '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + 'M' + (x2 - 4) + ' ' + (y2 - 4) + 'l4 4-4 4"/></g>';
  }
  /* corta un texto en líneas sin partir palabras */
  function wrap(txt, max) {
    var palabras = String(txt).split(' '), lineas = [], linea = '';
    palabras.forEach(function (p) {
      if ((linea + ' ' + p).trim().length > max) { if (linea) lineas.push(linea); linea = p; }
      else linea = (linea ? linea + ' ' : '') + p;
    });
    if (linea) lineas.push(linea);
    return lineas;
  }

  /* versión estrecha: barras en vertical, sin desplazar a lo ancho */
  function barrasVerticales(filas, nota) {
    var max = Math.max.apply(null, filas.map(function (f) { return f.v; }));
    var html = '<div class="grafico-lista">';
    filas.forEach(function (f) {
      var pct = Math.round(f.v / max * 100);
      html += '<div class="grafico-lista__fila' + (f.sangria ? ' grafico-lista__fila--sangria' : '') + '">' +
        '<div class="grafico-lista__cab"><span>' + esc(f.k) + '</span><b>' + esc(f.et) + '</b></div>' +
        '<div class="grafico-lista__pista"><span style="width:' + pct + '%;background:' + f.color + '"></span></div>' +
        (f.nota ? '<div class="grafico-lista__nota">' + esc(f.nota) + '</div>' : '') +
        '</div>';
    });
    html += '</div>';
    if (nota) html += '<p class="figura__pie">' + esc(nota) + '</p>';
    return html;
  }
  var ESTRECHO = function () { return window.matchMedia('(max-width:640px)').matches; };

  function dineroHTML() {
    return barrasVerticales([
      { k: 'PANDTM 2026-2030', v: 250, et: '250 M€', nota: 'dotación del programa completo', color: '#c9c4b8' },
      { k: 'Fase I', v: 247.39, et: '247,39 M€', nota: '99 % del programa', color: '#b9cbd6' },
      { k: 'Convocatoria 2027', v: 99.42, et: '99,42 M€', nota: '40 % de la fase I, lo que se reparte ahora', color: '#14486b' },
      { k: 'M1 · comprar', v: 79.42, et: '79,42 M€', nota: '80 % de la convocatoria', color: '#14486b', sangria: true },
      { k: 'M2 · retroadaptar', v: 20.00, et: '20,00 M€', nota: '20 % de la convocatoria', color: '#8a4a1f', sangria: true }
    ]);
  }

  /* ---------------------------------------------------------------- 1. dinero */
  function dinero() {
    var W = 960, filas = [
      { k: 'PANDTM 2026-2030', v: 250.00, et: '250 M€', nota: 'dotación del programa completo', tono: '#c9c4b8' },
      { k: 'Fase I', v: 247.39, et: '247,39 M€', nota: 'lo comprometido en esta fase', tono: ACENTO_CLARO },
      { k: 'Convocatoria 2027', v: 99.42, et: '99,42 M€', nota: 'lo que se reparte ahora', tono: ACENTO }
    ];
    var max = 250, X0 = 190, X1 = W - 110, k = (X1 - X0) / max, H = 74;
    var c = '';
    filas.forEach(function (f, i) {
      var y = 26 + i * H, w = f.v * k;
      c += t(X0 - 12, y + 15, f.k, { anchor: 'end', size: 12.5, weight: 600 });
      c += t(X0 - 12, y + 31, f.nota, { anchor: 'end', size: 10.5, fill: TENUE });
      c += rect(X0, y, X1 - X0, 22, { fill: '#f3f1ec' });
      c += rect(X0, y, w, 22, { fill: f.tono });
      c += t(X0 + Math.min(w, X1 - X0) + 8, y + 15, f.et, { size: 12.5, weight: 600 });
      if (i > 0) c += t(X0 + 8, y + 15, Math.round(f.v / max * 100) + ' %', { size: 11, fill: f.tono === ACENTO ? '#fff' : TINTA, mono: true });
    });
    /* reparto de la convocatoria */
    var y2 = 26 + 3 * H + 6, m1 = 79.42 * k, m2 = 20.00 * k;
    c += t(X0 - 12, y2 + 15, 'de esos 99,42', { anchor: 'end', size: 11, fill: TENUE, mono: true });
    c += rect(X0, y2, m1, 22, { fill: ACENTO });
    c += rect(X0 + m1, y2, m2, 22, { fill: AVISO });
    c += t(X0 + 8, y2 + 15, 'M1 · comprar 79,42 M€', { size: 11.5, fill: '#fff', weight: 600 });
    c += t(X0 + m1 + m2 + 8, y2 + 15, 'M2 · retroadaptar 20,00 M€', { size: 11.5, fill: AVISO, weight: 600 });
    return svg(W, y2 + 48, c, 'Del programa a la convocatoria: 250, 247,39 y 99,42 millones, repartidos en 79,42 de compra y 20 de retroadaptación');
  }

  /* ------------------------------------------------------------ 2. puntuación */
  function puntuacion() {
    var W = 960, X0 = 0, X1 = 900, total = 100, k = (X1 - X0) / total;
    var bloques = MM.criterios.bloques, x = X0, c = '', colores = [ACENTO, '#6c8fa6', '#c3d3dd'], y = 18;
    var cortos = ['Descarbonización', 'Eficiencia', 'Tráfico'];
    bloques.forEach(function (b, i) {
      var w = b.puntos * k;
      c += rect(x, y, w, 40, { fill: colores[i] });
      c += t(x + 12, y + 19, cortos[i] || b.nombre, { size: 12.5, weight: 600, fill: i === 2 ? TINTA : '#fff' });
      c += t(x + 12, y + 34, b.puntos + ' puntos', { size: 11.5, fill: i === 2 ? SUAVE : 'rgba(255,255,255,.85)', mono: true });
      x += w;
    });
    /* leyenda con el nombre completo de cada bloque */
    var lx = 0;
    bloques.forEach(function (b, i) {
      c += rect(lx, 64, 8, 8, { fill: colores[i] });
      c += t(lx + 13, 72, b.nombre, { size: 11.5, fill: SUAVE });
      lx += 13 + b.nombre.length * 5.9 + 26;
    });
    var subs = [];
    bloques.forEach(function (b) { (b.sub || []).forEach(function (s) { subs.push({ s: s, color: colores[bloques.indexOf(b)] }); }); });
    var y2 = 96, maxSub = 40, kSub = (X1 - X0 - 260 - 130) / maxSub;  /* 130 px de aire para la etiqueta */
    subs.forEach(function (o, i) {
      var yy = y2 + i * 40, w = o.s.puntos * kSub;
      var etiqueta = o.s.nombre.length > 40 ? o.s.nombre.slice(0, 39).replace(/\s+$/, '') + '…' : o.s.nombre;
      c += t(0, yy + 14, etiqueta, { size: 12.5, weight: 500 });
      c += rect(258, yy, X1 - X0 - 258, 20, { fill: '#f3f1ec' });
      c += rect(258, yy, w, 20, { fill: o.s.hueco ? '#fff' : o.color, stroke: o.s.hueco ? o.color : null, dash: o.s.hueco ? '3 2' : null });
      c += t(258 + w + 8, yy + 14, o.s.puntos + (o.s.hueco ? ' · sin escala publicada' : ''), { size: 11.5, fill: o.s.hueco ? AVISO : SUAVE, mono: true });
    });
    var pie = y2 + subs.length * 40 + 6;
    c += linea(0, pie, X1, pie, REGLA);
    c += t(0, pie + 18, 'Tres de los cinco indicadores remiten a una escala del anexo I que el DOCX no desarrolla: el dibujo enseña dónde falta el detalle, no cuánto vale cada proyecto.', { size: 11, fill: TENUE });
    return svg(W, pie + 32, c, 'Reparto de los 100 puntos: 70 descarbonización, 10 eficiencia económica, 20 tráfico y resiliencia');
  }

  /* ---------------------------------------------------------- 3. documentos */
  function documentos() {
    var docs = MM.documentos_expediente.documentos;
    var grupos = [
      { k: 'Con la solicitud', ids: ['A', 'B', 'C', 'D'], d: 'los 11 papeles que entran en la sede electrónica' },
      { k: 'Durante la ejecución', ids: ['Ejecución'], d: 'seguimiento anual de la retroadaptación' },
      { k: 'Al justificar', ids: ['Cierre'], d: 'cuenta justificativa y auditoría' },
      { k: 'Para cobrar', ids: ['Pago'], d: 'anticipo y garantías' }
    ];
    var W = 960, X0 = 190, X1 = 900, max = 0;
    grupos.forEach(function (g) { g.n = docs.filter(function (x) { return g.ids.indexOf(x.parte) > -1; }).length; max = Math.max(max, g.n); });
    var k = (X1 - X0) / max, c = '';
    grupos.forEach(function (g, i) {
      var y = 18 + i * 52, w = g.n * k;
      c += t(X0 - 12, y + 15, g.k, { anchor: 'end', size: 12.5, weight: 600 });
      c += t(X0 - 12, y + 30, g.d, { anchor: 'end', size: 10.5, fill: TENUE });
      c += rect(X0, y, X1 - X0, 20, { fill: '#f3f1ec' });
      c += rect(X0, y, w, 20, { fill: i === 0 ? ACENTO : '#9db4c2' });
      var etq = g.n + (g.n === 1 ? ' documento' : ' documentos');
      if (X0 + w + 8 + etq.length * 6.4 > X1 + 50) {
        c += t(X0 + w - 8, y + 14, etq, { size: 11.5, weight: 600, fill: '#fff', anchor: 'end' });
      } else {
        c += t(X0 + w + 8, y + 14, etq, { size: 11.5, weight: 600 });
      }
    });
    var yf = 18 + grupos.length * 52 + 4;
    c += t(0, yf, 'Total: 19 documentos. Once se presentan con la solicitud; el resto se acumulan al final y son los que más se olvidan.', { size: 11, fill: TENUE });
    return svg(W, yf + 16, c, 'Los 19 documentos agrupados por el momento en que se presentan');
  }

  /* --------------------------------------------------------------- 4. plazos */
  function plazos() {
    var pasos = [
      { v: '4 meses', k: 'para solicitar', c: ACENTO },
      { v: '10 días', k: 'para subsanar', c: AVISO },
      { v: '10 días', k: 'para alegar', c: AVISO },
      { v: '6 meses', k: 'para resolver', c: ACENTO },
      { v: '31/12/2031', k: 'fin de ejecución', c: TINTA },
      { v: '3 meses', k: 'para justificar', c: AVISO },
      { v: '8 años', k: 'de control', c: SUAVE }
    ];
    var W = 960, n = pasos.length, hueco = 10, bw = (W - hueco * (n - 1)) / n, c = '';
    pasos.forEach(function (p, i) {
      var x = i * (bw + hueco), y = 14;
      c += rect(x, y, bw, 46, { fill: PAPEL, stroke: REGLA });
      c += rect(x, y, bw, 3, { fill: p.c });
      c += t(x + bw / 2, y + 24, p.v, { anchor: 'middle', size: 13, weight: 600 });
      c += t(x + bw / 2, y + 39, p.k, { anchor: 'middle', size: 10, fill: TENUE });
      if (i < n - 1) c += flecha(x + bw + 1, y + 23, x + bw + hueco - 1, y + 23, TENUE);
    });
    var nota = wrap('Son plazos de la convocatoria, contados desde la publicación en el BOE (que aún no ha ocurrido). El de resolución lo cuentan distinto las bases y la convocatoria: está anotado como hueco.', 148);
    nota.forEach(function (l, i) { c += t(0, 80 + i * 15, l, { size: 11, fill: TENUE }); });
    return svg(W, 80 + nota.length * 15 + 10, c, 'Cadena de plazos del expediente, de la solicitud al control de ocho años');
  }

  /* ---------------------------------------------------------------- 5. fases */
  function fases(opciones) {
    opciones = opciones || {};
    var fases = [
      { id: 'antes', k: 'Preparar', d: 'pasos 1-3' },
      { id: 'solicitud', k: 'Presentar', d: 'paso 4' },
      { id: 'evaluacion', k: 'Evaluar', d: 'pasos 5-8' },
      { id: 'concesion', k: 'Resolver', d: 'pasos 9-10' },
      { id: 'ejecucion', k: 'Ejecutar', d: 'pasos 11-12' },
      { id: 'cierre', k: 'Justificar', d: 'pasos 13-14' }
    ];
    var W = 960, n = fases.length, bw = W / n, c = '', H = 74;
    fases.forEach(function (f, i) {
      var x = i * bw;
      var tono = ['#e9eff3', '#dbe6ec', '#c9dbe5', '#b3cad8', '#9db4c2', '#7d99aa'][i];
      c += rect(x, 0, bw - 2, 40, { fill: tono });
      c += t(x + 12, 17, f.k, { size: 12.5, weight: 600 });
      c += t(x + 12, 31, f.d, { size: 10.5, fill: SUAVE, mono: true });
      if (i < n - 1) c += '<path d="M' + (x + bw - 6) + ' 12l8 8-8 8" fill="none" stroke="' + TENUE + '" stroke-width="1.2"/>';
    });
    var actores = [
      { k: 'Tú', d: '10 pasos', c: ACENTO },
      { k: 'La oficina', d: '3 pasos', c: TINTA },
      { k: 'Terceros', d: '1 paso: los informes ENAC', c: AVISO }
    ];
    actores.forEach(function (a, i) {
      var x = 0 + i * 300;
      c += rect(x, 56, 8, 8, { fill: a.c });
      c += t(x + 14, 64, a.k, { size: 12, weight: 600 });
      c += t(x + 14 + a.k.length * 7 + 8, 64, a.d, { size: 11, fill: TENUE });
    });
    return svg(W, H, c, 'Las seis fases del expediente y quién lleva cada tramo');
  }

  /* ----------------------------------------------------------- 6. requisitos */
  function requisitos() {
    var puertas = [
      { n: '1', t: 'Actividad H50.1 / H50.2 / H52.22' },
      { n: '2', t: 'Buque propio o del grupo' },
      { n: '3', t: 'Sin empezar antes de solicitar' },
      { n: '4', t: 'Limpio o de cero emisiones' }
    ];
    var W = 960, bw = 200, hueco = 40, y = 16, c = '';
    puertas.forEach(function (p, i) {
      var x = i * (bw + hueco);
      c += rect(x, y, bw, 74, { fill: PAPEL, stroke: REGLA });
      c += t(x + 12, y + 20, p.n, { size: 11, mono: true, fill: ACENTO, weight: 600 });
      wrap(p.t, 25).slice(0, 3).forEach(function (l, j) {
        c += t(x + 12, y + 38 + j * 15, l, { size: 12, weight: 500 });
      });
      if (i < puertas.length - 1) c += flecha(x + bw + 2, y + 37, x + bw + hueco - 4, y + 37, TENUE);
      c += flecha(x + bw / 2, y + 74, x + bw / 2, y + 104, '#dcbcb8');
    });
    c += rect(0, 104, W, 34, { fill: '#f7e9e7', stroke: '#dcbcb8' });
    c += t(14, 126, 'Si falla cualquiera de las cuatro, no hay solicitud: no se subsanan después ni se arreglan con puntos.', { size: 12, fill: MAL, weight: 500 });
    c += t(0, 164, 'Las otras cuatro comprobaciones (mejora del 10 % FuelEU, no estar en crisis, sede en España, informes ENAC) sí se pueden resolver con papeles.', { size: 11, fill: TENUE });
    return svg(W, 180, c, 'Cuatro requisitos que no admiten subsanación');
  }

  /* ------------------------------------------------------------- 7. carriles */
  function carriles() {
    var pasos = MM.pasos.pasos;
    var fases = ['antes', 'solicitud', 'evaluacion', 'concesion', 'ejecucion', 'cierre'];
    var nombres = { antes: 'Preparar', solicitud: 'Presentar', evaluacion: 'Evaluar', concesion: 'Resolver', ejecucion: 'Ejecutar', cierre: 'Justificar' };
    var carrilN = { 'Tú': 0, 'La oficina': 1, 'Terceros': 2 };
    function carril(p) {
      var q = p.quien.toLowerCase();
      if (/comité|ministerio|igae/.test(q)) return 1;
      if (/^entidad acreditada/.test(q)) return 2;
      return 0;
    }
    function carrilNombre(p) { return Object.keys(carrilN).filter(function (k) { return carrilN[k] === carril(p); })[0]; }

    /* agrupa por celda para apilar los pasos que caen en la misma */
    var celdas = {}, maxN = 1;
    pasos.forEach(function (p) {
      var clave = p.fase + '|' + carril(p);
      (celdas[clave] = celdas[clave] || []).push(p);
    });
    Object.keys(celdas).forEach(function (k) { maxN = Math.max(maxN, celdas[k].length); });

    var W = 1000, X0 = 132, ancho = (W - X0) / fases.length;
    var cajaAlto = 30, hueco = 5, carrilAlto = maxN * (cajaAlto + hueco) + 16, H = 44 + carrilAlto * 3;
    var c = '';

    fases.forEach(function (f, i) {
      var x = X0 + i * ancho;
      c += t(x + ancho / 2, 20, nombres[f], { anchor: 'middle', size: 11, weight: 600, mono: true, letter: '.06em' });
      if (i > 0) c += linea(x, 4, x, H - 10, REGLA, '2 3');
    });
    Object.keys(carrilN).forEach(function (n) {
      var y = 44 + carrilN[n] * carrilAlto;
      c += t(X0 - 14, y + 14, n, { anchor: 'end', size: 12.5, weight: 600 });
      c += linea(0, y - 6, W, y - 6, '#eae7e0');
    });
    Object.keys(celdas).forEach(function (clave) {
      var partes = clave.split('|'), fi = fases.indexOf(partes[0]), ca = Number(partes[1]);
      var x = X0 + fi * ancho + 4, y0 = 44 + ca * carrilAlto;
      celdas[clave].forEach(function (p, j) {
        var y = y0 + j * (cajaAlto + hueco), w = Math.min(ancho - 10, 150);
        var color = ca === 0 ? ACENTO : ca === 1 ? TINTA : AVISO;
        c += rect(x, y, w, cajaAlto, { fill: color, r: 2 });
        c += t(x + 7, y + 12, 'PASO ' + p.n, { size: 8, fill: 'rgba(255,255,255,.7)', mono: true });
        var linea1 = wrap(p.titulo, 22)[0] || '';
        c += t(x + 7, y + 24, (p.titulo.length > 22 ? linea1 + '…' : linea1), { size: 9.5, fill: '#fff', weight: 500 });
      });
    });
    c += linea(0, H - 10, W, H - 10, REGLA);
    return svg(W, H, c, 'Mapa de los 14 pasos por fase y por quién los lleva');
  }

  function documentosHTML() {
    var docs = MM.documentos_expediente.documentos;
    function n(ids) { return docs.filter(function (x) { return ids.indexOf(x.parte) > -1; }).length; }
    return barrasVerticales([
      { k: 'Con la solicitud', v: n(['A', 'B', 'C', 'D']), et: n(['A', 'B', 'C', 'D']) + ' papeles', nota: 'entran en la sede electrónica el día que presentas', color: '#14486b' },
      { k: 'Durante la ejecución', v: n(['Ejecución']), et: n(['Ejecución']) + ' informes', nota: 'seguimiento anual de la retroadaptación', color: '#7d99aa' },
      { k: 'Al justificar', v: n(['Cierre']), et: n(['Cierre']) + ' papeles', nota: 'cuenta justificativa y auditoría', color: '#9db4c2' },
      { k: 'Para cobrar', v: n(['Pago']), et: n(['Pago']) + ' papeles', nota: 'anticipo y garantías', color: '#b3cad8' }
    ], 'En total, 19 documentos. Once con la solicitud; el resto llegan después.');
  }

  window.MMgraf = { dinero: dinero, puntuacion: puntuacion, documentos: documentos, plazos: plazos, fases: fases, requisitos: requisitos, carriles: carriles };

  function pintar() {
    var estre = ESTRECHO();
    var elD = document.getElementById('fig-dinero');
    var elDoc = document.getElementById('fig-documentos');
    if (elD) elD.innerHTML = estre ? dineroHTML() : dinero();
    if (elDoc) elDoc.innerHTML = estre ? documentosHTML() : documentos();
    var resto = { 'fig-puntuacion': puntuacion, 'fig-plazos': plazos, 'fig-fases': fases, 'fig-requisitos': requisitos, 'fig-carriles': carriles };
    Object.keys(resto).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.innerHTML = resto[id]();
    });
    document.querySelectorAll('.figura__lienzo').forEach(function (c) {
      var ancho = c.querySelector('svg');
      c.classList.toggle('figura__lienzo--desliza', !!(ancho && ancho.getBoundingClientRect().width > c.clientWidth + 2));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pintar);
  else pintar();
  var temporizador = null;
  window.addEventListener('resize', function () { clearTimeout(temporizador); temporizador = setTimeout(pintar, 200); });
})();
