/* Renders a profile card. Used by public pages and the admin live preview. */
(function () {
  const svg = (inner, fill) =>
    `<svg width="22" height="22" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

  const ICONS = {
    instagram: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></svg>',
    whatsapp: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>',
    telegram: '<svg width="22" height="22" viewBox="4.2 5.2 15 14" fill="currentColor" aria-hidden="true"><path d="M16.906 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>',
    threads: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z"/></svg>',
    tiktok: '<svg width="22" height="22" viewBox="-1 -1 26 26" fill="currentColor" aria-hidden="true"><path fill="#25f4ee" transform="translate(-.9 -.7)" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/><path fill="#fe2c55" transform="translate(.9 .7)" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>',
    '2gis': '<svg width="22" height="22" viewBox="0 0 786 786" style="border-radius:23%" aria-hidden="true"><path fill="#ffb400" d="M0 0h786v340H0z"/><path fill="#089b06" d="M0 218 786 332v256L0 746z"/><path fill="#76f300" d="M0 746 786 588v198H0z"/><path fill="none" stroke="#fff" stroke-width="38" d="M0 218 786 332M0 746 786 588"/><path fill="#0a66ff" stroke="#fff" stroke-width="38" d="M396 166a190 190 0 0 1 104 349c-44 22-66 62-66 114v12l-74 16v-28c0-52-26-96-70-118A190 190 0 0 1 396 166z"/><path fill="#76f300" d="M300 706 500 666v40z"/><path stroke="#fff" stroke-width="38" d="M300 686 500 645"/></svg>',
    phone: svg('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>'),
    email: svg('<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'),
    website: svg('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>'),
    custom: svg('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'),
    save: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>'),
    share: svg('<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>'),
    arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
  };

  // app logos keep their own colours; everything else uses the card's accent
  const BRAND = {
    instagram: 'radial-gradient(circle at 28% 108%, #fdf497 0, #fdf497 6%, #fd5949 44%, #d6249f 62%, #285aeb 94%)',
    whatsapp: 'linear-gradient(#5bf27a, #1fbd4c)',
    telegram: 'linear-gradient(#38b0e8, #1d93d2)',
    threads: '#000',
    tiktok: '#000',
    '2gis': '#089b06',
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
        el('span', { class: 'circ t-' + icon, html: ICONS[icon] }), el('span', { text: label }));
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
          el('span', { class: 'ic' + (BRAND[l.type] ? ' brand t-' + l.type : ''), style: BRAND[l.type] && 'background:' + BRAND[l.type], html: ICONS[l.type] }),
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
  window.CardKit = { ICONS, BRAND, TYPES, I18N, digits, fix, check, initials };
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
