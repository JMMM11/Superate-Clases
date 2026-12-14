import("../assets/not-found.js?v=4d39066cf41e")
  .then(({ mountNotFound }) => mountNotFound(document.querySelector("#error-figure")))
  .catch(() => { document.querySelector("#error-figure").hidden = true; });
