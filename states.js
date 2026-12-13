const retryLabel = t("Try again", "Reintentar");
function notice(title, description, action, href, symbol = "book") {
  const cta = href
    ? `<a class="btn" href="${escapeText(href)}">${action}</a>`
    : `<button type="button" class="btn" data-action>${action}</button>`;
  return `<section class="notice" role="status"><strong>${glyph(symbol)}</strong><h2>${escapeText(title)}</h2><p>${escapeText(description)}</p>${cta}</section>`;
}
function retryNotice(target, handler) {
  target.innerHTML = notice(
    t("Content unavailable", "Contenido no disponible"),
    t(
      "Check your connection and try again.",
      "Comprueba tu conexión e inténtalo de nuevo.",
    ),
    retryLabel,
    null,
    "info",
  );
  target.querySelector("[data-action]").onclick = handler;
}
function showWarning(message, action = () => location.reload()) {
  const block = document.createElement("div");
  block.className = "warning";
  block.setAttribute("role", "alert");
  block.innerHTML = `${glyph("info")}<span>${escapeText(message)}</span><button type="button">${retryLabel}</button>`;
  block.querySelector("button").onclick = () => {
    block.remove();
    action();
  };
  document.body.append(block);
  return block;
}
function savePreference(key, value) {
  try {
    save(key, value);
    return true;
  } catch {
    showWarning(
      t(
        "Changes could not be saved. Check browser storage.",
        "No se pudieron guardar los cambios. Revisa el almacenamiento del navegador.",
      ),
      () => {
        if (savePreference(key, value)) location.reload();
      },
    );
    return false;
  }
}
function watchMedia(media) {
  const original = media.getAttribute("src");
  const isVideo = media.tagName === "VIDEO";
  let warning;
  let alternate = false;
  const fail = () => {
    if (alternate) {
      if (!isVideo) media.style.visibility = "hidden";
      return;
    }
    alternate = true;
    if (isVideo) {
      media.hidden = true;
      media.parentElement.classList.add("still");
    } else if (media.classList.contains("logo")) media.src = "assets/mark.svg";
    else if (media.classList.contains("campus")) media.src = "Superate.png";
    else media.src = "assets/editor.svg";
    warning = showWarning(
      isVideo
        ? t(
            "Video unavailable. Showing the campus photo.",
            "Video no disponible. Mostramos la foto del campus.",
          )
        : t(
            "An image could not load. Check your connection.",
            "Una imagen no se cargó. Comprueba tu conexión.",
          ),
      () => {
        alternate = false;
        media.style.visibility = "";
        media.hidden = false;
        media.src = original;
        if (isVideo) {
          media.load();
          media.play().catch(() => {});
        }
      },
    );
  };
  media.addEventListener("error", fail);
  if (isVideo)
    media.addEventListener("loadeddata", () => {
      media.parentElement.classList.remove("still");
      warning?.remove();
    });
  if (isVideo ? media.error : media.complete && !media.naturalWidth) fail();
}
document.addEventListener("DOMContentLoaded", () => {
  if (storageIssues.size)
    showWarning(
      t(
        "Saved data could not be read. Check browser storage.",
        "No pudimos leer los datos guardados. Revisa el almacenamiento del navegador.",
      ),
    );
  document.querySelectorAll("img,video").forEach(watchMedia);
  const modal = $("dialog");
  if (modal) {
    let opener;
    document
      .querySelectorAll(".class-card")
      .forEach((button) =>
        button.addEventListener("click", () => (opener = button)),
      );
    modal.addEventListener("click", (event) => {
      const rect = modal.getBoundingClientRect();
      if (
        event.target === modal &&
        (event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom)
      )
        modal.close();
    });
    modal.addEventListener("close", () => opener?.focus());
  }
});
// Búsqueda común con filtros, recuento, orden y recuperación del foco.
function catalog({
  rows,
  filterId,
  fields,
  draw,
  emptyContent,
  dates = false,
}) {
  const field = $("#search"),
    filter = $("#" + filterId),
    grid = $(".grid");
  field.placeholder =
    page === "resources"
      ? t("Search resources", "Buscar recursos")
      : t("Search materials", "Buscar materiales");
  const normalize = (value) =>
    String(value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  const toolbar = field.parentElement;
  const shell = document.createElement("div");
  shell.className = "query";
  field.replaceWith(shell);
  shell.innerHTML = icon("M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-2 6 6 6");
  shell.append(field);
  shell.insertAdjacentHTML(
    "beforeend",
    `<button type="button" aria-label="${t("Clear search", "Limpiar búsqueda")}">${glyph("close")}</button>`,
  );
  const clear = shell.querySelector("button");
  toolbar.insertAdjacentHTML(
    "afterend",
    `<div class="summary"><span role="status" aria-live="polite"></span><select aria-label="${t("Sort by", "Ordenar por")}">${options(
      [
        ["rank", t("Relevance", "Relevancia")],
        ["name", "A – Z"],
        ...(dates
          ? [
              ["recent", t("Newest first", "Más recientes")],
              ["old", t("Oldest first", "Más antiguos")],
            ]
          : []),
      ],
    )}</select></div>`,
  );
  const count = $(".summary span"),
    sort = $(".summary select");
  let timer;
  function reset() {
    field.value = "";
    filter.value = "";
    sort.value = "rank";
    update();
    field.focus();
  }
  function update() {
    clearTimeout(timer);
    const query = normalize(field.value);
    clear.hidden = !field.value;
    try {
      const list = rows
        .map((data, i) => {
          const [name, group, detail, date] = fields(data);
          const title = normalize(name);
          const rank = title.startsWith(query)
            ? 0
            : title.includes(query)
              ? 1
              : 2;
          return {
            data,
            i,
            name,
            group,
            date,
            rank,
            match: normalize([name, group, detail, date].join(" ")).includes(
              query,
            ),
          };
        })
        .filter(
          (row) => row.match && (!filter.value || row.group === filter.value),
        );
      list.sort((a, b) =>
        sort.value === "name"
          ? a.name.localeCompare(b.name, document.documentElement.lang)
          : sort.value === "rank"
            ? a.rank - b.rank
            : (a.date || "").localeCompare(b.date || "") *
              (sort.value === "recent" ? -1 : 1),
      );
      count.textContent =
        list.length +
        " " +
        (list.length === 1
          ? t("result", "resultado")
          : t("results", "resultados"));
      grid.innerHTML = list.length
        ? list.map((row) => draw(row.data)).join("")
        : !rows.length
          ? emptyContent
          : notice(
              t("No results found", "Sin resultados"),
              t(
                "Try another word or remove the filters.",
                "Prueba con otra palabra o quita los filtros.",
              ),
              t("Clear filters", "Limpiar filtros"),
              null,
              "book",
            );
      const button = grid.querySelector("[data-action]");
      if (button) button.onclick = reset;
    } catch {
      count.textContent = t("Search failed", "Error de búsqueda");
      retryNotice(grid, update);
    }
    grid.removeAttribute("aria-busy");
  }
  field.oninput = () => {
    clear.hidden = !field.value;
    count.textContent = t("Searching…", "Buscando…");
    grid.setAttribute("aria-busy", "true");
    clearTimeout(timer);
    timer = setTimeout(update, 140);
  };
  clear.onclick = () => {
    field.value = "";
    update();
    field.focus();
  };
  filter.onchange = sort.onchange = update;
  update();
  return update;
}
