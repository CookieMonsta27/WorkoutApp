import { EQUIPMENT, REGIONS, TIMES } from "./config.js";

export function isOn(value) {
  return value === true || value === 1 || value === "1" || value === "true";
}

/** Normalisiert gespeicherte, Formular- und URL-Einstellungen. */
export function normalizeSettings(input = {}) {
  const source = input && typeof input === "object" ? input : {};
  const equipment = Array.isArray(source.equipment)
    ? source.equipment.filter((item) => EQUIPMENT.includes(item))
    : [];
  const regions = Array.isArray(source.regions)
    ? source.regions.filter((item) => REGIONS.includes(item))
    : [...REGIONS];
  const time = TIMES.includes(Number(source.time)) ? Number(source.time) : 45;

  return {
    equipment: [...new Set(equipment)],
    regions: [...new Set(regions)],
    time,
    duo: isOn(source.duo),
    skillEnabled: isOn(source.skillEnabled),
    skill: typeof source.skill === "string" ? source.skill : "",
    seed: source.seed === undefined || source.seed === null ? "" : String(source.seed),
  };
}

/** Reproduzierbarer PRNG: gleicher Seed erzeugt denselben Plan. */
export function createRandom(seed) {
  let hash = 2166136261;
  for (const character of String(seed)) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  let value = hash >>> 0;

  return function random() {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let result = Math.imul(value ^ (value >>> 15), 1 | value);
    result = (result + Math.imul(result ^ (result >>> 7), 61 | result)) ^ result;
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(items, random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

export function getSkillDuration(skill) {
  if (!skill || !Array.isArray(skill.steps)) return 0;
  return skill.steps.reduce((total, step) => total + (Number(step.min) || 0), 0);
}

export function getAvailableSkills(skills, equipment) {
  const availableEquipment = equipment instanceof Set ? equipment : new Set(equipment || []);
  return (Array.isArray(skills) ? skills : []).filter((skill) =>
    (skill.equipment || []).every((item) => availableEquipment.has(item)),
  );
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
