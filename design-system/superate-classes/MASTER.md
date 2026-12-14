# Supérate Classes

Portal bilingüe de programación e inteligencia artificial para estudiantes de Junior y Freshman. La identidad del programa y la lectura del contenido tienen prioridad sobre las propuestas genéricas del generador. Se utilizaron UI UX Pro Max y make-interfaces-feel-better como referencias de diseño.

## Identidad

| Función | Referencia |
| --- | --- |
| Tipografía de interfaz | Inter local, 400 para lectura y 500–600 para acciones y títulos |
| Texto y acción principal | --ink, #092d4b |
| Identidad y progreso | --blue, #07548e |
| Acento de Freshman | --lime, #bafa47 con texto oscuro |
| Fondo y tarjetas | --paper, #f7fafc y --surface, #ffffff |
| Texto secundario | --muted, #46627a |
| Foco | --ring, #007399 |
| Iconos | SVG de js/app.js con currentColor |
| Ritmo | Separaciones de 4, 8, 12, 16 y 24 px |

## Patrones

- La entrada automática se mantiene despejada. Home usa el timelapse con la foto del edificio como respaldo. El manifiesto conserva su tipografía y animación propias.
- La cabecera comparte posición, idioma y navegación entre vistas. El menú móvil se cierra con Escape, al cambiar de ancho o al pulsar fuera.
- Las colecciones presentan los filtros encima de los resultados. Las tarjetas de materiales indican fecha y estado con texto. Las bloqueadas no son enlaces.
- Las imágenes reservan espacio. Se cargan bajo demanda las imágenes secundarias. El esqueleto solo aparece cuando la petición tarda.
- Cada estado vacío ofrece una acción. Un fallo de almacenamiento debe conservar el borrador. Las confirmaciones se anuncian junto al formulario.
- Las transiciones de interfaz duran unos 220 ms. Las entradas de tarjetas se escalonan 75 ms, con un tope de espera de 300 ms. Evitar esta secuencia al filtrar.
- Al revisar cambios, probar 375, 768, 1024 y 1440 px, ambos idiomas, teclado, movimiento reducido, datos ausentes y almacenamiento bloqueado.

Los valores efectivos se encuentran en styles.css y states.css. Mantén los mismos nombres al ampliar los componentes.
