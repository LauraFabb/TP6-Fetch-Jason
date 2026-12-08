const THEME_KEY = 'theme';

function applyTheme(theme) {
  document.body.dataset.theme = theme;
}

// Bascule entre clair et sombre, et mémorise le choix dans le localStorage
export function switchTheme() {
  const theme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(theme);
  localStorage.setItem(THEME_KEY, theme);
}

// Au chargement : thème enregistré, sinon celui du système
export function loadDefaultTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved ?? (prefersDark ? 'dark' : 'light'));
}
