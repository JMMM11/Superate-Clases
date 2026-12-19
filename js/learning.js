function finishMaterial(id) {
  if (!params.has("level")) return;
  const key = "progress:" + level,
    progress = read(key, {});
  if (progress[id] !== "done")
    savePreference(key, { ...progress, [id]: "done" });
}
if (
  page === "resources" &&
  typeof topics !== "undefined" &&
  typeof resources !== "undefined"
) {
  main.innerHTML =
    intro(
      "Open library",
      pages.resources,
      "Find tools, tutorials and documentation for your next project.",
    ) +
    `<section id="typing-lab" class="typing-callout" aria-labelledby="typing-lab-heading"><div class="typing-callout-copy"><div class="kicker">${glyph("keyboard")} Open practice</div><h2 id="typing-lab-heading">Supérate Typing Lab</h2><p>Build speed and confidence with typing lessons and quick games. Open to everyone, with no account or classroom password.</p></div><a class="btn" href="typing/index.html">${glyph("keyboard")} Start practicing</a></section>` +
    `<figure class="library-photo"><img decoding="async" src="assets/photo-library.webp" alt="Library of the center with full bookshelves and a round table" width="1600" height="900"></figure>` +
    `<a class="return" href="${location.pathname + location.search}#glossary">${glyph("book")} Glossary</a> <a class="return" href="${location.pathname + location.search}#shorts">${glyph("play")} Short lessons</a><div class="row toolbar">${search()}<select id="topic" aria-label="Topic">${options([["", "All topics"], ...Object.entries(topics).map(([id, name]) => [id, tr(name)])])}</select></div><div class="grid"></div>`;
  if (typeof glossary !== "undefined") showGlossary();
  if (typeof shortLessons !== "undefined") showShorts();
  if (Object.hasOwn(topics, params.get("topic")))
    $("#topic").value = params.get("topic");
  const tag = (topic, advanced) =>
    tr(topics[topic]) + (advanced ? " (Intermediate)" : " (Beginner)");
  catalog({
    rows: [...resources, ...Object.values(extras).flat()],
    filterId: "topic",
    fields: ([name, url, topic, symbol, en, sp, advanced]) => [
      name,
      topic,
      tag(topic, advanced) + " " + tr([en, sp]),
    ],
    draw: ([name, url, topic, symbol, en, sp, advanced]) =>
      card(
        /^https?:\/\//.test(url) ? url : "404.html",
        symbol,
        name,
        tr([en, sp]),
        tag(topic, advanced),
        true,
      ),
    emptyContent: notice(
      "No resources yet",
      "Check the classroom for teacher recommendations.",
      pages.classes,
      "pages/classes.html",
    ),
  });
}

if (
  page === "presentation" &&
  params.has("level") &&
  !params.has("deck") &&
  typeof sessions2027 !== "undefined"
) {
  showSessions();
} else if (page === "presentation" && typeof decks !== "undefined") {
  const id = params.get("deck") || "web";
  const back = params.has("level")
    ? "pages/classroom.html?level=" + level
    : "pages/classes.html";
  const deck = Object.hasOwn(decks, id) ? decks[id] : null;
  const count = deck?.slides?.length;
  if (!deck && params.has("deck")) location.replace(siteURL("404.html"));
  else if (!count)
    main.innerHTML = notice(
      "No slides yet",
      "Your teacher will add slides here. Check the classroom for updates.",
      pages.classroom,
      back,
      "slides",
    );
  else {
    let index = 0;
    main.innerHTML =
      `<a class="return" href="${back}">${glyph("back")} Back to class</a>` +
      studyBoard(
        deck.date,
        tr(deck.title),
        tr(deck.subtitle),
        "Read, test, repeat.",
      ) +
      `<section id="deck"><div id="slides"></div><progress aria-label="Progress" max="${count}"></progress>
 <div class="row"><button id="prev">${glyph("back")} Previous</button><output aria-live="polite"></output><button id="next">Next ${arrow}</button></div>
 <div class="row"><button id="full">${glyph("full")} Full screen</button><button id="print">${glyph("print")} Print / PDF</button></div></section>`;
    main.insertAdjacentHTML(
      "beforeend",
      `<a class="return practice-link" href="pages/home.html#links">${glyph("code")} Try the button exercise</a>`,
    );
    const slides = $("#slides");
    function slideHTML(i) {
      const row = deck.slides[i];
      if (!Array.isArray(row) || row.length < 6) throw Error();
      const [topic, en, sp, a, b, code, image] = row;
      return `<article><small>${escapeText(topic)} ${i + 1} / ${count}</small><h2>${escapeText(tr([en, sp]))}</h2><p>${escapeText(tr([a, b]))}</p>${image ? `<img decoding="async" src="${escapeText(image)}" alt="${escapeText(tr([en, sp]))}">` : ""}<pre><code>${escapeText(code)}</code></pre></article>`;
    }
    function show(i) {
      index = Math.min(count - 1, Math.max(0, i));
      $("progress").value = index + 1;
      $("output").textContent = index + 1 + " / " + count;
      $("#prev").disabled = index === 0;
      $("#next").disabled = index === count - 1;
      try {
        slides.innerHTML = slideHTML(index);
        const img = slides.querySelector("img");
        if (img) {
          watchMedia(img);
          prepareImage(img);
        }
        if (index === count - 1) finishMaterial("slides");
      } catch {
        retryNotice(slides, () => show(index));
      }
    }
    $("#prev").onclick = () => show(index - 1);
    $("#next").onclick = () => show(index + 1);
    $("#print").onclick = () => window.print();
    window.addEventListener("beforeprint", () => {
      slides.innerHTML = Array.from({ length: count }, (_, i) => {
        try {
          return slideHTML(i);
        } catch {
          return "";
        }
      }).join("");
    });
    window.addEventListener("afterprint", () => show(index));
    $("#full").onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else if ($("#deck").requestFullscreen)
          await $("#deck").requestFullscreen();
        else $("#deck").classList.toggle("expanded");
      } catch {
        $("#deck").classList.toggle("expanded");
      }
    };
    document.addEventListener("keydown", (e) => {
      if (e.target.matches("select,input") || e.isComposing) return;
      if (e.key === "ArrowRight") show(index + 1);
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "Escape") $("#deck").classList.remove("expanded");
    });
    show(0);
  }
}

if (page === "exit-ticket") {
  const group = params.has("level") ? level : "Campus";
  const key = "wall:" + group;
  const posts = read(key, []);
  const categories = {
    reflection: "Reflection",
    question: "Question",
    idea: "Idea",
  };
  const list = Object.entries(categories);
  main.innerHTML =
    intro(
      levelLabel(group),
      pages["exit-ticket"],
      "Ask about a topic or a bug. This wall is visible only in this browser.",
    ) +
    `<form><div class="grid two"><label>Name (optional)<input id="name" maxlength="60"></label>
 <label>Category<select id="category">${options(list)}</select></label></div>
 <label>Your response<textarea id="response" maxlength="1200" required></textarea></label>
 <button class="btn">${glyph("send")} Post response</button></form>
 <div class="row toolbar"><select id="filter" aria-label="Filter">${options([["", "All categories"], ...list])}</select>
 <select id="order" aria-label="Sort">${options([
   ["desc", "Newest first"],
   ["asc", "Oldest first"],
 ])}</select></div><div class="grid wall" aria-live="polite"></div>`;
  $("#category").value = "question";
  function render() {
    $(".wall").innerHTML =
      posts
        .filter(
          (post) => !$("#filter").value || post.category === $("#filter").value,
        )
        .sort(
          (a, b) => ($("#order").value === "asc" ? 1 : -1) * (a.time - b.time),
        )
        .map(
          (post) =>
            `<article><small>${categories[post.category]}</small><p>${escapeText(post.text)}</p><b>${escapeText(post.name || "Anonymous")}</b><br><small>${new Date(post.time).toLocaleString(document.documentElement.lang)}</small></article>`,
        )
        .join("") ||
      notice(
        posts.length ? "No matching responses" : "Start the conversation",
        posts.length
          ? "Try a different category."
          : "Be the first to share a question or idea.",
        posts.length ? "Clear filters" : "Write a response",
        null,
        "chat",
      );
    const action = $(".wall [data-action]");
    if (action)
      action.onclick = () => {
        if (posts.length) {
          $("#filter").value = "";
          render();
        } else $("#response").focus();
      };
  }
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const text = $("#response").value.trim();
    const post = {
      text,
      name: $("#name").value.trim(),
      category: $("#category").value,
      time: Date.now(),
    };
    if (!persist(e.target, key, [...posts, post])) return;
    posts.push(post);
    finishMaterial("questions");
    feedback(e.target, "Response added to this wall.");
    $("#response").value = "";
    $("#filter").value = "";
    $("#order").value = "desc";
    render();
  };
  $("#filter").onchange = $("#order").onchange = render;
  render();
}
// El mural identifica el nivel sin modificar los HTML de las clases.
function studyBoard(label, heading, description, note) {
  const photo = level === "Junior"
    ? { src: "assets/extra-mile-mural.webp", caption: "Walk the Extra Mile", width: 1200, height: 401 }
    : { src: "assets/classroom-lab.webp", caption: "Our technology classroom", width: 960, height: 540 };
  return `<section class="study-board">
 <div class="board-copy"><div class="kicker">${glyph("school")} ${escapeText(label)}</div>
 <h1>${escapeText(heading)}</h1><p>${escapeText(description)}</p></div>
 <div class="board-art" aria-hidden="true">
 <figure><img src="${photo.src}" alt="" width="${photo.width}" height="${photo.height}" decoding="async"><figcaption>${photo.caption}</figcaption></figure>
 <div class="board-paper">${glyph("code")}<span>${escapeText(note)}</span></div>
 </div></section>`;
}
function sessionRow(item, date) {
  return `<a class="session" href="${item.file}" target="_blank" rel="noopener noreferrer" data-session="${item.id}">
 <span class="session-cover"><img width="480" height="270" alt="" loading="lazy" decoding="async" src="assets/cover-${item.level}-${item.id}.webp"></span>
 <span class="session-meta"><small>${glyph("slides")} Session ${item.id}</small><time datetime="${item.date}">${glyph("calendar")} ${date.format(new Date(item.date))}</time></span>
 <strong>${escapeText(item.title)} ${glyph("external")}</strong></a>`;
}

function showSessions() {
  let allowed = false;
  try {
    allowed = sessionStorage.getItem("access:" + level) === "yes";
  } catch {}
  if (!allowed || params.get("level") !== level) {
    location.replace(siteURL("pages/classes.html?level=" + level));
    return;
  }
  const back = "pages/classroom.html?level=" + level;
  const state = read("materials:" + level, {}).slides?.state;
  if (state && state !== "open") {
    location.replace(siteURL(back));
    return;
  }
  const rows = sessions2027
    .filter((item) => item.level === level)
    .map((item) => ({
      ...item,
      title: lang === "es" ? item.title : sessionTitles[level][Number(item.id) - 1],
    }));
  main.innerHTML =
    `<a class="return" href="${back}">${glyph("back")} Back to class</a>` +
    studyBoard(
      levelLabel(level) + " / 2027",
      "Presentations",
      "Each lesson opens in Spanish in a new tab.",
      level === "Junior"
        ? "Every site starts with a tag."
        : "An idea, a team, a project.",
    ) +
    `<div class="toolbar row">${search()}<select id="month" aria-label="Month">${options(
      [
        ["", "All months"],
        ["03", "March"],
        ["04", "April"],
      ],
    )}</select></div><div class="grid sessions"></div>
 <a class="return review" href="pages/presentation.html?level=${level}&amp;deck=web">${glyph("slides")} Explore the anatomy of a website</a>`;
  const recentKey = "last-session:2027:" + level;
  const recent = rows.find((row) => row.id === read(recentKey, ""));
  if (recent)
    $(".study-board").insertAdjacentHTML(
      "afterend",
      `<a id="last-session" href="${recent.file}" target="_blank" rel="noopener noreferrer">${glyph("slides")} Reopen ${escapeText(recent.title)}</a>`,
    );
  $(".sessions").addEventListener("click", (event) => {
    const entry = event.target.closest("[data-session]");
    if (entry) savePreference(recentKey, entry.dataset.session);
  });
  const date = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  catalog({
    rows,
    filterId: "month",
    dates: true,
    fields: (item) => [
      item.title,
      item.date.slice(5, 7),
      date.format(new Date(item.date)),
      item.date,
    ],
    draw: (item) => sessionRow(item, date),
    emptyContent: notice("No sessions yet", " ", pages.classroom, back),
  });
}
function showShorts() {
  main.insertAdjacentHTML(
    "beforeend",
    `<section id="shorts"><div class="kicker">${glyph("play")} Video library</div><h2>Watch, then test</h2>
 ${shortLessons.map(([title, source, category, url, art, task]) => `<a class="clip" href="${url}" target="_blank" rel="noopener noreferrer"><img loading="lazy" alt="" src="assets/${art}.svg"><span><small>${glyph("play")} ${tr(category)} by ${source}</small><strong lang="en">${title}</strong>${tr(task)}</span>${arrow}</a>`).join("")}</section>`,
  );
}
function showGlossary() {
  main.insertAdjacentHTML(
    "beforeend",
    `<section id="glossary"><div class="kicker">${glyph("book")} Dictionary</div><h2>Words we use in class</h2>
 <input type="search" id="glossary-search" aria-label="Search the glossary" placeholder="CRUD, etiqueta, variable...">
 <p role="status"></p>
 ${glossary.map(([topic, terms], i) => `<details ${i ? "" : "open"}><summary>${tr(topic)} <span lang="es">${topic[1]}</span></summary><dl>${terms.map(([term, en, es]) => `<div><dt>${escapeText(term)}</dt>${lang === "es" ? "" : `<dd>${escapeText(en)}</dd>`}<dd lang="es">${escapeText(es)}</dd></div>`).join("")}</dl></details>`).join("")}</section>`,
  );
  const section = $("#glossary");
  const plain = (text) =>
    text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  $("#glossary-search").oninput = (event) => {
    const query = plain(event.target.value.trim());
    let found = 0;
    section.querySelectorAll("details").forEach((group, i) => {
      const inTopic = plain(group.firstChild.textContent).includes(query);
      let shown = 0;
      group.querySelectorAll("dl > div").forEach((row) => {
        row.hidden = !inTopic && !plain(row.textContent).includes(query);
        if (!row.hidden) shown++;
      });
      group.hidden = !shown;
      group.open = query ? shown > 0 : i === 0;
      found += shown;
    });
    section.querySelector("[role=status]").textContent = query
      ? found
        ? `${found} ${found === 1 ? "word" : "words"} found`
        : "No words found. Try another one."
      : "";
  };
}
