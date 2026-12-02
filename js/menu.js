/* Índice de cabecera: marca la sección en la que estás. */
(function () {
  'use strict';
  var menu = document.getElementById('menu');
  if (!menu) return;
  var enlaces = Array.prototype.slice.call(menu.querySelectorAll('a[href^="#"]'));
  var secciones = enlaces.map(function (a) {
    return document.getElementById(a.getAttribute('href').slice(1));
  }).filter(Boolean);
  if (!secciones.length) return;

  function marcar() {
    var y = window.scrollY + 120, activa = secciones[0];
    secciones.forEach(function (s) { if (s.offsetTop <= y) activa = s; });
    enlaces.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + activa.id;
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    /* el enlace activo siempre visible en el menú horizontal */
    var on = menu.querySelector('[aria-current="true"]');
    if (on && on.scrollIntoView) {
      var r = on.getBoundingClientRect(), m = menu.getBoundingClientRect();
      if (r.left < m.left || r.right > m.right) {
        menu.scrollLeft += (r.left - m.left) - 24;
      }
    }
  }
  window.addEventListener('scroll', marcar, { passive: true });
  marcar();
})();
