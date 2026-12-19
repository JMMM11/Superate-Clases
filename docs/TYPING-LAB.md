# Supérate Typing Lab

Herramienta web de mecanografía integrada en el campus. Abrir `pages/typing.html` desde Recursos, la tarjeta **Typing Lab** de cualquier aula o el footer. No es una aplicación nativa, no se instala y no requiere registro. El diseño, los gráficos vectoriales y los ejercicios son propios; no incorpora contenido, personajes ni recursos de edclub o TypingClub.

## Decisiones vigentes

- Todos los niveles y lecciones están abiertos desde el inicio.
- El teclado predeterminado es English (US), con interfaz de práctica en español.
- Los estudiantes usan equipos distintos: no hay perfiles, cuentas, monedas, compras, desbloqueos ni recompensas persistentes.
- Los resultados y ajustes se mantienen solo en la memoria del documento abierto. Recargar o salir puede perderlos. No se escriben en localStorage, sessionStorage ni una base de datos del tutor.
- Se puede descargar un reporte JSON anónimo antes de salir. Contiene métricas y errores por tecla; no guarda el texto personalizado del estudiante. No es una descarga ni instalación de la aplicación.
- La navegación, las aulas, el footer y la identidad del campus continúan compartidos. La página de práctica usa español; el menú general conserva el inglés del sitio.

## Funcionalidad

94 lecciones editables en 12 etapas: fila guía, superior, inferior, postura y ritmo, Shift, patrones, textos originales, números, símbolos, español opcional, nueve retos avanzados de 45 a 75 PPM y práctica final. Las primeras tres filas incluyen teclas, repasos, práctica, minijuego y refuerzo dinámico.

La prueba de nivel dura 60 segundos activos y ofrece una orientación por velocidad y precisión; no bloquea ni desbloquea contenido. Los minijuegos Ideas al vuelo, Código en órbita y La milla extra usan retos de palabras con temáticas distintas y el mismo motor de medición. Admiten rondas de 1, 3 y 5 minutos. El juego cuenta palabras completadas correctamente y anima su avance. Las versiones de juego dentro del curso también pueden terminar al completar su texto corto.

La práctica muestra caracteres pendientes, correctos, incorrectos y corregidos, cursor, teclado US con la próxima tecla y Shift, marcas de F y J, guía de dedos, tiempo, PPM y precisión. Tab introduce una tabulación solo cuando el texto la requiere; Escape pausa y devuelve libertad de navegación. La composición de caracteres del sistema y los caracteres Unicode NFC se admiten mediante eventos de entrada.

La pausa excluye tiempo del cálculo, se activa con Escape, al ocultar la pestaña o al perder el foco de la ventana. En una práctica larga aparece una invitación a descansar después de cinco minutos activos. Reiniciar y salir descartan el intento en curso. Abrir Ajustes desde una práctica conserva y pausa ese intento.

Resultados: estrellas, PPM, precisión, tiempo activo, caracteres correctos, teclas débiles, repetición, siguiente lección y refuerzo dinámico. El mapa y las marcas de completado describen exclusivamente esta sesión. Estadísticas e Historial permiten revisar los intentos registrados. La práctica libre acepta de 20 a 3.000 caracteres; pegar se permite para preparar el texto, pero no en el campo donde se mide la escritura.

Ajustes inmediatos: apariencia clara, oscura o del sistema; fuentes mono, sans y serif; cuatro tamaños; tres fondos discretos; alto contraste; guía y teclado opcionales; teclas clásicas, de vidrio, de contorno o por dedo; sonido opcional. Todo está disponible sin recompensas. Se respeta movimiento reducido.

## Teclados y español

Las primeras nueve etapas se pueden escribir con un teclado US normal. Las lecciones de español requieren que el equipo pueda introducir á, é, í, ó, ú, ü y ñ. Los ajustes incluyen US-International y Latinoamérica como referencias. La web no cambia la distribución de Windows ni instala métodos de entrada: configurar US-International en el sistema antes de practicar español en un teclado inglés.

El dictado de palabras es una actividad complementaria. Utiliza únicamente una voz española marcada como local por el navegador. Si no hay voz disponible, muestra un aviso y una alternativa de lectura. No usa una API de voz de pago, no presenta el contenido como oficial de la RAE y no incorpora sus textos. El dictado no se contabiliza como prueba de PPM.

## Archivos

| Archivo | Responsabilidad |
| --- | --- |
| `pages/typing.html` | Entrada pública, recursos y contenedor del tutor |
| `typing.css` | Interfaz aislada, responsive, temas, accesibilidad y teclado |
| `js/typing.js` | Vistas, eventos, temporizador, juegos, dictado y reporte |
| `js/typing-engine.js` | Motor independiente del DOM, cálculos, errores, resumen y validación |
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
