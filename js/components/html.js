import { escapeHtml } from "../utils.js";

export function renderImage(image, className, alt) {
  if (!image) return "";
  return `<img class="${className}" src="${escapeHtml(image)}" alt="${escapeHtml(alt)}" loading="lazy" />`;
}
