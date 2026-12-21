import { EQUIPMENT, REGIONS, TIMES } from "./config.js";
import { normalizeSettings } from "./utils.js";

/** Baut einen vollständigen Link, auch mit leerem Equipment. */
export function createShareUrl(baseUrl, input) {
  const settings = normalizeSettings(input);
  const url = new URL(baseUrl);
  url.search = "";
  url.hash = "";
  url.searchParams.set("eq", settings.equipment.join(","));
  url.searchParams.set("reg", settings.regions.join(","));
  url.searchParams.set("t", String(settings.time));
  url.searchParams.set("duo", settings.duo ? "1" : "0");
  url.searchParams.set("skill", settings.skillEnabled ? settings.skill : "");
  url.searchParams.set("seed", settings.seed);
  return url.toString();
}

export function settingsFromUrl(params, base) {
  const settings = normalizeSettings(base);
  if (params.has("eq")) {
    settings.equipment = (params.get("eq") || "").split(",").filter((item) => EQUIPMENT.includes(item));
  }
  if (params.has("reg")) {
    settings.regions = (params.get("reg") || "").split(",").filter((item) => REGIONS.includes(item));
  }
  if (params.has("t") && TIMES.includes(Number(params.get("t")))) {
    settings.time = Number(params.get("t"));
  }
  if (params.has("duo")) settings.duo = params.get("duo") === "1";
  if (params.has("skill")) {
    settings.skill = params.get("skill") || "";
    settings.skillEnabled = Boolean(settings.skill);
  }
  if (params.has("seed")) settings.seed = params.get("seed") || "";
  return normalizeSettings(settings);
}

export function hasShareParams(params) {
  return ["eq", "reg", "t", "duo", "skill", "seed"].some((key) => params.has(key));
}
