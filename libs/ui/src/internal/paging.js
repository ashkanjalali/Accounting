export function positive(value, fallback = 1) {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n > 0 ? n : fallback;
}
export function pageNumber(value, pages) {
  return Math.min(positive(value), positive(pages));
}
