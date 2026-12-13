// Arranca antes de los datos para poder recuperar un fallo de carga.
(() => {
  let spanish = false;
  try {
    spanish = localStorage.getItem("superate:language") === '"es"';
  } catch {}
  const choose = (a, b) => (spanish ? b : a);
  const loader = document.querySelector(".boot");
  if (loader) {
    loader.querySelector("span").textContent = choose(
      "Loading your learning space…",
      "Cargando tu espacio de aprendizaje…",
    );
    const reveal = setTimeout(() => loader.classList.add("visible"), 160);
    const remove = () => {
      clearTimeout(reveal);
      loader.remove();
    };
    const hero = document.querySelector(".campus,video");
    const loaded =
      hero instanceof HTMLImageElement ? hero.complete : hero?.readyState >= 2;
    if (!hero || loaded || hero.tagName === "VIDEO") remove();
    else {
      hero.addEventListener(
        hero.tagName === "VIDEO" ? "loadeddata" : "load",
        remove,
        { once: true },
      );
      hero.addEventListener("error", remove, { once: true });
      setTimeout(remove, 1500);
    }
  }
  let failed = false;
  function fail() {
    if (failed) return;
    failed = true;
    loader?.remove();
    const main = document.querySelector("main");
    main.className = "wrap load-error";
    main.innerHTML = `<section class="notice" role="alert"><h1>${choose("Content unavailable", "Contenido no disponible")}</h1><p>${choose("Check your connection and try loading this page again.", "Revisa tu conexión e intenta cargar la página otra vez.")}</p><button class="btn">${choose("Try again", "Reintentar")}</button><a href="home.html">${choose("Home", "Inicio")}</a></section>`;
    main.querySelector("button").onclick = () => location.reload();
  }
  window.addEventListener(
    "error",
    (event) => {
      if (
        event.target instanceof HTMLScriptElement &&
        event.target.hasAttribute("data-extra")
      ) {
        document.addEventListener("DOMContentLoaded", () =>
          document.querySelectorAll(".placeholder").forEach((block) => {
            block.textContent = choose(
              "This section could not load. ",
              "No se pudo cargar esta sección. ",
            );
            const retry = document.createElement("button");
            retry.textContent = choose("Reload", "Recargar");
            retry.onclick = () => location.reload();
            block.append(retry);
          }),
        );
        return;
      }
      if (
        event.target instanceof HTMLScriptElement ||
        (event instanceof ErrorEvent && document.readyState === "loading")
      ) {
        document.addEventListener("DOMContentLoaded", fail, { once: true });
      }
    },
    true,
  );
  document.addEventListener("DOMContentLoaded", () => {
    if (document.querySelector(".skeleton")) fail();
  });
})();
