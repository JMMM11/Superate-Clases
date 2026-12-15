# Auditoría visual de Freshman 2027

Fecha: 15 de diciembre de 2026

## Alcance

Se revisaron las 17 presentaciones de `presentations/2027/Freshman/` (01–17), con 288 láminas en total. Cada lámina se recorrió con las flechas en Chrome y se capturó en 1920×1080 y 1280×720. También se esperó a que terminaran las animaciones de entrada y los textos progresivos antes de medir.

La auditoría comprobó:

- cruces entre textos y entre textos, etiquetas de minutos y logo de ¡Supérate!;
- elementos que desbordan la lámina;
- `scrollWidth` y `scrollHeight` de los elementos visibles;
- errores de consola y excepciones de página;
- atributos `style` duplicados;
- revisión visual de todas las capturas finales.

Resultado final: 576 capturas (288 por tamaño), cero errores de consola, cero cruces con el logo o las etiquetas de minutos y ningún desbordamiento real de contenido fuera de la lámina.

## Problema encontrado y corrección

El problema real estaba en la agenda de la lámina 2 de todas las presentaciones. La función `shrink()` comparaba el ancho del título contra `clientWidth - 30`, aunque el bloque ya tenía padding interno. Esa resta hacía que varios títulos se redujeran de más o quedaran calculados contra una columna equivocada.

La causa se corrigió en `01.html`–`17.html` cambiando la medición a `scrollWidth > clientWidth + 1`, que compara el texto con el ancho útil real del bloque. Se mantiene un tamaño mínimo de 16px y, si una palabra todavía no cabe, se permite el salto de línea natural.

En `10.html`, la palabra “Comparar” necesitaba además poder partirse dentro de su bloque de cinco minutos. Se añadió `overflow-wrap: anywhere` al título de la agenda. El resto de textos, colores, orden y contenido se conservaron.

## Elementos que aparecen en las mediciones pero son intencionales

El script registra algunos desbordamientos técnicos que no son fallos visuales:

- pistas marquee repetidas que salen de su contenedor para crear el desplazamiento;
- adornos rotados, órbitas y etiquetas flotantes;
- sombras y pseudo-elementos que sobresalen unos píxeles;
- tarjetas de demostración con anotaciones colocadas fuera de un mockup.

Se verificaron visualmente en las capturas y no se modificaron porque forman parte del diseño de la lámina.

## Evidencia

- Capturas finales: `.checks/freshman-audit/after/`.
- Capturas finales de `10.html` después del ajuste adicional: `.checks/freshman-audit/after-10/`.
- Auditoría reproducible: [tools/audit-freshman.cjs](../tools/audit-freshman.cjs).
- Resultados JSON: `.checks/freshman-audit/after/results.json` y `.checks/freshman-audit/after-10/results.json`.

El script acepta una fase y, opcionalmente, un archivo; por ejemplo: `node tools/audit-freshman.cjs review` o `node tools/audit-freshman.cjs after-10 10.html`.

No se hizo commit ni push.
