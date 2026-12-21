import { init } from "./js/main.js";
import { mountComponents } from "./js/components.js";

async function start() {
  try {
    await mountComponents();
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
      init();
    }
  } catch (error) {
    const errorBox = document.getElementById("app-error");
    if (errorBox) {
      errorBox.hidden = false;
      errorBox.textContent = "Die App-Oberfläche konnte nicht geladen werden. Bitte lade die Seite erneut.";
    }
  }
}

start();
