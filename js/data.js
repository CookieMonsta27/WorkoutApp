async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}

/** Lädt den Index und anschließend die einzelnen Regionsdateien. */
export async function loadExercises() {
  const index = await fetchJson("exercises.json");
  if (!index || !Array.isArray(index.files)) {
    throw new Error("exercises.json enthält keinen gültigen Dateindex.");
  }

  const groups = await Promise.all(index.files.map((file) => fetchJson(file)));
  if (groups.some((group) => !Array.isArray(group))) {
    throw new Error("Eine Übungsdatei enthält kein gültiges Array.");
  }
  return groups.flat();
}

export function loadSkills() {
  return fetchJson("skills.json");
}
