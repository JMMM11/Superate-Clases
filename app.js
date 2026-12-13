const $ = (selector) => document.querySelector(selector);
const main = $("main");
const page = document.body.dataset.page;
const params = new URLSearchParams(location.search);
const level = ["Junior", "Freshman"].includes(params.get("level"))
  ? params.get("level")
  : "Junior";
const storageIssues = new Set();
function read(key, fallback) {
  try {
    const value =
      JSON.parse(localStorage.getItem("superate:" + key) ?? "null") ?? fallback;
    if (
      typeof value !== typeof fallback ||
      Array.isArray(value) !== Array.isArray(fallback)
    )
      throw Error();
    return value;
  } catch {
    storageIssues.add(key);
    return fallback;
  }
}
const save = (key, data) =>
  localStorage.setItem("superate:" + key, JSON.stringify(data));
const es = read("language", "en") === "es";
const t = (english, spanish) => (es ? spanish : english);
const tr = (pair) => t(...pair);
const escapeText = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const icon = (path) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
const paths = {
  school: "M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v8",
  book: "M12 6q-5-4-10-2v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.5",
  slides: "M2 4h20M4 4v12h16V4M12 16v5m-4 0 4-4 4 4M9 8l5 2-5 2z",
  code: "M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
  ai: "M9 5H5v14h14V5H9M9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3",
  chat: "M3 4h18v13H9l-6 4zM7 9h10m-10 4h6",
  play: "M6 4l13 8-13 8z",
  check: "M4 12l5 5L20 6",
  news: "M3 9h5l12-5v16L8 15H3zM8 9v6m-3 0 2 6h4l-2-6",
  file: "M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 5h6",
  lab: "M9 3h6m-5 0v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3m-6 12h8",
  test: "M9 5H5v16h14V5h-4M9 3h6v4H9zM8 13l3 3 5-5",
  layout: "M3 4h18v16H3zM3 9h18M10 9v11",
  branch:
    "M6 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6v8m0 6a3 3 0 1 0 0-6 3 3 0 1 0 0 6M18 9a3 3 0 1 0 0-6 3 3 0 1 0 0 6q0 6-6 6l-4 2",
  back: "M21 12H3m7-7-7 7 7 7",
  close: "M5 5l14 14M5 19 19 5",
};
const glyph = (name) => icon(paths[name] || paths.book);
const arrow = icon("M3 12h18m-7-7 7 7-7 7");
const pages = {
  404: t("404 · Page not found", "404 · Página no encontrada"),
  home: t("Home", "Inicio"),
  classes: t("Classes", "Clases"),
  resources: t("Resources", "Recursos"),
  about: t("About", "Acerca de"),
  admin: t("Administration", "Administración"),
  classroom: t("Classroom", "Aula"),
  presentation: t("Presentation", "Presentación"),
  "exit-ticket": t("Exit tickets", "Boletos de salida"),
};
document.documentElement.lang = t("en", "es");
document.title = (pages[page] ? pages[page] + " · " : "") + "Supérate Classes";
const mainSections = {
  classroom: "classes",
  presentation: "classes",
  "exit-ticket": "classes",
};
const activeSection = mainSections[page] || page;
const link = (id) =>
  `<a href="${id}.html" ${activeSection === id ? 'aria-current="' + (page === id ? "page" : "location") + '"' : ""}>${pages[id]}</a>`;

if (page !== "index") {
  const menuIcon = icon("M3 6h18M3 12h18M3 18h18");
  main.insertAdjacentHTML(
    "beforebegin",
    `
 <header class="site-header">
   <a class="brand" href="home.html"><img decoding="async" class="logo" width="1597" height="873" src="assets/superate-logo.webp" alt="¡Supérate! Fundación Alberto Motta"></a>
   <nav id="menu" aria-label="${t("Main navigation", "Navegación principal")}">
    ${["home", "classes", "resources", "about"].map(link).join("")}
   </nav>
   <div class="tools">
    <div id="language"></div>
    <button id="hamburger" type="button" aria-controls="menu" aria-expanded="false" aria-label="${t("Menu", "Menú")}">${menuIcon}</button>
   </div>
 </header>`,
  );
  main.insertAdjacentHTML(
    "afterend",
    `<footer><a href="index.html">&lt;/&gt; Supérate Classes</a>${link("admin")}</footer>`,
  );
  if (page !== "home") main.className = "wrap";
  main.tabIndex = -1;
  const jump = document.createElement("button");
  jump.className = "skip";
  jump.textContent = t("Skip to content", "Saltar al contenido");
  jump.onclick = () => {
    main.focus();
    main.scrollIntoView();
  };
  document.body.prepend(jump);
  const toggle = $("#hamburger");
  const menu = $("#menu");
  function showMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.innerHTML = open ? glyph("close") : menuIcon;
    menu.classList.toggle("open", open);
  }
  toggle.onclick = () => {
    const opening = !menu.classList.contains("open");
    showMenu(opening);
    if (opening) menu.querySelector("a").focus({ preventScroll: true });
  };
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("open")) {
      showMenu(false);
      toggle.focus();
    }
  });
  function dismiss(event) {
    if (
      menu.classList.contains("open") &&
      !event.target.closest("#menu,#hamburger")
    )
      showMenu(false);
  }
  document.addEventListener("pointerdown", dismiss);
  document.addEventListener("focusin", dismiss);
  matchMedia("(max-width:950px)").addEventListener("change", () =>
    showMenu(false),
  );
}

if (page !== "index") {
  const draftKey = "superate:draft:" + location.pathname + location.search;
  const fields = [
    "name",
    "response",
    "category",
    "search",
    "topic",
    "month",
    "filter",
    "order",
    "item",
    "title0",
    "title1",
    "text0",
    "text1",
    "date",
    "unlock",
    "state",
    "en",
    "es",
  ];
  document.addEventListener("DOMContentLoaded", () => {
    try {
      const data = JSON.parse(sessionStorage.getItem(draftKey));
      sessionStorage.removeItem(draftKey);
      if (!data) return;
      for (const id of fields) {
        const input = document.getElementById(id);
        if (input && typeof data[id] === "string") {
          input.value = data[id];
          input.dispatchEvent(
            new Event(input.tagName === "SELECT" ? "change" : "input", {
              bubbles: true,
            }),
          );
        }
      }
    } catch {}
  });
  const language = $("#language");
  language.setAttribute("role", "group");
  language.setAttribute("aria-label", t("Language", "Idioma"));
  for (const [code, name] of [
    ["en", "English"],
    ["es", "Español"],
  ]) {
    const button = document.createElement("button");
    button.type = "button";
    button.lang = code;
    button.textContent = code.toUpperCase();
    button.title = name;
    button.setAttribute("aria-label", name);
    button.setAttribute(
      "aria-pressed",
      String(code === document.documentElement.lang),
    );
    button.onclick = () => {
      if (code === document.documentElement.lang) {
        button.blur();
        return;
      }
      if (!savePreference("language", code)) return;
      try {
        const data = {};
        for (const id of fields) {
          const input = document.getElementById(id);
          if (input && "value" in input) data[id] = input.value;
        }
        sessionStorage.setItem(draftKey, JSON.stringify(data));
      } catch {}
      location.reload();
    };
    language.append(button);
  }
}
const intro = (tag, title, copy = "") =>
  `<div class="kicker"><b>&lt;/&gt;</b> ${tag}</div><h1>${title}</h1><p class="intro">${copy}</p>`;
const options = (items) =>
  items
    .map(
      ([value, label]) =>
        `<option value="${value}">${escapeText(label)}</option>`,
    )
    .join("");
const search = () =>
  `<input type="search" id="search" aria-label="${t("Search", "Buscar")}">`;
const card = (
  url,
  symbol,
  title,
  description,
  tag = "",
  external = false,
) => `<a class="card" ${url ? 'href="' + url + '"' : 'aria-disabled="true"'} ${external ? 'target="_blank" rel="noopener noreferrer"' : ""}>
 <div class="row"><strong>${glyph(symbol)}</strong>${url ? arrow : icon("M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 15v2")}</div>
 <h2>${escapeText(title)}</h2><div>${escapeText(description)}</div><small>${escapeText(tag)}</small></a>`;
