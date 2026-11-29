// R1: open and close the mobile navigation.
const burger = document.querySelector('.burger');
const menu = document.querySelector('#site-nav');
function closeMenu() {
  menu.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
}
burger.addEventListener('click', () => {
  const opened = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(opened));
});
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
// R2: switch between dark, light and Vice City themes and remember the choice.
const themeButton = document.querySelector('.theme-toggle');
const themes = ['dark', 'light', 'vice'];
const themeNames = ['Dark', 'Light', 'Vice City'];
const themeColors = ['#0e0e12', '#f7f5fa', '#210f35'];
let currentTheme = 'dark';
function applyTheme(theme) {
  currentTheme = themes.includes(theme) ? theme : 'dark';
  document.body.classList.toggle('light-theme', currentTheme === 'light');
  document.body.classList.toggle('vice-theme', currentTheme === 'vice');
  const index = themes.indexOf(currentTheme);
  themeButton.textContent = themeNames[index];
  themeButton.setAttribute('aria-label', 'Тема: ' + themeNames[index] + '. Переключить');
  themeButton.title = 'Следующая тема: ' + themeNames[(index + 1) % themes.length];
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = themeColors[index];
}
try { applyTheme(localStorage.getItem('saiko-theme')); }
catch (error) { applyTheme('dark'); }
themeButton.addEventListener('click', () => {
  applyTheme(themes[(themes.indexOf(currentTheme) + 1) % themes.length]);
  try { localStorage.setItem('saiko-theme', currentTheme); }
  catch (error) { /* Theme still works if storage is blocked. */ }
});
