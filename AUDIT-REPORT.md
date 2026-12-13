# Supérate Classes · Auditoría del campus digital

**13 de diciembre de 2026 · Inspección antes de editar el sitio**

## Diagnóstico

La entrada identifica el centro. Al llegar a Home el estudiante pierde esa orientación. Encuentra un eslogan genérico, una invitación a conversar que abre un mural local y seis tarjetas que repiten en parte el menú. La acción de más valor, abrir su aula o probar una idea, requiere varios pasos.

La prioridad es hacer que en la primera pantalla se entienda qué se aprende y dónde se entra. Debajo debe haber una actividad breve que funcione aunque no se tenga una clave. Las novedades deben identificar el nivel y distinguirse de las prácticas de ejemplo.

## Alcance y evidencia inicial

Revisé los diez HTML, las dos hojas de estilo, los siete scripts del navegador, los tres archivos de datos, el servidor local, el renderizador de video, las pruebas, las imágenes, la fuente, su licencia y la documentación. Las carpetas de herramientas, dependencias de pruebas y configuración del editor no son contenido publicado.

En Chrome local a 390 × 844 cada vista tuvo un H1 y 390 px de ancho de documento. En una pasada con sesión de prueba, DOMContentLoaded tardó 1146 ms en Home, 289 ms en el aula y entre 46 y 126 ms en el resto. Es una muestra de diagnóstico, no una medición de experiencia real ni de LCP. Pasaron las cuatro pruebas de Node. Escribí una respuesta de prueba y cambié de idioma. El campo quedó vacío.

| Vista | Hallazgo y prioridad | Decisión |
| --- | --- | --- |
| Entrada | Alta. 2,8 s de espera más 1,2 s de zoom después de pageshow. En redes lentas se suma la descarga. | Conservar la foto, el logo y el acercamiento. Acortar la espera y mantener el salto por logo o desplazamiento. |
| Inicio | Alta. 16 enlaces. Classes se repite tres veces, Resources y About dos veces cada uno sin contar filtros. No hay actividad ni avisos visibles. | Combinar acceso y presentación del programa. Dar entrada directa a cada nivel con su misma clave. Introducir práctica, biblioteca y agenda. |
| Clases | Media. Las dos tarjetas sí comunican una decisión real. La llamada adicional a volver duplica el logo e Inicio. | Conservar ambos niveles y reutilizar el diálogo desde Home. |
| Aula | Alta. Hay 12 categorías, nueve abiertas, dos bloqueadas y una próxima. La fecha de muestra es idéntica. El progreso se guarda por nivel y navegador. | Mejorar recorrido y explicación de progreso. Evitar confundir una fecha de muestra con apertura automática. |
| Recursos | Alta. Trece bloques con diseño repetido y pocos motivos para elegir. La sección de enlaces breves está vacía. | Usar una lista buscable, referencias identificables y una selección corta de videos de fuentes verificadas. |
| Acerca de | Media. Tres tarjetas repiten rutas y una descripción confunde el contenido público con el privado. | Conservar la descripción institucional. Explicar con claridad dónde se encuentran los materiales y dónde se entrega. |
| Presentación | Media. Un solo ejemplo de tres diapositivas. Se puede leer código, pero no probarlo. | Vincular presentación y práctica, preservar navegación, impresión y pantalla completa. |
| Mural | Alta. El idioma recarga la página y descarta un borrador. El muro no se comparte entre equipos. | Conservar datos sin publicar durante el cambio de idioma y explicar el alcance local. |
| Administración | Alta antes de publicar. La página es pública. Los textos y estados se modifican en localStorage. | Identificarla como prototipo, no prometer acceso seguro ni sincronización. |
| 404 | Media. Incluye ilustración y acciones útiles. Repite Classes entre acciones y enlaces. | Conservar respuesta HTTP 404 y dos salidas principales. Evitar duplicar los destinos secundarios. |

## Componentes y recursos

- **Duplicado exacto.** Superate.png y generated_images/exec-94584a7f-659d-4a4f-a353-8ec5ba95533f.png ocupan 3 675 032 bytes cada uno. SHA-256 compartido `66B150842EF23990F1953D9BCD64AD7811D735297C78BFB01922FB09D52FCCF3`. Conservar Superate.png, usado por tools/timelapse.cjs y el respaldo. Eliminar solo la copia idéntica tras verificar la huella otra vez.
- **Variantes necesarias.** building.webp pesa 608 992 bytes. Es la versión web, no un duplicado prescindible. students.webp pesa 307 434 bytes y el logo 51 252. El MP4 de 16 s pesa 7 235 657 bytes. Tiene prioridad el póster. La fuente Inter local pesa 876 576 bytes y conserva OFL.txt.
- **Archivos de trabajo.** El ZIP anterior se queda fuera de la entrega y el servidor no lo publica. No borrar respaldos del usuario. Conservar las herramientas de desarrollo separadas.
- **Reutilización.** Ya existen cabecera, pie, formularios, buscador, estados y avisos comunes. Las plantillas de tarjetas de Home y About duplican las mismas acciones. La búsqueda tiene dos textos de ayuda definidos en archivos diferentes. Unificar la fuente de cada decisión.
- **Sistema visual.** Inter, azul profundo, celeste, blanco y lima identifican el portal. El contraste del texto blanco sobre el cielo cambia con el video. El manifiesto marfil, cobalto y coral es una excepción solicitada antes. Mantener el efecto por líneas. Dar prioridad al contraste y a la lectura en las zonas de acción.
- **Navegación y móvil.** La cabecera ocupa 73 px en la muestra móvil, más margen. Hay dos indicadores de sección en subpáginas. Acortar la barra y revisar las etiquetas largas en español. Evitar navegación duplicada.
- **Accesibilidad.** Hay iconos SVG, foco, Escape y avisos vivos. Faltan un salto al contenido, foco consistente al cambiar de vista y protección de borradores. El timelapse continuo sin pausa responde a una petición previa, pero supone un riesgo para quien necesita detener movimiento. Respetar el modo reducido y documentar el compromiso.
- **Carga y errores.** El esqueleto funciona antes de recibir los datos. Los fallos de imágenes, almacenamiento y scripts tienen respaldo o reintento. Un único error en recursos opcionales no debería anular el campus. Los cambios de filtro no deben reiniciar toda la animación. Las duraciones del título y las esperas del acceso son mayores que las transiciones normales de 240 ms.

## Revisión institucional y de publicación

1. Confirmar con el centro la descripción bilingüe de ¡Supérate! Fundación Alberto Motta, el nombre de cada nivel y la correspondencia con el plan de estudios. No se han sustituido datos institucionales por inferencias.
2. Validar la procedencia y permisos de la imagen del edificio, el escudo y su representación en los polos. El video es una recreación y la escena de estudiantes es generada. No deben presentarse como grabación documental ni alumnos identificados.
3. Validar los contactos de IT y pagos, responsables, enlaces de entrega, anuncios, evaluaciones y fechas. La fecha 9 de marzo de 2026 procede del ejemplo. No equivale a un calendario aprobado.
4. Las claves están en el navegador. Antes de utilizar datos reales hacen falta cuentas, permisos del servidor, privacidad, moderación y almacenamiento compartido. Los candados organizan la interfaz. No protegen información confidencial.
5. Verificar en el entorno escolar las políticas de acceso a servicios externos. Si una URL no se puede comprobar, apartarla de las recomendaciones hasta revisarla.

## Plan de intervención

Primero retirar duplicados y reducir navegación. Después reorganizar Home, introducir una práctica reproducible de código y conectar agenda y biblioteca. A continuación revisar cargas, estados, teclado, contenido externo, movimiento y anchos 375, 390, 768, 1024 y 1440 px. Registrar los cambios efectivos y los límites de la validación al cerrar la auditoría.

## Cambios ejecutados

### Eliminaciones y exclusiones

- Retiré la copia PNG tras cotejar el hash. Se recuperan 3 675 032 bytes. Conservé la fuente, el WebP y el MP4.
- Retiré la acción redundante del menú, la etiqueta extra de subpágina, los iconos flotantes, el eslogan empresarial, la llamada a chat y la cuadrícula de seis accesos en Inicio. Quité los estilos asociados. En el ajuste final eliminé el panel blanco del título.
- Las 430 entradas de 2027.zip incluyen directorios y archivos de trabajo. El importador admite únicamente los 35 HTML de presentación. No publica documentos de planificación, los dos index.html de Huerto en Casa ni carpetas de imágenes. También retira de las copias las secciones ocultas de materiales docentes y la indicación del atajo M. El original queda intacto y excluido de Git.
- Sustituí el enlace general de CSS-Tricks, que no pude verificar, por una [lección concreta de Flexbox](https://web.dev/learn/css/flexbox/). Revisar el anterior antes de recuperarlo.

### Combinaciones y jerarquía

- El logo, cuatro destinos y dos botones de idioma comparten una sola cabecera. El indicador activo reconoce la sección superior. En móvil el menú admite Escape y devuelve el foco.
- Los enlaces Junior y Freshman usan el mismo diálogo de Clases. El catálogo de presentaciones reutiliza el buscador, normalización de acentos, orden, recuento y estado vacío existentes.
- Centralicé los anuncios iniciales en data/news.js. El tablero público identifica las muestras. Con sesión del nivel recupera el último aviso local. Acerca de presenta una guía y mantiene el texto institucional.
- Las recomendaciones enlazan tres registros del catálogo. Se reutilizan las descripciones y URLs sin mantener otra lista de datos. Las rutas de recuperación en 404 y los enlaces al aula desde los avisos son repeticiones intencionales.

### Contenido nuevo

- Cinco ejercicios de un botón con vista previa, código y validación de una respuesta de IA. El texto se trata como contenido y nunca se evalúa. La presentación bilingüe de tres diapositivas sigue disponible como repaso.
- Catálogos de marzo y abril de 2027. Junior tiene 18 presentaciones y Freshman tiene 17. Los archivos HTML ocupan 35 743 733 bytes en conjunto al integrar sus dependencias. Cada página de clase se descarga al elegirla. El catálogo descarga solo el índice y los scripts del portal.
- Cuatro videos enlazados, con ilustraciones locales, fuente, tema y una tarea. Se comprobaron las páginas de [teclado](https://www.w3.org/WAI/perspective-videos/keyboard/), [contraste](https://www.w3.org/WAI/perspective-videos/contrast/), [subtítulos](https://www.w3.org/WAI/perspective-videos/captions/) e [introducción a DevTools](https://www.youtube.com/watch?v=t1c5tNPpXjs). Se omitieron duraciones sin confirmar. No se cargan reproductores de terceros.

### Diseño y problemas corregidos

- Cabecera de vidrio con borde y desenfoque. En Inicio tiene tinte oscuro y el título blanco y lima queda directo sobre el video. Un degradado de contraste se desvanece hacia el cielo. Las demás páginas usan vidrio claro. Se conservan los bloques coral entre el video y la práctica.
- Entrada automática de 1,35 s más 850 ms de zoom desde pageshow, con opción de adelantarla. El indicador de carga de Home deja libre el contenido mientras llega el video. Las secciones inferiores se preparan a 300 px de entrar en pantalla. Las dependencias opcionales tienen recuperación local.
- Parallax en video y foto de estudiantes, con una actualización por fotograma y solo para escenas visibles. Amplitud máxima del 6,5 %, reducida al 48 % de esa amplitud por debajo de 768 px. Con movimiento reducido se anula la traslación. Se conserva el video automático continuo por preferencia del propietario.
- El idioma conserva borradores y filtros seleccionados mediante almacenamiento temporal de pestaña. No guarda campos de contraseña. Se agregó salto al contenido por teclado y se distinguieron fechas de ejemplo, progreso local y disponibilidad manual.

### Validación y límites

- Cinco pruebas de Node pasaron. Cubren rutas, archivos, video por segmentos, datos, 404, los dos inventarios y exclusiones. El servidor deniega 2027.zip. Las URL directas a las presentaciones son públicas para quien las conoce.
- Chrome local en 375, 390, 768, 1024 y 1440 px. Sin desbordamiento horizontal en las nueve vistas posteriores a la portada. Se ejercitaron entrada automática, reproducción, ambos niveles, contraseña incorrecta, Escape, filtros, estados vacíos, progreso, mural, panel, idioma, laboratorio y movimiento reducido. Red lenta simulada, reintento de scripts, póster y respaldo de imagen probados.
- Se abrieron las 35 presentaciones en Chrome. A 390 px se comprobó que las imágenes cargaran, el documento cupiera y la flecha derecha avanzara. La prueba no recorre cada ejercicio interno. Las diapositivas de formato panorámico se leen mejor en horizontal.
- Falta validar con dispositivos físicos, lectores de pantalla, Safari y Firefox, medir rendimiento en la red del centro y probar los enlaces externos desde esa red. El enlace de Canva dentro de una presentación recibida requiere verificación de acceso. No se certifica conformidad WCAG. El movimiento automático continuo sin pausa requiere revisión antes de publicar.

### Revisión institucional adicional

Los archivos recibidos usan Juniors y Freshmen. Conservé Junior y Freshman como identificadores de las rutas. En el material aparece Centro ¡Supérate! La Chorrera. Confirmar con la Fundación el alcance y permiso de difusión de las sesiones y las fechas antes de abrirlas al público. No se sustituyeron nombres ni se tradujeron los originales. La fecha del archivo indica la sesión y no controla el desbloqueo.

## Verificación del acabado Liquid Glass

La cabecera usa vidrio oscuro sobre el timelapse y claro al salir de él. Se aplican reflejos y borde translúcido en los accesos, el diálogo, el aviso flotante, la barra de filtros, el progreso y controles de presentación. Las listas, el código y el texto mantienen superficies de lectura estables. Se retiraron las flechas redundantes de los niveles.

En Chrome a 390 px se comprobó tamaño táctil de los controles principales, menú móvil con Escape y retorno de foco, diálogo de Freshman, filtro de abril con nueve resultados, búsqueda sin acentos, persistencia del mes al cambiar idioma, desactivación del movimiento y fondo sólido al simular la ausencia de backdrop-filter. En una ejecución simultánea Chrome canceló dos transiciones durante cambios rápidos de página. La repetición aislada completó el recorrido sin errores. Las transiciones son opcionales y nunca retrasan el enlace.
