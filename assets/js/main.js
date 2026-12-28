const button = document.querySelector('header button');
const menu = document.querySelector('nav');
const mobile = matchMedia('(max-width: 700px)');

function toggleMenu(open) {
  button.hidden = !mobile.matches;
  menu.hidden = mobile.matches && !open;
  button.setAttribute('aria-expanded', String(open));
  button.textContent = open ? current.close : current.menu;
}

button.onclick = () => toggleMenu(menu.hidden);
menu.onclick = () => toggleMenu(false);
mobile.addEventListener('change', () => toggleMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobile.matches && !menu.hidden) {
    toggleMenu(false);
    button.focus();
  }
});

const language = document.querySelector('#language');
const choices = document.querySelector('#choices');
const languages = language.parentElement;
const defaults = { icon: 'assets/img/folk-heart.svg', short: 'SK', name: 'Po našomu', language: 'Reč', menu: button.textContent, close: button.dataset.close };
const fields = [];
for (const [type, property] of Object.entries({ text: 'textContent', label: 'ariaLabel', alt: 'alt' })) {
  for (const element of document.querySelectorAll('[data-' + type + ']')) {
    const key = element.dataset[type];
    defaults[key] = element[property];
    fields.push({ element, property, key });
  }
}

const baseLanguage = document.documentElement.lang;
const locales = { [baseLanguage]: defaults, ...translations };
const preference = 'janka-tibor-language';
let current = defaults;

function badge(locale) {
  const icon = document.createElement(locale.icon ? 'img' : 'span');
  icon.setAttribute('aria-hidden', 'true');
  if (locale.icon) {
    icon.src = locale.icon;
    icon.alt = '';
  } else {
    icon.textContent = locale.flag;
  }
  return icon;
}

function showChoices(open) {
  choices.hidden = !open;
  language.setAttribute('aria-expanded', String(open));
  if (open) toggleMenu(false);
}

function setLanguage(code) {
  const lang = Object.hasOwn(locales, code) ? code : baseLanguage;
  current = locales[lang];
  document.documentElement.lang = lang;
  language.replaceChildren(badge(current), current.short);
  language.setAttribute('aria-label', current.language + ' – ' + current.name);
  for (const option of choices.children) {
    option.setAttribute('aria-pressed', String(option.value === lang));
  }
  for (const { element, property, key } of fields) element[property] = current[key] ?? defaults[key];
  toggleMenu(false);
  showChoices(false);
}

for (const [code, locale] of Object.entries(locales)) {
  const option = document.createElement('button');
  option.value = option.lang = code;
  option.append(badge(locale), locale.name);
  option.onclick = () => {
    setLanguage(code);
    language.focus();
    try { localStorage.setItem(preference, code); } catch { /* Storage is optional. */ }
  };
  choices.append(option);
}
language.onclick = () => showChoices(choices.hidden);
for (const event of ['click', 'focusin']) {
  document.addEventListener(event, e => {
    if (!languages.contains(e.target)) showChoices(false);
  });
}
languages.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !choices.hidden) {
    showChoices(false);
    language.focus();
  }
});
let saved;
try { saved = localStorage.getItem(preference); } catch { /* Use Po našomu. */ }
setLanguage(saved);
languages.hidden = false;
