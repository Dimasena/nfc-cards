/* Renders a profile card. Used by public pages and the admin live preview. */
(function () {
  const svg = (inner, fill) =>
    `<svg width="22" height="22" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

  const ICONS = {
    instagram: svg('<rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.6" cy="6.4" r=".6" fill="currentColor"/>'),
    whatsapp: svg('<path d="M3.5 20.5l1.3-4.2A8.6 8.6 0 1 1 8 19.4z"/><path d="M9.2 8.6c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.2-.2.4 0 .6.6 1 1.4 1.8 2.5 2.4.2.1.5.1.6-.1l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .5-.2 1.2-.8 1.6-.6.4-1.5.5-2.6.1a9 9 0 0 1-4.6-4.4c-.5-1.2-.4-2.3.1-2.9z" fill="currentColor" stroke="none"/>'),
    telegram: svg('<path d="M21.5 3.5 2.8 10.7c-.9.4-.9 1.6.1 1.9l4.6 1.5 1.8 5.6c.2.7 1.1.9 1.6.4l2.6-2.4 4.7 3.5c.6.4 1.4.1 1.6-.6L22.9 4.9c.2-.9-.6-1.7-1.4-1.4z"/><path d="m7.5 14.1 9.8-6.6"/>'),
    threads: svg('<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>'),
    tiktok: svg('<path d="M14 3v11.5a4.5 4.5 0 1 1-4.5-4.5"/><path d="M14 3a5 5 0 0 0 5 5"/>'),
    '2gis': svg('<path d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>'),
    phone: svg('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>'),
    email: svg('<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'),
    website: svg('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>'),
    custom: svg('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'),
    save: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>'),
    share: svg('<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>'),
    arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  };

  const isUrl = (v) => /^https?:\/\//i.test(v);
  const strip = (v) => v.replace(/^@/, '').trim();
  // digits in international form: "8 700 …" and "700 …" are Kazakh numbers written locally
  const digits = (v) => {
    const d = v.replace(/[^\d]/g, '');
    if (d.length === 11 && d[0] === '8') return '7' + d.slice(1);
    if (d.length === 10 && d[0] === '7') return '7' + d;
    return d;
  };
  const okPhone = (v) => { const n = digits(v).length; return n >= 10 && n <= 15; };
  // accepts "instagram.com/name" pasted without https://
  const fix = (l) => {
    const v = (l.value || '').trim();
    return { ...l, value: !isUrl(v) && l.type !== 'email' && /^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}\/\S/i.test(v) ? 'https://' + v : v };
  };
  const check = (l) => {
    const v = fix(l).value;
    if (!v) return '';
    if (l.type === 'phone' && !okPhone(v)) return 'Введите номер полностью, например +7 700 123 45 67';
    if (l.type === 'whatsapp' && !isUrl(v) && !okPhone(v)) return 'Введите номер полностью или ссылку wa.me';
    if (l.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Проверьте адрес почты';
    if ((l.type === 'website' || l.type === 'custom') && !/^(https?:\/\/)?[^\s/]+\.[^\s]{2,}$/i.test(v)) return 'Введите адрес сайта, например brand.kz';
    if (!isUrl(v) && ['instagram', 'threads', 'tiktok', 'telegram'].includes(l.type) && !/^@?[\w.]+$/.test(v)) return 'Ник пишется латиницей, без пробелов';
    return '';
  };
  const lastSeg = (v) => { try { return new URL(v).pathname.split('/').filter(Boolean).pop() || new URL(v).host; } catch { return v; } };
  const at = (v) => '@' + strip(isUrl(v) ? lastSeg(v) : v).replace(/^@/, '');
  const host = (v) => { try { return new URL(isUrl(v) ? v : 'https://' + v).host.replace(/^www\./, ''); } catch { return v; } };

  const TYPES = {
    instagram: { label: 'Instagram', href: (v) => (isUrl(v) ? v : 'https://instagram.com/' + strip(v)), show: at },
    whatsapp: { label: 'WhatsApp', href: (v) => (isUrl(v) ? v : 'https://wa.me/' + digits(v)), show: (v) => (isUrl(v) ? L.waMsg : v) },
    telegram: { label: 'Telegram', href: (v) => (isUrl(v) ? v : 'https://t.me/' + strip(v)), show: at },
    threads: { label: 'Threads', href: (v) => (isUrl(v) ? v : 'https://www.threads.net/@' + strip(v)), show: at },
    tiktok: { label: 'TikTok', href: (v) => (isUrl(v) ? v : 'https://www.tiktok.com/@' + strip(v)), show: at },
    '2gis': { label: '2GIS', href: (v) => (isUrl(v) ? v : 'https://2gis.kz/search/' + encodeURIComponent(v)), show: (v) => (isUrl(v) ? L.map : v) },
    phone: { label: 'Телефон', href: (v) => 'tel:+' + digits(v), show: (v) => v },
    email: { label: 'Почта', href: (v) => 'mailto:' + v.trim(), show: (v) => v },
    website: { label: 'Сайт', href: (v) => (isUrl(v) ? v : 'https://' + v.trim()), show: host },
    custom: { label: 'Ссылка', href: (v) => (isUrl(v) ? v : 'https://' + v.trim()), show: host },
  };
  // ---------- languages ----------
  const I18N = {
    ru: { call: 'Позвонить', save: 'Сохранить', share: 'Поделиться', connect: 'Связаться', saveContact: 'Сохранить контакт',
      copied: 'Ссылка скопирована', notFound: 'Визитка не найдена', notActive: 'Эта ссылка пока не активна.', yourName: 'Ваше имя',
      waMsg: 'Написать сообщение', map: 'Открыть на карте',
      types: { phone: 'Телефон', email: 'Почта', website: 'Сайт', custom: 'Ссылка' } },
    kk: { call: 'Қоңырау', save: 'Сақтау', share: 'Бөлісу', connect: 'Байланыс', saveContact: 'Контактіні сақтау',
      copied: 'Сілтеме көшірілді', notFound: 'Визитка табылмады', notActive: 'Бұл сілтеме әлі белсенді емес.', yourName: 'Атыңыз',
      waMsg: 'Хабарлама жазу', map: 'Картадан ашу',
      types: { phone: 'Телефон', email: 'Пошта', website: 'Сайт', custom: 'Сілтеме' } },
  };
  let L = I18N.ru;
  let viewLang = null; // visitor's choice when a card has both languages
  try { viewLang = localStorage.getItem('card-lang'); } catch {}

  const safe = (h) => (/^(https?:|tel:|mailto:)/i.test(h) ? h : '#');

  // ---------- color helpers ----------
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const lum = (hex) => {
    const [r, g, b] = rgb(hex).map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const mix = (a, b) => '#' + rgb(a).map((c, i) => Math.round((c + rgb(b)[i]) / 2).toString(16).padStart(2, '0')).join('');

  function applyTheme(t) {
    const s = document.documentElement.style;
    const light = lum(t.bg) > 0.45;
    s.setProperty('--bg', t.bg);
    s.setProperty('--accent', t.accent);
    s.setProperty('--accent2', t.accent2);
    s.setProperty('--fg', light ? '#121217' : '#ffffff');
    s.setProperty('--muted', light ? 'rgba(18,18,23,.6)' : 'rgba(255,255,255,.62)');
    s.setProperty('--surface', light ? 'rgba(255,255,255,.62)' : 'rgba(255,255,255,.07)');
    s.setProperty('--surface-hover', light ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.11)');
    s.setProperty('--border', light ? 'rgba(18,18,23,.08)' : 'rgba(255,255,255,.1)');
    s.setProperty('--shadow', light ? 'rgba(0,0,0,.12)' : 'rgba(0,0,0,.4)');
    s.setProperty('--blob', light ? '.32' : '.5');
    s.setProperty('--on-accent', lum(mix(t.accent, t.accent2)) > 0.5 ? '#121217' : '#ffffff');
    const meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.content = t.bg;
  }

  // ---------- DOM helpers ----------
  function el(tag, attrs = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'html') n.innerHTML = v; // only used with our own SVG constants
      else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (v != null && v !== false) n.setAttribute(k, v);
    }
    kids.flat().forEach((k) => k && n.append(k));
    return n;
  }
  let i = 0;
  const anim = (n) => { n.classList.add('in'); n.style.setProperty('--i', i++); return n; };

  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = el('div', { class: 'toast' }); document.body.append(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1800);
  }

  function initials(name) {
    return (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  }

  function render(data, preview) {
    const app = document.getElementById('app');
    app.innerHTML = ''; i = 0;
    const p = data && data.profile;
    const settings = (data && data.settings) || {};

    if (!p) {
      applyTheme({ bg: '#0b0b14', accent: '#7c5cff', accent2: '#ff5ca8' });
      if (preview) return;
      app.append(el('div', { class: 'empty' }, el('h1', { text: L.notFound }), el('p', { text: L.notActive })));
      return;
    }
    applyTheme(p.theme);
    const both = p.lang === 'both';
    app.classList.toggle('has-lang', both);
    const lang = p.lang === 'kk' ? 'kk' : both ? (viewLang === 'kk' || viewLang === 'ru' ? viewLang : (/^kk/i.test(navigator.language) ? 'kk' : 'ru')) : 'ru';
    L = I18N[lang];
    document.documentElement.lang = lang;
    const title = both && lang === 'kk' ? p.titleKk || p.title : p.title;
    const bio = both && lang === 'kk' ? p.bioKk || p.bio : p.bio;
    if (both) {
      const sw = el('div', { class: 'lang-sw', role: 'group', 'aria-label': 'Язык / Тіл' });
      for (const [code, txt] of [['ru', 'РУС'], ['kk', 'ҚАЗ']]) {
        sw.append(el('button', { class: code === lang ? 'on' : '', type: 'button', text: txt, onclick: () => {
          viewLang = code; try { localStorage.setItem('card-lang', code); } catch {}
          document.body.classList.add('static'); render(data, preview);
        } }));
      }
      app.append(sw);
    }
    if (!preview) document.title = p.name || p.slug;

    // hero
    const hero = el('header', { class: 'hero' });
    if (p.logo && p.logoShape === 'plain') {
      hero.append(anim(el('div', { class: 'logo-plain' }, el('img', { src: p.logo, alt: p.name || 'Logo' }))));
    } else {
      const ring = el('div', { class: 'logo-ring' + (p.logoShape === 'rounded' ? ' rounded' : '') });
      ring.append(p.logo ? el('img', { class: 'logo', src: p.logo, alt: p.name || 'Logo' }) : el('div', { class: 'mono', text: initials(p.name) }));
      hero.append(anim(ring));
    }
    hero.append(anim(el('h1', { text: p.name || L.yourName })));
    if (title) hero.append(anim(el('p', { class: 'title', text: title })));
    if (bio) hero.append(anim(el('p', { class: 'bio', text: bio })));
    app.append(hero);

    const links = (p.links || []).map(fix).filter((l) => TYPES[l.type] && l.value && !check(l));
    const vcardUrl = preview ? '#' : 'contact.vcf';

    // quick actions
    const phone = links.find((l) => l.type === 'phone');
    const wa = links.find((l) => l.type === 'whatsapp');
    const actions = el('div', { class: 'actions' });
    const act = (href, icon, label, primary, onclick) =>
      el(href ? 'a' : 'button', { class: 'act' + (primary ? ' primary' : ''), href: href && safe(href), target: href && /^https/.test(href) ? '_blank' : null, rel: 'noopener', onclick },
        el('span', { class: 'circ', html: ICONS[icon] }), el('span', { text: label }));
    if (phone) actions.append(act(TYPES.phone.href(phone.value), 'phone', L.call, true));
    if (wa) actions.append(act(TYPES.whatsapp.href(wa.value), 'whatsapp', 'WhatsApp', !phone));
    actions.append(act(vcardUrl, 'save', L.save, !phone && !wa));
    actions.append(act(null, 'share', L.share, false, async () => {
      const url = location.href;
      if (navigator.share) { try { await navigator.share({ title: p.name, url }); } catch {} }
      else { await navigator.clipboard?.writeText(url); toast(L.copied); }
    }));
    app.append(anim(actions));

    // link list
    if (links.length) {
      app.append(anim(el('div', { class: 'section-label', text: L.connect })));
      const list = el('nav', { class: 'links' });
      for (const l of links) {
        const T = TYPES[l.type];
        const href = safe(T.href(l.value));
        list.append(anim(el('a', { class: 'link', href, target: /^https/.test(href) ? '_blank' : null, rel: 'noopener' },
          el('span', { class: 'ic', html: ICONS[l.type] }),
          el('span', { class: 'txt' }, el('b', { text: l.label || L.types[l.type] || T.label }), el('small', { text: T.show(l.value) })),
          el('span', { class: 'arrow', html: ICONS.arrow }))));
      }
      app.append(list);
    }

    app.append(anim(el('a', { class: 'save', href: vcardUrl, html: ICONS.save + '<span>' + L.saveContact + '</span>' })));

    if (settings.brand) {
      const inner = [el('span', { class: 'dot' }), document.createTextNode(settings.brand)];
      const f = el('footer');
      f.append(settings.brandUrl ? el('a', { href: safe(TYPES.website.href(settings.brandUrl)), target: '_blank', rel: 'noopener' }, ...inner) : el('span', {}, ...inner));
      app.append(anim(f));
    }
  }

  // ---------- boot ----------
  window.CardKit = { ICONS, TYPES, I18N, digits, fix, check, initials };
  if (window.__ADMIN__) return;
  const isPreview = !!window.__PREVIEW__;
  if (isPreview) {
    let first = true;
    window.addEventListener('message', (e) => {
      if (e.origin !== location.origin || !e.data || e.data.type !== 'preview') return;
      render(e.data, true);
      if (first) { first = false; setTimeout(() => document.body.classList.add('static'), 1200); }
    });
    window.parent.postMessage({ type: 'preview-ready' }, location.origin);
    document.addEventListener('click', (e) => { if (e.target.closest('a,button')) e.preventDefault(); });
  } else {
    render(window.__DATA__);
  }
})();
