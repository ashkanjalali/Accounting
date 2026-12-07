export const themes = { cobalt: 'Cobalt', sky: 'Sky', indigo: 'Indigo', navy: 'Navy' };
export function setTheme(theme) {
  if (!Object.hasOwn(themes, theme)) return;
  document.documentElement.dataset.ajfTheme = theme;
  try {
    localStorage.setItem('ajf-theme', theme);
  } catch {}
  document.dispatchEvent(new CustomEvent('ajf-theme', { detail: { theme } }));
}
export function currentTheme() {
  let saved;
  try {
    saved = localStorage.getItem('ajf-theme');
  } catch {}
  const theme = document.documentElement.dataset.ajfTheme || saved;
  return Object.hasOwn(themes, theme) ? theme : 'cobalt';
}
export function themeMenu(select) {
  for (const [key, label] of Object.entries(themes)) select.add(new Option(label, key));
  select.value = currentTheme();
  setTheme(select.value);
  select.onchange = () => setTheme(select.value);
}
