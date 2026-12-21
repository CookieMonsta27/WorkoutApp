import { init } from "./js/main.js";

// Module werden automatisch verzögert geladen; je nach Ladezeit startet init direkt.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
