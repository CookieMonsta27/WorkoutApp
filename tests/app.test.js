import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DEFAULT_SETTINGS, EQUIPMENT, REGIONS } from "../js/config.js";
import { createRandom, getAvailableSkills } from "../js/utils.js";
import { generatePlan } from "../js/generator.js";
import { createShareUrl } from "../js/share.js";

const exercises = JSON.parse(readFileSync(new URL("../exercises.json", import.meta.url), "utf8"));
const skills = JSON.parse(readFileSync(new URL("../skills.json", import.meta.url), "utf8"));
const allEquipment = [...EQUIPMENT];

function settings(overrides = {}) {
  return { ...DEFAULT_SETTINGS, ...overrides };
}

function plan(overrides = {}, seed = "test-seed") {
  return generatePlan(exercises, skills, settings(overrides), createRandom(seed));
}

test("Körpergewicht und eine Region füllen einen Plan", () => {
  const result = plan({ equipment: [], regions: ["brust"], time: 30 });
  assert.ok(result.exercises.length > 0);
  assert.ok(result.exercises.every((exercise) => exercise.region === "brust"));
  assert.ok(result.exercises.every((exercise) => exercise.equipment.length === 0));
  assert.equal(new Set(result.exercises.map((exercise) => exercise.id)).size, result.exercises.length);
});

test("Alle Geräte und Regionen erzeugen keine Duplikate und Grundübungen zuerst", () => {
  const result = plan({ equipment: allEquipment, regions: [...REGIONS], time: 75 });
  assert.equal(result.error, "");
  assert.equal(new Set(result.exercises.map((exercise) => exercise.id)).size, result.exercises.length);
  const firstIsolation = result.exercises.findIndex((exercise) => exercise.type !== "compound");
  if (firstIsolation !== -1) {
    assert.ok(result.exercises.slice(0, firstIsolation).every((exercise) => exercise.type === "compound"));
    assert.ok(result.exercises.slice(firstIsolation).every((exercise) => exercise.type !== "compound"));
  }
});

test("Skillzeit verkürzt den Hauptteil bei gleichbleibender Gesamtdauer", () => {
  const withoutSkill = plan({ equipment: allEquipment, time: 60, skillEnabled: false });
  const withSkill = plan({ equipment: allEquipment, time: 60, skillEnabled: true, skill: "handstand" });
  assert.equal(withSkill.totalTime, 60);
  assert.equal(withSkill.skillTime, 13);
  assert.equal(withSkill.mainTime, withoutSkill.mainTime - 13);
  assert.ok(withSkill.exercises.length < withoutSkill.exercises.length);
  assert.equal(withSkill.skill.id, "handstand");
});

test("Skills mit Equipment werden nur bei vorhandenem Equipment angeboten", () => {
  assert.ok(!getAvailableSkills(skills, []).some((skill) => skill.id === "muscle-up"));
  assert.ok(getAvailableSkills(skills, ["klimmzugstange"]).some((skill) => skill.id === "muscle-up"));
});

test("Partnermodus erstellt vollständige Übungspaare", () => {
  const result = plan({ equipment: allEquipment, time: 60, duo: true });
  assert.ok(result.pairs.length > 0);
  assert.ok(result.pairs.every((pair) => pair.exercises.length === 2));
});

test("Gleicher Seed erzeugt denselben Plan", () => {
  const input = settings({ equipment: allEquipment, time: 60, seed: "123" });
  const first = generatePlan(exercises, skills, input, createRandom("123"));
  const second = generatePlan(exercises, skills, input, createRandom("123"));
  assert.deepEqual(first.exercises.map((exercise) => exercise.id), second.exercises.map((exercise) => exercise.id));
});

test("Teillinks enthalten auch leere Equipment- und Skill-Auswahlen", () => {
  const url = new URL(createShareUrl("https://example.github.io/workout-app/", settings({
    equipment: [], regions: ["brust"], time: 30, skillEnabled: false, seed: "123",
  })));
  assert.equal(url.searchParams.get("eq"), "");
  assert.equal(url.searchParams.get("reg"), "brust");
  assert.equal(url.searchParams.get("t"), "30");
  assert.equal(url.searchParams.get("duo"), "0");
  assert.equal(url.searchParams.get("skill"), "");
  assert.equal(url.searchParams.get("seed"), "123");
});

test("Ohne Region wird ein verständlicher Fehler zurückgegeben", () => {
  const result = plan({ regions: [] });
  assert.match(result.error, /mindestens eine Körperregion/);
});
