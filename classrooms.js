// Si no llegó el módulo de datos, loading.js ofrece reintentar.
if (typeof passwords !== "undefined" && typeof materials !== "undefined") {
  const levels = Object.keys(passwords);
  const states = {
    open: t("Available", "Disponible"),
    locked: t("Locked", "Bloqueado"),
    soon: t("Upcoming", "Próximamente"),
  };
  const config = read("materials:" + level, {});
  const messages = read("news:" + level, []);
  const items = materials.map((m) => ({
    state: "open",
    date:
      m.id === "slides"
        ? level === "Junior"
          ? "2027-03-01"
          : "2027-03-02"
        : "2026-03-09",
    ...m,
    ...config[m.id],
  }));
  const url = "classroom.html?level=" + level;
  const picker = () =>
    `<select id="level" aria-label="${t("Level", "Nivel")}">${options(levels.map((l) => [l, l]))}</select>`;
  function chooseLevel() {
    $("#level").value = level;
    $("#level").onchange = (e) =>
      (location.search = "?level=" + e.target.value);
  }
  function news() {
    const feed = levelNews(level);
    if (!feed.length)
      return notice(
        t("No announcements yet", "Aún no hay anuncios"),
        t(
          "New messages will appear here.",
          "Los mensajes nuevos aparecerán aquí.",
        ),
        pages.classes,
        "classes.html",
        "news",
      );
    return feed
      .map(
        ([en, sp, date], i) =>
          `<article><small>${i === messages.length ? t("Sample · ", "Ejemplo · ") : ""}${escapeText(date)}</small><p>${escapeText(t(en, sp) || en || sp)}</p></article>`,
      )
      .join("");
  }
  if (page === "classes") {
    main.innerHTML =
      intro(
        t("Your learning path", "Tu ruta de aprendizaje"),
        t("Choose your <span>classroom.</span>", "Elige tu <span>aula.</span>"),
        t(
          "Each space has its own presentations, activities, announcements, evaluations and exit tickets.",
          "Cada aula tiene sus presentaciones, actividades, anuncios, evaluaciones y boletos de salida.",
        ),
      ) +
      `<div class="grid two">${levels
        .map(
          (
            l,
            i,
          ) => `<button class="class-card" data-level="${l}"><small>0${i + 1} / ${states.open}</small>
 <strong aria-hidden="true">${i ? " { } " : "&lt;/&gt;"}</strong>
 <h2>${l}</h2>${i ? t("Practice, challenges and building with confidence.", "Práctica, retos y proyectos con confianza.") : t("Foundations, experiments and first projects.", "Fundamentos, experimentos y primeros proyectos.")}
 <span>${t("Enter", "Entrar")} ${arrow}</span></button>`,
        )
        .join("")}</div>
 <p class="note">${t("Your teacher will unlock materials as the course progresses.", "Tu docente habilitará materiales a medida que avance el curso.")}</p>
 <dialog aria-labelledby="heading"><button class="close" aria-label="${t("Close", "Cerrar")}">${glyph("close")}</button><form>
 <h2 id="heading"></h2><label>${t("Classroom password", "Contraseña del aula")}<input type="password" required autofocus autocomplete="current-password"></label>
 <button class="btn">${t("Continue", "Continuar")} ${arrow}</button></form></dialog>`;
    const dialog = $("dialog");
    for (const button of document.querySelectorAll(".class-card"))
      button.onclick = () => {
        const name = button.dataset.level;
        $("#heading").textContent = t("Enter ", "Entrar a ") + name;
        $("form").reset();
        dialog.showModal();
        dialog.dataset.level = name;
      };
    if (params.get("level") === level)
      document.addEventListener("DOMContentLoaded", () => {
        let granted = false;
        try {
          granted = sessionStorage.getItem("access:" + level) === "yes";
        } catch {}
        if (granted) location.replace(url);
        else {
          const button = document.querySelector(
            '.class-card[data-level="' + level + '"]',
          );
          button.focus({ preventScroll: true });
          button.click();
        }
      });
    $("form").onsubmit = (e) => {
      const name = dialog.dataset.level;
      e.preventDefault();
      if ($("input").value !== passwords[name]) {
        feedback(
          e.target,
          t(
            "Incorrect password. Try again.",
            "Contraseña incorrecta. Inténtalo otra vez.",
          ),
          $("input"),
        );
        return;
      }
      try {
        sessionStorage.setItem("access:" + name, "yes");
      } catch {
        feedback(
          e.target,
          t(
            "Enable session storage to enter.",
            "Habilita el almacenamiento de sesión para entrar.",
          ),
          $("input"),
        );
        return;
      }
      feedback(e.target, t("Opening classroom…", "Abriendo el aula…"));
      if (params.has("level")) location.replace(url.replace(level, name));
      else location.href = url.replace(level, name);
    };
    $(".close").onclick = () => dialog.close();
  }
  if (page === "classroom") {
    let access = false;
    try {
      access = sessionStorage.getItem("access:" + level) === "yes";
    } catch {}
    if (!access || params.get("level") !== level)
      location.replace("classes.html");
    else {
      const labels = {
        ...states,
        started: t("In progress", "En curso"),
        done: t("Completed", "Completado"),
      };
      labels.open = t("Not started", "Sin empezar");
      const progress = read("progress:" + level, {});
      const status = (m) =>
        m.state !== "open" ? m.state : progress[m.id] || "open";
      const done = () => items.filter((m) => status(m) === "done").length;
      main.innerHTML =
        intro(
          pages.classes,
          t(level + " Classroom", "Aula de " + level),
          level === "Junior"
            ? t(
                "Start with web development, then explore HTML, CSS and JavaScript.",
                "Comienza con desarrollo web y explora HTML, CSS y JavaScript.",
              )
            : t(
                "Explore AI and build your EXPO-LOGROS project.",
                "Explora la IA y crea tu proyecto de EXPO-LOGROS.",
              ),
        ) +
        `<p class="progress-note">${t("Progress is saved in this browser. Sample dates do not unlock materials.", "El progreso se guarda en este navegador. Las fechas de ejemplo no habilitan materiales.")}</p><div class="course-progress"><label for="completion"></label><progress id="completion" max="${items.length || 1}"></progress></div>
 <div class="row toolbar">${search()}<select id="filter" aria-label="${t("Status", "Estado")}">${options([["", t("All materials", "Todos los materiales")], ...Object.entries(labels)])}</select><a href="classes.html">${t("Switch class", "Cambiar aula")}</a></div>
 <section id="detail"></section><div class="grid"></div>`;
      function refresh() {
        $("#completion").value = done();
        $(".course-progress label").textContent =
          done() + " / " + items.length + t(" completed", " completados");
      }
      function draw(m) {
        const target = m.url
          ? m.url +
            (m.url.startsWith("https") || m.url.includes("#")
              ? ""
              : (m.url.includes("?") ? "&" : "?") + "level=" + level)
          : "#" + m.id;
        const state = status(m),
          available = m.state === "open";
        const detail = available
          ? tr(m.text)
          : m.unlockDate
            ? t("Scheduled for ", "Previsto para el ") + m.unlockDate
            : t(
                "Your teacher will open this material according to the class schedule.",
                "Tu docente lo habilitará según el calendario de clases.",
              );
        const content = card(
          available ? target : "",
          m.icon,
          tr(m.title),
          detail,
          m.date,
          m.url?.startsWith("https"),
        );
        const badge = `<span class="badge ${state}">${labels[state]}</span>`;
        const control = available
          ? `<button class="complete" data-id="${m.id}" aria-pressed="${state === "done"}" aria-label="${escapeText(tr(m.title))} · ${t("Mark complete", "Marcar como completado")}">${glyph("check")}${state === "done" ? t("Undo", "Deshacer") : t("Mark complete", "Completar")}</button>`
          : "";
        return `<section class="unit" data-id="${m.id}">${content.replace("<small>", badge + "<small>")}${control}</section>`;
      }
      const render = catalog({
        rows: items,
        filterId: "filter",
        dates: true,
        fields: (m) => [
          tr(m.title),
          status(m),
          [m.id, tr(m.text), labels[status(m)]].join(" "),
          m.date,
        ],
        draw,
        emptyContent: notice(
          t("No materials available yet", "Aún no hay materiales"),
          t(
            "Your teacher will add lessons here. Explore the open library while you wait.",
            "Tu docente agregará las lecciones aquí. Mientras tanto puedes explorar la biblioteca.",
          ),
          pages.resources,
          "resources.html",
        ),
      });
      function mark(id, value) {
        if (!savePreference("progress:" + level, { ...progress, [id]: value }))
          return;
        progress[id] = value;
        refresh();
      }
      $(".grid").addEventListener("click", (event) => {
        const unit = event.target.closest(".unit");
        if (!unit) return;
        const id = unit.dataset.id;
        if (event.target.closest(".complete")) {
          mark(id, progress[id] === "done" ? "started" : "done");
          render();
          const current = [...document.querySelectorAll(".complete")].find(
            (button) => button.dataset.id === id,
          );
          (current || $("#filter")).focus({ preventScroll: true });
        } else if (event.target.closest("a[href]") && !progress[id]) {
          mark(id, "started");
          if (
            event.target.closest("a").target === "_blank" ||
            !items.find((m) => m.id === id).url
          )
            requestAnimationFrame(render);
        }
      });
      function detail() {
        const m = items.find((m) => "#" + m.id === location.hash);
        if (!location.hash) {
          $("#detail").innerHTML = "";
          return;
        }
        if (!m) {
          location.replace("404.html");
          return;
        }
        $("#detail").innerHTML =
          m.state !== "open"
            ? notice(
                labels[m.state],
                t(
                  "Check back after your teacher opens this material.",
                  "Vuelve cuando tu docente habilite este material.",
                ),
                pages.classroom,
                url,
                "info",
              )
            : `<article><a href="${url}">${glyph("back")} ${pages.classroom}</a><h2>${escapeText(tr(m.title))}</h2><p>${escapeText(tr(m.text))}</p>${m.id === "news" ? news() : ""}</article>`;
        $("#detail").scrollIntoView();
      }
      window.addEventListener("pageshow", (e) => {
        if (e.persisted) {
          Object.assign(progress, read("progress:" + level, {}));
          render();
          refresh();
        }
      });
      window.onhashchange = detail;
      refresh();
      detail();
    }
  }

  if (page === "admin") {
    main.innerHTML =
      intro(
        "Supérate Classes",
        pages.admin,
        t(
          "Local prototype. Production requires a database and real authentication. Dates are informational. Change access manually.",
          "Prototipo local. Producción requiere una base de datos y autenticación real. Las fechas son informativas. Cambia el acceso manualmente.",
        ),
      ) +
      picker() +
      `<div class="grid two"><form id="edit"><h2>${t("Materials", "Materiales")}</h2>
 <label>${t("Card", "Tarjeta")}<select id="item">${options(items.map((m) => [m.id, tr(m.title)]))}</select></label>
 ${["English", "Español"].map((lang, i) => `<label>${t("Title", "Título")} · ${lang}<input id="title${i}" required maxlength="80"></label><label>${t("Text", "Texto")} · ${lang}<textarea id="text${i}" required></textarea></label>`).join("")}
 <label>${t("Date", "Fecha")}<input type="date" id="date" required></label>
 <label>${t("Scheduled opening (optional)", "Apertura prevista (opcional)")}<input id="unlock" type="date"></label><label>${t("Status", "Estado")}<select id="state">${options(Object.entries(states))}</select></label>
 <button class="btn">${t("Save", "Guardar")}</button></form>
 <section><form id="post"><h2>${t("Announcements", "Anuncios")}</h2><label>English<textarea id="en"></textarea></label><label>Español<textarea id="es"></textarea></label>
 <button class="btn">${t("Publish", "Publicar")}</button></form><div id="feed">${news()}</div></section></div>`;
    chooseLevel();
    const current = () => items.find((m) => m.id === $("#item").value);
    function load() {
      if (!items.length) {
        $("#edit").innerHTML = notice(
          t("No materials yet", "Aún no hay materiales"),
          t(
            "Add a lesson in data/classes.js.",
            "Agrega una lección en data/classes.js.",
          ),
          pages.classes,
          "classes.html",
        );
        return;
      }
      const m = current();
      for (const key of ["title", "text"])
        m[key].forEach((v, i) => ($("#" + key + i).value = v));
      $("#state").value = m.state;
      $("#date").value = m.date;
      $("#unlock").value = m.unlockDate || "";
    }
    $("#item").onchange = load;
    load();
    $("#edit").onsubmit = (e) => {
      e.preventDefault();
      const m = current();
      const change = {
        title: [$("#title0").value, $("#title1").value],
        text: [$("#text0").value, $("#text1").value],
        date: $("#date").value,
        unlockDate: $("#unlock").value,
        state: $("#state").value,
      };
      if (
        !persist(e.target, "materials:" + level, { ...config, [m.id]: change })
      )
        return;
      config[m.id] = change;
      Object.assign(m, change);
      $("#item").selectedOptions[0].textContent = tr(m.title);
      feedback(e.target, t("Changes saved.", "Cambios guardados."));
    };
    $("#post").onsubmit = (e) => {
      e.preventDefault();
      const en = $("#en").value.trim(),
        sp = $("#es").value.trim();
      if (!en && !sp) {
        feedback(
          e.target,
          t(
            "Write an announcement in at least one language.",
            "Escribe el anuncio en al menos un idioma.",
          ),
          $(t("#en", "#es")),
        );
        return;
      }
      const message = [en, sp, new Date().toLocaleDateString("sv-SE")];
      if (!persist(e.target, "news:" + level, [message, ...messages])) return;
      messages.unshift(message);
      $("#feed").innerHTML = news();
      e.target.reset();
      feedback(e.target, t("Announcement published.", "Anuncio publicado."));
    };
  }
}
