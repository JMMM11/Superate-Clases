if (page === "index") {
  $("#label").textContent = "Student portal";
  $("#invitation").textContent = "Step inside your learning space.";
  let timer;
  function schedule() {
    clearTimeout(timer);
    if (!document.hidden)
      timer = setTimeout(enter, reduced.matches ? 450 : 1350);
  }
  document.addEventListener("visibilitychange", schedule);
  window.addEventListener("pagehide", () => clearTimeout(timer));
  window.addEventListener("pageshow", schedule);
  function enter() {
    clearTimeout(timer);
    if (main.classList.contains("entering")) return;
    const photo = $(".campus");
    const rect = photo.getBoundingClientRect();
    const x = rect.left + photo.offsetWidth * 0.698;
    const y = rect.top + photo.offsetHeight * 0.82;
    photo.style.transformOrigin = `${x - rect.left}px ${y - rect.top}px`;
    photo.style.setProperty("--x", innerWidth / 2 - x + "px");
    photo.style.setProperty("--y", innerHeight / 2 - y + "px");
    main.classList.add("entering");
    setTimeout(() => location.replace(siteURL("pages/home.html")), reduced.matches ? 0 : 850);
  }
  window.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey && e.deltaY > 20 && main.scrollHeight <= innerHeight)
        enter();
    },
    { passive: true },
  );
  let start;
  main.addEventListener("touchstart", (e) => (start = e.touches[0].clientY), {
    passive: true,
  });
  main.addEventListener(
    "touchend",
    (e) => {
      if (
        start - e.changedTouches[0].clientY > 75 &&
        main.scrollHeight <= innerHeight
      )
        enter();
    },
    { passive: true },
  );
  window.addEventListener("pageshow", () => main.classList.remove("entering"));
}
function mountHome() {
  const video = $("video");
  video.setAttribute("aria-label", "Simulated day at the ¡Supérate! campus");
  function resumeVideo() {
    if (video.isConnected && !document.hidden && !video.error && video.paused)
      video.play().catch(() => {
        /* El navegador puede restringir la reproducción automática. */
      });
  }
  document.addEventListener("visibilitychange", resumeVideo);
  window.addEventListener("pageshow", resumeVideo);
  $("#copy").innerHTML =
    `<div class="kicker">${glyph("code")} Student campus</div>
 <h1 aria-label="Supérate Classes" translate="no"><span aria-hidden="true">Supérate </span><em aria-hidden="true">Classes</em></h1>`;
  typeHeadlines($("#copy h1"));
  const track = $(".tech-track");
  const repeat = track.cloneNode(true);
  repeat.setAttribute("aria-hidden", "true");
  track.after(repeat);
  const statement = $(".statement p");
  statement.innerHTML =
    tr([
      "At ¡Supérate!, we turn <em>questions</em> into code and code into <em>projects</em> for our community.",
      "En ¡Supérate!, convertimos <em>preguntas</em> en código y el código en <em>proyectos</em> para nuestra comunidad.",
    ]);
  reveal(statement);
}

function typeHeadlines(title) {
  const phrases = [
    ["Supérate ", "Classes"],
    tr([["Think, plan, ", "code"], ["Piensa, planea, ", "programa"]]),
    tr([["Imagine it, ", "build it"], ["Imagínalo, ", "constrúyelo"]]),
    tr([["Build, test, ", "repeat"], ["Crea, prueba, ", "repite"]]),
  ];
  const [lead, accent] = title.children;
  let index = 0, count = phrases[0].join("").length, deleting = true;
  let timer, visible = true;
  function tick() {
    const [start, end] = phrases[index];
    count += deleting ? -1 : 1;
    lead.textContent = start.slice(0, count);
    accent.textContent = end.slice(0, Math.max(0, count - start.length));
    if (!count) {
      index = (index + 1) % phrases.length;
      deleting = false;
    } else if (count === start.length + end.length) {
      deleting = true;
    }
    const complete = count === start.length + end.length;
    const delay = complete ? 2800 : count === 0 ? 180 : deleting ? 42 : 82;
    timer = setTimeout(tick, delay);
  }
  function sync() {
    clearTimeout(timer);
    if (reduced.matches || !visible || document.hidden) {
      index = 0;
      [lead.textContent, accent.textContent] = phrases[0];
      count = lead.textContent.length + accent.textContent.length;
      deleting = true;
    } else timer = setTimeout(tick, 3200);
  }
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(title);
  }
  sync();
}

function reveal(p) {
  if (!("IntersectionObserver" in window) || !("ResizeObserver" in window))
    return;
  const original = p.innerHTML;
  const motion = reduced;
  let done = false,
    frame,
    observer;
  function split() {
    observer?.disconnect();
    cancelAnimationFrame(frame);
    p.innerHTML = original;
    if (done || motion.matches) {
      done = true;
      return;
    }
    const words = [];
    for (const node of [...p.childNodes]) {
      for (const word of node.textContent.trim().split(/\s+/)) {
        if (!word) continue;
        const item = document.createElement(
          node.nodeType === 1 ? "em" : "span",
        );
        item.textContent = word;
        words.push(item);
      }
    }
    p.replaceChildren();
    for (const word of words) p.append(word, " ");
    const lines = [];
    let last = -Infinity;
    for (const word of words) {
      const top = word.getBoundingClientRect().top;
      if (top > last + 8) {
        lines.push([]);
        last = top;
      }
      lines.at(-1).push(word);
    }
    const blocks = lines.map((words) => {
      const line = document.createElement("span");
      line.className = "line";
      for (const word of words) line.append(word, " ");
      const bar = document.createElement("i");
      bar.setAttribute("aria-hidden", "true");
      line.append(bar);
      return line;
    });
    p.replaceChildren(...blocks);
    const left = p.dataset.direction === "left";
    const clamp = (x) => Math.min(1, Math.max(0, x));
    function draw(ms) {
      blocks.forEach((line, i) => {
        const a = 100 * (1 - clamp((ms - i * 150) / 600)) ** 3;
        const b = clamp((ms - i * 150 - 300) / 600);
        line.style.clipPath = left
          ? `inset(0 0 0 ${a}%)`
          : `inset(0 ${a}% 0 0)`;
        line.lastChild.style.transform = `scaleX(${b < 0.5 ? 1 - 4 * b ** 3 : 4 * (1 - b) ** 3})`;
      });
    }
    draw(0);
    observer?.disconnect();
    observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now) => {
          draw(now - start);
          if (now - start < 900 + (blocks.length - 1) * 150)
            frame = requestAnimationFrame(tick);
          else {
            done = true;
            p.innerHTML = original;
          }
        };
        frame = requestAnimationFrame(tick);
      },
      { rootMargin: `0px 0px -${innerHeight * 0.1}px` },
    );
    observer.observe(p);
  }
  let width;
  const resize = new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === width) return;
    width = entry.contentRect.width;
    split();
  });
  resize.observe(p.parentElement);
  document.fonts.ready.then(split);
  motion.addEventListener("change", split);
  window.addEventListener(
    "pagehide",
    () => {
      resize.disconnect();
      observer?.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", split);
      p.innerHTML = original;
    },
    { once: true },
  );
}

function mountAbout() {
  main.innerHTML =
    intro(
      "Supérate Classes",
      "A shared space for <span>curious minds.</span>",
      "This learning hub supports students of ¡Supérate! Fundación Alberto Motta in Panama. Alongside English, leadership and academic skills, students practice technology as they prepare for university and work.",
    ) +
    `<div class="about-hero"><div class="class-photo"><img loading="lazy" decoding="async" alt="¡Supérate! Fundación Alberto Motta logo on the stone wall of the center" width="933" height="1400" src="assets/photo-superate-sign.webp"></div><figure class="hero-quote"><blockquote><p>“The most damaging phrase in the language is: ‘We’ve always done it this way.’”</p></blockquote><figcaption>Grace Hopper, computer programming pioneer. <cite>Interview in Information Week, 1987.</cite></figcaption></figure></div><div class="guide">${card("pages/classes.html", "school", pages.classes, "Choose your level. Your teacher opens activities, assessments and announcements as the course progresses.")}
 ${card("pages/resources.html", "book", pages.resources, "Find presentations, mini workshops and resources by topic.")}
 ${card("pages/exit-ticket.html", "chat", pages["exit-ticket"], "Share questions and reflections. Submit assignments on the platform your teacher selects.")}</div>
 <section class="space"><h2>Our learning space</h2><p>Bright hallways, stone walls and classrooms named after pioneers of computing. Every corner is made for studying, talking and trying new ideas.</p>
 <div class="gallery">${[
   ["hallway", "Main hallway of the ¡Supérate! center", 820, 1400],
   ["reading-corner", "Classroom wall with words like imagine, read and friends, next to a reading corner", 1600, 900, "Room to imagine, read and create."],
   ["library", "Library with full bookshelves and a round table", 1600, 900],
   ["world-map", "Computer room with a world map on the wall", 1600, 901],
   ["classroom", "Technology classroom with desks and laptops", 960, 540],
   ["hallway-corner", "Hallway with a painting and student cubbies", 1001, 1200],
   ["main-hallway", "Bright main hallway leading to the main hall", 1600, 900],
   ["values-tree", "Values tree mural: excellence, solidarity, integrity, leadership and self-improvement", 1600, 900],
   ["history-hallway", "Hallway with framed photos of the center's history", 1600, 900],
   ["memorial-wall", "Wall of historic portraits and photos", 1600, 900],
   ["sunshine-mural", "Mural: Wherever you go, no matter what the weather, always bring your own sunshine", 1600, 900],
 ].map(([name, alt, w, h, caption]) => `<figure><img loading="lazy" decoding="async" src="assets/${name === "classroom" ? "classroom-lab" : "photo-" + name}.webp" alt="${alt}" width="${w}" height="${h}">${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`).join("")}</div></section>`;
}

// Una sola actualización por fotograma para todas las escenas visibles.
const scenes = new Map();
let pending = 0;
function requestScene() {
  if (pending) return;
  pending = requestAnimationFrame(() => {
    pending = 0;
    const scale = innerWidth < 768 ? 0.48 : 1;
    for (const [frame, scene] of scenes) {
      if (reduced.matches) {
        scene.media.style.translate = "none";
        scene.media.style.scale = "none";
        continue;
      }
      if (!scene.visible) continue;
      const box = frame.getBoundingClientRect();
      const progress = Math.max(
        -1,
        Math.min(
          1,
          (innerHeight - box.height - 2 * box.top) / (innerHeight + box.height),
        ),
      );
      if (frame.classList.contains("hero")) {
        const depth = Math.max(0, Math.min(1, -box.top / box.height)) * scale;
        scene.media.style.translate = `0 ${depth * box.height * 0.26}px`;
        scene.media.style.scale = String(1 + depth * 0.08);
      } else scene.media.style.translate = "0 " + progress * scale * 6.5 + "%";
    }
  });
}
const visibility =
  "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        for (const entry of entries)
          scenes.get(entry.target).visible = entry.isIntersecting;
        requestScene();
      })
    : null;
function parallax(media, frame) {
  scenes.set(frame, { media, visible: true });
  visibility?.observe(frame);
  requestScene();
}
if (page !== "index") {
  window.addEventListener("scroll", requestScene, { passive: true });
  window.addEventListener("resize", requestScene);
  reduced.addEventListener("change", requestScene);
  mountCampus();
}
function mountCampus() {
  if (page === "home") {
    mountHome();
    parallax($("video"), $(".hero"));
  }
  if (page === "about") {
    mountAbout();
    // La galería HTML queda como respaldo si no hay WebGL2.
    import("./ribbon.js")
      .then(({ mountRibbon }) => {
        const unmount = mountRibbon($(".gallery"));
        window.addEventListener("pagehide", unmount, { once: true });
      })
      .catch(() => {});

  }
}
