# Supérate Classes

Portal bilingüe para estudiantes de ¡Supérate! Fundación Alberto Motta en Panamá.

## Abrir y probar

Abre la carpeta completa en VS Code con Node.js 20 o posterior y pulsa F5. Elige **Abrir Supérate Classes**. También puedes ejecutar `node server.cjs` y visitar [el campus local](http://127.0.0.1:5500/). Si ese puerto está ocupado, usa la dirección de la consola. Detén el proceso con Ctrl+C. No necesitas instalar paquetes para ejecutar el portal.

Ejecuta `node --test tests/portal.test.cjs` para revisar páginas, archivos, datos bilingües, 404 y acceso al video. Abrir los HTML con doble clic puede impedir que el aula comparta la sesión.

## Recorrido

- La portada avanza automáticamente. El logo lleva al inicio. El selector EN / ES está dentro del portal.
- Classes permite entrar en Junior con `junior2026` y Freshman con `freshman2026`. Son claves de demostración editables en `data/classes.js`.
- El aula filtra por estado, título, fecha y tema. Abrir un recurso inicia su progreso. Completar y Deshacer permiten cambiarlo manualmente. La última diapositiva y la publicación en el mural del aula marcan la actividad correspondiente como completada.
- En las presentaciones usa las flechas del teclado. Imprimir permite exportar a PDF. El mural general es independiente de los de Junior y Freshman.
- En Administración elige el nivel, edita textos y fechas, cambia el estado y publica anuncios. La fecha prevista informa al estudiante. El docente habilita el material a mano. Recarga las otras pestañas para ver los cambios.

## Edición

- En `data/classes.js` duplica una entrada de `materials` con ID único. Define `title` y `text` en inglés y español, elige un icono de `paths` en `app.js` y agrega una URL opcional. Los estados son open, locked y soon. Las fechas date y unlockDate usan AAAA-MM-DD. En el mismo archivo están los anuncios iniciales.
- En `data/resources.js` agrega filas con nombre, enlace HTTPS, tema, icono y dos descripciones. Un 1 al final indica nivel intermedio. Los grupos de extras admiten ese mismo formato.
- En `data/slides.js` duplica el bloque web con una clave propia. Cada fila contiene tema, dos títulos, dos descripciones, código y, opcionalmente, una ruta de imagen. Enlaza el nuevo bloque con `presentation.html?deck=clave`.
- Los pares de traducción siguen el orden inglés y español. La navegación se edita en `app.js`, las páginas informativas en `campus.js`, las aulas en `classrooms.js` y los recursos, presentaciones y mural en `learning.js`.
- El logo es `assets/superate-logo.webp`. La portada usa `assets/building.webp`, una versión comprimida de `Superate.png`. La foto de estudiantes es ilustrativa y fue generada con IA. El timelapse en `home.html` es una recreación de 16 segundos. Para regenerarlo desde la foto original usa `node tools/timelapse.cjs` con FFmpeg.
- `loading.js`, `states.js` y `states.css` reúnen carga inicial, mensajes, reintentos, filtros, estados y estilos del portal. El catálogo de diseño instalado en `.agents/skills/` es para desarrollo. El servidor no lo publica.

## Límites del prototipo

Los datos permanecen en el navegador y puerto utilizados. El panel es público y las claves se ven en JavaScript. Los bloqueos son visuales. En producción se requieren cuentas, permisos y validación en servidor, base de datos por grupo, moderación y copias de seguridad. No uses datos sensibles. Consulta PENDIENTES.md.

## Carga y transiciones

Los tiempos de entrada de las tarjetas están en interactions.js. Los estilos de carga, los mensajes y los fundidos están en styles.css. El cambio entre páginas usa View Transitions en navegadores compatibles. Con movimiento reducido se desactivan las animaciones de interfaz. El video del campus conserva su reproducción continua.

El servidor incluido devuelve 404.html para las rutas desconocidas con estado HTTP 404. Para probarlo abre una ruta inexistente como /curso/no-existe. Si publicas el portal en otro servidor, configúralo para servir 404.html desde la raíz del sitio cuando no encuentre una página.
