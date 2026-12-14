const retryLabel = "Try again";
function notice(title, description, action, href, symbol = "book") {
  const cta = href
    ? `<a class="btn" href="${escapeText(href)}">${action}</a>`
    : `<button type="button" class="btn" data-action>${action}</button>`;
  return `<section class="notice" role="status"><strong>${glyph(symbol)}</strong><h2>${escapeText(title)}</h2><p>${escapeText(description)}</p>${cta}</section>`;
}
function retryNotice(target, handler) {
  target.innerHTML = notice(
    "Content unavailable",
    "Check your connection and try again.",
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
    showWarning("Changes could not be saved. Check browser storage.", () => {
      if (savePreference(key, value)) location.reload();
    });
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
    else if (media.classList.contains("campus")) media.src = "assets/Superate.png";
    else media.src = "assets/editor.svg";
    warning = showWarning(
      isVideo
        ? "Video unavailable. Showing the campus photo."
        : "An image could not load. Check your connection.",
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
  document.querySelectorAll("img.logo").forEach(watchMedia);
  preparePageState();
});
function preparePageState() {
  if (storageIssues.size)
    showWarning("Saved data could not be read. Check browser storage.");
  main.querySelectorAll("img:not(.logo),video").forEach(watchMedia);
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
}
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
    page === "resources" ? "Search resources" : "Search materials";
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
    `<button type="button" aria-label="Clear search">${glyph("close")}</button>`,
  );
  const clear = shell.querySelector("button");
  toolbar.insertAdjacentHTML(
    "afterend",
    `<div class="summary"><span role="status" aria-live="polite"></span><select aria-label="Sort by">${options(
      [
        ["rank", "Relevance"],
        ["name", "A – Z"],
        ...(dates
          ? [
              ["recent", "Newest first"],
              ["old", "Oldest first"],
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
        list.length + " " + (list.length === 1 ? "result" : "results");
      grid.innerHTML = list.length
        ? list.map((row) => draw(row.data)).join("")
        : !rows.length
          ? emptyContent
          : notice(
              "No results found",
              "Try another word or remove the filters.",
              "Clear filters",
              null,
              "book",
            );
      const button = grid.querySelector("[data-action]");
      if (button) button.onclick = reset;
    } catch {
      count.textContent = "Search failed";
      retryNotice(grid, update);
    }
    grid.removeAttribute("aria-busy");
  }
  field.oninput = () => {
    clear.hidden = !field.value;
    count.textContent = "Searching…";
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
