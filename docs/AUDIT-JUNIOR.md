# Revisión de presentaciones Junior

## Cambios

Se ajustaron las 18 presentaciones de `presentations/2027/Junior`, manteniendo el contenido, los colores y el orden de las láminas.

- **Última lámina de cada presentación:** el título ocupaba el mismo espacio que la imagen absoluta. Ahora la columna de texto termina antes de la ilustración y los títulos largos se distribuyen en varias líneas. El caso señalado corresponde a `16.html`, lámina 14: “Tres piezas, una sola aplicación”.
- **Penúltima lámina de cada presentación:** las preguntas de cierre y su ilustración ahora usan dos columnas de CSS Grid, con espacio independiente para cada elemento.
- **Separadores de actividades:** el ancho de los títulos queda limitado al espacio anterior a la ilustración; se ajustaron tamaño e interlineado.
- **Láminas de dos columnas:** se usa `minmax(0, ...)` para impedir que el contenido fuerce el ancho de su columna.
- **Ejemplos de código:** se mide el contenido completo antes de iniciar la escritura y se adapta el tamaño para evitar recortes. Se observaron recortes, por ejemplo, en `03.html` lámina 10 y `08.html` lámina 7.
- **Navegación:** al regresar a una lámina se reinicia la escritura, evitando que un ejemplo interrumpido quede incompleto.
- **Mantenimiento:** HTML, CSS y JavaScript formateados con Prettier en las 18 presentaciones.

## Verificación

Recorrido automatizado mediante flechas en Chrome a 1920×1080 y 1280×720, con captura por lámina y medición de textos, desbordamientos, logo y etiquetas. Los textos animados se capturan una vez completados. El recorrido no cubre todas las interacciones dentro de los iframes de ejemplo.

Las capturas y métricas están en `.checks/junior-audit/after/`. Las copias previas a los cambios están en `.checks/junior-audit/original/`.

Auditor reproducible: `node tools/audit-junior.cjs review`. Para una sola presentación: `node tools/audit-junior.cjs review 16.html`.

También se verificó la sintaxis del JavaScript de las 18 presentaciones y se ejecutó `git diff --check`.

No se hizo commit ni push.
