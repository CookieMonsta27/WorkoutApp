const TAB_NAMES = ["create", "plan"];

/** Rückgabe des nächsten Tabs für die Tastaturnavigation. */
export function getNextTabIndex(key, currentIndex, tabCount) {
  if (!tabCount) return null;
  if (key === "ArrowRight") return (currentIndex + 1) % tabCount;
  if (key === "ArrowLeft") return (currentIndex - 1 + tabCount) % tabCount;
  if (key === "Home") return 0;
  if (key === "End") return tabCount - 1;
  return null;
}

/** Verdrahtet die Tabs und gibt eine Funktion zum Wechseln der Ansicht zurück. */
export function setupTabs(dom) {
  const tabs = TAB_NAMES.map((name) => dom[`${name}Tab`]);
  const panels = { create: dom.createPanel, plan: dom.planPanel };
  if (tabs.some((tab) => !tab) || !panels.create || !panels.plan) return () => {};

  function activate(name, { focus = false, scroll = false } = {}) {
    if (!TAB_NAMES.includes(name)) return;

    TAB_NAMES.forEach((tabName) => {
      const selected = tabName === name;
      const tab = dom[`${tabName}Tab`];
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[tabName].hidden = !selected;
    });

    if (focus) dom[`${name}Tab`].focus({ preventScroll: true });
    if (scroll && dom.tabList) {
      dom.tabList.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activate(TAB_NAMES[index], { scroll: true }));
    tab.addEventListener("keydown", (event) => {
      const nextIndex = getNextTabIndex(event.key, index, tabs.length);
      if (nextIndex === null) return;
      event.preventDefault();
      activate(TAB_NAMES[nextIndex], { focus: true, scroll: true });
    });
  });

  activate("create");
  return activate;
}
