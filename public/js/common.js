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
  const icons = {
  dark: `
    <path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>
    <path d="M17 3v6m-3-3h6"/>
  `,

  light: `
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 2v3m0 14v3M2 12h3m14 0h3
    M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>
  `,

  vice: `
    <path d="M2 20h20M8 20Q12 14 10 7
    M3 9Q5 4 10 7Q7 1 3 4
    M10 7Q15 1 19 5
    M10 7Q16 6 17 11
    M10 7Q6 8 6 13
    M14 17h8
    M15 14a3 3 0 0 1 6 0"/>
  `
};

Object.assign(themeButton.style, {
  display: 'grid',
  placeItems: 'center',
  width: '41px',
  minWidth: '41px',
  padding: '0',
  color: currentTheme === 'vice'
    ? '#281133'
    : 'var(--accent)'
});

themeButton.innerHTML = `
  <svg
    aria-hidden="true"
    width="23"
    height="23"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round">

    ${icons[currentTheme]}

  </svg>
`;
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

// Keep the homepage count in sync with the database.
const homeTotal = document.querySelector('#home-total');
if (homeTotal) {
  fetch('/api/products').then(response => {
    if (!response.ok) throw new Error('API unavailable');
    return response.json();
  }).then(list => { homeTotal.textContent = list.length; }).catch(() => { homeTotal.textContent = '—'; });
}
