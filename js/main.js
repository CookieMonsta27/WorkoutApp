import { generatePlan } from "./generator.js";
import { createRandom } from "./utils.js";
import { createShareUrl, hasShareParams, settingsFromUrl } from "./share.js";
import { renderPlan, renderPlanError } from "./render.js";
import { loadSettings, saveSettings } from "./storage.js";
import { loadExercises, loadSkills } from "./data.js";
import {
  queryFormAll,
  readForm,
  renderSkillOptions,
  setFormSettings,
  syncRegionAll,
} from "./form.js";
import { setupServiceWorker } from "./service-worker.js";
import { setupTabs } from "./tabs.js";

const state = {
  exercises: [],
  skills: [],
  settings: null,
  plan: null,
};
const dom = {};

function clearFormError() {
  if (dom.formError) dom.formError.hidden = true;
}

function showFormError(message) {
  if (!dom.formError) return;
  dom.formError.textContent = message;
  dom.formError.hidden = false;
  dom.activateTab("create", { scroll: true });
}

function displayPlan(plan) {
  dom.planSection.hidden = false;
  dom.emptyState.hidden = true;
  dom.planContent.innerHTML = renderPlan(plan);
  dom.activateTab("plan", { focus: true, scroll: true });
}

function showPlanError(message) {
  state.plan = null;
  dom.planSection.hidden = false;
  dom.emptyState.hidden = true;
  dom.planContent.innerHTML = renderPlanError(message);
  dom.activateTab("plan", { focus: true, scroll: true });
}

function updateUrl(settings) {
  try {
    const url = createShareUrl(window.location.href, settings);
    window.history.replaceState({}, "", url);
  } catch (error) {
    // Auf manchen file://-Systemen ist replaceState nicht erlaubt.
  }
}

function generateFromForm(newSeed = false) {
  if (!state.exercises.length || !state.skills.length) return;
  const settings = readForm(dom, state);
  clearFormError();

  if (!settings.regions.length) {
    showFormError("Bitte wähle mindestens eine Körperregion aus.");
    return;
  }
  if (settings.skillEnabled && !settings.skill) {
    showFormError("Bitte wähle einen Skill aus oder deaktiviere das Skill-Training.");
    return;
  }
  if (newSeed || !settings.seed) {
    settings.seed = String(Math.floor(Math.random() * 1000000000));
  }

  const plan = generatePlan(state.exercises, state.skills, settings, createRandom(settings.seed));
  if (plan.error) {
    showPlanError(plan.error);
    return;
  }

  state.settings = settings;
  state.plan = plan;
  setFormSettings(dom, state, settings);
  saveSettings(settings);
  displayPlan(plan);
  updateUrl(settings);
}

async function shareCurrentPlan() {
  if (!state.plan) generateFromForm();
  if (!state.plan || state.plan.error) return;

  const url = createShareUrl(window.location.href, state.plan.settings);
  const shareData = {
    title: "Mein Workout-Plan",
    text: "Schau dir meinen Trainingsplan an.",
    url,
  };

  try {
    if (navigator.share) {
      await navigator.share(shareData);
    } else if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(url);
    } else {
      window.prompt("Link zum Kopieren:", url);
    }
  } catch (error) {
    if (error.name !== "AbortError") window.prompt("Link zum Kopieren:", url);
  }
}

async function loadData() {
  try {
    const [exercises, skills] = await Promise.all([
      loadExercises(),
      loadSkills(),
    ]);
    state.exercises = exercises;
    state.skills = skills;

    const params = new URLSearchParams(window.location.search);
    const initialSettings = settingsFromUrl(params, loadSettings());
    state.settings = initialSettings;
    setFormSettings(dom, state, initialSettings);
    saveSettings(initialSettings);
    if (hasShareParams(params)) generateFromForm();
  } catch (error) {
    showPlanError("Die Übungsdaten konnten nicht geladen werden. Starte die App über einen lokalen Webserver oder GitHub Pages.");
  }
}

function bindEvents() {
  dom.form.addEventListener("submit", (event) => {
    event.preventDefault();
    generateFromForm();
  });

  dom.form.addEventListener("change", (event) => {
    clearFormError();
    if (event.target.id === "region-all") {
      queryFormAll(dom, 'input[name="region"]').forEach((input) => {
        input.checked = event.target.checked;
      });
    } else if (event.target.name === "region") {
      syncRegionAll(dom);
    }

    renderSkillOptions(dom, state, dom.skill.value);
    const settings = readForm(dom, state);
    // Der Seed gehört zum aktuellen Plan, nicht zu einer ungesendeten Formularänderung.
    settings.seed = state.plan ? state.plan.settings.seed : settings.seed;
    state.settings = settings;
    saveSettings(settings);
  });

  dom.newPlanButton.addEventListener("click", () => generateFromForm(true));
  dom.sharePlanButton.addEventListener("click", shareCurrentPlan);
  dom.updateButton.addEventListener("click", () => {
    if (dom.waitingWorker) dom.waitingWorker.postMessage({ type: "SKIP_WAITING" });
  });
}

export function init() {
  dom.form = document.getElementById("workout-form");
  if (!dom.form) return;
  dom.createPanel = document.getElementById("create-panel");
  dom.planPanel = document.getElementById("plan-panel");
  dom.createTab = document.getElementById("create-tab");
  dom.planTab = document.getElementById("plan-tab");
  dom.tabList = document.getElementById("app-tablist");
  dom.formError = document.getElementById("form-error");
  dom.planSection = document.getElementById("plan-section");
  dom.planContent = document.getElementById("plan-content");
  dom.emptyState = document.getElementById("empty-state");
  dom.regionAll = document.getElementById("region-all");
  dom.skill = document.getElementById("skill");
  dom.skillEnabled = dom.form.querySelector('input[name="skillEnabled"]');
  dom.duo = dom.form.querySelector('input[name="duo"]');
  dom.newPlanButton = document.getElementById("new-plan-button");
  dom.sharePlanButton = document.getElementById("share-plan-button");
  dom.updateBanner = document.getElementById("update-banner");
  dom.updateButton = document.getElementById("update-button");
  dom.waitingWorker = null;
  dom.activateTab = setupTabs(dom);

  bindEvents();
  setupServiceWorker(dom);
  loadData();
}
