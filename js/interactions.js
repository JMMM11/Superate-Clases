// Mensajes locales junto a cada formulario. No se interrumpe la navegación.
function feedback(form, message, field) {
  const status = form.querySelector(".feedback");
  status.textContent = message;
  status.dataset.kind = field ? "error" : "success";
  if (field) {
    field.setAttribute("aria-invalid", "true");
    field.focus();
    const retry = document.createElement("button");
    retry.type = "button";
    retry.textContent = retryLabel;
    retry.onclick = () => {
      if (field.matches("button")) form.requestSubmit();
      else {
        field.focus();
        field.select?.();
      }
    };
    status.append(retry);
  }
}
function clearFeedback(form) {
  form.querySelector(".feedback").textContent = "";
  form
    .querySelectorAll("[aria-invalid]")
    .forEach((field) => field.removeAttribute("aria-invalid"));
}
function persist(form, key, value) {
  try {
    save(key, value);
    return true;
  } catch {
    feedback(
      form,
      "Couldn't save in this browser. Check available storage and try again.",
      form.querySelector("button[type=submit],button.btn"),
    );
    return false;
  }
}
function prepareForm(form, index) {
  const status = document.createElement("div");
  status.className = "feedback";
  status.id = "feedback-" + index;
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  form.append(status);
  for (const field of form.querySelectorAll("input,textarea")) {
    field.setAttribute("aria-describedby", status.id);
  }
  form.noValidate = true;
  const submit = form.querySelector("button.btn");
  if (!submit) return;
  const original = submit.innerHTML;
  const action = form.onsubmit;
  if (!action) return;
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    form.setAttribute("aria-busy", "true");
    submit.textContent =
      page === "classes"
        ? "Checking…"
        : form.id === "edit"
          ? "Saving…"
          : "Publishing…";
    try {
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
      if (!form.closest("dialog") || form.closest("dialog").open)
        await action.call(form, event);
    } catch {
      feedback(form, "Could not finish. Please try again.", submit);
    } finally {
      submit.disabled = false;
      submit.innerHTML = original;
      form.removeAttribute("aria-busy");
    }
  };

  for (const event of ["input", "reset"])
    form.addEventListener(event, () => clearFeedback(form));
  form.addEventListener(
    "submit",
    (event) => {
      if (submit.disabled) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      clearFeedback(form);
      const field = [...form.elements].find(
        (item) =>
          item.willValidate &&
          (!item.validity.valid || (item.required && !item.value.trim())),
      );
      if (!field) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const label = field.labels?.[0]?.textContent.trim();
      feedback(
        form,
        label
          ? "Please complete the field “" + label + "”."
          : "Complete this field.",
        field,
      );
    },
    true,
  );
}

// Solo anima los elementos iniciales. Al filtrar se conserva el foco.
function revealCards() {
  if (reduced.matches || !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver((entries) => {
    let step = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target;
      observer.unobserve(element);
      if (element.matches(".culture-grid > div")) element.classList.add("draw");
      if (!reduced.matches)
        element.animate(
          [
            { opacity: 0, translate: "0 12px" },
            { opacity: 1, translate: "0 0" },
          ],
          {
            duration: 300,
            delay: Math.min(step++, 4) * 75,
            easing: "ease-out",
            fill: "backwards",
          },
        );
    }
  });
  for (const element of document.querySelectorAll(
    ".card,.class-card,.wall article,#feed article,.culture-grid > div",
  )) {
    observer.observe(element);
  }
}
// Las imágenes diferidas fuera de pantalla no indican una espera activa.
const visibleImages =
  "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries)
          target.classList.toggle("in-view", isIntersecting);
      })
    : null;
function prepareImage(image) {
  function finish() {
    visibleImages?.unobserve(image);
    image.classList.remove("pending", "in-view");
    if (image.naturalWidth) image.classList.add("ready");
  }
  if (image.complete) {
    finish();
    return;
  }
  image.classList.add("pending");
  if (visibleImages) visibleImages.observe(image);
  else image.classList.add("in-view");
  image.addEventListener("load", finish, { once: true });
  image.addEventListener("error", () => {
    if (image.complete) finish();
  });
}
document.addEventListener("DOMContentLoaded", prepareInteractions);
// Las fotos se inclinan hacia el cursor para dar profundidad. Solo con ratón y sin movimiento reducido.
const tiltable =
  ".class-photo, .smart-board, .library-photo, .board-art figure, #error-figure img, .clip img, main.wrap .sessions .session";
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  let tilted = null;
  const settle = () => {
    if (tilted) tilted.style.transform = "";
    tilted = null;
  };
  document.addEventListener("pointermove", (event) => {
    const target = event.target.closest?.(tiltable);
    if (target !== tilted) settle();
    if (!target || reduced.matches) return;
    tilted = target;
    const box = target.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    target.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-3px)`;
  });
  document.documentElement.addEventListener("pointerleave", settle);
}
function prepareInteractions() {
  document.querySelectorAll("form").forEach(prepareForm);
  document
    .querySelectorAll(".art,.class-photo img,.campus")
    .forEach(prepareImage);
  revealCards();
}
if (page === "404") {
  $("#missing-title").textContent = "Wrong classroom.";
  $("#missing-description").textContent =
    "This page is not here. The link may have changed. Choose a section to keep learning.";
  $("#return-home").innerHTML = glyph("back") + "Back to Home";
  $("#return-classes").textContent = "Go to Classes";
  $("#routes").innerHTML = ["resources", "about"].map(link).join("");
}
