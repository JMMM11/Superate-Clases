# Supérate Classes

Portal en inglés para estudiantes de ¡Supérate! Fundación Alberto Motta en Panamá.

## Abrir y probar

Abre la carpeta completa en VS Code con Node.js 20 o posterior y pulsa F5. Elige **Abrir Supérate Classes**. También puedes ejecutar `node server.cjs` y visitar [el campus local](http://127.0.0.1:5500/). Si ese puerto está ocupado, usa la dirección de la consola. Detén el proceso con Ctrl+C. No necesitas instalar paquetes para ejecutar el portal.

Ejecuta `node --test tests/portal.test.cjs` para revisar páginas, archivos, datos bilingües, 404 y acceso al video. Abrir los HTML con doble clic puede impedir que el aula comparta la sesión.

## Campus y clases 2027

El [contexto del proyecto](docs/CONTEXTO-WEB.md) reúne las rutas, colores, reglas de contenido y pendientes. La [auditoría](docs/AUDIT-REPORT.md) registra el diagnóstico y las pruebas.

Desde Inicio elige Junior o Freshmen, abre el aula y entra en Presentaciones. Hay 18 clases de Junior y 17 de Freshmen en español. Busca por tema o filtra por mes. Cada HTML abre en una pestaña nueva. La presentación breve en inglés es un repaso aparte. También puedes entrar en Practicar sin clave.

El portal funciona sin el ZIP. Para regenerar las copias desde el original local ejecuta en PowerShell ./tools/import-2027.ps1 desde la raíz. El proceso reemplaza las copias generadas y data/presentations.js. Guarda cualquier edición manual antes de regenerar. Nunca publiques el ZIP, los planning, los sitios de ejemplo ni el material oculto para docentes. Para alojar el proyecto utiliza una lista explícita de archivos públicos. No expongas la raíz del repositorio con un servidor de archivos genérico.

## Recorrido

- La portada avanza automáticamente. El logo lleva al inicio. Solo se muestran el logo y un menú de cuatro opciones en inglés.
- Classes permite entrar en Junior con `junior2026` y Freshmen con `freshman2026`. Son claves de demostración editables en `data/classes.js`.
- El aula filtra por estado, título, fecha y tema. Abrir un recurso inicia su progreso. Completar y Deshacer permiten cambiarlo manualmente. La última diapositiva del repaso en inglés y la publicación en el mural del aula marcan la actividad correspondiente como completada.
- Usa las flechas del teclado en las presentaciones. En el repaso en inglés Imprimir permite exportar a PDF. El mural general es independiente de los de Junior y Freshmen.
- En Administración elige el nivel, edita textos y fechas, cambia el estado y publica anuncios. La fecha prevista informa al estudiante. El docente habilita el material a mano. Recarga las otras pestañas para ver los cambios.

## Edición

- En `data/classes.js` duplica una entrada de `materials` con ID único. Define `title` y `text` en inglés y español, elige un icono de `paths` en `js/app.js` y agrega una URL opcional. Los estados son open, locked y soon. Las fechas date y unlockDate usan AAAA-MM-DD. Los anuncios iniciales están en data/news.js. Edita las prácticas en data/campus.js y js/workshop.js.
- En `data/resources.js` agrega filas con nombre, enlace HTTPS, tema, icono y dos descripciones. Un 1 al final indica nivel intermedio. Los grupos de extras admiten ese mismo formato.
- En `data/slides.js` duplica el bloque web con una clave propia. Cada fila contiene tema, dos títulos, dos descripciones, código y, opcionalmente, una ruta de imagen. Enlaza el nuevo bloque con `pages/presentation.html?deck=clave`.
- La interfaz toma el primer valor de los pares históricos. Edita los títulos en inglés del catálogo en data/session-titles.js sin alterar los originales en español. La navegación se edita en `js/navigation.js`, las páginas informativas en `js/campus.js`, las aulas en `js/classrooms.js` y los recursos, presentaciones y mural en `js/learning.js`.
- El logo es `assets/superate-logo.webp`. La portada usa `assets/building.webp`, una versión WebP de `fuentes/¡Supérate! Foundation Building Facade.png`. La foto de estudiantes es ilustrativa y fue generada con IA. El timelapse en `pages/home.html` es una recreación de 16 segundos. Para regenerar la portada y el video desde la foto original usa `node tools/timelapse.cjs` con FFmpeg.
- `js/loading.js`, `js/states.js` y `states.css` reúnen carga inicial, mensajes, reintentos, filtros, estados y estilos del portal. El catálogo de diseño instalado en `.agents/skills/` es para desarrollo. El servidor no lo publica.

## Límites del prototipo

Los datos permanecen en el navegador y puerto utilizados. El panel es público y las claves se ven en JavaScript. Los bloqueos son visuales. En producción se requieren cuentas, permisos y validación en servidor, base de datos por grupo, moderación y copias de seguridad. No uses datos sensibles. Consulta docs/PENDIENTES.md.

## Carga y transiciones

Los tiempos de entrada de las tarjetas están en js/interactions.js. Los estilos de carga, los mensajes y los fundidos están en styles.css. El cambio entre páginas usa View Transitions en navegadores compatibles. Con movimiento reducido se desactivan las animaciones de interfaz. El video del campus conserva su reproducción continua.

El servidor incluido devuelve 404.html para las rutas desconocidas con estado HTTP 404. Para probarlo abre una ruta inexistente como /curso/no-existe. Si publicas el portal en otro servidor, configúralo para servir 404.html desde la raíz del sitio cuando no encuentre una página.

## Componentes opcionales

El menú compartido y el pie usan efectos React de carga diferida. Para editar los TSX, instala con `npm ci` y recompila con `npm run build`. Para regenerar las portadas de estudiantes usa `node tools/covers.cjs` con Chrome local. Consulta [el contexto técnico](docs/CONTEXTO-WEB.md#navegación-pie-y-presentaciones).
