if (page === "index") {
  $("#label").textContent = t("Student portal", "Portal estudiantil");
  $("#invitation").textContent = t(
    "Step inside your learning space.",
    "Entra a tu espacio de aprendizaje.",
  );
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
    setTimeout(() => location.replace("home.html"), reduced.matches ? 0 : 850);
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
if (page === "home") {
  const video = $("video");
  if ("IntersectionObserver" in window) {
    const headerTheme = new IntersectionObserver(
      ([entry]) => {
        document.body.classList.toggle("past-hero", !entry.isIntersecting);
      },
      { rootMargin: "-76px 0px 0px" },
    );
    headerTheme.observe($(".hero"));
  }
  video.setAttribute(
    "aria-label",
    t(
      "Simulated day at the ¡Supérate! campus",
      "Recreación de un día en el campus de ¡Supérate!",
    ),
  );
  function resumeVideo() {
    if (!document.hidden && !video.error && video.paused)
      video.play().catch(() => {
        /* El navegador puede restringir la reproducción automática. */
      });
  }
  document.addEventListener("visibilitychange", resumeVideo);
  window.addEventListener("pageshow", resumeVideo);
  $("#copy").innerHTML =
    `<div class="kicker">${glyph("code")} ${t("Student campus", "Campus estudiantil")}</div>
 <h1>Supérate <em>Classes</em></h1>
 <p>${t("Choose your classroom or try a coding exercise.", "Elige tu aula o prueba un ejercicio de programación.")}</p>
 <div class="row">${["Junior", "Freshman"].map((name) => `<a class="btn" href="classes.html?level=${name}">${name}</a>`).join("")}
 <a href="#links">${t("Practice", "Practicar")} ${arrow}</a></div>`;
  const statement = $(".statement p");
  statement.innerHTML = t(
    "At ¡Supérate!, we turn <em>questions</em> into code and code into <em>projects</em> for our community.",
    "En ¡Supérate! convertimos <em>preguntas</em> en código y código en <em>proyectos</em> para nuestra comunidad.",
  );
  reveal(statement);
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

if (page === "about") {
  main.innerHTML =
    intro(
      "Supérate Classes",
      t(
        "A shared space for <span>curious minds.</span>",
        "Un espacio para <span>mentes curiosas.</span>",
      ),
      t(
        "This bilingual hub supports students of ¡Supérate! Fundación Alberto Motta in Panama. Alongside English, leadership and academic skills, students practice technology as they prepare for university and work.",
        "Este portal bilingüe apoya a estudiantes de ¡Supérate! Fundación Alberto Motta en Panamá. Junto con el inglés, el liderazgo y la formación académica, practican tecnología para prepararse para la universidad y el trabajo.",
      ),
    ) +
    `<div class="class-photo"><img loading="lazy" decoding="async" alt="${t("Illustration of students building a website together", "Ilustración de estudiantes creando un sitio web en equipo")}" src="assets/students.webp"></div><div class="guide">${card("classes.html", "school", pages.classes, t("Choose your level. Your teacher opens activities, assessments and announcements as the course progresses.", "Elige tu nivel. El docente habilita actividades, evaluaciones y anuncios durante el curso."))}
 ${card("resources.html", "book", pages.resources, t("Find presentations, mini workshops and resources by topic in English and Spanish.", "Encuentra presentaciones, minitalleres y recursos por tema en inglés y español."))}
 ${card("exit-ticket.html", "chat", pages["exit-ticket"], t("Share questions and reflections. Submit assignments on the platform your teacher selects.", "Comparte preguntas y reflexiones. Entrega tareas en la plataforma que indique tu docente."))}</div>`;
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
      scene.media.style.translate = "0 " + progress * scale * 6.5 + "%";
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
  if (page === "home") parallax($("video"), $(".hero"));
  if (page === "about") parallax($(".class-photo img"), $(".class-photo"));
}
