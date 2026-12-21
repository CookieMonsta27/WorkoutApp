import { escapeHtml } from "./utils.js";

function renderImage(image, className, alt) {
  if (!image) return "";
  return `<img class="${className}" src="${escapeHtml(image)}" alt="${escapeHtml(alt)}" loading="lazy" />`;
}

export function renderPlanError(message) {
  return `<p class="error-message" role="alert">${escapeHtml(message)}</p>`;
}

function renderExercise(exercise, headingTag, duoMode) {
  const sets = Math.max(0, Number(exercise.sets) || 0);
  const setChecks = Array.from({ length: sets }, (_, index) => `
    <label>
      <input type="checkbox" />
      <span>Satz ${index + 1}</span>
    </label>
  `).join("");
  const rest = exercise.type === "compound" ? "90–120 Sek." : "45–60 Sek.";

  return `
    <article class="exercise-card">
      <div class="exercise-topline">
        <${headingTag}>${escapeHtml(exercise.name)}</${headingTag}>
        <span class="type-badge">${exercise.type === "compound" ? "Grundübung" : "Isolation"}</span>
      </div>
      <p class="exercise-meta"><strong>${sets} × ${escapeHtml(exercise.reps)}</strong></p>
      ${renderImage(exercise.image, "exercise-image", exercise.name)}
      <div class="set-checks" aria-label="Sätze abhaken">${setChecks}</div>
      ${duoMode ? "" : `<p class="rest-note">Pause: ${rest}</p>`}
      <details>
        <summary>Anleitung</summary>
        <p>${escapeHtml(exercise.description)}</p>
      </details>
    </article>
  `;
}

function renderPair(pair) {
  const names = pair.exercises.map((exercise) => exercise.name).join(" / ");
  return `
    <section class="pair">
      <h4>Paar ${pair.number}: ${escapeHtml(names)}</h4>
      <div class="pair-grid">
        ${pair.exercises.map((exercise) => renderExercise(exercise, "h5", true)).join("")}
      </div>
      <p class="partner-note">A trainiert, B pausiert – dann tauschen.</p>
    </section>
  `;
}

function renderSkill(skill, skillTime) {
  const steps = skill.steps.map((step) => `
    <li>
      <div class="skill-step-heading">
        <h4>${escapeHtml(step.text)}</h4>
        <span>${escapeHtml(step.min)} Min.</span>
      </div>
      ${renderImage(step.image, "skill-image", step.text)}
      <details>
        <summary>Anleitung</summary>
        <p>${escapeHtml(step.description)}</p>
      </details>
    </li>
  `).join("");

  return `
    <section class="plan-block skill-block">
      <h3>Skill-Training: ${escapeHtml(skill.name)} <span>${skillTime} Min.</span></h3>
      <p class="skill-intro">${escapeHtml(skill.description)}</p>
      ${renderImage(skill.image, "skill-image", skill.name)}
      <ol class="skill-steps">${steps}</ol>
    </section>
  `;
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

/** Erzeugt das Plan-HTML ohne direkten DOM-Zugriff. */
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
