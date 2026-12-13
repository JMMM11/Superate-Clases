const decks = {
  web: {
    title: ["Anatomy of a website", "Anatomía de un sitio web"],
    subtitle: [
      "From a simple button to an interaction",
      "De un botón a una interacción",
    ],
    date: "2026-03-09",
    slides: [
      [
        "HTML",
        "Structure",
        "Estructura",
        "A button gives people a control they can activate with a keyboard.",
        "Un botón ofrece un control que se puede activar con el teclado.",
        "<button>Hello</button>",
      ],
      [
        "CSS",
        "Appearance",
        "Apariencia",
        "A rule gives every button a blue background and white text.",
        "Una regla da a cada botón un fondo azul y texto blanco.",
        "button { background: #07548e; color: white; }",
      ],
      [
        "JavaScript",
        "Behavior",
        "Comportamiento",
        "When someone presses the button, replace its label with a greeting.",
        "Al pulsar el botón, cambia su etiqueta por un saludo.",
        "const btn = document.querySelector('button')\nbtn.onclick = () => { btn.textContent = '¡Hola!' }",
      ],
    ],
  },
};
