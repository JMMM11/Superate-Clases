const passwords = {
  Freshman: "freshmen2027",
  Junior: "junior2027",
  Senior: "senior2027",
};
const materials = [
  {
    id: "typing",
    icon: "keyboard",
    title: ["Typing Lab", "Laboratorio de mecanografía"],
    text: ["Build typing speed and accuracy with open lessons and short games. No account needed.", "Practica velocidad y precisión con lecciones abiertas y juegos cortos. Sin cuenta."],
    url: "pages/typing.html",
    date: "",
  },
  {
    id: "slides",
    icon: "slides",
    title: ["Presentations", "Presentaciones"],
    text: [
      "Interactive class sessions in March and April 2027",
      "Clases interactivas en marzo y abril de 2027",
    ],
    url: "pages/presentation.html",
  },
  {
    id: "extras",
    icon: "file",
    title: ["Additional material", "Material adicional"],
    text: [
      "Practice paragraph spacing with the CSS guide.",
      "Practica el espaciado de un párrafo con la guía de CSS.",
    ],
    url: "pages/resources.html?topic=web",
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
    url: "pages/exit-ticket.html?category=question",
  },
  {
    id: "exit",
    icon: "check",
    title: ["Exit tickets", "Boletos de salida"],
    text: [
      "Write one thing you learned today.",
      "Escribe algo que aprendiste hoy.",
    ],
    url: "pages/exit-ticket.html",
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
    url: "pages/resources.html",
  },
  {
    id: "videos",
    icon: "play",
    title: ["Videos", "Videos"],
    text: ["Web development tutorials", "Tutoriales de desarrollo web"],
    state: "locked",
    url: "pages/resources.html#shorts",
  },
  {
    id: "code",
    icon: "code",
    title: ["Programming", "Programación"],
    text: [
      "Practice JavaScript with interactive lessons.",
      "Practica JavaScript con lecciones interactivas.",
    ],
    url: "pages/resources.html?topic=code",
  },
  {
    id: "ai",
    icon: "ai",
    title: ["Artificial intelligence", "Inteligencia artificial"],
    text: [
      "Compare two answers and verify their sources.",
      "Compara dos respuestas y verifica sus fuentes.",
    ],
    url: "pages/resources.html?topic=ai",
    state: "locked",
  },
];
