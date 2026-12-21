export const REGIONS = Object.freeze([
  "brust",
  "ruecken",
  "schultern",
  "arme",
  "beine",
  "core",
  "ganzkoerper",
]);

export const EQUIPMENT = Object.freeze([
  "rack",
  "langhantel",
  "kurzhanteln",
  "bank",
  "klimmzugstange",
  "kabelzug",
  "dipbarren",
  "kettlebell",
]);

export const TIMES = Object.freeze([30, 45, 60, 75]);
export const STORAGE_KEY = "workout-app-settings-v1";

export const DEFAULT_SETTINGS = Object.freeze({
  equipment: Object.freeze([]),
  regions: REGIONS,
  time: 45,
  duo: false,
  skillEnabled: false,
  skill: "",
  seed: "",
});
