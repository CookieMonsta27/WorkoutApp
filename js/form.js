import { escapeHtml, getAvailableSkills, getSkillDuration, normalizeSettings } from "./utils.js";

export function queryFormAll(dom, selector) {
  return dom.form ? dom.form.querySelectorAll(selector) : [];
}

export function getSelectedEquipment(dom) {
  return [...queryFormAll(dom, 'input[name="equipment"]:checked')].map((input) => input.value);
}

export function renderSkillOptions(dom, state, preferredId = "") {
  if (!dom.skill) return;
  const available = getAvailableSkills(state.skills, getSelectedEquipment(dom));
  const enabled = dom.skillEnabled.checked;

  if (!available.length) {
    dom.skill.innerHTML = '<option value="">Kein Skill verfügbar</option>';
    dom.skill.disabled = true;
    return;
  }

  dom.skill.innerHTML = available
    .map((skill) => `<option value="${escapeHtml(skill.id)}">${escapeHtml(skill.name)} (${getSkillDuration(skill)} Min.)</option>`)
    .join("");
  const selected = available.some((skill) => skill.id === preferredId) ? preferredId : available[0].id;
  dom.skill.value = selected;
  dom.skill.disabled = !enabled;
}

export function syncRegionAll(dom) {
  const regions = [...queryFormAll(dom, 'input[name="region"]')];
  if (dom.regionAll) {
    dom.regionAll.checked = regions.length > 0 && regions.every((input) => input.checked);
  }
}

export function readForm(dom, state) {
  const time = dom.form.querySelector('input[name="time"]:checked');
  return normalizeSettings({
    equipment: getSelectedEquipment(dom),
    regions: [...queryFormAll(dom, 'input[name="region"]:checked')].map((input) => input.value),
    time: time ? time.value : 45,
    duo: dom.duo.checked,
    skillEnabled: dom.skillEnabled.checked,
    skill: dom.skill.value,
    seed: state.plan ? state.plan.settings.seed : (state.settings ? state.settings.seed : ""),
  });
}

export function setFormSettings(dom, state, settings) {
  queryFormAll(dom, 'input[name="equipment"]').forEach((input) => {
    input.checked = settings.equipment.includes(input.value);
  });
  queryFormAll(dom, 'input[name="region"]').forEach((input) => {
    input.checked = settings.regions.includes(input.value);
  });

  const time = dom.form.querySelector(`input[name="time"][value="${settings.time}"]`);
  if (time) time.checked = true;
  dom.duo.checked = settings.duo;
  dom.skillEnabled.checked = settings.skillEnabled;
  syncRegionAll(dom);
  renderSkillOptions(dom, state, settings.skill);
}
