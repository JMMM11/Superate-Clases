// El documento conserva la barra y el pie. Cada vista principal se monta una vez.
const routes = {
  home: ["js/campus", "data/news", "data/campus", "data/resources", "js/workshop"],
  classes: ["data/news", "data/classes", "js/classrooms"],
  resources: ["data/resources", "js/learning"],
  about: ["js/campus"],
};

function loadScript(name) {
  const src = name + ".js";
  if (document.querySelector(`script[src="${src}"]`)) {
    if (name === "js/campus") mountCampus();
    return;
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.body.append(script);
  });
}

export function startDock(menu, phone) {
  const views = new Map([[page, main]]);
  let frame, busy = false;
  function tone() {
    if (frame || !phone.matches) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const y = menu.getBoundingClientRect().top + 32;
      const dark = [...document.querySelectorAll(".hero,.culture,.campus-footer,.study-board")]
        .some((node) => {
          const rect = node.getBoundingClientRect();
          return rect.top <= y && rect.bottom >= y;
        });
      menu.classList.toggle("over-dark", dark);
    });
  }
  window.addEventListener("scroll", tone, { passive: true });
  window.addEventListener("resize", tone);
  window.addEventListener("pageshow", tone);
  menu.dataset.dock = "ready";
  tone();

  function mark(target) {
    for (const a of document.querySelectorAll("#menu a, .footer-columns a")) {
      if (a.getAttribute("href") === "pages/" + target + ".html")
        a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
    if (!reduced.matches && window.KeyframeEffect && "pseudoElement" in KeyframeEffect.prototype) {
      menu.animate(
        [{ scale: "1 1" }, { scale: "1.12 .92", offset: .32 },
          { scale: ".97 1.03", offset: .68 }, { scale: "1 1" }],
        { pseudoElement: "::before", duration: 410, easing: "ease-out" },
      );
    }
  }

  async function navigate(target, back = false) {
    if (busy) return;
    busy = true;
    const url = "pages/" + target + ".html";
    const old = main;
    const scroll = back ? history.state?.dockScroll || 0 : 0;
    mark(target);
    const waiting = setTimeout(() => menu.classList.add("waiting"), 250);
    try {
      const next = views.get(target) || document.createElement("main");
      if (!views.has(target)) {
        if (target === "home") {
          const response = await fetch(url);
          if (!response.ok) throw Error("Home unavailable");
          const template = document.createElement("template");
          template.innerHTML = await response.text();
          next.replaceChildren(...template.content.querySelector("main").childNodes);
        } else next.className = "wrap";
        next.tabIndex = -1;
      }
      if (!back) {
        history.replaceState({ ...history.state, dockScroll: scrollY }, "");
        history.pushState({ dockScroll: 0 }, "", url);
      }
      old.querySelector("video")?.pause();
      old.replaceWith(next);
      main = next;
      page = activeSection = document.body.dataset.page = target;
      document.title = pages[target] + " | Supérate Classes";
      if (!views.has(target)) {
        for (const name of routes[target]) await loadScript(name);
        preparePageState();
        prepareInteractions();
        views.set(target, next);
      }
      old.querySelector("dialog[open]")?.close();
      next.querySelector("video")?.play().catch(() => {});
      if (!reduced.matches) next.animate(
        [{ opacity: 0.35, translate: "0 6px" }, { opacity: 1, translate: "0 0" }],
        { duration: 220, easing: "ease-out" },
      );
      scrollTo({ top: scroll, behavior: "instant" });
      next.focus({ preventScroll: true });
      tone();
    } catch {
      location.replace(url);
    } finally {
      clearTimeout(waiting);
      menu.classList.remove("waiting");
      busy = false;
    }
  }

  // Las rutas con parámetros, las aulas y los enlaces externos conservan su ciclo normal.
  if (!Object.hasOwn(routes, page) || location.search || location.protocol === "file:") return;
  menu.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || !phone.matches || menu.dataset.enhanced || event.defaultPrevented ||
        event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const target = link.getAttribute("href").split("/").pop().split(".")[0];
    if (!Object.hasOwn(routes, target)) return;
    event.preventDefault();
    if (target !== page) navigate(target);
    else scrollTo({ top: 0, behavior: reduced.matches ? "instant" : "smooth" });
  });
  window.addEventListener("popstate", () => {
    const target = location.pathname.split("/").pop().split(".")[0];
    if (target === page) return;
    if (!phone.matches || busy || menu.dataset.enhanced || !Object.hasOwn(routes, target))
      location.reload();
    else navigate(target, true);
  });
}
