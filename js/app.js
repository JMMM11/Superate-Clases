const $ = (selector) => document.querySelector(selector);
let main = $("main");
let page = document.body.dataset.page;
const params = new URLSearchParams(location.search);
// Resolver las redirecciones desde el archivo compartido, también en GitHub Pages.
const siteRoot = new URL("../", document.currentScript.src);
const siteURL = (path) => new URL(path, siteRoot).href;
const classroomLevels = ["Freshman", "Junior", "Senior"];
// Conservar las claves de acceso, datos guardados y enlaces anteriores.
const levelLabel = (id) => (id === "Freshman" ? "Freshmen" : id);
if (params.get("level") === "Freshmen") params.set("level", "Freshman");
const level = classroomLevels.includes(params.get("level"))
  ? params.get("level")
  : "Freshman";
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
// Inglés por defecto. El botón EN/ES guarda la elección en este navegador.
const lang = read("language", "en") === "es" ? "es" : "en";
const tr = (pair) => pair[lang === "es" ? 1 : 0];
const locale = lang === "es" ? "es-PA" : "en-US";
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
  keyboard: "M2 5h20v14H2zM5 9h1m3 0h1m3 0h1m3 0h2M5 12h1m3 0h1m3 0h1m3 0h2M7 16h10",
  calendar:
    "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2",
  external:
    "M14 4h6v6M20 4 10 14m0-9H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5",
  full: "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
  print: "M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1",
  send: "M3 3l18 9-18 9 3-9-3-9M6 12h15",
  home: "M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10",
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
  eye: "M2 12Q12 -4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  eyeOff: "M3 3l18 18M9 4.5Q16 2 22 12l-3 4M6 6Q4 8 2 12Q9 23 17 18M9 9a4 4 0 0 0 6 6",
};
const glyph = (name) => icon(paths[name] || paths.book);
const arrow = icon("M3 12h18m-7-7 7 7-7 7");
const pages = {
  404: "404 Page not found",
  home: "Home",
  classes: "Classes",
  resources: "Resources",
  about: "About",
  admin: "Administration",
  classroom: "Classroom",
  presentation: "Presentation",
  typing: "Typing Lab",
  "exit-ticket": "Questions",
};
document.documentElement.lang = lang;
// Typing Lab nace en español: el idioma lo marca la página para poder traducir su interfaz.
if (page === "typing") main.removeAttribute("lang");
document.title = (pages[page] ? pages[page] + " | " : "") + "Supérate Classes";
const mainSections = {
  classroom: "classes",
  presentation: "classes",
  typing: "resources",
  "exit-ticket": "classes",
};
let activeSection = mainSections[page] || page;
const link = (id, symbol = "") =>
  `<a href="pages/${id}.html" ${activeSection === id ? 'aria-current="' + (page === id ? "page" : "location") + '"' : ""}>${typeof symbol === "string" ? symbol : ""}${pages[id]}</a>`;

if (page !== "index") {
  if (page !== "home") main.className = "wrap";
  campusFooter();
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
const search = () => `<input type="search" id="search" aria-label="Search">`;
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

function campusFooter() {
  const clock = new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "America/Panama",
  });
  const year = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    timeZone: "America/Panama",
  });
  const groups = [
    ["Campus", ["home", "classes", "resources", "about"].map(link)],
    [
      "Learn",
      [
        ["pages/home.html#links", "Practice lab"],
        ["pages/presentation.html", "Web basics"],
        ["pages/resources.html#shorts", "Short videos"],
        ["pages/exit-ticket.html", pages["exit-ticket"]],
      ].map(([href, label]) => `<a href="${href}">${label}</a>`),
    ],
    [
      "Classrooms",
      classroomLevels
        .map((id) => `<a href="pages/classes.html?level=${id}">${levelLabel(id)}</a>`)
        .concat(link("admin")),
    ],
  ];
  main.insertAdjacentHTML(
    "afterend",
    `<footer class="campus-footer"><div class="footer-silk" aria-hidden="true"></div><div class="footer-inner">
 <div class="footer-label">${glyph("code")} Supérate Classes</div>
 <a class="footer-invite" href="pages/home.html#links"><span>Let’s write <em>some code.</em></span> ${arrow}</a>
 <div class="footer-columns">
 ${groups.map(([heading, links]) => `<section aria-label="${heading}"><h2>${heading}</h2>${links.join("")}</section>`).join("")}
 <div><h2>Local time</h2><time></time><p>Panama (UTC−5)</p></div>
 </div>
 <div class="footer-end"><span>© ${year.format(new Date())} ¡Supérate! Fundación Alberto Motta</span><button type="button">Back to top ${arrow}</button></div>
 <div class="footer-word" aria-hidden="true">Supérate</div>
 </div></footer>`,
  );

  const footer = $(".campus-footer");
  if ("IntersectionObserver" in window) {
    const observe = new IntersectionObserver(
      (entries) => {
        if (!entries.some((item) => item.isIntersecting)) return;
        observe.disconnect();
        footer.classList.add("revealed");
        if (
          reduced.matches ||
          navigator.connection?.saveData ||
          !window.ResizeObserver
        )
          return;
        import("../assets/footer-silk.js?v=33759a0d7c26")
          .then((m) => m.enhanceFooter(footer.querySelector(".footer-silk")))
          .catch(() => {
            /* El degradado CSS conserva la firma. */
          });
      },
      { rootMargin: "120px" },
    );
    observe.observe(footer);
  }
  const time = $(".campus-footer time");
  let timer;
  function updateClock() {
    clearTimeout(timer);
    if (document.hidden) return;
    const now = new Date();
    time.dateTime = now.toISOString();
    time.textContent = clock.format(now);
    timer = setTimeout(updateClock, 60000 - (now.getTime() % 60000));
  }
  updateClock();
  document.addEventListener("visibilitychange", updateClock);
  window.addEventListener("pagehide", () => clearTimeout(timer));
  window.addEventListener("pageshow", updateClock);
  $(".footer-end button").onclick = () => {
    $(".brand").focus({ preventScroll: true });
    window.scrollTo({
      top: 0,
      behavior: reduced.matches ? "instant" : "smooth",
    });
  };
}

// Traduce los textos fijos con data/i18n.js, también los que se pintan después:
// al español en todo el sitio y al inglés en Typing Lab, que está escrito en español.
const [words, wordPatterns] =
  typeof spanish === "undefined"
    ? [null, []]
    : lang === "es"
      ? [spanish, spanishPatterns]
      : page === "typing" ? [english, englishPatterns] : [null, []];
function translateText(text) {
  const key = text.replace(/\s+/g, " ").trim();
  if (!key || !words) return text;
  let done = Object.hasOwn(words, key) ? words[key] : undefined;
  for (const [pattern, build] of done === undefined ? wordPatterns : []) {
    const match = key.match(pattern);
    if (match && (done = build(match, (part) => translateText(part).trim())) !== undefined) break;
  }
  if (done === undefined) return text;
  const [, lead, , tail] = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
  return lead + done + tail;
}
// Código, campos de texto y elementos con su propio idioma quedan como están.
const untranslated = "script,style,code,pre,kbd,[translate=no],:not(html)[lang],.tl-target,#tl-source-text,.tl-game-word,#tl-game-word";
const translatable = ["aria-label", "placeholder", "title", "alt"];
function translateNode(node) {
  if (node.nodeType === 3) {
    if (node.parentElement?.closest(untranslated)) return;
    const done = translateText(node.data);
    if (done !== node.data) node.data = done;
    return;
  }
  if (node.nodeType !== 1 || node.closest(untranslated)) return;
  const walker = document.createTreeWalker(node, 5, {
    acceptNode: (item) => (item.nodeType === 1 && item.matches(untranslated) ? 2 : 1),
  });
  for (let item = node; item; item = walker.nextNode()) {
    if (item.nodeType === 3) {
      const done = translateText(item.data);
      if (done !== item.data) item.data = done;
    } else
      for (const name of translatable) {
        const value = item.getAttribute(name);
        const done = value && translateText(value);
        if (done && done !== value) item.setAttribute(name, done);
      }
  }
}
if (words) {
  const translatePage = () => {
    translateNode(document.body);
    document.title = translateText(document.title);
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = translateText(meta.content);
  };
  translatePage();
  new MutationObserver((changes) => {
    for (const change of changes) {
      if (change.type === "childList") change.addedNodes.forEach(translateNode);
      else translateNode(change.target);
    }
  }).observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: translatable,
  });
  document.addEventListener("DOMContentLoaded", translatePage);
}
