/* Marina Mercante — capa de interfaz. Todo el contenido viene de js/datos.js,
   generado desde los DOCX por tools/extraer.py. Nada se escribe a mano aquí. */
(function () {
  'use strict';

  var MM = window.MM;
  if (!MM) {
    document.body.insertAdjacentHTML('afterbegin',
      '<div class="nz-container"><div class="nz-alert nz-alert--danger"><div class="nz-alert__body">' +
      '<span class="nz-alert__title">Faltan los datos</span><span class="nz-alert__msg">No se ha cargado ' +
      'js/datos.js. Ejecuta <code>python3 tools/empaquetar.py</code>.</span></div></div></div>');
    return;
  }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var num = function (n) { return new Intl.NumberFormat('es-ES').format(n); };

  var DOC_NOMBRE = { bases: 'Bases reguladoras', convocatoria: 'Primera convocatoria' };

  /* ---------- citas y drawer ---------- */

  function cita(clave, etiqueta) {
    var a = MM.anclas[clave];
    if (!a) return '<span class="nz-badge nz-badge--danger">cita rota: ' + esc(clave) + '</span>';
    return '<button type="button" class="nz-btn nz-btn--link nz-btn--sm mm-cita" data-ancla="' +
      esc(clave) + '" title="Leer el texto literal">' + esc(etiqueta || a.etiqueta) + '</button>';
  }

  function abrirAncla(clave) {
    var a = MM.anclas[clave];
    if (!a) return;
    $('#ancla-titulo').textContent = a.etiqueta + ' · ' + a.titulo;
    var cuerpo = '<div class="nz-stack">' +
      '<div class="nz-cluster nz-cluster--compact">' +
      '<span class="nz-badge nz-badge--brand">' + esc(DOC_NOMBRE[a.doc] || a.doc) + '</span>' +
      '<span class="nz-badge nz-badge--outline">' + esc(a.etiqueta) + '</span>' +
      '</div>';

    if (a.texto) {
      cuerpo += '<div class="nz-prose mm-ancla-texto"><p>' + esc(a.texto).replace(/\n/g, '<br>') + '</p></div>';
    }
    if (a.tabla && a.tabla.length) {
      cuerpo += '<div class="nz-table-wrap mm-tabla-ancla"><table class="nz-table nz-table--compact nz-table--bordered"><tbody>';
      a.tabla.forEach(function (fila, i) {
        cuerpo += '<tr>' + fila.map(function (c) {
          return i === 0 ? '<th scope="row">' + esc(c) + '</th>' : '<td>' + esc(c) + '</td>';
        }).join('') + '</tr>';
      });
      cuerpo += '</tbody></table></div>';
    }
    cuerpo += '<div class="nz-cluster nz-cluster--compact">' +
      '<button class="nz-btn nz-btn--outline nz-btn--sm" type="button" id="copiar-cita">Copiar cita</button>' +
      '<a class="nz-btn nz-btn--ghost nz-btn--sm" href="#leyes">Ver la norma en el listado</a>' +
      '</div>' +
      '<p class="nz-text--small nz-text--muted">Texto extraído literalmente del DOCX «' + esc(a.documento) + '». No se ha corregido ni resumido.</p>' +
      '</div>';
    $('#ancla-cuerpo').innerHTML = cuerpo;
    $('#dr-ancla').checked = true;
    $('#drawer-ancla').classList.add('mm-abierto');

    var btn = $('#copiar-cita');
    if (btn) {
      btn.addEventListener('click', function () {
        var texto = (DOC_NOMBRE[a.doc] || a.doc) + ', ' + a.etiqueta + ' — «' + a.texto + '»';
        if (navigator.clipboard) {
          navigator.clipboard.writeText(texto).then(function () {
            btn.textContent = 'Copiado';
            setTimeout(function () { btn.textContent = 'Copiar cita'; }, 1600);
          });
        }
      });
    }
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ancla]');
    if (b) { e.preventDefault(); abrirAncla(b.getAttribute('data-ancla')); }
  });

  /* ---------- KPIs y resumen ---------- */

  function pintarKPIs() {
    var el = $('#kpis');
    var elegidos = ['convocatoria-2027', 'plazo-solicitud', 'puntuacion', 'ejecucion'];
    el.innerHTML = elegidos.map(function (id) {
      var c = MM.claves.cifras.filter(function (x) { return x.id === id; })[0];
      if (!c) return '';
      return '<div class="nz-kpi nz-kpi--bordered">' +
        '<span class="nz-kpi__label">' + esc(c.etiqueta) + '</span>' +
        '<span class="nz-kpi__value">' + esc(c.valor) + '</span>' +
        '<span class="nz-text--small nz-text--muted">' + esc(c.detalle) + '</span>' +
        '</div>';
    }).join('');
  }

  function pintarResumen() {
    $('#resumen-texto').innerHTML =
      '<p>El Ministerio de Transportes reparte <strong>99,42 millones de euros</strong> en 2027 para que las navieras ' +
      'españolas compren o transformen barcos y contaminen menos. Es la primera convocatoria del Programa de Apoyo a la ' +
      'Descarbonización del Transporte Marítimo, la fase I del PANDTM. ' + cita('convocatoria:b2-1') + '</p>' +
      '<p>Se subvenciona <strong>comprar un buque</strong> que sea limpio (electricidad o hidrógeno) o de emisión cero, ' +
      'o <strong>transformar uno que ya tienes</strong> para que lo sea. Nada más: ni estudios, ni consultoría, ni barcos ' +
      'que transporten combustibles fósiles. ' + cita('bases:b5-1-d') + cita('bases:b5-2') + '</p>' +
      '<p>No es por orden de llegada. Se puntúan los proyectos sobre 100 y se financian de mayor a menor hasta que se ' +
      'acaba el dinero. El 70 % de la nota depende de cuánto CO₂ ahorres. ' + cita('bases:b13-6') + '</p>' +
      '<p>La ayuda puede llegar al <strong>100 % del coste subvencionable</strong> si el buque es de emisión cero y al ' +
      '80 % si es limpio, con un mínimo de 10.000 euros por proyecto. ' + cita('convocatoria:b2-1-a') + '</p>';

    var medidas = [
      { id: 'm1', t: 'M1 · Comprar', d: 'Buque nuevo, limpio o de cero emisiones. Hasta 30 millones por proyecto.', c: 'convocatoria:b2-1-a', v: '79,42 M€' },
      { id: 'm2', t: 'M2 · Transformar', d: 'Retroadaptar un buque existente. Hasta 10 millones por proyecto y seguimiento anual.', c: 'convocatoria:b2-1-b', v: '20,00 M€' }
    ];
    $('#medidas').innerHTML = medidas.map(function (m) {
      return '<article class="nz-article nz-article--bordered nz-stack">' +
        '<div class="nz-hstack nz-hstack--between"><h3 class="nz-h3">' + m.t + '</h3>' +
        '<span class="nz-kpi__value nz-kpi__value--accent">' + m.v + '</span></div>' +
        '<p class="nz-prose">' + m.d + '</p>' +
        '<div>' + cita(m.c) + '</div></article>';
    }).join('');

    $('#tabla-cifras tbody').innerHTML = MM.claves.cifras.map(function (c) {
      return '<tr><th scope="row" data-etiqueta="Dato">' + esc(c.etiqueta) + '</th>' +
        '<td class="mm-num" data-etiqueta="Valor"><strong>' + esc(c.valor) + '</strong></td>' +
        '<td data-etiqueta="Detalle">' + esc(c.detalle) + '</td>' +
        '<td data-etiqueta="Fuente">' + cita(c.cita) + '</td></tr>';
    }).join('');
  }

  /* ---------- glosario ---------- */

  var catActiva = 'todas';

  function pintarFiltros() {
    var cats = [{ id: 'todas', nombre: 'Todo' }].concat(MM.glosario.categorias);
    $('#filtros-glosario').innerHTML = cats.map(function (c) {
      var n = c.id === 'todas' ? MM.glosario.terminos.length :
        MM.glosario.terminos.filter(function (t) { return t.categoria === c.id; }).length;
      return '<button type="button" class="nz-chip' + (catActiva === c.id ? ' is-active' : '') +
        '" data-cat="' + c.id + '">' + esc(c.nombre) + ' <span class="nz-text--small nz-text--muted">' + n + '</span></button>';
    }).join('');
  }

  function fichaTermino(t) {
    var cat = MM.glosario.categorias.filter(function (c) { return c.id === t.categoria; })[0];
    var cuerpo = '<p>' + esc(t.definicion) + '</p>';
    if (t.literal) {
      cuerpo += '<blockquote class="mm-literal"><p class="nz-text--small">«' + esc(t.literal) + '»</p></blockquote>';
    }
    var fuentes = (t.fuentes || []).map(function (f) {
      var src = MM.fuentes.fuentes.filter(function (x) { return x.id === f.id; })[0];
      if (!src) return '';
      return '<a href="' + esc(src.url) + '" target="_blank" rel="noopener" class="nz-badge nz-badge--outline">' +
        esc(src.corto) + ' · ' + esc(f.ref) + '</a>';
    }).join(' ');
    var pie = '<div class="nz-cluster nz-cluster--compact">' +
      (t.cita ? cita(t.cita) : '') + fuentes + '</div>';
    if ((t.ver || []).length) {
      pie += '<div class="nz-cluster nz-cluster--compact">' + t.ver.map(function (v) {
        var otro = MM.glosario.terminos.filter(function (x) { return x.id === v; })[0];
        return otro ? '<button type="button" class="nz-btn nz-btn--ghost nz-btn--sm" data-ver="' + esc(v) + '">Ver: ' + esc(otro.termino) + '</button>' : '';
      }).join('') + '</div>';
    }
    return '<article class="nz-article nz-article--bordered mm-ficha-wrap" data-id="' + esc(t.id) + '">' +
      '<details class="mm-ficha"><summary class="nz-hstack nz-hstack--between nz-hstack--top">' +
      '<span class="nz-stack nz-stack--2xs"><span class="nz-eyebrow">' + esc(cat ? cat.nombre : '') + '</span>' +
      '<span class="nz-h3">' + esc(t.termino) + '</span></span>' +
      '<svg class="nz-icon nz-icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
      '</summary><div class="nz-prose">' + cuerpo + '</div>' + pie + '</details></article>';
  }

  function pintarGlosario() {
    var q = ($('#buscar-glosario').value || '').trim().toLowerCase();
    var lista = MM.glosario.terminos.filter(function (t) {
      var okCat = catActiva === 'todas' || t.categoria === catActiva;
      if (!okCat) return false;
      if (!q) return true;
      return (t.termino + ' ' + t.definicion + ' ' + (t.literal || '') + ' ' + (t.ver || []).join(' '))
        .toLowerCase().indexOf(q) !== -1;
    });
    $('#lista-glosario').innerHTML = lista.map(fichaTermino).join('');
    $('#contador-glosario').textContent = lista.length + ' de ' + MM.glosario.terminos.length + ' términos';
    $('#vacio-glosario').hidden = lista.length > 0;
  }

  /* ---------- checklist ---------- */

  var PREGUNTAS = [
    { id: 'p1', bloqueante: true, t: 'El buque será tuyo o de una sociedad de tu grupo', c: 'bases:b6-3' },
    { id: 'p2', bloqueante: true, t: 'Va a operar vinculado a puertos españoles al menos 8 años', c: 'bases:b5-1-k' },
    { id: 'p3', bloqueante: true, t: 'Puede ser vehículo limpio o de emisión cero', c: 'bases:b5-1-d' },
    { id: 'p4', bloqueante: true, t: 'El proyecto no ha empezado antes de presentar la solicitud', c: 'bases:b5-1-a' },
    { id: 'p5', bloqueante: false, t: 'Mejora al menos un 10 % la intensidad de GEI de FuelEU', c: 'bases:b5-1-g' },
    { id: 'p6', bloqueante: false, t: 'La empresa no está en crisis ni en concurso', c: 'bases:b7-2-b' },
    { id: 'p7', bloqueante: false, t: 'Actividad NACE H50.1, H50.2 o H52.22 y sede en España', c: 'bases:b6-1-c' },
    { id: 'p8', bloqueante: false, t: 'Puedes conseguir los tres informes de entidad acreditada por ENAC', c: 'bases:b11-4-i' }
  ];

  function leerCheck() {
    try { return JSON.parse(localStorage.getItem('mm-check') || '{}'); } catch (e) { return {}; }
  }

  function pintarChecklist() {
    var estado = leerCheck();
    $('#checklist').innerHTML = PREGUNTAS.map(function (p) {
      var marcado = !!estado[p.id];
      return '<label class="nz-checkbox nz-checkbox--card">' +
        '<input type="checkbox" data-check="' + p.id + '"' + (marcado ? ' checked' : '') + '>' +
        '<span class="nz-checkbox__box"></span>' +
        '<span class="nz-stack nz-stack--2xs"><span>' + esc(p.t) + '</span>' +
        '<span class="nz-text--small nz-text--muted">' + (p.bloqueante ? 'Si no se cumple, no hay solicitud posible' : 'Se puede resolver más adelante') + '</span>' +
        '</span></label>';
    }).join('');
    actualizarResultado();
  }

  function actualizarResultado() {
    var estado = leerCheck();
    var hechas = PREGUNTAS.filter(function (p) { return estado[p.id]; }).length;
    var fallan = PREGUNTAS.filter(function (p) { return p.bloqueante && !estado[p.id]; });
    $('#resultado-cuenta').textContent = hechas + ' / ' + PREGUNTAS.length;
    $('#resultado-barra').style.width = (hechas / PREGUNTAS.length * 100) + '%';
    var texto;
    if (fallan.length === 0) {
      texto = '<p><strong>Adelante.</strong> Cumples los cuatro requisitos que no admiten discusión. Lo siguiente es encargar los informes acreditados: son los que más tardan.</p>' +
        '<p class="nz-text--small nz-text--muted">Quedan ' + (PREGUNTAS.length - hechas) + ' comprobaciones por confirmar.</p>';
    } else {
      texto = '<p><strong>Todavía no.</strong> Te falta cumplir ' + fallan.length + ' requisito' + (fallan.length > 1 ? 's' : '') +
        ' que no se puede' + (fallan.length > 1 ? 'n' : '') + ' subsanar después: ' +
        fallan.map(function (p) { return '<em>' + esc(p.t.toLowerCase()) + '</em>'; }).join('; ') + '.</p>';
    }
    $('#resultado-texto').innerHTML = texto;
  }

  function pintarExclusiones() {
    var items = [
      { t: 'Proyectos que solo son estudios, informes o consultoría', c: 'bases:b5-2-a' },
      { t: 'Buques destinados al transporte de combustibles fósiles', c: 'bases:b5-2-b' },
      { t: 'Solo renovar la clasificación o los certificados del buque', c: 'bases:b5-2-c' },
      { t: 'Buques afectos a la defensa nacional o de otros Estados', c: 'bases:b5-2-c' },
      { t: 'Artefactos navales que no transportan pasajeros ni mercancías', c: 'bases:b5-2-c' },
      { t: 'Empresas en crisis o con deudas de reintegro pendientes', c: 'bases:b7-2-b' }
    ];
    $('#exclusiones').innerHTML = items.map(function (i) {
      return '<div class="nz-article nz-stack nz-stack--2xs">' +
        '<span class="nz-badge nz-badge--danger nz-badge--sm">Queda fuera</span>' +
        '<p class="nz-prose">' + esc(i.t) + '</p><div>' + cita(i.c) + '</div></div>';
    }).join('');
  }

  /* ---------- pasos ---------- */

  function pintarPasos() {
    $('#lista-pasos').innerHTML = '<div class="nz-stack">' + MM.pasos.pasos.map(function (p, i) {
      var que = p.que.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('');
      var docs = (p.documentos || []).map(function (d) {
        var doc = MM.documentos_expediente.documentos.filter(function (x) { return x.id === d; })[0];
        return doc ? '<span class="nz-badge nz-badge--neutral">' + esc(doc.nombre) + '</span>' : '';
      }).join(' ');
      var aviso = p.aviso ? '<div class="nz-callout nz-callout--warn"><p>' + esc(p.aviso) + '</p></div>' : '';
      return '<article class="nz-article nz-article--bordered">' +
        '<details class="mm-ficha"' + (i === 0 ? ' open' : '') + '>' +
        '<summary class="nz-hstack nz-hstack--between nz-hstack--top">' +
        '<span class="nz-hstack nz-hstack--top">' +
        '<span class="nz-badge nz-badge--brand nz-badge--lg">' + p.n + '</span>' +
        '<span class="nz-stack nz-stack--2xs"><span class="nz-h3">' + esc(p.titulo) + '</span>' +
        '<span class="nz-text--small nz-text--muted">' + esc(p.cuando) + ' · ' + esc(p.quien) + '</span></span></span>' +
        '<svg class="nz-icon nz-icon--sm" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
        '</summary>' +
        '<div class="nz-prose"><p>' + esc(p.resumen) + '</p></div>' +
        '<ul class="nz-prose">' + que + '</ul>' +
        (docs ? '<div class="nz-cluster nz-cluster--compact">' + docs + '</div>' : '') +
        aviso +
        '<div class="nz-cluster nz-cluster--compact">' + p.citas.map(function (c) { return cita(c); }).join('') + '</div>' +
        '</details></article>';
    }).join('') + '</div>';
  }

  /* ---------- documentos ---------- */

  function pintarDocumentos() {
    var partes = [
      { p: 'A', t: 'Solicitud', d: 'Formulario normalizado. Si contradice a la memoria, manda este.' },
      { p: 'B', t: 'Administrativa', d: 'NIF, registro de buques, DACI, capacidad financiera, informes ENAC.' },
      { p: 'C', t: 'Ambiental', d: 'Declaración DNSH e informe de calificación de actividades.' },
      { p: 'D', t: 'Memoria', d: 'Técnica y financiera: donde se acredita cada punto.' }
    ];
    $('#partes').innerHTML = partes.map(function (x) {
      return '<div class="nz-kpi nz-kpi--bordered"><span class="nz-kpi__label">Parte ' + x.p + '</span>' +
        '<span class="nz-kpi__value">' + x.t + '</span>' +
        '<span class="nz-text--small nz-text--muted">' + x.d + '</span></div>';
    }).join('');

    $('#tabla-documentos tbody').innerHTML = MM.documentos_expediente.documentos.map(function (d) {
      var plan = d.plantilla
        ? '<a class="nz-btn nz-btn--outline nz-btn--sm" href="plantillas/' + esc(d.plantilla) + '" download>' + esc(d.plantilla.split('.').pop().toUpperCase()) + '</a>'
        : '<span class="nz-text--muted">—</span>';
      return '<tr><th scope="row" data-etiqueta="Documento">' + esc(d.nombre) +
        '<div class="nz-text--small nz-text--muted">' + esc(d.nota) + '</div></th>' +
        '<td data-etiqueta="Parte"><span class="nz-badge nz-badge--neutral">' + esc(d.parte) + '</span></td>' +
        '<td data-etiqueta="Quién lo emite">' + esc(d.emisor) + '</td>' +
        '<td data-etiqueta="Fuente">' + cita(d.cita) + '</td>' +
        '<td data-etiqueta="Plantilla">' + plan + '</td></tr>';
    }).join('');
  }

  /* ---------- criterios ---------- */

  function pintarCriterios() {
    $('#kpis-criterios').innerHTML = MM.criterios.bloques.map(function (b) {
      return '<div class="nz-kpi nz-kpi--bordered"><span class="nz-kpi__label">' + esc(b.nombre) + '</span>' +
        '<span class="nz-kpi__value nz-kpi__value--accent">' + b.puntos + '</span>' +
        '<span class="nz-text--small nz-text--muted">' + esc(b.descripcion) + '</span></div>';
    }).join('') +
      '<div class="nz-kpi nz-kpi--brand"><span class="nz-kpi__label">Total</span>' +
      '<span class="nz-kpi__value">100</span><span class="nz-text--small nz-text--muted">puntos por solicitud</span></div>';

    var filas = '';
    MM.criterios.bloques.forEach(function (b) {
      b.sub.forEach(function (s, i) {
        filas += '<tr>' + (i === 0 ? '<th scope="row" rowspan="' + b.sub.length + '" data-etiqueta="Bloque">' + esc(b.nombre) + '</th>' : '') +
          '<td data-etiqueta="Indicador">' + esc(s.nombre) + (s.hueco ? ' <span class="nz-badge nz-badge--warning nz-badge--sm">sin desarrollar</span>' : '') + '</td>' +
          '<td class="nz-table__num" data-etiqueta="Puntos">' + s.puntos + '</td>' +
          '<td data-etiqueta="Qué mide">' + esc(s.metodo) + ' ' + cita(s.cita) + '</td></tr>';
      });
    });
    $('#tabla-criterios tbody').innerHTML = filas;
    $('#desempates').innerHTML = MM.criterios.desempates.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('');
  }

  /* ---------- fuentes ---------- */

  var soloCitadas = false;

  function citadasEnTexto() {
    var set = {};
    MM.glosario.terminos.forEach(function (t) {
      (t.fuentes || []).forEach(function (f) { set[f.id] = true; });
    });
    return set;
  }

  function pintarFuentes() {
    var est = (MM.fuentes_estado && MM.fuentes_estado.estado) || {};
    var citadas = citadasEnTexto();
    var lista = MM.fuentes.fuentes.filter(function (f) { return !soloCitadas || citadas[f.id]; });

    $('#tabla-fuentes tbody').innerHTML = lista.map(function (f) {
      var e = est[f.url];
      var badge = '<span class="nz-badge nz-badge--neutral nz-badge--sm">sin comprobar</span>';
      if (e) {
        var ok = e.codigo >= 200 && e.codigo < 400;
        badge = '<span class="nz-badge ' + (ok ? 'nz-badge--success' : 'nz-badge--warning') + ' nz-badge--sm">' + e.codigo + '</span>';
      }
      return '<tr><th scope="row" data-etiqueta="Norma"><a href="' + esc(f.url) + '" target="_blank" rel="noopener">' +
        esc(f.titulo) + '</a></th>' +
        '<td data-etiqueta="Tipo"><span class="nz-badge nz-badge--outline nz-badge--sm">' + esc(f.tipo) + '</span></td>' +
        '<td data-etiqueta="Referencia" class="nz-text--small">' + esc(f.referencia) + '</td>' +
        '<td data-etiqueta="Qué aporta" class="nz-text--small">' + esc(f.nota) + '</td>' +
        '<td data-etiqueta="Estado">' + badge + '</td></tr>';
    }).join('');

    var fecha = MM.fuentes_estado && MM.fuentes_estado.comprobado;
    $('#fuentes-fecha').textContent = fecha ? 'Comprobado el ' + fecha.slice(0, 10) : 'Enlaces sin comprobar todavía';
  }

  /* ---------- huecos ---------- */

  function pintarHuecos() {
    var tono = { contradiccion: 'danger', laguna: 'warning', aviso: 'info' };
    $('#lista-huecos').innerHTML = MM.huecos.huecos.map(function (h) {
      return '<article class="nz-article nz-article--bordered nz-stack">' +
        '<span class="nz-badge nz-badge--' + (tono[h.tipo] || 'neutral') + '">' + esc(h.tipo) + '</span>' +
        '<h3 class="nz-h3">' + esc(h.titulo) + '</h3>' +
        '<p class="nz-prose">' + esc(h.detalle) + '</p>' +
        '<p class="nz-prose nz-text--small"><strong>Por qué importa:</strong> ' + esc(h.impacto) + '</p>' +
        '<div class="nz-cluster nz-cluster--compact">' + h.citas.map(function (c) { return cita(c); }).join('') + '</div>' +
        '</article>';
    }).join('');
  }

  /* ---------- arranque ---------- */

  function pie() {
    $('#badge-docs').textContent = MM.documentos.bases.articulos + ' + ' + MM.documentos.convocatoria.articulos + ' artículos';
    $('#pie-hash').textContent = 'Bases SHA-256 ' + MM.documentos.bases.sha256.slice(0, 16) + '…';
    $('#pie-fecha').textContent = 'Extraído el ' + MM.generado.slice(0, 10);
  }

  pintarKPIs();
  pintarResumen();
  pintarFiltros();
  pintarGlosario();
  pintarChecklist();
  pintarExclusiones();
  pintarPasos();
  pintarDocumentos();
  pintarCriterios();
  pintarFuentes();
  pintarHuecos();
  pie();

  /* eventos glosario */
  $('#dr-ancla').addEventListener('change', function () {
    if (!this.checked) { $('#drawer-ancla').classList.remove('mm-abierto'); }
  });

  $('#buscar-glosario').addEventListener('input', pintarGlosario);
  $('#limpiar-glosario').addEventListener('click', function () {
    $('#buscar-glosario').value = ''; pintarGlosario(); $('#buscar-glosario').focus();
  });
  $('#filtros-glosario').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]');
    if (!b) return;
    catActiva = b.getAttribute('data-cat');
    pintarFiltros(); pintarGlosario();
  });
  $('#lista-glosario').addEventListener('click', function (e) {
    var b = e.target.closest('[data-ver]');
    if (!b) return;
    var id = b.getAttribute('data-ver');
    var t = MM.glosario.terminos.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    catActiva = 'todas';
    $('#buscar-glosario').value = t.termino;
    pintarFiltros(); pintarGlosario();
    var ficha = $('[data-id="' + id + '"]');
    if (ficha) {
      var det = $('details', ficha);
      if (det) det.open = true;
      ficha.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  });

  /* eventos checklist */
  $('#checklist').addEventListener('change', function (e) {
    var c = e.target.closest('[data-check]');
    if (!c) return;
    var estado = leerCheck();
    estado[c.getAttribute('data-check')] = c.checked;
    localStorage.setItem('mm-check', JSON.stringify(estado));
    actualizarResultado();
  });
  $('#reiniciar-check').addEventListener('click', function () {
    localStorage.removeItem('mm-check'); pintarChecklist();
  });

  /* eventos fuentes */
  $('#filtrar-fuentes').addEventListener('click', function () {
    soloCitadas = !soloCitadas;
    this.textContent = soloCitadas ? 'Ver todas las normas' : 'Solo las citadas en el texto';
    pintarFuentes();
  });

})();
