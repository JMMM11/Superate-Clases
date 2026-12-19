// Si no llegó el módulo de datos, loading.js ofrece reintentar.
if (typeof passwords !== "undefined" && typeof materials !== "undefined") {
  const levels = Object.keys(passwords);
  const states = {
    open: "Available",
    locked: "Locked",
    soon: "Upcoming",
  };
  const config = read("materials:" + level, {});
  const messages = read("news:" + level, []);
  const items = materials.map((m) => ({
    state: "open",
    date:
      m.id === "slides"
        ? level === "Junior"
          ? "2027-03-01"
          : "2027-03-02"
        : "2026-03-09",
    ...m,
    ...config[m.id],
  }));
  const url = "pages/classroom.html?level=" + level;
  const picker = () =>
    `<select id="level" aria-label="Level">${options(levels.map((l) => [l, levelLabel(l)]))}</select>`;
  function chooseLevel() {
    $("#level").value = level;
    $("#level").onchange = (e) =>
      (location.search = "?level=" + e.target.value);
  }
  function news() {
    const feed = levelNews(level);
    if (!feed.length)
      return notice(
        "No announcements yet",
        "New messages will appear here.",
        pages.classes,
        "pages/classes.html",
        "news",
      );
    return feed
      .map(
        ([en, sp, date], i) =>
          `<article><small>${i === messages.length ? "Sample announcement, " : ""}${escapeText(date)}</small><p>${escapeText(tr([en, sp]) || en || sp)}</p></article>`,
      )
      .join("");
  }
  if (page === "classes") {
    const classrooms = {
      Freshman: { symbol: "{ }", description: "Practice, challenges and building with confidence." },
      Junior: { symbol: "&lt;/&gt;", description: "Foundations, experiments and first projects." },
      Senior: { symbol: "( )", description: "Your space for projects, resources and the next challenge." },
    };
    main.innerHTML =
      intro(
        "Your learning path",
        "Choose your <span>classroom.</span>",
        "Each space has its own presentations, activities, announcements, evaluations and questions.",
      ) +
      `<div class="grid classroom-picker">${levels
        .map(
          (
            l,
            i,
          ) => `<button class="class-card" data-level="${l}"><small>0${i + 1} / ${states.open}</small>
 <strong aria-hidden="true">${classrooms[l].symbol}</strong>
 <h2>${levelLabel(l)}</h2><p>${classrooms[l].description}</p>
 <span>Enter ${arrow}</span></button>`,
        )
        .join("")}</div>
 <p class="note">Your teacher will unlock materials as the course progresses.</p>
 <dialog aria-labelledby="heading"><button class="close" aria-label="Close">${glyph("close")}</button><form>
 <h2 id="heading"></h2>
 <div class="password-field">
   <label for="class-password">Classroom password</label>
   <input id="class-password" type="password" required autofocus autocomplete="current-password" autocapitalize="none" spellcheck="false">
   <button type="button" class="password-toggle" aria-controls="class-password" aria-label="Show password">${glyph("eye")}</button>
 </div>
 <button class="btn">Continue ${arrow}</button></form></dialog>`;
    const dialog = $("dialog");
    const password = $("#class-password");
    const toggle = $(".password-toggle");
    function showPassword(visible) {
      password.type = visible ? "text" : "password";
      toggle.setAttribute("aria-label", visible ? "Hide password" : "Show password");
      toggle.innerHTML = glyph(visible ? "eyeOff" : "eye");
    }
    toggle.onclick = () => showPassword(password.type === "password");
    dialog.addEventListener("close", () => {
      showPassword(false);
      password.value = "";
    });
    for (const button of document.querySelectorAll(".class-card"))
      button.onclick = () => {
        const name = button.dataset.level;
        $("#heading").textContent = "Enter " + levelLabel(name);
        $("form").reset();
        dialog.showModal();
        dialog.dataset.level = name;
      };
    if (params.get("level") === level)
      document.addEventListener("DOMContentLoaded", () => {
        let granted = false;
        try {
          granted = sessionStorage.getItem("access:" + level) === "yes";
        } catch {}
        if (granted) location.replace(siteURL(url));
        else {
          const button = document.querySelector(
            '.class-card[data-level="' + level + '"]',
          );
          button.focus({ preventScroll: true });
          button.click();
        }
      });
    $("form").onsubmit = (e) => {
      const name = dialog.dataset.level;
      e.preventDefault();
      if ($("input").value !== passwords[name]) {
        feedback(e.target, "Incorrect password. Try again.", $("input"));
        return;
      }
      try {
        sessionStorage.setItem("access:" + name, "yes");
      } catch {
        feedback(e.target, "Enable session storage to enter.", $("input"));
        return;
      }
      feedback(e.target, "Opening classroom…");
      if (params.has("level")) location.replace(siteURL(url.replace(level, name)));
      else location.href = siteURL(url.replace(level, name));
    };
    $(".close").onclick = () => dialog.close();
  }
  if (page === "classroom") {
    let access = false;
    try {
      access = sessionStorage.getItem("access:" + level) === "yes";
    } catch {}
    if (!access || params.get("level") !== level)
      location.replace(siteURL("pages/classes.html"));
    else {
      const labels = {
        ...states,
        started: "In progress",
        done: "Completed",
      };
      labels.open = "Not started";
      const progress = read("progress:" + level, {});
      const status = (m) =>
        m.state !== "open" ? m.state : progress[m.id] || "open";
      const done = () => items.filter((m) => status(m) === "done").length;
      main.innerHTML =
        intro(
          pages.classes,
          levelLabel(level) + " Classroom",
          level === "Senior"
            ? "Find your class resources here. Your teacher will add Senior materials as the course progresses."
            : level === "Junior"
            ? "Start with web development, then explore HTML, CSS and JavaScript."
            : "Explore AI and build your EXPO-LOGROS project.",
        ) +
        `<p class="progress-note">Progress is saved in this browser. Sample dates do not unlock materials.</p><div class="course-progress"><label for="completion"></label><progress id="completion" max="${items.length || 1}"></progress></div>
 <div class="row toolbar">${search()}<select id="filter" aria-label="Status">${options([["", "All materials"], ...Object.entries(labels)])}</select><a href="pages/classes.html">Switch class</a></div>
 <section id="detail"></section><div class="grid"></div>`;
      function refresh() {
        $("#completion").value = done();
        $(".course-progress label").textContent =
          done() + " / " + items.length + " completed";
      }
      function draw(m) {
        const target = m.url
          ? m.url +
            (m.url.startsWith("https") || m.url.includes("#")
              ? ""
              : (m.url.includes("?") ? "&" : "?") + "level=" + level)
          : location.pathname + location.search + "#" + m.id;
        const state = status(m),
          available = m.state === "open";
        const detail = available
          ? tr(m.text)
          : m.unlockDate
            ? "Scheduled for " + m.unlockDate
            : "Your teacher will open this material according to the class schedule.";
        const content = card(
          available ? target : "",
          m.icon,
          tr(m.title),
          detail,
          m.date,
          m.url?.startsWith("https"),
        );
        const badge = `<span class="badge ${state}">${labels[state]}</span>`;
        const control = available
          ? `<button class="complete" data-id="${m.id}" aria-pressed="${state === "done"}" aria-label="${escapeText(tr(m.title))}, mark complete">${glyph("check")}${state === "done" ? "Undo" : "Mark complete"}</button>`
          : "";
        return `<section class="unit" data-id="${m.id}">${content.replace("<small>", badge + "<small>")}${control}</section>`;
      }
      const render = catalog({
        rows: items,
        filterId: "filter",
        dates: true,
        fields: (m) => [
          tr(m.title),
          status(m),
          [m.id, tr(m.text), labels[status(m)]].join(" "),
          m.date,
        ],
        draw,
        emptyContent: notice(
          "No materials available yet",
          "Your teacher will add lessons here. Explore the open library while you wait.",
          pages.resources,
          "pages/resources.html",
        ),
      });
      function mark(id, value) {
        if (!savePreference("progress:" + level, { ...progress, [id]: value }))
          return;
        progress[id] = value;
        refresh();
      }
      $(".grid").addEventListener("click", (event) => {
        const unit = event.target.closest(".unit");
        if (!unit) return;
        const id = unit.dataset.id;
        if (event.target.closest(".complete")) {
          mark(id, progress[id] === "done" ? "started" : "done");
          render();
          const current = [...document.querySelectorAll(".complete")].find(
            (button) => button.dataset.id === id,
          );
          (current || $("#filter")).focus({ preventScroll: true });
        } else if (event.target.closest("a[href]") && !progress[id]) {
          mark(id, "started");
          if (
            event.target.closest("a").target === "_blank" ||
            !items.find((m) => m.id === id).url
          )
            requestAnimationFrame(render);
        }
      });
      function detail() {
        const m = items.find((m) => "#" + m.id === location.hash);
        if (!location.hash) {
          $("#detail").innerHTML = "";
          return;
        }
        if (!m) {
          location.replace(siteURL("404.html"));
          return;
        }
        $("#detail").innerHTML =
          m.state !== "open"
            ? notice(
                labels[m.state],
                "Check back after your teacher opens this material.",
                pages.classroom,
                url,
                "info",
              )
            : `<article><a href="${url}">${glyph("back")} ${pages.classroom}</a><h2>${escapeText(tr(m.title))}</h2><p>${escapeText(tr(m.text))}</p>${m.id === "news" ? news() : ""}${m.id === "activity" ? `<p class="wink">Learn together: encourage each other &amp; build each other up.</p>` : ""}</article>`;
        $("#detail").scrollIntoView();
      }
      window.addEventListener("pageshow", (e) => {
        if (e.persisted) {
          Object.assign(progress, read("progress:" + level, {}));
          render();
          refresh();
        }
      });
      window.onhashchange = detail;
      refresh();
      detail();
    }
  }

  if (page === "admin") {
    main.innerHTML =
      intro(
        "Supérate Classes",
        pages.admin,
        "Local prototype. Production requires a database and real authentication. Dates are informational. Change access manually.",
      ) +
      picker() +
      `<div class="grid two"><form id="edit"><h2>Materials</h2>
 <label>Card<select id="item">${options(items.map((m) => [m.id, tr(m.title)]))}</select></label>
 <label>Title<input id="title0" required maxlength="80"></label><label>Description<textarea id="text0" required></textarea></label>
 <label>Date<input type="date" id="date" required></label>
 <label>Scheduled opening (optional)<input id="unlock" type="date"></label><label>Status<select id="state">${options(Object.entries(states))}</select></label>
 <button class="btn">Save</button></form>
 <section><form id="post"><h2>Announcements</h2><label>Announcement<textarea id="en"></textarea></label>
 <button class="btn">Publish</button></form><div id="feed">${news()}</div></section></div>`;
    chooseLevel();
    const current = () => items.find((m) => m.id === $("#item").value);
    function load() {
      if (!items.length) {
        $("#edit").innerHTML = notice(
          "No materials yet",
          "Add a lesson in data/classes.js.",
          pages.classes,
          "pages/classes.html",
        );
        return;
      }
      const m = current();
      for (const key of ["title", "text"]) $("#" + key + "0").value = m[key][0];
      $("#state").value = m.state;
      $("#date").value = m.date;
      $("#unlock").value = m.unlockDate || "";
    }
    $("#item").onchange = load;
    load();
    $("#edit").onsubmit = (e) => {
      e.preventDefault();
      const m = current();
      const change = {
        title: [$("#title0").value, m.title[1]],
        text: [$("#text0").value, m.text[1]],
        date: $("#date").value,
        unlockDate: $("#unlock").value,
        state: $("#state").value,
      };
      if (
        !persist(e.target, "materials:" + level, { ...config, [m.id]: change })
      )
        return;
      config[m.id] = change;
      Object.assign(m, change);
      $("#item").selectedOptions[0].textContent = tr(m.title);
      feedback(e.target, "Changes saved.");
    };
    $("#post").onsubmit = (e) => {
      e.preventDefault();
      const en = $("#en").value.trim();
      if (!en) {
        feedback(
          e.target,
          "Write an announcement before publishing.",
          $("#en"),
        );
        return;
      }
      const message = [en, "", new Date().toLocaleDateString("sv-SE")];
      if (!persist(e.target, "news:" + level, [message, ...messages])) return;
      messages.unshift(message);
      $("#feed").innerHTML = news();
      e.target.reset();
      feedback(e.target, "Announcement published.");
    };
  }
}
