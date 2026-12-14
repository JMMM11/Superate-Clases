// Arranca antes de los datos para poder recuperar un fallo de carga.
(() => {
  const loader = document.querySelector(".boot");
  if (loader) {
    loader.querySelector("span").textContent = "Loading your learning space…";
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
    main.innerHTML = `<section class="notice" role="alert"><h1>Content unavailable</h1><p>Check your connection and try loading this page again.</p><button class="btn">Try again</button><a href="pages/home.html">Home</a></section>`;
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
            block.textContent = "This section could not load. ";
            const retry = document.createElement("button");
            retry.textContent = "Reload";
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
