const passwords = { Junior: "junior2026", Freshman: "freshman2026" };
const materials = [
  {
    id: "slides",
    icon: "slides",
    title: ["Presentations", "Presentaciones"],
    text: [
      "HTML, CSS and JavaScript · Web basics",
      "HTML, CSS y JavaScript · Fundamentos web",
    ],
    url: "presentation.html",
  },
  {
    id: "extras",
    icon: "file",
    title: ["Additional material", "Material adicional"],
    text: [
      "CSS guide · Try changing the spacing of a paragraph.",
      "Guía de CSS · Prueba cambiar el espaciado de un párrafo.",
    ],
    url: "resources.html?topic=web",
  },
  {
    id: "lab",
    icon: "lab",
    title: ["Mini workshops", "Minitalleres"],
    text: [
      "Build a profile card with a heading, a hobby and a link. Style it with CSS and test it on a phone.",
      "Crea una tarjeta con título, pasatiempo y enlace. Dale estilo con CSS y pruébala en móvil.",
    ],
  },
  {
    id: "questions",
    icon: "chat",
    title: ["Questions", "Preguntas"],
    text: ["Ask about a topic or a bug.", "Pregunta sobre un tema o un error."],
    url: "exit-ticket.html?category=question",
  },
  {
    id: "exit",
    icon: "check",
    title: ["Exit tickets", "Boletos de salida"],
    text: [
      "Write one thing you learned today.",
      "Escribe algo que aprendiste hoy.",
    ],
    url: "exit-ticket.html",
  },
  {
    id: "test",
    icon: "test",
    title: ["Evaluations", "Evaluaciones"],
    text: [
      "Explain the difference between HTML and CSS with an example.",
      "Explica la diferencia entre HTML y CSS con un ejemplo.",
    ],
    state: "soon",
  },
  {
    id: "activity",
    icon: "code",
    title: ["Activities", "Actividades"],
    text: [
      "Pair up. Describe your page in English and ask your partner for one improvement.",
      "En parejas, describe tu página en inglés y pide una sugerencia de mejora.",
    ],
  },
  {
    id: "news",
    icon: "news",
    title: ["Announcements", "Anuncios"],
    text: [
      "Read the latest class messages.",
      "Lee los últimos mensajes del aula.",
    ],
  },
  {
    id: "library",
    icon: "book",
    title: ["Resources", "Recursos"],
    text: [
      "Documentation and guided courses",
      "Documentación y cursos guiados",
    ],
    url: "resources.html",
  },
  {
    id: "videos",
    icon: "play",
    title: ["Videos", "Videos"],
    text: ["Web development tutorials", "Tutoriales de desarrollo web"],
    state: "locked",
    url: "https://www.youtube.com/@freecodecamp",
  },
  {
    id: "code",
    icon: "code",
    title: ["Programming", "Programación"],
    text: [
      "Practice JavaScript with interactive lessons.",
      "Practica JavaScript con lecciones interactivas.",
    ],
    url: "resources.html?topic=code",
  },
  {
    id: "ai",
    icon: "ai",
    title: ["Artificial intelligence", "Inteligencia artificial"],
    text: [
      "Compare two answers and verify their sources.",
      "Compara dos respuestas y verifica sus fuentes.",
    ],
    url: "resources.html?topic=ai",
    state: "locked",
  },
];
const announcements = {
  Junior: [
    "Welcome! Start with the HTML slides, then build a profile card.",
    "¡Te damos la bienvenida! Revisa las diapositivas de HTML y crea una tarjeta personal.",
  ],
  Freshman: [
    "Bring a JavaScript question to the next workshop.",
    "Trae una pregunta de JavaScript al próximo taller.",
  ],
};
