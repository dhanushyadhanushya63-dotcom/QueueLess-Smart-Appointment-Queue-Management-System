/**
 * QueueLess – Bilingual UI Toggle (English / தமிழ்)
 * Auto-mounts a clean toggle pill in the navbar or dashboard topbar.
 */

window.QLI18n = (function () {
  const LANG_KEY = 'queueless_lang';
  const DICT = {
    en: {
      tagline: 'Book appointments. Receive digital tokens. Track queues with less waiting. A centralized platform connecting customers, service providers, and admins in real time.',
      nowServing: 'Now Serving',
      yourToken: 'Your Token',
      bookAppointment: 'Book Appointment',
      callNext: 'Call Next Token',
      liveTracker: 'Live Queue Tracker',
      waiting: 'Waiting',
      completed: 'Completed',
      cancelToken: 'Cancel Token'
    },
    ta: {
      tagline: 'நேரத்தை முன்பதிவு செய்யுங்கள். டிஜிட்டல் டோக்கன் பெறுங்கள். காத்திருப்பைக் குறைத்து வரிசையை நேரடியாக கண்காணியுங்கள்.',
      nowServing: 'இப்போது சேவையில்',
      yourToken: 'உங்கள் டோக்கன்',
      bookAppointment: 'முன்பதிவு செய்க',
      callNext: 'அடுத்த டோக்கனை அழை',
      liveTracker: 'நேரடி வரிசை நிலை',
      waiting: 'காத்திருப்பு',
      completed: 'முடிந்தது',
      cancelToken: 'டோக்கன் ரத்து'
    }
  };

  const getLang = () => (localStorage.getItem(LANG_KEY) === 'ta' ? 'ta' : 'en');
  const setLang = (lang) => {
    const valid = lang === 'ta' ? 'ta' : 'en';
    localStorage.setItem(LANG_KEY, valid);
    apply();
    return valid;
  };
  const t = (key) => (DICT[getLang()] && DICT[getLang()][key]) || DICT.en[key] || key;

  function apply() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    const btn = document.getElementById('qlLangToggleBtn');
    if (btn) {
      btn.textContent = getLang() === 'ta' ? 'EN' : 'தமிழ்';
      btn.title = getLang() === 'ta' ? 'Switch to English' : 'தமிழுக்கு மாற்று';
    }
  }

  function mountToggle() {
    const target = document.querySelector('.ql-navbar .d-flex.flex-wrap.gap-2, .ql-topbar > div:last-child');
    if (target && !document.getElementById('qlLangToggleBtn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'qlLangToggleBtn';
      btn.className = 'btn btn-ql-outline btn-sm';
      btn.onclick = () => setLang(getLang() === 'ta' ? 'en' : 'ta');
      target.prepend(btn);
    }
    apply();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountToggle);
  } else {
    mountToggle();
  }

  return { DICT, getLang, setLang, t, apply, mountToggle };
})();
