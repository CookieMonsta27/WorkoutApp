import { escapeHtml } from "../utils.js";
import { renderImage } from "./html.js";

export function renderExercise(exercise, headingTag, duoMode) {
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

export function renderPair(pair) {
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
