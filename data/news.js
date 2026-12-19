const announcements = {
  Senior: [
    "Your teacher will share Senior announcements here.",
    "Tu docente compartirá aquí los anuncios de Senior.",
  ],
  Junior: [
    "Welcome! Start with the HTML slides, then build a profile card.",
    "¡Te damos la bienvenida! Revisa las diapositivas de HTML y crea una tarjeta personal.",
  ],
  Freshman: [
    "Bring a JavaScript question to the next workshop.",
    "Trae una pregunta de JavaScript al próximo taller.",
  ],
};
function levelNews(name) {
  const messages = read("news:" + name, []);
  if (announcements[name]?.some(Boolean))
    messages.push([...announcements[name], "2026-03-09"]);
  return messages;
}
