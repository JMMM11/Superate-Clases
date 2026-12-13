function finishMaterial(id) {
  if (!params.has("level")) return;
  const key = "progress:" + level,
    progress = read(key, {});
  if (progress[id] !== "done")
    savePreference(key, { ...progress, [id]: "done" });
}
if (
  page === "resources" &&
  typeof topics !== "undefined" &&
  typeof resources !== "undefined"
) {
  main.innerHTML =
    intro(
      t("Open library", "Biblioteca abierta"),
      pages.resources,
      t(
        "Find tools, tutorials and documentation for your next project.",
        "Encuentra herramientas, tutoriales y documentación para tu próximo proyecto.",
      ),
    ) +
    `<div class="row toolbar">${search()}<select id="topic" aria-label="${t("Topic", "Tema")}">${options([["", t("All topics", "Todos los temas")], ...Object.entries(topics).map(([id, name]) => [id, tr(name)])])}</select></div><div class="grid"></div>`;
  if (Object.hasOwn(topics, params.get("topic")))
    $("#topic").value = params.get("topic");
  const tag = (topic, advanced) =>
    tr(topics[topic]) +
    " · " +
    (advanced
      ? t("Intermediate", "Intermedio")
      : t("Beginner", "Principiante"));
  catalog({
    rows: [...resources, ...Object.values(extras).flat()],
    filterId: "topic",
    fields: ([name, url, topic, symbol, en, sp, advanced]) => [
      name,
      topic,
      tag(topic, advanced) + " " + t(en, sp),
    ],
    draw: ([name, url, topic, symbol, en, sp, advanced]) =>
      card(
        /^https?:\/\//.test(url) ? url : "404.html",
        symbol,
        name,
        t(en, sp),
        tag(topic, advanced),
        true,
      ),
    emptyContent: notice(
      t("No resources yet", "Aún no hay recursos"),
      t(
        "Check the classroom for teacher recommendations.",
        "Consulta las recomendaciones de tu docente en el aula.",
      ),
      pages.classes,
      "classes.html",
    ),
  });
}

if (page === "presentation" && typeof decks !== "undefined") {
  const id = params.get("deck") || "web";
  const back = params.has("level")
    ? "classroom.html?level=" + level
    : "classes.html";
  const deck = Object.hasOwn(decks, id) ? decks[id] : null;
  const count = deck?.slides?.length;
  if (!deck && params.has("deck")) location.replace("404.html");
  else if (!count)
    main.innerHTML = notice(
      t("No slides yet", "Aún no hay diapositivas"),
      t(
        "Your teacher will add slides here. Check the classroom for updates.",
        "Tu docente agregará diapositivas aquí. Revisa los anuncios del aula.",
      ),
      pages.classroom,
      back,
      "slides",
    );
  else {
    let index = 0;
    main.innerHTML =
      `<a class="return" href="${back}">${glyph("back")} ${t("Back to class", "Volver al aula")}</a>` +
      intro(
        escapeText(deck.date),
        escapeText(tr(deck.title)),
        escapeText(tr(deck.subtitle)),
      ) +
      `<section id="deck"><div id="slides"></div><progress aria-label="${t("Progress", "Progreso")}" max="${count}"></progress>
 <div class="row"><button id="prev">${glyph("back")} ${t("Previous", "Anterior")}</button><output aria-live="polite"></output><button id="next">${t("Next", "Siguiente")} ${arrow}</button></div>
 <div class="row"><button id="full">${t("Full screen", "Pantalla completa")}</button><button id="print">${t("Print / PDF", "Imprimir / PDF")}</button></div></section>`;
    const slides = $("#slides");
    function slideHTML(i) {
      const row = deck.slides[i];
      if (!Array.isArray(row) || row.length < 6) throw Error();
      const [topic, en, sp, a, b, code, image] = row;
      return `<article><small>${escapeText(topic)} · ${i + 1} / ${count}</small><h2>${escapeText(t(en, sp))}</h2><p>${escapeText(t(a, b))}</p>${image ? `<img decoding="async" src="${escapeText(image)}" alt="${escapeText(t(en, sp))}">` : ""}<pre><code>${escapeText(code)}</code></pre></article>`;
    }
    function show(i) {
      index = Math.min(count - 1, Math.max(0, i));
      $("progress").value = index + 1;
      $("output").textContent = index + 1 + " / " + count;
      $("#prev").disabled = index === 0;
      $("#next").disabled = index === count - 1;
      try {
        slides.innerHTML = slideHTML(index);
        const img = slides.querySelector("img");
        if (img) {
          watchMedia(img);
          prepareImage(img);
        }
        if (index === count - 1) finishMaterial("slides");
      } catch {
        retryNotice(slides, () => show(index));
      }
    }
    $("#prev").onclick = () => show(index - 1);
    $("#next").onclick = () => show(index + 1);
    $("#print").onclick = () => window.print();
    window.addEventListener("beforeprint", () => {
      slides.innerHTML = Array.from({ length: count }, (_, i) => {
        try {
          return slideHTML(i);
        } catch {
          return "";
        }
      }).join("");
    });
    window.addEventListener("afterprint", () => show(index));
    $("#full").onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else if ($("#deck").requestFullscreen)
          await $("#deck").requestFullscreen();
        else $("#deck").classList.toggle("expanded");
      } catch {
        $("#deck").classList.toggle("expanded");
      }
    };
    document.addEventListener("keydown", (e) => {
      if (e.target.matches("select,input") || e.isComposing) return;
      if (e.key === "ArrowRight") show(index + 1);
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "Escape") $("#deck").classList.remove("expanded");
    });
    show(0);
  }
}

if (page === "exit-ticket") {
  const group = params.has("level") ? level : "Campus";
  const key = "wall:" + group;
  const posts = read(key, []);
  const categories = {
    reflection: t("Reflection", "Reflexión"),
    question: t("Question", "Pregunta"),
    idea: t("Idea", "Idea"),
  };
  const list = Object.entries(categories);
  main.innerHTML =
    intro(
      group,
      pages["exit-ticket"],
      t(
        "What did you learn today? Share an idea or a question. This wall is visible only in this browser.",
        "¿Qué aprendiste hoy? Comparte una idea o pregunta. Este mural solo se ve en este navegador.",
      ),
    ) +
    `<form><div class="grid two"><label>${t("Name (optional)", "Nombre (opcional)")}<input id="name" maxlength="60"></label>
 <label>${t("Category", "Categoría")}<select id="category">${options(list)}</select></label></div>
 <label>${t("Your response", "Tu respuesta")}<textarea id="response" maxlength="1200" required></textarea></label>
 <button class="btn">${t("Post response", "Publicar respuesta")} ${arrow}</button></form>
 <div class="row toolbar"><select id="filter" aria-label="${t("Filter", "Filtrar")}">${options([["", t("All categories", "Todas las categorías")], ...list])}</select>
 <select id="order" aria-label="${t("Sort", "Ordenar")}">${options([
   ["desc", t("Newest first", "Más recientes")],
   ["asc", t("Oldest first", "Más antiguas")],
 ])}</select></div><div class="grid wall" aria-live="polite"></div>`;
  if (params.get("category") === "question") $("#category").value = "question";
  function render() {
    $(".wall").innerHTML =
      posts
        .filter(
          (post) => !$("#filter").value || post.category === $("#filter").value,
        )
        .sort(
          (a, b) => ($("#order").value === "asc" ? 1 : -1) * (a.time - b.time),
        )
        .map(
          (post) =>
            `<article><small>${categories[post.category]}</small><p>${escapeText(post.text)}</p><b>${escapeText(post.name || t("Anonymous", "Anónimo"))}</b><br><small>${new Date(post.time).toLocaleString(document.documentElement.lang)}</small></article>`,
        )
        .join("") ||
      notice(
        posts.length
          ? t("No matching responses", "Sin coincidencias")
          : t("Start the conversation", "Inicia la conversación"),
        posts.length
          ? t("Try a different category.", "Prueba otra categoría.")
          : t(
              "Be the first to share a question or idea.",
              "Comparte la primera pregunta o idea.",
            ),
        posts.length
          ? t("Clear filters", "Quitar filtros")
          : t("Write a response", "Escribir respuesta"),
        null,
        "chat",
      );
    const action = $(".wall [data-action]");
    if (action)
      action.onclick = () => {
        if (posts.length) {
          $("#filter").value = "";
          render();
        } else $("#response").focus();
      };
  }
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const text = $("#response").value.trim();
    const post = {
      text,
      name: $("#name").value.trim(),
      category: $("#category").value,
      time: Date.now(),
    };
    if (!persist(e.target, key, [...posts, post])) return;
    posts.push(post);
    finishMaterial(
      params.get("category") === "question" ? "questions" : "exit",
    );
    feedback(
      e.target,
      t("Response added to this wall.", "Respuesta publicada en este mural."),
    );
    $("#response").value = "";
    $("#filter").value = "";
    $("#order").value = "desc";
    render();
  };
  $("#filter").onchange = $("#order").onchange = render;
  render();
}
