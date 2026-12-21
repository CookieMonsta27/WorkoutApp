const COMPONENTS = [
  { rootId: "update-banner-root", file: "update-banner.html" },
  { rootId: "app-header-root", file: "app-header.html" },
  { rootId: "intro-root", file: "intro.html" },
  { rootId: "tabs-root", file: "tabs.html" },
  { rootId: "workout-form-root", file: "workout-form.html" },
  { rootId: "empty-state-root", file: "empty-state.html" },
  { rootId: "plan-root", file: "plan.html" },
  { rootId: "app-footer-root", file: "app-footer.html" },
];

async function mountComponent({ rootId, file }) {
  const root = document.getElementById(rootId);
  if (!root) throw new Error(`Component-Root ${rootId} fehlt.`);

  const response = await fetch(new URL(`../components/${file}`, import.meta.url));
  if (!response.ok) throw new Error(`Component ${file}: HTTP ${response.status}`);
  root.innerHTML = await response.text();
}

/** Lädt alle statischen HTML-Bausteine, bevor die App initialisiert wird. */
export async function mountComponents() {
  await Promise.all(COMPONENTS.map(mountComponent));
}
