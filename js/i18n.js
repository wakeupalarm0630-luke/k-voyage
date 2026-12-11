const picker = document.querySelector('.language-picker');
const languageSelect = document.querySelector('#language');
const supported = new Set(Array.from(languageSelect.options, option => option.value));
const messages = Array.from(document.querySelectorAll('[data-i18n]'), element => ({
  element,
  english: element.textContent
}));
let requestVersion = 0;

function matchLanguage(tag) {
  const normalized = tag.toLowerCase();
  if (supported.has(normalized)) return normalized;
  const [base] = normalized.split('-');
  if (base === 'zh') return /-(hant|tw|hk|mo)(-|$)/.test(normalized) ? 'zh-tw' : 'zh-cn';
  return supported.has(base) ? base : null;
}

async function setLanguage(language) {
  const version = ++requestVersion;
  languageSelect.value = language;
  let translations = {};
  if (language !== 'en') {
    try {
      const response = await fetch(`locales/${language}.json`);
      if (!response.ok) throw new Error(`Locale: ${response.status}`);
      translations = await response.json();
    } catch {
      language = 'en';
    }
  }
  if (version !== requestVersion) return;

  const lang = languageSelect.querySelector(`option[value="${language}"]`).lang;
  document.documentElement.lang = lang;
  languageSelect.value = language;
  for (const {element, english} of messages) {
    const translation = translations[element.dataset.i18n];
    element.textContent = translation || english;
    element.lang = translation ? lang : 'en';
  }
}

const preferred = (navigator.languages || [navigator.language]).filter(Boolean).map(matchLanguage).find(Boolean);
const url = new URL(window.location.href);
setLanguage(matchLanguage(url.searchParams.get('lang') || '') || preferred || 'en');
picker.hidden = false;
languageSelect.addEventListener('change', () => {
  const nextUrl = new URL(window.location.href);
  nextUrl.searchParams.set('lang', languageSelect.value);
  history.replaceState(null, '', nextUrl);
  setLanguage(languageSelect.value);
});
