async function setLanguage(lang) {
  const res = await fetch(`locales/${lang}.json`);
  const text = await res.json();
  document.querySelectorAll('[data‑i18n]').forEach(el => {
    const key = el.getAttribute('data‑i18n');
    el.innerText = text[key];
  });
}
document.addEventListener('DOMContentLoaded', () => {
  const saved = navigator.language.split('-')[0];
  setLanguage(saved || 'en');
});
