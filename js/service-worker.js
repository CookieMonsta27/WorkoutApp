export function setupServiceWorker(dom) {
  if (!("serviceWorker" in navigator)) return;
  const isLocalhost = ["localhost", "127.0.0.1"].includes(window.location.hostname);
  if (window.location.protocol !== "https:" && !isLocalhost) return;

  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (dom.waitingWorker && !refreshing) {
      refreshing = true;
      window.location.reload();
    }
  });

  function register() {
    navigator.serviceWorker.register("sw.js").then((registration) => {
      if (registration.waiting) {
        dom.waitingWorker = registration.waiting;
        dom.updateBanner.hidden = false;
      }

      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) {
            dom.waitingWorker = worker;
            dom.updateBanner.hidden = false;
          }
        });
      });
    }).catch(() => {
      // Die App funktioniert auch ohne Service Worker weiter.
    });
  }

  // Durch das asynchrone Laden der Components kann load bereits vorbei sein.
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}
