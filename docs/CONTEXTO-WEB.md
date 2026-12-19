# Supérate Classes · Contexto para continuar el proyecto

Actualización: el campus incluye **Typing Lab**, tutor web anónimo en `typing/index.html` (carpeta `typing/`, una página por sección), abierto para todos sin contraseña. Su acceso se concentra únicamente en una sección de Resources (`pages/resources.html#typing-lab`); no hay enlaces directos en Home ni en el footer. No debe figurar como material individual en las aulas ni tener estado o botón Mark complete dentro de ellas. Tiene 94 lecciones abiertas y teclado US predeterminado. La última decisión del propietario descarta cuentas, recompensas persistentes y bloqueos por nivel. Los resultados y ajustes del tutor solo duran en el documento abierto. Antes de modificar este módulo, consultar [TYPING-LAB.md](TYPING-LAB.md), que documenta archivos, currículo, métricas, pruebas y límites. Senior y la corrección de rutas de GitHub Pages se describen en [SENIOR-Y-RUTAS.md](SENIOR-Y-RUTAS.md).

Typing Lab se presenta directamente como una página de la web, sin panel exterior, segunda cabecera ni barra lateral. Usa el fondo del campus y accesos horizontales a sus vistas. Los temas claro/oscuro afectan la página completa. Mantener esta integración; no volver a encerrar el tutor como una aplicación incrustada. Para nuevas imágenes, el propietario quiere recibir primero el prompt y generar él mismo el recurso.

No restaurar «Mi propio texto»: el propietario pidió eliminarlo. Los tres minijuegos tienen objetivos distintos: palabras cortas (Ideas al vuelo), líneas exactas con símbolos (Código en órbita) y frases con estaciones cada diez palabras (La milla extra). Su lógica y sus ejemplos están en `js/typing-games.js`; no ejecutan el código escrito por el alumno.

**Estado del 13 de diciembre de 2026.** Este archivo sirve de punto de entrada para otra IA o persona desarrolladora. Antes de editar, compara esta descripción con los archivos actuales y revisa los cambios locales. La auditoría inicial y sus resultados están en [AUDIT-REPORT.md](AUDIT-REPORT.md). Las instrucciones operativas están en [README.md](../README.md) y la lista de publicación en [PENDIENTES.md](PENDIENTES.md).

## Objetivo y reglas del propietario

Supérate Classes apoya a estudiantes de ¡Supérate! Fundación Alberto Motta en Panamá. El objetivo es que un estudiante encuentre su clase, pruebe una idea y vuelva a sus materiales con pocos pasos. El programa trabaja formación académica, inglés, habilidades digitales, liderazgo y preparación para la universidad y el trabajo. La redacción institucional y el uso público de las imágenes deben confirmarse con el centro.

- La interfaz está en inglés por defecto. El botón EN/ES de la cabecera guarda `superate:language` y recarga la página con un desvanecido. Los datos con pares `[en, es]` usan `tr()`; los textos fijos se traducen con `data/i18n.js` (`spanish` y `spanishPatterns`). Typing Lab está escrito en español y en inglés se traduce con `english` y `englishPatterns`; el texto que se escribe en la práctica nunca se traduce. Un texto nuevo de la interfaz necesita su entrada en `data/i18n.js`. En escritorio, EN/ES usa la gota de Waterline (`enhanceLanguage` en `components/navigation.tsx`, compilar con `npm run build`). Los títulos del catálogo en data/session-titles.js siguen el orden numérico de cada nivel. Los archivos docentes de 2027 se presentan en el español original. No inventar traducciones, fechas, contactos, permisos, logros ni políticas institucionales.
- **Nunca publicar planning, planificaciones, archivos para docentes ni el ZIP de origen.** Del archivo de 2027 solo se admiten las presentaciones interactivas HTML para estudiantes. Tampoco se publican los sitios de ejemplo independientes. Conservar el original privado y fuera de Git. Revisar diapositivas ocultas antes de importar nuevas clases.
- Mantener el logo, edificio, entrada automática y timelapse a pantalla completa, en bucle, sin sonido ni control de pausa visible. No usar imágenes de ciudades, emojis, tarjetas flotantes decorativas, un panel blanco detrás del título ni un paso manual obligatorio. La escena de estudiantes con polo blanco y portátil es ilustrativa.
- Usar iconos SVG, pistas de programación y acciones útiles. Conservar el desplazamiento nativo, los bloques coral y el parallax moderado. No duplicar el menú con una cuadrícula genérica.
- Mantener separados los avisos y prácticas de muestra, las clases recibidas y la información institucional. Registrar dudas en la auditoría. Trabajar en el repositorio sin crear un ZIP de entrega.

## Cómo ejecutar

Desde la raíz ejecutar `node server.cjs` con Node.js 20 o superior, o F5 en VS Code. Abrir la dirección que indique la consola, habitualmente [127.0.0.1:5500](http://127.0.0.1:5500/). Usar el mismo origen para conservar datos y sesión. Ejecutar `node --test tests/portal.test.cjs` después de editar. El portal usa HTML multipágina, CSS, JavaScript clásico y un servidor local con módulos nativos. Los efectos React están precompilados. El portal se puede abrir con Node sin instalar las herramientas de desarrollo ni aportar claves API.

El nombre visible del grupo es **Freshmen**. El identificador interno `Freshman` se conserva en el almacenamiento, los enlaces y los archivos. Ambas variantes de `?level=` son válidas. En escritorio la navegación queda al principio del documento. En móvil el mismo menú se coloca abajo, con la sección activa elevada.

## Mapa de las diez vistas

| Ruta | Qué ofrece | Archivos de lógica |
| --- | --- | --- |
| index.html | Foto, logo, título y entrada automática con acercamiento. El logo adelanta la entrada. | js/campus.js |
| pages/home.html | Timelapse con parallax, título animado sin botones, frase editorial, carrusel de tecnologías, laboratorio #links, valores #calls-to-action, avisos #board y recomendaciones #picks. | js/campus.js, js/workshop.js |
| pages/classes.html | Elección de aula y diálogo de clave. El parámetro level abre el nivel elegido o reutiliza su sesión. | js/classrooms.js |
| pages/classroom.html?level=Junior o Freshmen | Catálogo de doce categorías, detalle por ancla, filtros, progreso y avisos del grupo. | js/classrooms.js |
| pages/presentation.html?level=Junior o Freshmen | Índice con título, número, fecha, búsqueda y filtro por mes. Cada clase abre en otra pestaña. | js/learning.js, data/presentations.js |
| pages/resources.html | Trece referencias por tema y nivel, búsqueda, orden y cuatro videos externos en #shorts. | js/learning.js, data/resources.js |
| pages/exit-ticket.html | Questions: mural local de preguntas, ideas y reflexiones. Conserva la ruta anterior para mantener los enlaces. La tarjeta Exit tickets se eliminó de todas las aulas. Campus y cada nivel usan registros separados; los mensajes solo se ven en el navegador actual. | js/learning.js |
| pages/about.html | Descripción institucional, escena de estudiantes y guía de uso. | js/campus.js |
| pages/admin.html | Edición local por nivel de títulos en inglés, descripciones, fechas, disponibilidad y avisos. | js/classrooms.js |
| 404.html | Recuperación con enlaces al campus y secciones. El servidor local responde con HTTP 404 para rutas desconocidas. | js/interactions.js, server.cjs |

`pages/presentation.html` sin nivel mantiene el repaso público de tres diapositivas. `pages/presentation.html?level=Junior&deck=web` lo abre desde el aula. Tiene teclado, pantalla completa e impresión. La última diapositiva de este repaso puede marcar completada la categoría del aula. El progreso es por categoría y no certifica que se hayan visto todas las sesiones.

Las doce categorías son presentaciones, material adicional, laboratorio, preguntas, boleto de salida, evaluación, actividad, anuncios, biblioteca, videos, programación e IA. Por defecto hay nueve disponibles, evaluación próxima y videos e IA bloqueados en el aula. La biblioteca pública tiene sus propias recomendaciones. El panel cambia los estados manualmente. Las fechas de ejemplo de 2026 no son un calendario aprobado.

## Contenido educativo

El laboratorio público aplica cinco perspectivas al mismo botón. HTML cambia la etiqueta, CSS cambia el radio, JavaScript cuenta clics, UX/UI prueba el foco y la IA propone una afirmación que el estudiante debe verificar. Hay reinicio y enlace al repaso. No ejecutar código arbitrario del visitante. El tablero muestra ejemplos por nivel y sustituye el ejemplo por un aviso local cuando corresponde a la sesión.

La biblioteca enlaza freeCodeCamp, MDN Web Docs, Bootstrap, Codecademy, W3Schools, GitHub, Mimo, Khan Academy, The Odin Project, JavaScript.info, web.dev, OpenAI Academy y Google AI Studio. Los videos tratan teclado, contraste, subtítulos y DevTools. Son enlaces externos con tarea sugerida y miniatura local. No se cargan reproductores de terceros al entrar.

### Presentaciones HTML de marzo y abril de 2027

El ZIP llama a los grupos Juniors y Freshmen. Las carpetas de las presentaciones conservan los nombres Junior y Freshman. Hay 18 y 17 sesiones respectivamente. Cada ruta tiene la forma `presentations/2027/Junior/01.html`. La tabla se deriva de `data/presentations.js`. Las fechas se tomaron de los archivos y no habilitan contenido automáticamente.

| Nivel | Fecha | Sesión |
| --- | --- | --- |
| Freshmen | 2027-03-02 | [01 · Introducción a Claude](../presentations/2027/Freshman/01.html) |
| Freshmen | 2027-03-04 | [02 · Arranque de EXPO-LOGROS](../presentations/2027/Freshman/02.html) |
| Freshmen | 2027-03-09 | [03 · Ingeniería de prompts](../presentations/2027/Freshman/03.html) |
| Freshmen | 2027-03-11 | [04 · Problema y población](../presentations/2027/Freshman/04.html) |
| Freshmen | 2027-03-16 | [05 · Pensamiento computacional](../presentations/2027/Freshman/05.html) |
| Freshmen | 2027-03-18 | [06 · Soluciones existentes](../presentations/2027/Freshman/06.html) |
| Freshmen | 2027-03-23 | [07 · HTML básico](../presentations/2027/Freshman/07.html) |
| Freshmen | 2027-03-30 | [08 · CSS básico](../presentations/2027/Freshman/08.html) |
| Freshmen | 2027-04-01 | [09 · Diferenciador, propuesta y CRUD](../presentations/2027/Freshman/09.html) |
| Freshmen | 2027-04-06 | [10 · HTML semántico](../presentations/2027/Freshman/10.html) |
| Freshmen | 2027-04-08 | [11 · Preguntas de investigación](../presentations/2027/Freshman/11.html) |
| Freshmen | 2027-04-13 | [12 · CSS consistente](../presentations/2027/Freshman/12.html) |
| Freshmen | 2027-04-15 | [13 · Aplicar encuestas](../presentations/2027/Freshman/13.html) |
| Freshmen | 2027-04-20 | [14 · JavaScript básico](../presentations/2027/Freshman/14.html) |
| Freshmen | 2027-04-22 | [15 · Análisis de datos](../presentations/2027/Freshman/15.html) |
| Freshmen | 2027-04-27 | [16 · HTML, CSS y JS juntos](../presentations/2027/Freshman/16.html) |
| Freshmen | 2027-04-29 | [17 · FODA y expediente](../presentations/2027/Freshman/17.html) |
| Junior | 2027-03-01 | [01 · Introducción al desarrollo web](../presentations/2027/Junior/01.html) |
| Junior | 2027-03-03 | [02 · Interfaz de Visual Studio Code](../presentations/2027/Junior/02.html) |
| Junior | 2027-03-08 | [03 · HTML - estructura y etiquetas](../presentations/2027/Junior/03.html) |
| Junior | 2027-03-10 | [04 · HTML - enlaces, imágenes, listas y tablas](../presentations/2027/Junior/04.html) |
| Junior | 2027-03-15 | [05 · HTML - formularios](../presentations/2027/Junior/05.html) |
| Junior | 2027-03-17 | [06 · CSS - conexión y selectores](../presentations/2027/Junior/06.html) |
| Junior | 2027-03-22 | [07 · CSS - colores, tipografía y cajas](../presentations/2027/Junior/07.html) |
| Junior | 2027-03-24 | [08 · CSS - Flexbox y diseño adaptable](../presentations/2027/Junior/08.html) |
| Junior | 2027-03-29 | [09 · JavaScript - primeros scripts y variables](../presentations/2027/Junior/09.html) |
| Junior | 2027-03-31 | [10 · JavaScript - condiciones y lógica](../presentations/2027/Junior/10.html) |
| Junior | 2027-04-05 | [11 · JavaScript - funciones](../presentations/2027/Junior/11.html) |
| Junior | 2027-04-07 | [12 · JavaScript - ciclos, arreglos y objetos](../presentations/2027/Junior/12.html) |
| Junior | 2027-04-12 | [13 · DOM - elementos dinámicos](../presentations/2027/Junior/13.html) |
| Junior | 2027-04-14 | [14 · Eventos y validación de formularios](../presentations/2027/Junior/14.html) |
| Junior | 2027-04-19 | [15 · Depuración en la consola](../presentations/2027/Junior/15.html) |
| Junior | 2027-04-21 | [16 · HTML, CSS y JavaScript juntos](../presentations/2027/Junior/16.html) |
| Junior | 2027-04-26 | [17 · Git y GitHub](../presentations/2027/Junior/17.html) |
| Junior | 2027-04-28 | [18 · IA aplicada a la programación](../presentations/2027/Junior/18.html) |

## Estructura y mantenimiento

- `js/app.js` crea el pie, iconos, etiquetas y utilidades de almacenamiento. La cabecera independiente vive en `js/navigation.js`. `tr` lee el primer valor de los pares de datos históricos. Escapar texto variable con `escapeText` o asignar `textContent`.
- `js/loading.js` arranca antes de los datos y permite reintentar. `js/states.js` gestiona mensajes, búsqueda, orden, filtros y sustitución de medios. `js/interactions.js` prepara formularios, tarjetas, imágenes y la vista de error. Mantener el orden de scripts de cada HTML. No agregar una clase skeleton persistente después de cargar.
- `js/campus.js` controla portada, video, entrada de la frase, cambio de color de la cabecera y parallax. `js/workshop.js` crea secciones cuando se aproximan al área visible. `data/campus.js` define prácticas y temas sugeridos. `data/news.js` reúne avisos de muestra y locales.
- `data/classes.js` define claves de demostración, categorías y enlaces. Conservar los identificadores porque los usa el progreso. `js/classrooms.js` gestiona acceso, detalle y panel. `data/slides.js` conserva el repaso. `js/learning.js` presenta biblioteca, mural, repaso e índice 2027.
- El importador del ZIP fue retirado para evitar sobrescribir las correcciones de las presentaciones. Conserva las copias actuales. Al añadir otra cohorte, revisa los materiales, el índice data/presentations.js, meses, año, rutas del servidor y pruebas; no publiques planning ni material docente.
- `assets/` contiene logo, respaldo SVG, ilustraciones, Inter.ttf con licencia OFL, building.webp, students.webp y superate-timelapse.mp4. La fuente es `fuentes/¡Supérate! Foundation Building Facade.png` (1620 × 971). Con FFmpeg, `node tools/timelapse.cjs` genera la portada WebP y el video de 1620 × 970. La recreación dura 16 segundos. Evitar vídeos adicionales en la carga inicial.
- `server.cjs` permite archivos del portal, assets, data y rutas de presentación por nivel. Soporta HEAD y rangos de video. No servir la carpeta completa con un servidor de archivos abierto. `.checks/` es temporal y no forma parte de la aplicación. `.agents/skills/` y `design-system/` son ayudas de desarrollo.

## Pie de página y alineación

El pie común se genera en `campusFooter()` de `js/app.js` en todas las vistas salvo la entrada automática. Actualizar allí los grupos de enlaces y añadir únicamente contactos confirmados. Contiene el enlace al laboratorio, navegación, aulas, Administración, hora de Panamá y retorno al inicio. El reloj usa `America/Panama` y el año se calcula al abrir la página. La firma tipográfica grande es decorativa. Los estilos del pie están en `states.css`.

En los catálogos, usar columnas compartidas con espacio reservado para fechas, categorías e iconos. El aula alinea títulos, descripciones, estados y fechas por fila con CSS subgrid. Mantener el ajuste natural de textos largos.

## Sistema visual

`styles.css` establece tipografía, composición, portada, entrada, hero y laboratorio. `states.css` se carga después y define estados, componentes, catálogo, accesibilidad y vidrio. La fuente principal es Inter local. Se utiliza Consolas o monospace en código y etiquetas, y Georgia en los énfasis de la frase.

| Función | Color |
| --- | --- |
| Azul profundo · títulos, texto y fondos oscuros | `#2F3273` |
| Azul principal · enlaces, Junior y controles | `#03588C` |
| Celeste · iconos, indicadores y reflejos | `#04B2D9` |
| Verde · Freshmen y acentos | `#97BF04` |
| Amarillo · énfasis, barrido y detalles sobre azul | `#F2B705` |
| Blanco · superficies y texto sobre azul | `#FFFFFF` |

Paleta oficial en styles.css. Usar tonos derivados para fondos suaves, bordes y sombras. Reservar los colores semánticos de éxito y error para los mensajes de estado.

El vidrio se reserva para navegación, selección de aula sobre el video, controles secundarios, diálogo, avisos flotantes, búsqueda, filtros y progreso. Vidrio oscuro sobre video y claro en superficies de lectura. Desenfoque de 18 px y 10 px hasta 768 px. Base sólida si falta soporte. Mantener controles de 44 px como mínimo, foco visible y elevación corta. No aplicar el efecto a toda la página.

Hasta 680 px, y en pantallas táctiles horizontales de hasta 950 × 500 px, se muestra una cápsula flotante con cuatro iconos y nombres accesibles. Entre 681 y 950 px las tabletas conservan la barra con etiquetas. En escritorio se conserva Nimbus. Al servir el sitio por HTTP, js/phone-dock.js mantiene la barra montada entre Home, Classes, Resources y About, reutilizando sus vistas. Las páginas internas y las rutas con parámetros conservan navegación por documento. El mismo nodo #menu cambia de lugar al variar el ancho. El laboratorio y el tablero pasan a una columna hasta 860 px. Las transiciones nativas duran 240 ms. La preferencia de movimiento reducido anula parallax y animaciones de interfaz. La preferencia de transparencia reducida habilita superficies opacas. El timelapse sigue activo por decisión del propietario.

## Datos, límites y trabajo pendiente

- `localStorage` usa el prefijo `superate:` para materiales, noticias, progreso y mural. `sessionStorage` gestiona acceso por pestaña. El panel es público. Los datos del panel no actualizan archivos ni aparecen en otros equipos. Las claves están en el frontend y las rutas directas de los HTML son accesibles. No recopilar datos sensibles.
- Antes de publicar, confirmar con el centro descripción, nombre La Chorrera en las diapositivas, permisos del logo e imágenes, difusión de sesiones, contactos, fechas y entregas. Validar enlaces en la red del centro. El alumno puede necesitar cuentas externas para ciertos recursos.
- Para uso real faltan autenticación, autorización en servidor también para HTML, persistencia por grupo y usuario, copias de seguridad, moderación y política de privacidad. Acordar si se desea programación automática de aperturas y progreso por sesión.
- Verificar el portal en móvil físico, Safari, Firefox y lector de pantalla. Revisar el movimiento continuo antes de publicar. Medir rendimiento con una conexión escolar. Confirmar dominio y alojamiento antes de definir direcciones canónicas o un mapa público.
- Después de cambios probar 375, 390, 768, 1024 y 1440 px, Tab y Escape, acceso a ambos niveles, 18 y 17 resultados, cambio de mes, teclado en presentaciones, errores de scripts e imágenes, guardado, 404, vidrio sin blur y movimiento reducido. Mantener actualizados este contexto, las pruebas y los pendientes.

## Navegación, pie y presentaciones

- Cada página del campus carga una sola vez `js/navigation.js` con `defer`. La entrada automática queda sin menú. Editar allí las cuatro rutas de `nav#menu`, el logotipo y el menú táctil. El contenedor es transparente y solo las opciones de navegación llevan vidrio. `js/app.js` proporciona enlaces y el pie. Cada HTML crea su propia instancia y el navegador reutiliza los archivos en caché.
- En escritorio el menú activa el efecto de agua durante un intervalo libre. En móvil se usa el recorte curvo con CSS y se evita descargar el efecto WebGL de la barra. El pie importa la seda al acercarse a la pantalla. Los enlaces funcionan aunque estas mejoras fallen. Se omiten al iniciar con movimiento reducido o ahorro de datos compatible. El servidor local comprime JS y CSS y valida sus versiones con ETag.
- Se adaptaron Waterline de Nimbus UI y Prism Silk Footer, suministrados por el propietario. El pie conserva el contenido en inglés y usa la seda detrás de la firma. La referencia de color reside en `components/footer.tsx`. Mantener la atribución en los fuentes y revisar las licencias de los adjuntos antes de publicar.
- El directorio `components/ui/` separa los componentes reutilizables de los adaptadores en `components/`. El alias `@/` apunta a la raíz. El proyecto ya incluye TypeScript, React, Lucide, configuración compatible con la estructura de shadcn en `components.json` y utilidades Tailwind sin restablecer los estilos globales. En un proyecto nuevo se puede iniciar la estructura con `npx shadcn@latest init`. En este repositorio basta con `npm ci` y `npm run build` para recompilar los efectos. Conservar los archivos generados en `assets/` y los identificadores actualizados de `js/app.js` y `js/navigation.js`. Para abrir la web con `node server.cjs` se incluyen los paquetes ya compilados.
- `study.css` y `js/learning.js` definen la cartelera de sesiones. Los colores y las notas se inspiran en las referencias del centro. La foto es `assets/building.webp`. Los HTML de estudiantes permanecen independientes. Tras regenerarlos, ejecutar `node tools/covers.cjs` con Chrome instalado para actualizar las portadas WebP. Nunca capturar el material docente original. Las portadas se presentan en tres columnas, dos hasta 1020 px y una hasta 600 px. La última sesión abierta se recuerda localmente por grupo en `superate:last-session:2027:<nivel>`.
- Los botones de acción principales usan un borde animado en CSS inspirado en [Liquid Metal Button de johuniq](https://21st.dev/@johuniq/components/liquid-metal-button). El reflejo se activa con puntero o teclado y respeta el movimiento reducido.

### Carrusel de tecnologías
En pages/home.html, .tech-strip aparece antes de #links. Los PNG originales están en logos/ y las copias optimizadas en assets/tech-*.webp. Editar solo la primera fila en HTML. js/campus.js duplica la fila y oculta la copia a lectores de pantalla. La animación tech-loop en styles.css dura 32 segundos por vuelta y continúa al pasar el cursor.

### Calls to action
El título de inicio alterna las frases de `typeHeadlines` en js/campus.js. Con movimiento reducido muestra Supérate Classes. Los accesos a las aulas están en Classes. Las ilustraciones SVG de los tres valores se dibujan al entrar en pantalla.
En pages/home.html, #calls-to-action sigue a la práctica. Las tres tarjetas de texto presentan los llamados de [¡Supérate!](https://superate.org/?page_id=4920) con descripciones propias en inglés. Ver .culture-grid en styles.css.
`nLa cabecera de Presentations usa foto y nota en filas separadas dentro de .board-art. Mantener los elementos en flujo normal, sin rotaciones ni posición absoluta. Los metadatos y filtros permiten ajuste de línea en pantallas estrechas. Los archivos HTML originales de las clases se conservan.

### Teclado Hairline
El componente solicitado está en components/ui/hairline-keyboard.tsx. La demo independiente es components/keyboard-demo.tsx y components/keyboard.tsx monta la ilustración junto a Practice lab. Se instala @lucasmarkes/hairline y se conserva su atribución MIT. No requiere imágenes ni proveedores. La carga de assets/lab-keyboard.js es diferida desde js/workshop.js. npm run build recompila las tres entradas React y actualiza sus versiones. Tailwind reside en components/navigation.css y el estilo del teclado en styles.css bajo .lab-keyboard. Las líneas usan la paleta oficial. El teclado es una ilustración interactiva, sin entrada de texto ni captura de contraseñas.

### Página 404 interactiva
404.html se titula "Wrong classroom." y muestra la foto de la puerta del aula Charles Babbage (assets/photo-babbage-door.webp). Ya no carga js/not-found.js; la ilustración SecurityKey de components/ queda sin uso.

### Identidad arquitectónica compartida
La piedra original se aplica desde states.css al borde superior del footer común, por lo que aparece en todas las páginas del campus que lo contienen. Home añade un remate bajo Calls to action y About bajo la fotografía. Presentations y 404 conservan sus detalles propios. Los interiores usan --campus-plaster, un blanco cálido. --campus-stone referencia la copia WebP sin recolorear la imagen. Fondo a 840px auto para mantener proporción y escala. No colocar texto sobre la textura ni extenderla a fondos completos. El hero mantiene la fachada. El acabado es estático y no sigue al cursor.

### Fotos del centro
Los PNG originales están en `fuentes/` y las copias WebP en `assets/photo-*.webp`. Home queda limpio: solo usa la pantalla SMART en "Coming up in class" (aviso dentro de la pantalla en escritorio, debajo en móvil). About tiene el logo sobre piedra con una cita de Grace Hopper y "Our learning space": 11 fotos en una cinta curva 3D en forma de S que baja hacia la derecha (`js/ribbon.js`, WebGL2 sin dependencias) que avanza sola y sin fin. Clic, Enter o flechas centran una foto; Home vuelve a la primera; se detiene 3 s tras elegir, mientras tenga el foco, fuera de pantalla o en pestañas ocultas, y queda quieta con movimiento reducido. No captura la rueda del ratón. Sin WebGL2 se ve la galería HTML. Resources muestra la biblioteca arriba. 404 usa la puerta Charles Babbage.
Las fotos (class-photo, pantalla SMART, biblioteca, portadas de sesiones, foto del mural de presentaciones, videos y 404) se inclinan hacia el cursor (tilt 3D, `js/interactions.js`), solo con ratón y sin movimiento reducido.
Las frases de los murales van como guiños de texto (`.wink`), no como foto: Jeff Bridges en Giving back y "Encourage each other & build each other up" en Aula > Activities.

### Presentation header photographs
Freshmen uses `assets/classroom-lab.webp`, optimized from `Modern Microsoft Office Training Classroom.png`. Junior uses `assets/extra-mile-mural.webp`, optimized from `Walk the Extra Mile Mural.png`. The shared `studyBoard` in `js/learning.js` selects the image by level. `study.css` preserves the full image proportions on desktop and mobile, including the mural lettering. Original PNG files are retained.
