// La vista previa cambia propiedades permitidas. Nunca ejecuta texto del visitante.
function startWorkshop(host) {
  const state = { label: "Explore", radius: 12, clicks: 0 };
  const name = (l) => (Array.isArray(l.name) ? tr(l.name) : l.name);
  host.innerHTML = `<div class="lab-heading"><div class="lab-intro"><div class="kicker">${glyph("code")} Practice lab</div><h2>One button, five lessons.</h2></div>
 <div class="lab-keyboard" aria-label="Keyboard illustration"><div class="keyboard-mount"></div><span>Explore the keys, then try the exercises below.</span></div></div>
 <div class="lesson-picker" role="group" aria-label="Choose a topic">${lessons.map((l) => `<button type="button" data-lesson="${l.id}">${name(l)}</button>`).join("")}</div>
 <div class="bench"><div id="instruction"></div><div id="preview"></div></div>
 <div class="lab-foot"><a href="pages/presentation.html">${glyph("slides")} Review the web basics slides</a>
 <button id="reset-lab">Reset exercise</button></div>`;
  const keyboard = host.querySelector(".keyboard-mount");
  import("../assets/lab-keyboard.js?v=1f70a6d7b686")
    .then(({ mountKeyboard }) => mountKeyboard(keyboard))
    .catch(() => { host.querySelector(".lab-keyboard").hidden = true; });
  const tabs = [...host.querySelectorAll("[data-lesson]")];
  let active;
  function select(id) {
    active = lessons.find((l) => l.id === id) || lessons[0];
    id = active.id;
    tabs.forEach((tab) =>
      tab.setAttribute("aria-pressed", String(tab.dataset.lesson === id)),
    );
    const run = id === "js" || id === "ux";
    $("#instruction").innerHTML =
      `<h3>${tr(active.title)}</h3><p>${tr(active.prompt)}</p>
 ${id === "html" ? `<label>Button label<input maxlength="25" id="button-label" value="${escapeText(state.label)}"></label>` : ""}
 ${id === "css" ? `<label>Corner radius<input type="range" id="radius" min="0" max="32" value="${state.radius}"></label>` : ""}
 ${id !== "ai" ? '<pre><code id="snippet"></code></pre>' : ""}`;
    $("#preview").innerHTML =
      `<span>${id === "ai" ? "Choose an answer" : "Live preview"}</span>
 ${id === "ai" ? `<button data-answer="yes">Try Tab and Enter, then check MDN</button><button data-answer="no">Only check the color</button>` : run ? '<button id="sample"></button>' : '<span id="sample"></span>'}
 <output id="result" aria-live="polite"></output>`;
    if (id === "ai") {
      for (const btn of host.querySelectorAll("[data-answer]"))
        btn.onclick = () => {
          $("#result").textContent =
            btn.dataset.answer === "yes"
              ? "Correct. A native button supports keyboard activation. Test the claim before accepting it."
              : "Color cannot tell you whether Enter works. Try the other test.";
        };
      return;
    }
    const sample = $("#sample");
    function paint() {
      const label = state.label.trim() || "Explore";
      sample.textContent = label;
      sample.style.borderRadius = state.radius + "px";
      $("#snippet").textContent = {
        html:
          "<button>" +
          label
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;") +
          "</button>",
        css: `button { border-radius: ${state.radius}px; }`,
        js: "let count = 0;\nbutton.onclick = () => {\n  result.textContent = ++count;\n};",
        ux: "button:focus-visible {\n  outline: 3px solid #03588C;\n  outline-offset: 4px;\n}",
      }[id];
      if (id === "js") $("#result").textContent = String(state.clicks);
    }
    if (id === "html")
      $("#button-label").oninput = (e) => {
        state.label = e.target.value;
        paint();
      };
    if (id === "css")
      $("#radius").oninput = (e) => {
        state.radius = e.target.value;
        paint();
      };
    if (run)
      sample.onclick = () => {
        if (id === "js") {
          state.clicks++;
          paint();
        } else $("#result").textContent = "Button activated.";
      };
    paint();
  }
  for (const tab of tabs) tab.onclick = () => select(tab.dataset.lesson);
  $("#reset-lab").onclick = () => {
    Object.assign(state, {
      label: "Explore",
      radius: 12,
      clicks: 0,
    });
    select(active.id);
    tabs[lessons.indexOf(active)].focus();
  };
  select(params.get("practice"));
}

function showBoard(host) {
  const names = Object.keys(upcomingTopics);
  host.innerHTML = `<div class="bulletins"><div class="kicker">${glyph("news")} Campus notes</div>
 <h2>Coming up in class</h2>
 <div class="levels">${names.map((name) => `<button data-course="${name}">${levelLabel(name)}</button>`).join("")}</div>
 <div id="news-item" aria-live="polite"></div></div>
 <figure class="class-photo"><img loading="lazy" decoding="async" src="assets/students.webp" alt="Illustration of two students testing a website"></figure>`;
  const buttons = [...host.querySelectorAll("[data-course]")];
  function display(name) {
    buttons.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.course === name),
      ),
    );
    let signedIn = false;
    try {
      signedIn = sessionStorage.getItem("access:" + name) === "yes";
    } catch {}
    const item = signedIn ? levelNews(name)[0] : null;
    const message = item
      ? item[0] || item[0] || item[1]
      : tr(announcements[name] || ["", ""]);
    const progress = Object.values(read("progress:" + name, {})).filter(
      (s) => s === "done",
    ).length;
    $("#news-item").innerHTML =
      `<small>${item?.[2] && levelNews(name).length > 1 ? escapeText(item[2]) : "Sample announcement"}</small>
 <p>${escapeText(message || "No announcements yet.")}</p>
 <small>Suggested next topic</small><p>${tr(upcomingTopics[name])}</p>
 <a href="pages/classes.html?level=${name}">${signedIn ? "Return to " : "Enter "}${levelLabel(name)} ${arrow}</a>
 ${progress && signedIn ? `<small>${progress} completed</small>` : ""}`;
  }
  buttons.forEach(
    (button) => (button.onclick = () => display(button.dataset.course)),
  );
  display(names[0]);
  const image = host.querySelector("img");
  watchMedia(image);
  prepareImage(image);
  parallax(image, image.parentElement);
}

function showPicks(host) {
  const picks = ["MDN Web Docs", "JavaScript.info", "OpenAI Academy"];
  host.innerHTML = `<div class="kicker">${glyph("book")} From the library</div>
 <h2>Where to look next</h2>
 ${picks
   .map((title) => resources.find((row) => row[0] === title))
   .filter(Boolean)
   .map(
     ([title, link, topic, symbol, en, sp]) =>
       `<a class="pick" href="${link}" target="_blank" rel="noopener noreferrer"><strong>${glyph(symbol)} ${title}</strong><span>${en}</span>${arrow}</a>`,
   )
   .join("")}
 <a class="return" href="pages/resources.html#shorts">${glyph("play")} Watch short lessons</a>`;
}

function mountSection(element, render) {
  const mount = () => {
    try {
      render(element);
    } catch {
      retryNotice(element, mount);
    }
  };
  if (!("IntersectionObserver" in window)) {
    mount();
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        mount();
      }
    },
    { rootMargin: "300px" },
  );
  observer.observe(element);
}
if (typeof lessons !== "undefined") {
  mountSection($("#links"), startWorkshop);
}
if (typeof announcements !== "undefined") mountSection($("#board"), showBoard);
if (typeof resources !== "undefined") mountSection($("#picks"), showPicks);
