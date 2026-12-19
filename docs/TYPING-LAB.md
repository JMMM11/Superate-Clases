# Supérate Typing Lab

Herramienta web de mecanografía integrada en el campus y abierta a todos. Su único acceso en la interfaz es la sección **Supérate Typing Lab** de Resources (`pages/resources.html#typing-lab`), que abre `pages/typing.html` sin cuenta ni contraseña de aula. No se incluye como material individual de Freshmen, Junior o Senior ni cuenta en su progreso de materiales. No es una aplicación nativa y no se instala. El diseño, los gráficos vectoriales y los ejercicios son propios; no incorpora contenido, personajes ni recursos de edclub o TypingClub.

El teclado ilustrado del Home, junto a **One button, five lessons**, es decorativo. No hay accesos directos al tutor en Home, el footer ni las aulas.

## Decisiones vigentes

- Todos los niveles y lecciones están abiertos desde el inicio.
- El teclado predeterminado es English (US), con interfaz de práctica en español.
- Los estudiantes usan equipos distintos: no hay perfiles, cuentas, monedas, compras, desbloqueos ni recompensas persistentes.
- Los resultados y ajustes se mantienen solo en la memoria del documento abierto. Recargar o salir puede perderlos. No se escriben en localStorage, sessionStorage ni una base de datos del tutor.
- Se puede descargar un reporte JSON anónimo antes de salir. Contiene métricas y errores por tecla; no guarda el texto personalizado del estudiante. No es una descarga ni instalación de la aplicación.
- La navegación, las aulas, el footer y la identidad del campus continúan compartidos. La página de práctica usa español; el menú general conserva el inglés del sitio.
- La interfaz es una página del campus: no tiene un marco exterior, una marca repetida ni una barra lateral propia. La ruta Recursos / Typing Lab y los accesos horizontales a las vistas se alinean con todo el contenido. En móvil esos accesos conservan texto e iconos, distribuidos en filas.
- La apariencia oscura y los fondos de práctica se aplican a la página completa, incluidos los espacios alrededor del contenido. El modal de ajustes usa dos columnas abiertas en escritorio y una en móvil; el foco no reduce el contraste de sus etiquetas.

## Funcionalidad

94 lecciones editables en 12 etapas: fila guía, superior, inferior, postura y ritmo, Shift, patrones, textos originales, números, símbolos, español opcional, nueve retos avanzados de 45 a 75 PPM y práctica final. Las primeras tres filas incluyen teclas, repasos, práctica, minijuego y refuerzo dinámico.

La prueba de nivel dura 60 segundos activos y ofrece una orientación por velocidad y precisión; no bloquea ni desbloquea contenido. Los minijuegos admiten rondas de 1, 3 y 5 minutos, con instrucciones y objetivos propios:

- **Ideas al vuelo:** palabras cortas en inglés; Space confirma cada palabra. Cinco palabras correctas reúnen una idea. Muestra la mejor racha y una meta de 20 palabras por minuto de ronda.
- **Código en órbita:** líneas breves de HTML, CSS y JavaScript; Enter confirma cada línea. Cuenta líneas exactas, incluidos espacios, signos y mayúsculas. Meta de cuatro líneas por minuto. Los ejemplos son texto y nunca se ejecutan.
- **La milla extra:** frases coherentes en inglés; diez palabras correctas alcanzan una estación. Meta de 25 palabras por minuto. El recorrido avanza sin reinicios artificiales.

La meta no bloquea el juego al alcanzarla. Para completar el reto se pide alcanzar las unidades indicadas con al menos 90% de precisión; las estrellas del juego evalúan esa meta, mientras PPM sigue mostrándose como medida informativa. Backspace permite corregir: la puntuación se recalcula sin duplicar aciertos y la precisión mantiene el historial de intentos. Los resultados incluyen unidades correctas, hitos y mejor racha. Las versiones de juego dentro del curso también pueden terminar al completar su texto corto. El modo «Mi propio texto» se eliminó por decisión del propietario.

La práctica muestra caracteres pendientes, correctos, incorrectos y corregidos, cursor, teclado US con la próxima tecla y Shift, marcas de F y J, guía de dedos, tiempo, PPM y precisión. Tab introduce una tabulación solo cuando el texto la requiere; Escape pausa y devuelve libertad de navegación. La composición de caracteres del sistema y los caracteres Unicode NFC se admiten mediante eventos de entrada.

El teclado visual usa cinco filas sobre una cuadrícula de 60 columnas, equivalentes a 15 unidades de tecla. Tab, Caps, Backspace, Enter, Shift y Space tienen proporciones propias; cada fila conserva el mismo ancho. Incluye los símbolos de Shift y las teclas modificadoras. La tecla siguiente y el Shift correspondiente se iluminan, y la pulsación física se refleja con un desplazamiento corto hasta soltarla. La guía de manos es un SVG propio (`typing/typing-hands.js`): mide las teclas reales, anima el dedo desde la fila guía hasta su tecla, marca la pulsación y mueve a la vez el meñique contrario cuando hace falta Shift. Tiene tres modos en Ajustes: manos sobre el teclado, manos compactas debajo u ocultas; Enter utiliza el meñique derecho y Tab el izquierdo. Las tres distribuciones y los cuatro estilos mantienen el mismo modelo adaptable. No se requiere una imagen para este componente interactivo.

La guía ampliada de postura se abre con **Cómo colocar las manos** en el inicio o **Guía de manos** durante una práctica. Usa `assets/typing-keyboard.webp (teclado con manos; el original está en fuentes/typing-keyboard.png)`, que muestra ambas manos sobre la fila guía US con instrucciones legibles en HTML. Si se abre durante un intento activo, lo pausa y lo reanuda al cerrar; si ya estaba pausado, conserva ese estado. Incluye enlace para ampliar la ilustración en otra pestaña. El prompt para que el propietario genere una versión más realista está en [PROMPT-MANOS.md](PROMPT-MANOS.md). Verificar siempre anatomía y posición de los dedos antes de sustituir el diagrama.

La pausa excluye tiempo del cálculo, se activa con Escape, al ocultar la pestaña o al perder el foco de la ventana. En una práctica larga aparece una invitación a descansar después de cinco minutos activos. Reiniciar y salir descartan el intento en curso. Abrir Ajustes desde una práctica conserva y pausa ese intento.

Resultados: estrellas, PPM, precisión, tiempo activo, caracteres correctos, teclas débiles, repetición, siguiente lección y refuerzo dinámico. El mapa y las marcas de completado describen exclusivamente esta sesión. Estadísticas e Historial permiten revisar los intentos registrados. No se permite pegar texto en el campo donde se mide la escritura.

Ajustes inmediatos: apariencia clara, oscura o del sistema; fuentes mono, sans y serif; cuatro tamaños; tres fondos discretos; alto contraste; guía y teclado opcionales; teclas clásicas, de vidrio, de contorno o por dedo; sonido opcional. Todo está disponible sin recompensas. Se respeta movimiento reducido.

## Teclados y español

Las primeras nueve etapas se pueden escribir con un teclado US normal. Las lecciones de español requieren que el equipo pueda introducir á, é, í, ó, ú, ü y ñ. Los ajustes incluyen US-International y Latinoamérica como referencias. La web no cambia la distribución de Windows ni instala métodos de entrada: configurar US-International en el sistema antes de practicar español en un teclado inglés.

La antigua pantalla de texto libre y su dictado complementario se retiraron; las lecciones de español del currículo siguen disponibles.

## Archivos

| Archivo | Responsabilidad |
| --- | --- |
| `typing/index.html`, `games.html`, `stats.html`, `history.html`, `path.html`, `settings.html` | Una página por sección (`data-typing-view`), para que Atrás y Adelante del navegador funcionen. `pages/typing.html` solo redirige a `typing/index.html` |
| `typing/typing.css` | Estilos de la sección integrados en el campus, responsive, temas, accesibilidad y teclado |
| `typing/typing.js` | Vistas, eventos, temporizador, juegos y reporte. Lecciones y rondas abiertas agregan `?lesson=` o `?play=` al historial; ajustes y progreso pasan entre páginas con `sessionStorage` (solo esa pestaña) |
| `typing/typing-games.js` | Definiciones, textos originales, metas y puntuación por palabra o línea |
| `typing/typing-engine.js` | Motor independiente del DOM, cálculos, errores, resumen y validación |
| `data/typing-curriculum.json` | Etapas y textos originales editables |
| `data/classes.js` | Acceso desde Freshmen, Junior y Senior |
| `js/learning.js` | Acceso destacado desde Recursos |
| `js/app.js` | Título, idioma, icono, sección activa y enlace del footer |
| `server.cjs` | Publicación del JSON del currículo con MIME application/json |
| `tests/typing.test.cjs` | Pruebas del motor y del currículo |

El servidor solo habilita el JSON público `data/typing-curriculum.json`; archivos de configuración como `package.json` siguen sin publicarse. El tutor no añade dependencias ni requiere recompilar los efectos React del portal. El HTML, CSS y JavaScript están preparados para el prefijo `/Superate-Clases/` de GitHub Pages. No se añadió PWA, service worker ni instalador; para la primera carga se necesita conexión al sitio o al servidor local.

## Currículo editable

Editar directamente `data/typing-curriculum.json`. No hace falta regenerar los HTML ni ejecutar un importador. El documento tiene `version: 1`, `sections` y `lessons`.

```json
{
  "id": "home-fj",
  "section": "home",
  "type": "keys",
  "title": "Teclas F y J",
  "keys": "fj",
  "text": "ff jj fj jf",
  "targetWpm": 12,
  "minAccuracy": 85
}
```

Tipos admitidos: `intro`, `keys`, `review`, `practice`, `game` y `dynamic`. `hint` es opcional. En `game` puede añadirse `game: "balloons"`, `"code"` o `"sprint"`. En `dynamic`, `keys` delimita las teclas que puede usar el refuerzo: se priorizan las que tuvieron errores en esta sesión. El orden del arreglo define el recorrido sugerido; el alumno puede saltar libremente a otra etapa.

Los textos introducen filas y combinaciones del teclado. Las metas y la secuencia son contenido pedagógico de la herramienta, no una descripción del currículo oficial del programa; el docente puede ajustarlas.

## Medición

PPM = (caracteres actualmente correctos / 5) / minutos activos. Se muestra cero durante el primer segundo para evitar una lectura instantánea poco útil. Un borrado no suma un nuevo intento. Reescribir un carácter sí cuenta como intento; un error corregido permanece en la precisión histórica del ejercicio.

Precisión = 100 × (intentos − errores) / intentos. Los espacios, las mayúsculas, los saltos y las tabulaciones forman parte del texto. El motor usa NFC para aceptar caracteres compuestos equivalentes.

La práctica normal termina al alcanzar la longitud del texto; alcanza su meta de precisión si cumple `minAccuracy`. En una prueba temporizada se requieren además 20 caracteres correctos. Las estrellas combinan velocidad frente a `targetWpm` y precisión. Ningún resultado restringe el acceso a otra lección. Los intentos fallidos se guardan en el historial de la sesión, pero no sustituyen el mejor resultado de una lección.

## Verificación y pendientes

`npm test` ejecuta las pruebas existentes del campus y las del motor: PPM, tiempo pausado, errores corregidos, tildes, Tab, saltos de línea, fin de sesión, estrellas, currículo, refuerzo adaptativo y estado anónimo. La revisión en Chrome cubre lecciones, nivel avanzado accesible desde cero, entrada, pausa, ajustes durante práctica, resultados, historial, reporte, ronda completa de cinco minutos con reloj simulado, Tab y tamaños de 1440, 820, 390 y 320 px.

Si se incorporan cuentas y sincronización en el futuro, se necesita decidir backend, identidad, permisos docentes y política de conservación. No simular esa sincronización con datos locales de un equipo compartido. Se puede añadir más contenido o gráficos originales sin cambiar el motor. Mantener el acceso anónimo y abierto mientras no se decida lo contrario.
