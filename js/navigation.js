// Una navegación por documento. Los enlaces funcionan sin React ni WebGL.
(() => {
  if (document.getElementById("menu") || page === "index") return;

  main.insertAdjacentHTML(
    "beforebegin",
    `
 <header class="site-header">
   <a class="brand" href="pages/home.html"><img decoding="async" class="logo" width="1597" height="873" src="assets/superate-logo.webp" alt="¡Supérate! Fundación Alberto Motta"></a>
   <nav id="menu" aria-label="Main navigation">
<div class="nav-slot">${["home", "classes", "resources", "about"].map((id, i) => link(id, glyph(["home", "school", "book", "info"][i]))).join("")}</div>
   </nav>
   <div class="lang-switch" role="group" aria-label="Language">${["en", "es"].map((code) => `<button type="button" lang="${code}" aria-pressed="${code === lang}" aria-label="${code === "en" ? "English" : "Español"}">${code.toUpperCase()}</button>`).join("")}</div>
 </header>`,
  );

  // Cambio de idioma suave: la página se desvanece y la nueva entra con la transición de vista.
  function chooseLanguage(code) {
    if (code === lang || !savePreference("language", code)) return;
    document.documentElement.classList.add("lang-leaving");
    setTimeout(() => location.replace(location.href), reduced.matches ? 0 : 320);
  }
  const languages = $(".lang-switch");
  for (const button of languages.querySelectorAll("button"))
    button.onclick = () => chooseLanguage(button.lang);
  main.tabIndex = -1;
  const jump = document.createElement("button");
  jump.className = "skip";
  jump.textContent = "Skip to content";
  jump.onclick = () => {
    main.focus();
    main.scrollIntoView();
  };
  document.body.prepend(jump);
  const menu = $("#menu");
  for (const anchor of menu.querySelectorAll("a"))
    anchor.setAttribute("aria-label", anchor.textContent.trim());
  const phone = matchMedia("(max-width: 680px), (max-width: 950px) and (max-height: 500px) and (pointer: coarse)");
  let dock;
  function connectDock() {
    if (!phone.matches || dock) return;
    dock = import("./phone-dock.js").then(({ startDock }) => startDock(menu, phone))
      .catch(() => { dock = null; });
  }
  phone.addEventListener("change", connectDock);
  connectDock();
  const header = $(".site-header");
  const desktop = matchMedia("(min-width:951px)");
  function positionMenu() {
    const focused = menu.contains(document.activeElement)
      ? document.activeElement
      : null;
    if (desktop.matches) header.append(menu);
    else header.after(menu);
    focused?.focus({ preventScroll: true });
  }
  positionMenu();
  desktop.addEventListener("change", positionMenu);
  let requested = false;

  function enhance() {
    if (
      requested ||
      reduced.matches ||
      matchMedia("(prefers-reduced-transparency:reduce)").matches ||
      navigator.connection?.saveData ||
      !window.ResizeObserver ||
      !window.IntersectionObserver
    )
      return;
    requested = true;
    import("../assets/nav-water.js?v=111ecb6127d6")
      .then((module) => {
        module.enhanceNavigation(menu);
        module.enhanceLanguage(languages, chooseLanguage);
      })
      .catch(() => {
        // La barra inicial conserva todas sus acciones si la mejora opcional falla.
        requested = false;
      });
  }

  function schedule() {
    if (!desktop.matches) return;
    const run = () => {
      if (desktop.matches) enhance();
    };
    if ("requestIdleCallback" in window)
      requestIdleCallback(run, { timeout: 1500 });
    else setTimeout(run, 150);
  }
  schedule();
  desktop.addEventListener("change", schedule);
  reduced.addEventListener("change", schedule);
})();
