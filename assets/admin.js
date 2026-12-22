/* Admin panel. Cards are stored in this GitHub repository:
 *   data/<slug>.json        – the card's data (source of truth)
 *   <slug>/index.html       – the public page, generated on save
 *   <slug>/contact.vcf      – "Save contact" file, generated on save
 *   data/_settings.json     – brand shown at the bottom of every card
 * Every save is one commit; GitHub Pages republishes the site in about a minute. */
(function () {
  const $ = (s) => document.querySelector(s);
  const { ICONS, BRAND, TYPES, I18N, digits, fix, check, initials } = window.CardKit;
  const CFG = window.CARD_CONFIG || {};
  const API = (CFG.apiBase || 'https://api.github.com').replace(/\/$/, '');
  const REPO = `/repos/${CFG.owner}/${CFG.repo}`;
  const BRANCH = CFG.branch || 'main';
  const TOKEN_KEY = 'nfc-cards-token';

  const PRESETS = [
    { name: 'Ночь', bg: '#0b0b14', accent: '#7c5cff', accent2: '#ff5ca8' },
    { name: 'Океан', bg: '#06141f', accent: '#00c2ff', accent2: '#3d5afe' },
    { name: 'Лес', bg: '#0b1410', accent: '#2fd98b', accent2: '#c3f45a' },
    { name: 'Закат', bg: '#170c0a', accent: '#ff6a3d', accent2: '#ffc83d' },
    { name: 'Золото', bg: '#0e0d0b', accent: '#c9a24a', accent2: '#f3e2b3' },
    { name: 'Айвори', bg: '#f6f1e9', accent: '#1d1d1f', accent2: '#a8834e' },
    { name: 'Пудра', bg: '#fff0f3', accent: '#e0457b', accent2: '#ff9a7b' },
    { name: 'Моно', bg: '#ffffff', accent: '#111111', accent2: '#4a4a4a' },
  ];
  const PLACEHOLDER = {
    instagram: 'ник или ссылка', whatsapp: '+7 номер телефона', telegram: 'ник', threads: 'ник',
    tiktok: 'ник', '2gis': 'вставьте ссылку из 2GIS', phone: '+7 номер телефона', email: 'hello@brand.kz',
    website: 'brand.kz', custom: 'https://…',
  };
  const ADD_ORDER = ['instagram', 'whatsapp', 'phone', '2gis', 'threads', 'tiktok', 'telegram', 'email', 'website', 'custom'];
  const LINK_TYPES = Object.keys(TYPES);
  const RESERVED = new Set(['admin', 'assets', 'data', 'index', '404', 'kk', 'ru']);
  const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;
  const SLUG_ERR = 'Ссылка: только латинские буквы, цифры и дефис (до 40 символов).';
  const LANG_HINT = {
    ru: 'Кнопки и подписи на визитке — на русском.',
    kk: 'Кнопки и подписи на визитке — на казахском. Слоган и описание пишите на казахском.',
    both: 'На визитке будет переключатель РУС / ҚАЗ. Заполните тексты на обоих языках.',
  };

  let token = localStorage.getItem(TOKEN_KEY) || '';
  let cards = {}; // slug -> saved card
  let settings = { brand: '', brandUrl: '' };
  let current = null; // card being edited (a copy)
  let currentSlug = null; // slug as saved
  let dirty = false;
  let template = null;

  const siteBase = new URL('../', location.href).href; // the site's root, e.g. https://user.github.io/nfc-cards/
  const cardUrl = (slug) => siteBase + slug + '/';
  const clone = (o) => JSON.parse(JSON.stringify(o));

  function toast(msg, ms = 2400) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms);
  }

  // ---------- GitHub API ----------
  async function gh(path, opts = {}) {
    const res = await fetch(API + path, {
      method: opts.method || 'GET',
      cache: 'no-store',
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: opts.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
        ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    if (!res.ok) {
      const err = new Error(
        res.status === 401 ? 'Токен недействителен или истёк. Создайте новый.'
        : res.status === 403 || res.status === 404 ? 'Нет доступа к репозиторию ' + CFG.repo + '. Нужен классический токен с галочкой public_repo, и приглашение в репозиторий должно быть принято.'
        : res.status === 409 || res.status === 422 ? 'Конфликт при сохранении. Попробуйте ещё раз.'
        : 'Ошибка GitHub (' + res.status + ')');
      err.status = res.status;
      if (res.status === 401) logout(true);
      throw err;
    }
    return opts.raw ? res.text() : res.json();
  }

  // Writes several files (content string) and deletions (null) as ONE commit.
  async function commit(files, message) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const ref = await gh(`${REPO}/git/ref/heads/${BRANCH}`);
      const base = await gh(`${REPO}/git/commits/${ref.object.sha}`);
      const tree = await gh(`${REPO}/git/trees`, { method: 'POST', body: {
        base_tree: base.tree.sha,
        tree: Object.entries(files).map(([path, content]) =>
          content === null ? { path, mode: '100644', type: 'blob', sha: null } : { path, mode: '100644', type: 'blob', content }),
      } });
      const c = await gh(`${REPO}/git/commits`, { method: 'POST', body: { message, tree: tree.sha, parents: [ref.object.sha] } });
      try { await gh(`${REPO}/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: { sha: c.sha } }); return; }
      catch (e) { if (e.status !== 422 || attempt === 2) throw e; } // someone else committed meanwhile: retry on top
    }
  }

  async function loadAll() {
    let files = [];
    try { files = await gh(`${REPO}/contents/data?ref=${BRANCH}`); }
    catch (e) { if (e.status !== 404) throw e; }
    const next = {};
    await Promise.all(files.filter((f) => f.type === 'file' && f.name.endsWith('.json')).map(async (f) => {
      const data = JSON.parse(await gh(`${REPO}/contents/${f.path}?ref=${BRANCH}`, { raw: true }));
      if (f.name === '_settings.json') settings = { brand: data.brand || '', brandUrl: data.brandUrl || '' };
      else if (data.slug) next[data.slug] = normalize(data);
    }));
    cards = next;
  }

  // ---------- building the public files ----------
  const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const color = (v, d) => (/^#[0-9a-f]{6}$/i.test(v || '') ? v.toLowerCase() : d);
  function normalize(p) {
    const t = p.theme || {};
    return {
      slug: p.slug,
      name: str(p.name, 80), title: str(p.title, 120), bio: str(p.bio, 600),
      lang: ['ru', 'kk', 'both'].includes(p.lang) ? p.lang : 'ru',
      titleKk: str(p.titleKk, 120), bioKk: str(p.bioKk, 600),
      logo: typeof p.logo === 'string' && p.logo.startsWith('data:image/') ? p.logo : '',
      logoVcard: typeof p.logoVcard === 'string' && p.logoVcard.startsWith('data:image/') ? p.logoVcard : '',
      logoShape: ['circle', 'rounded', 'plain'].includes(p.logoShape) ? p.logoShape : 'circle',
      theme: { bg: color(t.bg, '#0b0b14'), accent: color(t.accent, '#7c5cff'), accent2: color(t.accent2, '#ff5ca8') },
      links: (Array.isArray(p.links) ? p.links : []).filter((l) => l && LINK_TYPES.includes(l.type))
        .map((l) => ({ type: l.type, value: str(fix(l).value, 500), label: str(l.label, 60) })),
      createdAt: p.createdAt || Date.now(),
      updatedAt: p.updatedAt || Date.now(),
    };
  }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  async function getTemplate() {
    if (!template) {
      const res = await fetch('../assets/card-template.html', { cache: 'no-store' });
      if (!res.ok) throw new Error('Не удалось загрузить шаблон визитки');
      template = await res.text();
    }
    return template;
  }
  function pageHtml(p) {
    const data = JSON.stringify({ profile: { ...p, logoVcard: undefined }, settings }).replace(/</g, '\\u003c');
    const sub = p.lang === 'kk' ? p.title : p.title || p.titleKk;
    return template
      .replace(/{{TITLE}}/g, () => esc(p.name || p.slug))
      .replace(/{{DESC}}/g, () => esc(sub || p.bio || ''))
      .replace(/{{BG}}/g, () => p.theme.bg)
      .replace('{{LANG}}', () => (p.lang === 'kk' ? 'kk' : 'ru'))
      .replace('<!--DATA-->', () => `<script>window.__DATA__=${data}</script>`);
  }
  function vcard(p) {
    const e = (s) => String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
    const L = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${e(p.name || p.slug)}`, `N:;${e(p.name || p.slug)};;;`];
    const title = p.title || p.titleKk; const bio = p.bio || p.bioKk;
    if (title) L.push(`TITLE:${e(title)}`);
    if (bio) L.push(`NOTE:${e(bio)}`);
    const tels = new Set();
    for (const l of p.links) {
      if (check(l)) continue;
      const tel = '+' + digits(l.value);
      if ((l.type === 'phone' || (l.type === 'whatsapp' && !/^https?:/i.test(l.value))) && tel.length > 4 && !tels.has(tel)) { tels.add(tel); L.push(`TEL;TYPE=CELL:${tel}`); }
      else if (l.type === 'email') L.push(`EMAIL;TYPE=INTERNET:${l.value}`);
      else if (l.type === 'website') L.push(`URL:${/^https?:/i.test(l.value) ? l.value : 'https://' + l.value}`);
    }
    L.push(`URL:${cardUrl(p.slug)}`);
    if (p.logoVcard) L.push(`PHOTO;ENCODING=b;TYPE=JPEG:${p.logoVcard.split(',')[1]}`);
    L.push('END:VCARD');
    return L.join('\r\n') + '\r\n';
  }
  const cardFiles = (p) => ({
    [`data/${p.slug}.json`]: JSON.stringify(p, null, 1) + '\n',
    [`${p.slug}/index.html`]: pageHtml(p),
    [`${p.slug}/contact.vcf`]: vcard(p),
  });
  const removeFiles = (slug) => ({ [`data/${slug}.json`]: null, [`${slug}/index.html`]: null, [`${slug}/contact.vcf`]: null });

  // ---------- auth ----------
  function showLogin(msg) {
    $('#app').hidden = true; $('#login').hidden = false;
    $('#loginErr').textContent = msg || ''; $('#password').focus();
  }
  function logout(expired) {
    token = ''; localStorage.removeItem(TOKEN_KEY);
    showLogin(expired ? 'Токен недействителен или истёк. Войдите снова.' : '');
  }
  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault(); $('#loginErr').textContent = '';
    token = $('#password').value.trim();
    const btn = e.target.querySelector('button'); btn.disabled = true;
    try {
      await gh(REPO);
      localStorage.setItem(TOKEN_KEY, token);
      $('#password').value = '';
      await start();
    } catch (err) { token = ''; $('#loginErr').textContent = err.message; }
    finally { btn.disabled = false; }
  });
  $('#logoutBtn').onclick = () => {
    if (dirty && !confirm('Есть несохранённые изменения. Выйти без сохранения?')) return;
    setDirty(false); logout(false);
  };

  async function start() {
    $('#login').hidden = true; $('#app').hidden = false;
    $('#origin').textContent = $('#origin2').textContent = siteBase.replace(/^https?:\/\//, '');
    $('#list').innerHTML = '<div class="list-empty">Загрузка…</div>';
    try { await Promise.all([loadAll(), getTemplate()]); }
    catch (err) { $('#list').innerHTML = ''; toast(err.message, 5000); return; }
    drawList();
    const want = decodeURIComponent(location.hash.slice(1));
    const sorted = sortedCards();
    if (want && cards[want]) open(want);
    else if (sorted[0] && innerWidth > 800) open(sorted[0].slug);
    else showEmpty();
  }

  // ---------- list ----------
  const sortedCards = () => Object.values(cards).sort((a, b) => b.updatedAt - a.updatedAt);
  function drawList() {
    const q = $('#search').value.trim().toLowerCase();
    const list = $('#list'); list.innerHTML = '';
    const all = sortedCards();
    const shown = all.filter((p) => !q || (p.name + ' ' + p.slug + ' ' + p.title).toLowerCase().includes(q));
    if (!shown.length) { list.innerHTML = `<div class="list-empty">${all.length ? 'Ничего не найдено' : 'Клиентов пока нет'}</div>`; return; }
    for (const p of shown) {
      const b = document.createElement('button');
      b.className = 'item' + (p.slug === currentSlug ? ' active' : '');
      const th = document.createElement('div'); th.className = 'thumb';
      th.style.background = `linear-gradient(135deg, ${p.theme.accent}, ${p.theme.accent2})`;
      if (p.logo) { const im = new Image(); im.src = p.logo; th.append(im); th.style.background = p.theme.bg; }
      else th.textContent = initials(p.name || p.slug);
      const meta = document.createElement('div'); meta.className = 'meta';
      const nb = document.createElement('b'); nb.textContent = p.name || p.slug;
      const sm = document.createElement('small'); sm.textContent = '/' + p.slug;
      meta.append(nb, sm); b.append(th, meta);
      b.onclick = () => open(p.slug);
      list.append(b);
    }
  }
  $('#search').oninput = drawList;

  // ---------- open / edit ----------
  function showEmpty() {
    $('#form').hidden = true; $('#emptyState').hidden = false;
    current = null; currentSlug = null; pushPreview(); drawList();
  }
  function open(slug) {
    if (dirty && !confirm('Есть несохранённые изменения. Отменить их?')) return;
    clearTimeout(watching); watching = null;
    current = clone(cards[slug]); currentSlug = slug; setDirty(false);
    history.replaceState(null, '', '#' + slug);
    $('#emptyState').hidden = true; $('#form').hidden = false;
    fillForm(); drawList(); pushPreview();
    if (innerWidth <= 800) $('#form').scrollIntoView({ behavior: 'smooth' });
  }
  function fillForm() {
    const p = current;
    $('#f-slug').value = p.slug;
    $('#f-name').value = p.name; $('#f-title').value = p.title; $('#f-bio').value = p.bio;
    $('#f-titleKk').value = p.titleKk || ''; $('#f-bioKk').value = p.bioKk || '';
    $('#openBtn').href = cardUrl(currentSlug);
    if (!watching) setPub('Опубликована');
    drawLang(); drawLogo(); drawShape(); drawLinks(); drawColors();
  }
  // After a save, wait until the new version is really on the site.
  let watching = null;
  function setPub(text, wait) { const n = $('#pubState'); n.textContent = text; n.classList.toggle('wait', !!wait); }
  function watchPublish(slug, stamp) {
    clearTimeout(watching); let n = 0;
    const here = () => currentSlug === slug;
    if (here()) setPub('Публикуется…', true);
    const tick = async () => {
      let live = false;
      try { live = (await (await fetch(cardUrl(slug) + '?t=' + Date.now(), { cache: 'no-store' })).text()).includes('"updatedAt":' + stamp); } catch {}
      if (live || ++n > 30) { watching = null; if (here()) setPub(live ? 'Опубликована' : 'Скоро обновится'); if (live) toast('Визитка обновилась на сайте'); return; }
      watching = setTimeout(tick, 8000);
    };
    watching = setTimeout(tick, 3000);
  }
  function setDirty(v) {
    dirty = v;
    $('#savebar').classList.toggle('dirty', v);
    $('#saveState').textContent = v ? 'Есть несохранённые изменения' : 'Все изменения сохранены';
  }
  function changed() { setDirty(true); pushPreview(); }

  for (const [id, key] of [['#f-name', 'name'], ['#f-title', 'title'], ['#f-bio', 'bio'], ['#f-titleKk', 'titleKk'], ['#f-bioKk', 'bioKk']]) {
    $(id).addEventListener('input', (e) => { current[key] = e.target.value; changed(); });
  }
  $('#f-slug').addEventListener('input', (e) => {
    e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-');
    current.slug = e.target.value; setDirty(true);
  });
  $('#copyBtn').onclick = async () => {
    const url = cardUrl(currentSlug);
    try { await navigator.clipboard.writeText(url); toast('Скопировано: ' + url); } catch { prompt('Скопируйте ссылку:', url); }
  };

  // ---------- language ----------
  function drawLang() {
    const lang = current.lang || 'ru';
    document.querySelectorAll('#langSeg button').forEach((b) => b.classList.toggle('on', b.dataset.v === lang));
    $('#langHint').textContent = LANG_HINT[lang];
    $('#kkFields').hidden = lang !== 'both';
    $('#l-title').textContent = lang === 'both' ? 'Слоган (русский)' : 'Слоган';
    $('#l-bio').textContent = lang === 'both' ? 'О компании (русский)' : 'О компании';
  }
  $('#langSeg').onclick = (e) => { const v = e.target.dataset.v; if (!v) return; current.lang = v; drawLang(); changed(); };

  // ---------- logo ----------
  function drawLogo() {
    $('#drop').classList.toggle('has', !!current.logo);
    $('#logoImg').src = current.logo || '';
    $('#removeLogo').hidden = !current.logo;
  }
  function drawShape() {
    document.querySelectorAll('#shapeSeg button').forEach((b) => b.classList.toggle('on', b.dataset.v === current.logoShape));
  }
  $('#shapeSeg').onclick = (e) => { const v = e.target.dataset.v; if (!v) return; current.logoShape = v; drawShape(); changed(); };
  $('#removeLogo').onclick = () => { current.logo = ''; current.logoVcard = ''; drawLogo(); changed(); };

  function loadImage(file) {
    return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('Не удалось прочитать изображение')); im.src = URL.createObjectURL(file); });
  }
  async function processLogo(file) {
    if (!file || !file.type.startsWith('image/')) return toast('Выберите файл изображения');
    try {
      const im = await loadImage(file);
      const scale = Math.min(1, 512 / Math.max(im.width, im.height));
      const c = document.createElement('canvas');
      c.width = Math.round(im.width * scale); c.height = Math.round(im.height * scale);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      let data = c.toDataURL('image/webp', 0.88);
      if (!data.startsWith('data:image/webp')) data = c.toDataURL('image/png');
      // small square JPEG for the phone's contact photo
      const v = document.createElement('canvas'); v.width = v.height = 256;
      const vx = v.getContext('2d'); vx.fillStyle = '#fff'; vx.fillRect(0, 0, 256, 256);
      const s = Math.min(220 / im.width, 220 / im.height);
      vx.drawImage(im, (256 - im.width * s) / 2, (256 - im.height * s) / 2, im.width * s, im.height * s);
      current.logo = data; current.logoVcard = v.toDataURL('image/jpeg', 0.85);
      if (im.width / im.height > 1.6 && current.logoShape !== 'plain') { current.logoShape = 'plain'; drawShape(); toast('Логотип широкий — выбрана форма «Широкий»'); }
      drawLogo(); changed();
    } catch (err) { toast(err.message); }
  }
  $('#logoFile').onchange = (e) => { processLogo(e.target.files[0]); e.target.value = ''; };
  const drop = $('#drop');
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); processLogo(e.dataTransfer.files[0]); });

  // ---------- links ----------
  const typeLabel = (t) => I18N.ru.types[t] || TYPES[t].label;
  let dragFrom = null;
  function drawLinks() {
    const box = $('#links'); box.innerHTML = '';
    current.links.forEach((l, idx) => {
      const row = document.createElement('div');
      row.className = 'lrow'; row.draggable = true;
      row.innerHTML = `<span class="grip" title="Перетащить"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></span><span class="lic${l.type === '2gis' ? ' full' : ''}" style="${BRAND[l.type] ? `color:#fff;background:${BRAND[l.type]}` : ''}" title="${typeLabel(l.type)}">${ICONS[l.type]}</span>`;
      const val = document.createElement('input');
      val.value = l.value; val.placeholder = PLACEHOLDER[l.type]; val.className = 'l-val';
      const err = document.createElement('p'); err.className = 'l-err';
      const showErr = () => { err.textContent = check(l); row.classList.toggle('bad', !!err.textContent); };
      val.setAttribute('aria-label', typeLabel(l.type));
      val.oninput = () => { l.value = val.value; if (row.classList.contains('bad')) showErr(); changed(); };
      val.onblur = showErr;
      const lab = document.createElement('input');
      lab.value = l.label; lab.placeholder = typeLabel(l.type) + ' (название)'; lab.className = 'l-label';
      lab.oninput = () => { l.label = lab.value; changed(); };
      const x = document.createElement('button');
      x.type = 'button'; x.className = 'x'; x.title = 'Удалить';
      x.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
      x.onclick = () => { current.links.splice(idx, 1); drawLinks(); changed(); };
      const up = document.createElement('button');
      up.type = 'button'; up.className = 'up'; up.title = 'Выше'; up.setAttribute('aria-label', 'Поднять выше'); up.disabled = idx === 0;
      up.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
      up.onclick = () => { const [m] = current.links.splice(idx, 1); current.links.splice(idx - 1, 0, m); drawLinks(); changed(); };
      row.prepend(up); row.append(val, lab, x, err); showErr();
      row.addEventListener('mousedown', (e) => { row.draggable = !!e.target.closest('.grip, .lic'); });
      row.addEventListener('dragstart', () => { dragFrom = idx; row.classList.add('dragging'); });
      row.addEventListener('dragend', () => row.classList.remove('dragging'));
      row.addEventListener('dragover', (e) => { e.preventDefault(); row.classList.add('over'); });
      row.addEventListener('dragleave', () => row.classList.remove('over'));
      row.addEventListener('drop', (e) => {
        e.preventDefault(); row.classList.remove('over');
        if (dragFrom == null || dragFrom === idx) return;
        const [m] = current.links.splice(dragFrom, 1); current.links.splice(idx, 0, m);
        dragFrom = null; drawLinks(); changed();
      });
      box.append(row);
    });
    drawChips();
  }
  function drawChips() {
    const box = $('#addChips'); box.innerHTML = '';
    for (const t of ADD_ORDER) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip';
      b.innerHTML = ICONS[t] + '<span></span>';
      b.querySelector('span').textContent = '+ ' + typeLabel(t);
      b.onclick = () => {
        current.links.push({ type: t, value: '', label: '' });
        drawLinks(); setDirty(true);
        const inputs = document.querySelectorAll('#links .l-val'); inputs[inputs.length - 1].focus();
      };
      box.append(b);
    }
  }

  // ---------- colors ----------
  function drawColors() {
    const t = current.theme;
    for (const k of ['bg', 'accent', 'accent2']) { $('#c-' + k).value = t[k]; $('#c-' + k + '-v').textContent = t[k]; }
    const box = $('#presets'); box.innerHTML = '';
    for (const p of PRESETS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'preset' + (p.bg === t.bg && p.accent === t.accent && p.accent2 === t.accent2 ? ' on' : '');
      b.innerHTML = `<div class="sw" style="background:${p.bg}"><i style="background:${p.accent}"></i><i style="background:${p.accent2}"></i><em style="background:linear-gradient(90deg,${p.accent},${p.accent2})"></em></div><span>${p.name}</span>`;
      b.onclick = () => { current.theme = { bg: p.bg, accent: p.accent, accent2: p.accent2 }; drawColors(); changed(); };
      box.append(b);
    }
  }
  for (const k of ['bg', 'accent', 'accent2']) {
    $('#c-' + k).addEventListener('input', (e) => {
      current.theme[k] = e.target.value; $('#c-' + k + '-v').textContent = e.target.value;
      document.querySelectorAll('.preset.on').forEach((n) => n.classList.remove('on'));
      changed();
    });
  }

  // ---------- preview ----------
  const frame = $('#frame');
  let frameReady = false;
  window.addEventListener('message', (e) => {
    if (e.origin === location.origin && e.data && e.data.type === 'preview-ready') { frameReady = true; pushPreview(); }
  });
  frame.addEventListener('load', () => { frameReady = true; pushPreview(); });
  let raf;
  function pushPreview() {
    if (!frameReady) return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => frame.contentWindow.postMessage({ type: 'preview', profile: current, settings }, location.origin));
  }

  const showPreview = (on) => document.body.classList.toggle('show-preview', on);
  $('#previewBtn').onclick = () => showPreview(true);
  $('#previewClose').onclick = () => showPreview(false);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') showPreview(false); });

  // ---------- save / delete ----------
  let busy = false;
  async function save() {
    if (!current || busy) return;
    const slug = (current.slug || '').toLowerCase();
    if (!SLUG_RE.test(slug) || RESERVED.has(slug)) return toast(SLUG_ERR, 4000);
    if (slug !== currentSlug && cards[slug]) return toast('Такая ссылка уже занята.', 4000);
    if (current.links.some((l) => check(l))) {
      drawLinks(); const bad = document.querySelector('.lrow.bad .l-val');
      bad.scrollIntoView({ block: 'center' }); bad.focus({ preventScroll: true });
      return toast('Проверьте ссылки, отмеченные красным', 4000);
    }
    busy = true; $('#form').inert = true; const btn = $('#saveBtn'); btn.disabled = true; $('#saveState').textContent = 'Публикую…';
    try {
      await getTemplate();
      const next = normalize({ ...current, slug, links: current.links.filter((l) => l.value.trim()), updatedAt: Date.now() });
      const files = cardFiles(next);
      if (slug !== currentSlug) Object.assign(files, removeFiles(currentSlug));
      await commit(files, `Визитка «${next.name || slug}» обновлена`);
      delete cards[currentSlug]; cards[slug] = next;
      current = clone(next); currentSlug = slug;
      history.replaceState(null, '', '#' + slug);
      setDirty(false); fillForm(); drawList(); pushPreview();
      watchPublish(slug, next.updatedAt);
      toast('Сохранено. На сайте обновится примерно через минуту', 4000);
    } catch (err) { setDirty(true); toast(err.message, 5000); }
    finally { busy = false; btn.disabled = false; $('#form').inert = false; }
  }
  $('#form').addEventListener('submit', (e) => { e.preventDefault(); save(); });
  document.addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); save(); } });
  window.addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  $('#deleteBtn').onclick = async () => {
    if (!confirm(`Удалить «${current.name || currentSlug}»? Ссылка /${currentSlug} перестанет работать.`)) return;
    try {
      await commit(removeFiles(currentSlug), `Визитка «${currentSlug}» удалена`);
      delete cards[currentSlug]; setDirty(false);
      history.replaceState(null, '', location.pathname);
      toast('Удалено');
      const first = sortedCards()[0];
      first ? open(first.slug) : showEmpty();
    } catch (err) { toast(err.message, 5000); }
  };

  // ---------- new customer ----------
  const slugify = (s) => {
    const map = { а: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', і: 'i', й: 'y', к: 'k', қ: 'q', л: 'l', м: 'm', н: 'n', ң: 'n', о: 'o', ө: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ұ: 'u', ү: 'u', ф: 'f', х: 'h', һ: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', ә: 'a' };
    return s.toLowerCase().split('').map((c) => (c in map ? map[c] : c)).join('')
      .normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  };
  let slugTouched = false;
  function openNew() {
    if (dirty && !confirm('Есть несохранённые изменения. Отменить их?')) return;
    setDirty(false);
    $('#n-name').value = ''; $('#n-slug').value = ''; $('#newErr').textContent = ''; slugTouched = false;
    $('#newDlg').showModal(); $('#n-name').focus();
  }
  $('#newBtn').onclick = $('#newBtn2').onclick = openNew;
  $('#newCancel').onclick = () => $('#newDlg').close();
  $('#n-name').oninput = (e) => { if (!slugTouched) $('#n-slug').value = slugify(e.target.value); };
  $('#n-slug').oninput = (e) => { slugTouched = true; e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'); };
  $('#newForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const slug = $('#n-slug').value.trim();
    if (!SLUG_RE.test(slug) || RESERVED.has(slug)) { $('#newErr').textContent = SLUG_ERR; return; }
    if (cards[slug]) { $('#newErr').textContent = 'Такая ссылка уже занята.'; return; }
    const btn = $('#newCreate'); btn.disabled = true; $('#newErr').textContent = '';
    try {
      await getTemplate();
      const preset = PRESETS[Object.keys(cards).length % PRESETS.length];
      const p = normalize({ slug, name: $('#n-name').value, theme: preset, links: [] });
      await commit(cardFiles(p), `Новая визитка «${p.name || slug}»`);
      cards[slug] = p;
      $('#newDlg').close();
      open(slug); watchPublish(slug, p.updatedAt);
      toast('Визитка создана — добавьте логотип и ссылки');
    } catch (err) { $('#newErr').textContent = err.message; }
    finally { btn.disabled = false; }
  });

  // ---------- settings ----------
  $('#settingsBtn').onclick = () => { $('#s-brand').value = settings.brand || ''; $('#s-url').value = settings.brandUrl || ''; $('#setDlg').showModal(); };
  $('#setCancel').onclick = () => $('#setDlg').close();
  $('#setForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('.btn.primary'); btn.disabled = true;
    const prev = settings;
    try {
      await getTemplate();
      settings = { brand: str($('#s-brand').value, 60), brandUrl: str($('#s-url').value, 300) };
      // the brand is baked into every card page, so all of them are rebuilt in the same commit
      const files = { 'data/_settings.json': JSON.stringify(settings, null, 1) + '\n' };
      for (const p of Object.values(cards)) files[`${p.slug}/index.html`] = pageHtml(p);
      await commit(files, 'Настройки обновлены');
      $('#setDlg').close(); pushPreview(); toast('Настройки сохранены');
    } catch (err) { settings = prev; toast(err.message, 5000); }
    finally { btn.disabled = false; }
  });

  // ---------- boot ----------
  if (!CFG.owner || !CFG.repo) showLogin('Не настроен репозиторий: заполните assets/config.js');
  else if (token) start();
  else showLogin();
})();
