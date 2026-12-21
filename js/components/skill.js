import { escapeHtml } from "../utils.js";
import { renderImage } from "./html.js";

export function renderSkill(skill, skillTime) {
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
