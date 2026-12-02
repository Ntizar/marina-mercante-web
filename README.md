# Marina Mercante · guía pública

Versión de consulta, abierta en GitHub Pages, de un proyecto que une dos cosas:

1. **Guía**: qué piden las ayudas a la descarbonización del transporte marítimo
   (PANDTM, fase I) — glosario de 68 términos con el texto literal de las bases,
   requisitos, 19 documentos, criterios de valoración de 100 puntos, plazos y el
   recorrido completo del expediente en ocho fases.
2. **Herramienta**: un formulario de solicitud de 7 pasos y un panel de gestión
   con embudo, dinero, plazos, documentos, firmas y exportación a Excel.

## Qué se puede ver aquí

| Página | Estado en esta copia |
|---|---|
| `index.html` | Completa. Resumen, glosario, encaje, pasos, documentos, criterios, plazos y leyes |
| `flujo.html` | Completa. Las ocho fases, con quién hace qué y en qué plazo |
| `solicitud.html` | Estructura y ayuda de los 7 pasos (sin guardado: no hay servidor) |
| `panel.html` | Pantalla del panel (sin datos: lee de una base SQLite que no se publica) |

El contenido legal sale de dos documentos de trabajo (Orden de bases y primera
convocatoria). **Mientras no se publique en el BOE, cifras y plazos pueden
cambiar**; la web lo advierte en portada y en cada ficha.

## Cómo está hecho

Estático, sin build: HTML + CSS + JavaScript. Diseño con
[Aurora](https://github.com/Ntizar/Aurora) desde CDN. `js/datos.js` se genera de
los DOCX originales con un extractor determinista; si una cita apunta a un ancla
que no existe, el test falla y no se publica.

La versión completa (FastAPI + SQLite, adjuntos con SHA-256, firmas, Excel) vive
en un repositorio privado.

Hecho con ❤️ por David Antizar.
