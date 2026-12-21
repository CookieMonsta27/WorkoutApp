import { escapeHtml } from "./utils.js";
import { renderExercise, renderPair } from "./components/exercise.js";
import { renderSkill } from "./components/skill.js";

export function renderPlanError(message) {
  return `<p class="error-message" role="alert">${escapeHtml(message)}</p>`;
}

function renderWarmup() {
  return `
    <section class="plan-block warmup-block">
      <h3>Aufwärmen <span>5 Min.</span></h3>
      <ol class="warmup-list">
        <li>2 Min. leichtes Cardio oder zügiges Gehen</li>
        <li>1 Min. Schulter- und Hüftmobilisation</li>
        <li>1 Min. leichte Körpergewichts-Aktivierung</li>
        <li>1 Min. Atemruhe und fokussieren</li>
      </ol>
    </section>
  `;
}

/** Komponiert die Plan-Ansicht aus den einzelnen Rendering-Bausteinen. */
export function renderPlan(plan) {
  if (plan.error) return renderPlanError(plan.error);

  const settings = plan.settings;
  const mode = settings.duo ? "Zu zweit" : "Einzelmodus";
  const skillLabel = plan.skill ? ` · ${plan.skill.name}` : "";
  const mainContent = settings.duo
    ? `<div class="pair-list">${plan.pairs.map(renderPair).join("")}</div>`
    : `<div class="exercise-list">${plan.exercises.map((exercise) => renderExercise(exercise, "h4", false)).join("")}</div>`;

  return `
    <div class="plan-overview">
      <h2>${plan.skill ? `Dein Plan mit ${escapeHtml(plan.skill.name)}` : "Dein Trainingsplan"}</h2>
      <p>${settings.time} Min. · ${mode}${escapeHtml(skillLabel)}</p>
    </div>

    ${renderWarmup()}

    <section class="plan-block main-block">
      <h3>Hauptteil <span>${plan.mainTime} Min. · ${plan.exercises.length} Übungen</span></h3>
      ${plan.notice ? `<p class="notice">${escapeHtml(plan.notice)}</p>` : ""}
      ${mainContent}
    </section>

    ${plan.skill ? renderSkill(plan.skill, plan.skillTime) : ""}
  `;
}
