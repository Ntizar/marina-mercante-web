# Marina Mercante — guía del expediente

Ayudas del **PANDTM (fase I)** a la descarbonización del transporte marítimo: qué se subvenciona, quién
puede pedirlo, qué papeles hacen falta, cómo se puntúa y en qué orden.

Todo el contenido sale de dos documentos de trabajo, sin reescribir ni resumir. Cada afirmación de la web
lleva al lado el artículo del que sale; el texto literal se abre en un panel lateral.

> **Aviso.** Los dos DOCX son versiones **«LIMPIO-V1»** de un proyecto normativo: la orden se cita como
> `TMA/XXX/2026, de XXXX`. Nada de esto es derecho vigente y las cifras pueden cambiar hasta el BOE.

## Páginas

| Página | Qué hay |
|---|---|
| [`/`](https://ntizar.github.io/marina-mercante-web/) | La guía: el dinero del programa, requisitos, recorrido, 19 documentos, 100 puntos, plazos, glosario de 68 términos, contradicciones detectadas y las 35 normas citadas |
| [`/flujo.html`](https://ntizar.github.io/marina-mercante-web/flujo.html) | El proceso de corrido: 8 fases, quién hace qué, plazos, los tres fallos que cuestan la ayuda y 12 dudas frecuentes |
| [`/solicitud.html`](https://ntizar.github.io/marina-mercante-web/solicitud.html) | El formulario de 7 pasos, abierto con un expediente de ejemplo |
| [`/panel.html`](https://ntizar.github.io/marina-mercante-web/panel.html) | Panel de gestión con seis expedientes de ejemplo: embudo, dinero, plazos, documentos y firmas |

## Los ocho grafos

Los diagramas están dibujados a mano en SVG (`js/graficos.js`) con los mismos datos del texto: el
reparto 250 → 247,39 → 99,42 M€ y de ahí a M1/M2; las cuatro puertas que no admiten subsanación; las
seis fases; el mapa de los 14 pasos por fase y por responsable; los documentos según cuándo se
presentan; el reparto 70/10/20 de los 100 puntos y la cadena de plazos. En pantalla estrecha, los dos
gráficos de barras pasan a lista vertical.

## Qué es de verdad esta copia

Es la **versión estática**: no hay servidor ni base de datos. El formulario y el panel funcionan con
una copia congelada de la API real (`js/demo-datos.js`, interceptada por `js/demo-api.js`): se navega,
se filtra y se abren fichas, pero **no se guarda nada y no se genera el Excel**. La banda superior de
cada pantalla lo avisa.

El repositorio con el código de verdad —FastAPI + SQLite, plantillas Word/Excel, extractor de los DOCX
y tests— es privado.

## Cómo se ha hecho

- Sin dependencias: HTML, CSS y JavaScript a mano. Ningún CDN, ninguna librería.
- Sistema visual propio (papel, tinta, una sola tinta de color): nada de Aurora.
- Tipografía del sistema; números tabulares; se imprime bien en blanco y negro.
- Si una cita apunta a un ancla que no existe, el test del proyecto falla y la página no se publica.

Hecho con ❤️ por David Antizar.
