import { createRandom, getSkillDuration, normalizeSettings, shuffle } from "./utils.js";

function createRegionQueues(exercises, regions, random) {
  const queues = new Map();
  regions.forEach((region) => {
    const regionExercises = exercises.filter((exercise) => exercise.region === region);
    queues.set(region, [
      ...shuffle(regionExercises.filter((exercise) => exercise.type === "compound"), random),
      ...shuffle(regionExercises.filter((exercise) => exercise.type !== "compound"), random),
    ]);
  });
  return queues;
}

function createBodyweightQueues(exercises, regions, random) {
  const queues = new Map();
  regions.forEach((region) => {
    queues.set(
      region,
      shuffle(
        exercises.filter(
          (exercise) => exercise.region === region && (exercise.equipment || []).length === 0,
        ),
        random,
      ),
    );
  });
  return queues;
}

/** Erstellt einen Plan vollständig im Speicher. */
export function generatePlan(exercises, skills, input, random) {
  const settings = normalizeSettings(input);
  const exerciseData = Array.isArray(exercises) ? exercises : [];
  const skillData = Array.isArray(skills) ? skills : [];
  const rng = typeof random === "function" ? random : createRandom(settings.seed || "workout");
  const equipment = new Set(settings.equipment);
  const skill = settings.skillEnabled
    ? skillData.find(
        (item) =>
          item.id === settings.skill &&
          (item.equipment || []).every((required) => equipment.has(required)),
      ) || null
    : null;
  const skillTime = getSkillDuration(skill);
  const mainTime = Math.max(0, settings.time - 5 - skillTime);
  let count = Math.max(1, Math.floor(mainTime / 7));

  // Im Partnermodus werden gerade Anzahlen für vollständige Paare verwendet.
  if (settings.duo) count = Math.max(2, count - (count % 2));

  const base = {
    settings,
    skill,
    skillTime,
    mainTime,
    totalTime: settings.time,
    exercises: [],
    pairs: [],
    notice: "",
    error: "",
  };

  if (!settings.regions.length) {
    return { ...base, error: "Bitte wähle mindestens eine Körperregion aus." };
  }

  const eligible = exerciseData.filter(
    (exercise) =>
      settings.regions.includes(exercise.region) &&
      (exercise.equipment || []).every((required) => equipment.has(required)),
  );
  if (!eligible.length) {
    return {
      ...base,
      error: "Für diese Auswahl sind keine Übungen verfügbar. Wähle mehr Equipment oder Regionen.",
    };
  }

  const selected = [];
  const used = new Set();

  function takeRoundRobin(target, sourceQueues) {
    let madeProgress = true;
    while (selected.length < target && madeProgress) {
      madeProgress = false;
      for (const region of settings.regions) {
        const queue = sourceQueues.get(region) || [];
        while (queue.length && used.has(queue[0].id)) queue.shift();
        if (!queue.length) continue;

        const candidate = queue.shift();
        if (!used.has(candidate.id)) {
          selected.push(candidate);
          used.add(candidate.id);
          madeProgress = true;
        }
        if (selected.length >= target) break;
      }
    }
  }

  // Reihum über die Regionen; innerhalb jeder Region Compound vor Isolation.
  takeRoundRobin(count, createRegionQueues(eligible, settings.regions, rng));

  const notices = [];
  if (selected.length < count) {
    const beforeFallback = selected.length;
    takeRoundRobin(count, createBodyweightQueues(exerciseData, settings.regions, rng));
    if (selected.length > beforeFallback) {
      notices.push("Der Plan wurde mit Körpergewichtsübungen der gewählten Regionen aufgefüllt.");
    }
  }

  if (selected.length < count) {
    notices.push(
      `Es waren nur ${selected.length} von ${count} geplanten Übungen verfügbar. Der Plan enthält alle passenden Übungen.`,
    );
  }
  if (!selected.length) {
    return { ...base, error: "Für diese Auswahl sind keine Übungen verfügbar." };
  }

  // Stabile Sortierung: Grundübungen zuerst, Isolation danach.
  const ordered = selected
    .map((exercise, index) => ({ exercise, index }))
    .sort((a, b) => {
      const typeDifference = Number(a.exercise.type !== "compound") - Number(b.exercise.type !== "compound");
      return typeDifference || a.index - b.index;
    })
    .map((item) => item.exercise);

  const pairs = [];
  for (let index = 0; index < ordered.length; index += 2) {
    pairs.push({
      number: pairs.length + 1,
      exercises: ordered.slice(index, index + 2),
    });
  }

  return {
    ...base,
    exercises: ordered,
    pairs,
    notice: notices.join(" "),
  };
}
