(() => {
  const messages = window.downloadTranslations;
  const selector = document.getElementById('language');
  const prefKey = 'echo-downloads.language';
  function match(value) {
    if (!value) return null;
    const tag = String(value).replace(/_/g, '-').toLowerCase();
    const base = tag.split('-')[0];
    if (base === 'zh') {
      if (tag.includes('-hans')) return 'zh-Hans';
      return /-(hant|tw|hk|mo)(-|$)/.test(tag) ? 'zh-Hant' : 'zh-Hans';
    }
    if (base === 'pt') return 'pt-BR';
    return Object.hasOwn(messages, base) ? base : null;
  }
  function preferred() {
    let saved;
    try { saved = localStorage.getItem(prefKey); } catch {}
    const candidates = [new URL(location.href).searchParams.get('lang'), saved, ...(navigator.languages || []), navigator.language];
    return candidates.map(match).find(Boolean) || 'en';
  }
  function display(code) {
    const t = messages[code];
    const root = document.documentElement;
    root.lang = code;
    root.dir = code === 'ar' ? 'rtl' : 'ltr';
    selector.value = code;
    for (const el of document.querySelectorAll('[data-text]')) el.textContent = t[el.dataset.text];
    const shotLanguage = code.startsWith('zh-') ? 'zh' : 'en';
    for (const link of document.querySelectorAll('a[data-shot]')) {
      const image = link.querySelector('img');
      const file = './screenshots/' + link.dataset.shot + '-' + shotLanguage + '.webp';
      link.href = file;
      image.src = file;
      image.alt = document.getElementById(link.getAttribute('aria-labelledby')).textContent;
    }
    for (const el of document.querySelectorAll('[data-size]')) {
      el.textContent = new Intl.NumberFormat(code).format(Number(el.dataset.size)) + ' ' + t.mb;
    }
    document.title = t.title + ' · ' + t.build;
    document.querySelector('meta[name=description]').content = document.title + ' · Android / Windows';
  }
  selector.addEventListener('change', () => {
    const code = selector.value;
    try { localStorage.setItem(prefKey, code); } catch {}
    const url = new URL(location.href);
    url.searchParams.set('lang', code);
    history.replaceState(null, '', url);
    display(code);
  });
  const explicit = match(new URL(location.href).searchParams.get('lang'));
  if (explicit) {
    try { localStorage.setItem(prefKey, explicit); } catch {}
  }
  display(preferred());
})();
