# Senior y rutas de GitHub Pages

Senior está integrado en el selector de aulas, el acceso con contraseña, el footer y la administración. Su tarjeta usa Ink `#2F3273`; las otras conservan Blue y Lime. Las tres tarjetas comparten alineación de títulos y botones, pasan a dos columnas en tablet y una en móvil.

La clave de demostración es `senior2027`, definida en `data/classes.js`. El acceso sigue el mecanismo local del prototipo. No constituye autenticación de servidor.

El catálogo Senior está vacío. Para añadir clases, guardar los HTML de estudiantes en `presentations/2027/Senior/NN.html`, registrar cada sesión con `level: "Senior"` en `data/presentations.js` y añadir su título en inglés a `sessionTitles.Senior` dentro de `data/session-titles.js`. El servidor local admite esas rutas numeradas. No incluir planning ni documentos docentes.

La raíz publicada es `https://jmmm11.github.io/Superate-Clases/`. La 404 declara esa base antes de cargar los recursos para que los errores en rutas anidadas conserven imágenes, estilos y enlaces. En otros hosts, incluido localhost, utiliza `/`. Si se cambia el nombre del repositorio o se publica bajo otra subcarpeta, actualizar la base de `404.html`.

Las redirecciones del campus y las aulas usan `siteURL()` definido en `js/app.js`, que toma la raíz desde la URL del propio script. Esto conserva el prefijo del proyecto independientemente de la página actual.

La dirección `https://jmmm11.github.io/pages/home.html` está fuera de este sitio. No puede mostrar la 404 de este repositorio; requiere gestionar el sitio raíz `jmmm11.github.io`. La dirección del Home es `https://jmmm11.github.io/Superate-Clases/pages/home.html`.

Verificación: siete pruebas del portal; navegación real en Chrome, acceso a Senior, catálogo vacío, retorno desde una 404 anidada y entrada automática a Home, tanto en localhost como simulando el prefijo de GitHub Pages. Revisados anchos de 1440, 820 y 390 px. No se ha publicado, hecho commit ni push.
