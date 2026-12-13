// Una navegación por documento. Los enlaces funcionan sin React ni WebGL.
(() => {
  if (document.getElementById("menu") || page === "index") return;

  main.insertAdjacentHTML(
    "beforebegin",
    `
 <header class="site-header">
   <a class="brand" href="home.html"><img decoding="async" class="logo" width="1597" height="873" src="assets/superate-logo.webp" alt="¡Supérate! Fundación Alberto Motta"></a>
   <nav id="menu" aria-label="Main navigation">
<div class="nav-slot">${["home", "classes", "resources", "about"].map((id, i) => link(id, glyph(["home", "school", "book", "info"][i]))).join("")}</div>
   </nav>
 </header>`,
  );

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
      !window.IntersectionObserver ||
      !menu.querySelector("[aria-current]")
    )
      return;
    requested = true;
    import("./assets/nav-water.js?v=98ccace69dd6")
      .then((module) => module.enhanceNavigation(menu))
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
