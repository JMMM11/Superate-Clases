// Actividades públicas de práctica. No forman parte del calendario oficial.
const lessons = [
  {
    id: "html",
    name: "HTML",
    title: ["Give a button a name", "Dale un nombre al botón"],
    prompt: [
      "What happens when you replace the text between the tags? Write a short action.",
      "¿Qué cambia si editas el texto entre las etiquetas? Escribe una acción breve.",
    ],
  },
  {
    id: "css",
    name: "CSS",
    title: ["Round the corners", "Redondea las esquinas"],
    prompt: [
      "Move the slider. Notice how border-radius changes the shape without changing the button’s label.",
      "Mueve el control. Observa cómo border-radius cambia la forma sin tocar el texto del botón.",
    ],
  },
  {
    id: "js",
    name: "JavaScript",
    title: ["Count the clicks", "Cuenta los clics"],
    prompt: [
      "Press the preview button twice. The click handler adds one each time it runs.",
      "Pulsa dos veces el botón de la vista previa. La función suma uno cada vez que recibe un clic.",
    ],
  },
  {
    id: "ux",
    name: "UX/UI",
    title: ["Test the keyboard path", "Prueba la ruta del teclado"],
    prompt: [
      "With this tab selected, press Tab twice. Can you see where focus moved? Press Enter or Space on the button. You can also tap it.",
      "Con esta pestaña seleccionada, pulsa Tab dos veces. ¿Ves dónde quedó el foco? Pulsa Enter o Espacio sobre el botón. También puedes tocarlo.",
    ],
  },
  {
    id: "ai",
    name: ["AI", "IA"],
    title: ["Check an AI answer", "Verifica una respuesta de IA"],
    prompt: [
      "An assistant suggests replacing a button with a clickable div. How would you check whether keyboard users can activate it?",
      "Un asistente sugiere cambiar un botón por un div con clic. ¿Cómo comprobarías si alguien puede activarlo con el teclado?",
    ],
  },
];
const upcomingTopics = {
  Freshman: [
    "Connect a keyboard-accessible control to a JavaScript event.",
    "Conecta un control accesible por teclado con un evento de JavaScript.",
  ],
  Junior: [
    "Build a personal profile with semantic HTML and flexible layouts.",
    "Crea un perfil personal con HTML semántico y un diseño adaptable.",
  ],
};
