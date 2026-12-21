window.QLI18n = (function () {
  const LANG_KEY = 'queueless_lang';
  const DICT = {
    en: { nowServing: 'Now Serving', yourToken: 'Your Token', bookAppointment: 'Book Appointment', callNext: 'Call Next Token', liveTracker: 'Live Queue Tracker', waiting: 'Waiting', completed: 'Completed', cancelToken: 'Cancel Token' },
    ta: { nowServing: 'இப்போது சேவையில்', yourToken: 'உங்கள் டோக்கன்', bookAppointment: 'முன்பதிவு செய்க', callNext: 'அடுத்த டோக்கனை அழை', liveTracker: 'நேரடி வரிசை நிலை', waiting: 'காத்திருப்பு', completed: 'முடிந்தது', cancelToken: 'டோக்கன் ரத்து' }
  };
  const getLang = () => (localStorage.getItem(LANG_KEY) === 'ta' ? 'ta' : 'en');
  const setLang = (lang) => { const v = lang === 'ta' ? 'ta' : 'en'; localStorage.setItem(LANG_KEY, v); return v; };
  const t = (key) => (DICT[getLang()] && DICT[getLang()][key]) || DICT.en[key] || key;
  const apply = () => document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.getAttribute('data-i18n')); });
  return { DICT, getLang, setLang, t, apply };
})();
