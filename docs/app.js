(() => {
  const messages = window.downloadTranslations;
  const selector = document.getElementById('language');
  const prefKey = 'echo-downloads.language';
  function match(value) {
    if (!value) return null;
    const base = String(value).replace(/_/g, '-').toLowerCase().split('-')[0];
    if (base === 'zh') return 'zh-Hans';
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
    document.documentElement.lang = code;
    selector.setAttribute('aria-label', t.lang);
    for (const link of selector.querySelectorAll('a')) {
      if (link.dataset.lang === code) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    for (const el of document.querySelectorAll('[data-text]')) el.textContent = t[el.dataset.text];
    for (const el of document.querySelectorAll('[data-item]')) el.textContent = t.items[Number(el.dataset.item)];
    const artLang = code === 'zh-Hans' ? 'zh' : code;
    const gameLang = code === 'zh-Hans' ? 'zh' : 'en';
    for (const link of document.querySelectorAll('a[data-shot]')) {
      const img = link.querySelector('img');
      const key = link.dataset.shot;
      const group = link.dataset.group;
      if (group === 'poster') {
        link.href = './art/' + artLang + '/poster.jpg';
        document.getElementById('poster-link').href = link.href;
        img.alt = t.cover;
        link.dataset.label = t.poster;
      } else {
        const ext = key === 'map' ? '.png' : key === 'chat' ? '.jpg' : '.webp';
        const file = group === 'game' ? './screenshots/' + key + '-' + gameLang + ext : './art/' + artLang + '/' + key + '.jpg';
        link.href = file;
        img.src = file;
        img.alt = link.dataset.label = group === 'game' ? t[key] : t.items[Number(key)-1];
      }
    }
    document.getElementById('start').href = './play/?lang=' + gameLang + '&v=39';
    const press = document.getElementById('press'), asset = window.echoPress[artLang];
    press.href = asset.url;
    press.querySelector('[data-size]').dataset.size = asset.size;
    for (const el of document.querySelectorAll('[data-size]')) {
      el.textContent = new Intl.NumberFormat(code,{maximumFractionDigits:1}).format(Number(el.dataset.size)/1e6)+' MB';
    }
    document.title = t.title + ' · ' + t.chapter;
    document.querySelector('meta[name=description]').content = t.story;
  }
  selector.addEventListener('click', event => {
    const link = event.target.closest('a[data-lang]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const code = link.dataset.lang;
    const url = new URL(location.href);
    url.searchParams.set('lang',code);
    try { history.replaceState(null,'',url); } catch {}
    try { localStorage.setItem(prefKey,code); } catch {}
    display(code);
  });
  const explicit = match(new URL(location.href).searchParams.get('lang'));
  if (explicit) { try { localStorage.setItem(prefKey,explicit); } catch {} }
  display(preferred());
  window.addEventListener('pageshow',e=>{if(e.persisted)display(preferred())});
})();
