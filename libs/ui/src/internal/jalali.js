const dayMs = 86400000;
const fields = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  timeZone: 'UTC',
});
export const faNumber = new Intl.NumberFormat('fa-IR', { useGrouping: false });
export const monthLabel = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});
export function parts(stamp) {
  return Object.fromEntries(
    fields
      .formatToParts(stamp)
      .filter((p) => ['year', 'month', 'day'].includes(p.type))
      .map((p) => [p.type, Number(p.value)]),
  );
}
export function shiftDay(stamp, n) {
  return stamp + n * dayMs;
}
export function firstOfMonth(stamp) {
  return shiftDay(stamp, 1 - parts(stamp).day);
}
export function adjacentMonth(first, direction) {
  return firstOfMonth(shiftDay(first, direction < 0 ? -1 : 32));
}
export function isoDay(stamp) {
  return new Date(stamp).toISOString().slice(0, 10);
}
export function parseCivil(value) {
  if (!/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
  const [day, time] = value.split('T');
  const stamp = Date.parse(day + 'T00:00:00Z');
  return Number.isFinite(stamp) && isoDay(stamp) === day ? { stamp, time } : null;
}
