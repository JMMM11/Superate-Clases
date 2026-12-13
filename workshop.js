// La vista previa cambia propiedades permitidas. Nunca ejecuta texto del visitante.
function startWorkshop(host) {
  const state = { label: t("Explore", "Explorar"), radius: 12, clicks: 0 };
  const name = (l) => (Array.isArray(l.name) ? tr(l.name) : l.name);
  host.innerHTML = `<div class="lab-intro"><div class="kicker">${glyph("code")} ${t("Practice lab", "Laboratorio")}</div><h2>${t("One button, five lessons.", "Un botón, cinco lecciones.")}</h2></div>
 <div class="lesson-picker" role="group" aria-label="${t("Choose a topic", "Elige un tema")}">${lessons.map((l) => `<button type="button" data-lesson="${l.id}">${name(l)}</button>`).join("")}</div>
 <div class="bench"><div id="instruction"></div><div id="preview"></div></div>
 <div class="lab-foot"><a href="presentation.html">${glyph("slides")} ${t("Review the web basics slides", "Repasar las diapositivas de desarrollo web")}</a>
 <button id="reset-lab">${t("Reset exercise", "Reiniciar práctica")}</button></div>`;
  const tabs = [...host.querySelectorAll("[data-lesson]")];
  let active;
  function select(id) {
    active = lessons.find((l) => l.id === id) || lessons[0];
    id = active.id;
    tabs.forEach((tab) =>
      tab.setAttribute("aria-pressed", String(tab.dataset.lesson === id)),
    );
    const run = id === "js" || id === "ux";
    $("#instruction").innerHTML =
      `<h3>${tr(active.title)}</h3><p>${tr(active.prompt)}</p>
 ${id === "html" ? `<label>${t("Button label", "Texto del botón")}<input maxlength="25" id="button-label" value="${escapeText(state.label)}"></label>` : ""}
 ${id === "css" ? `<label>${t("Corner radius", "Radio de las esquinas")}<input type="range" id="radius" min="0" max="32" value="${state.radius}"></label>` : ""}
 ${id !== "ai" ? '<pre><code id="snippet"></code></pre>' : ""}`;
    $("#preview").innerHTML =
      `<span>${id === "ai" ? t("Choose an answer", "Elige una respuesta") : t("Live preview", "Vista previa")}</span>
 ${id === "ai" ? `<button data-answer="yes">${t("Try Tab and Enter, then check MDN", "Probar Tab y Enter y consultar MDN")}</button><button data-answer="no">${t("Only check the color", "Revisar solo el color")}</button>` : run ? '<button id="sample"></button>' : '<span id="sample"></span>'}
 <output id="result" aria-live="polite"></output>`;
    if (id === "ai") {
      for (const btn of host.querySelectorAll("[data-answer]"))
        btn.onclick = () => {
          $("#result").textContent =
            btn.dataset.answer === "yes"
              ? t(
                  "Correct. A native button supports keyboard activation. Test the claim before accepting it.",
                  "Correcto. Un botón nativo admite el teclado. Comprueba la afirmación antes de aceptarla.",
                )
              : t(
                  "Color cannot tell you whether Enter works. Try the other test.",
                  "El color no demuestra que Enter funcione. Prueba la otra opción.",
                );
        };
      return;
    }
    const sample = $("#sample");
    function paint() {
      const label = state.label.trim() || t("Explore", "Explorar");
      sample.textContent = label;
      sample.style.borderRadius = state.radius + "px";
      $("#snippet").textContent = {
        html:
          "<button>" +
          label
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;") +
          "</button>",
        css: `button { border-radius: ${state.radius}px; }`,
        js: "let count = 0;\nbutton.onclick = () => {\n  result.textContent = ++count;\n};",
        ux: "button:focus-visible {\n  outline: 3px solid #007399;\n  outline-offset: 4px;\n}",
      }[id];
      if (id === "js") $("#result").textContent = String(state.clicks);
    }
    if (id === "html")
      $("#button-label").oninput = (e) => {
        state.label = e.target.value;
        paint();
      };
    if (id === "css")
      $("#radius").oninput = (e) => {
        state.radius = e.target.value;
        paint();
      };
    if (run)
      sample.onclick = () => {
        if (id === "js") {
          state.clicks++;
          paint();
        } else
          $("#result").textContent = t("Button activated.", "Botón activado.");
      };
    paint();
  }
  for (const tab of tabs) tab.onclick = () => select(tab.dataset.lesson);
  $("#reset-lab").onclick = () => {
    Object.assign(state, {
      label: t("Explore", "Explorar"),
      radius: 12,
      clicks: 0,
    });
    select(active.id);
    tabs[lessons.indexOf(active)].focus();
  };
  select(params.get("practice"));
}

function showBoard(host) {
  const names = Object.keys(upcomingTopics);
  host.innerHTML = `<div class="bulletins"><div class="kicker">${glyph("news")} ${t("Campus notes", "Avisos del campus")}</div>
 <h2>${t("Coming up in class", "Lo próximo en clase")}</h2>
 <div class="levels">${names.map((name) => `<button data-course="${name}">${name}</button>`).join("")}</div>
 <div id="news-item" aria-live="polite"></div></div>
 <figure class="class-photo"><img loading="lazy" decoding="async" src="assets/students.webp" alt="${t("Illustration of two students testing a website", "Ilustración de dos estudiantes probando un sitio web")}"></figure>`;
  const buttons = [...host.querySelectorAll("[data-course]")];
  function display(name) {
    buttons.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.course === name),
      ),
    );
    let signedIn = false;
    try {
      signedIn = sessionStorage.getItem("access:" + name) === "yes";
    } catch {}
    const item = signedIn ? levelNews(name)[0] : null;
    const message = item
      ? t(item[0], item[1]) || item[0] || item[1]
      : tr(announcements[name] || ["", ""]);
    const progress = Object.values(read("progress:" + name, {})).filter(
      (s) => s === "done",
    ).length;
    $("#news-item").innerHTML =
      `<small>${item?.[2] && levelNews(name).length > 1 ? escapeText(item[2]) : t("Sample announcement", "Aviso de ejemplo")}</small>
 <p>${escapeText(message || t("No announcements yet.", "Aún no hay avisos."))}</p>
 <small>${t("Suggested next topic", "Próximo tema sugerido")}</small><p>${tr(upcomingTopics[name])}</p>
 <a href="classes.html?level=${name}">${signedIn ? t("Return to ", "Volver a ") : t("Enter ", "Entrar a ")}${name} ${arrow}</a>
 ${progress && signedIn ? `<small>${progress} ${t("completed", "completados")}</small>` : ""}`;
  }
  buttons.forEach(
    (button) => (button.onclick = () => display(button.dataset.course)),
  );
  display(names[0]);
  const image = host.querySelector("img");
  watchMedia(image);
  prepareImage(image);
  parallax(image, image.parentElement);
}

function showPicks(host) {
  const picks = ["MDN Web Docs", "JavaScript.info", "OpenAI Academy"];
  host.innerHTML = `<div class="kicker">${glyph("book")} ${t("From the library", "De la biblioteca")}</div>
 <h2>${t("Where to look next", "Dónde seguir aprendiendo")}</h2>
 ${picks
   .map((title) => resources.find((row) => row[0] === title))
   .filter(Boolean)
   .map(
     ([title, link, topic, symbol, en, sp]) =>
       `<a class="pick" href="${link}" target="_blank" rel="noopener noreferrer"><strong>${glyph(symbol)} ${title}</strong><span>${t(en, sp)}</span>${arrow}</a>`,
   )
   .join("")}
 <a class="return" href="resources.html#shorts">${glyph("play")} ${t("Watch short lessons", "Ver videos cortos")}</a>`;
}

function mountSection(element, render) {
  const mount = () => {
    try {
      render(element);
    } catch {
      retryNotice(element, mount);
    }
  };
  if (!("IntersectionObserver" in window)) {
    mount();
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        mount();
      }
    },
    { rootMargin: "300px" },
  );
  observer.observe(element);
}
if (typeof lessons !== "undefined") {
  mountSection($("#links"), startWorkshop);
}
if (typeof announcements !== "undefined") mountSection($("#board"), showBoard);
if (typeof resources !== "undefined") mountSection($("#picks"), showPicks);
