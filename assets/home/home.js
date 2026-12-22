{
  const $ = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  let lang = 'ru';
  const nbsp = '\u00a0';
  const money = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, nbsp) + nbsp + '₸';

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;

  // ---------- videos: load and play only while on screen, always pausable ----------
  const watch = new IntersectionObserver((list) => list.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting && !calm && !v.held) start(v); else if (!isIntersecting) v.pause();
  }), { threshold: 0.35 });
  const start = (v) => { if (!v.src && v.dataset.src) v.src = v.dataset.src; v.play().catch(() => {}); };
  all('.film').forEach((f) => {
    const v = f.querySelector('video'), b = f.querySelector('.play');
    const show = () => { b.classList.toggle('off', v.paused); b.setAttribute('aria-label', lang === 'kk' ? (v.paused ? 'Ойнату' : 'Кідірту') : v.paused ? 'Воспроизвести' : 'Пауза'); };
    const toggle = () => { v.held = !v.paused; v.paused ? start(v) : v.pause(); };
    v.addEventListener('play', show); v.addEventListener('pause', show);
    b.onclick = toggle; v.onclick = toggle;
    if (calm) { v.autoplay = false; v.pause(); }
    show(); watch.observe(v);
  });

  // ---------- card designer ----------
  const cv = $('#card'), x = cv.getContext('2d'), W = 1200, H = 756;
  const TXT = {
    ru: { logo: 'Ваш логотип', own: 'Загрузите готовый макет', gis: ['Оцените нас в', '2GIS', 'для перехода к отзыву'], insta: ['Мы в', 'Instagram', 'для перехода в профиль'], card: ['Наши контакты', 'Визитка', 'чтобы открыть контакты'], tap: 'Приложите телефон',
      drop: 'Выберите файл или перетащите сюда', type: 'Подойдёт только PNG, JPG или WebP.', big: 'Файл больше 10 МБ. Выберите поменьше.', broken: 'Не удалось открыть файл. Попробуйте другой.', lab: 'Логотип', labOwn: 'Готовый макет', mine: 'Ваш дизайн из конструктора: ' },
    kk: { logo: 'Сіздің логотипіңіз', own: 'Дайын макетті жүктеңіз', gis: ['Бізді бағалаңыз', '2GIS', 'пікір қалдыру үшін'], insta: ['Біз', 'Instagram-да', 'профильді ашу үшін'], card: ['Байланысымыз', 'Визитка', 'контактілерді ашу үшін'], tap: 'Телефонды жақындатыңыз',
      drop: 'Файлды таңдаңыз немесе осында сүйреңіз', type: 'Тек PNG, JPG немесе WebP жарайды.', big: 'Файл 10 МБ-тан үлкен. Кішірек файл таңдаңыз.', broken: 'Файл ашылмады. Басқасын көріңіз.', lab: 'Логотип', labOwn: 'Дайын макет', mine: 'Конструктордағы дизайныңыз: ' },
  };
  const PRESETS = [['#111311', '#6bff00'], ['#ffffff', '#d99a1c'], ['#3a0a16', '#eba7ae'], ['#0e2147', '#ff5a4d'], ['#0f3b2e', '#f2d7a0'], ['#f3e9dc', '#1f1b16']];
  // the 2GIS and Instagram marks are cut from the photos of the real cards: [x, y, size]
  const ICON = { gis: ['card-2gis.webp', 63, 157, 262], insta: ['card-instagram.webp', 79, 171, 254] };
  const icon = {};
  let logo = null, used = false;
  const kind = () => $('[name=k]:checked').value, motif = () => $('[name=p]:checked').value;
  const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ink = (h) => (lum(h) > 0.32 ? '#0b0c0b' : '#ffffff');
  const font = (w, s) => { x.font = `${w} ${s}px Onest, system-ui, sans-serif`; };
  const fitText = (t, w, size, max) => { do font(w, size--); while (x.measureText(t).width > max && size > 24); };
  function put(img, a, b, w, h, cover) {
    const k = (cover ? Math.max : Math.min)(w / img.naturalWidth, h / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    x.drawImage(img, cover ? a + (w - dw) / 2 : a, b + (h - dh) / 2, dw, dh);
  }
  function draw() {
    const T = TXT[lang], k = kind(), B = $('#bg').value, A = $('#ac').value, C = ink(B), m = motif();
    x.save(); x.clearRect(0, 0, W, H); x.beginPath(); x.roundRect(0, 0, W, H, 58); x.clip();
    x.fillStyle = k === 'own' ? '#e9ebe6' : B; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    if (k === 'own') {
      if (logo) put(logo, 0, 0, W, H, true);
      else { x.fillStyle = '#0b0c0b'; x.textAlign = 'center'; font(700, 50); x.fillText(T.own, W / 2, H / 2 + 16); }
      x.restore(); return;
    }
    x.fillStyle = A; x.strokeStyle = A;
    if (m === 'wave') { x.beginPath(); x.moveTo(930, 0); x.bezierCurveTo(1120, 230, 1044, 350, 960, 470); x.lineTo(760, H); x.lineTo(W, H); x.lineTo(W, 0); x.fill(); }
    if (m === 'cut') { x.beginPath(); x.moveTo(1010, 0); x.lineTo(800, H); x.lineTo(W, H); x.lineTo(W, 0); x.fill(); }
    if (m === 'rings') { x.lineWidth = 26; for (let r = 90; r < 420; r += 78) { x.beginPath(); x.arc(1150, 700, r, 0, 7); x.stroke(); } }
    const name = $('#title').value.trim();
    x.fillStyle = C; x.strokeStyle = C;
    if (logo) put(logo, 64, 62, 520, 210);
    else if (name) { fitText(name, 800, 108, 780); x.fillText(name, 62, 204); }
    else { x.lineWidth = 3; x.setLineDash([14, 11]); x.beginPath(); x.roundRect(64, 64, 420, 190, 26); x.stroke(); x.setLineDash([]); x.textAlign = 'center'; fitText(T.logo, 700, 40, 360); x.fillText(T.logo, 274, 173); x.textAlign = 'left'; }
    // what opens
    if (icon[k]) { const [, sx, sy, s] = ICON[k]; x.save(); x.beginPath(); x.roundRect(64, 330, 136, 136, 31); x.clip(); x.drawImage(icon[k], sx, sy, s, s, 64, 330, 136, 136); x.restore(); }
    else if (k === 'card') { x.fillStyle = A; x.beginPath(); x.roundRect(64, 330, 136, 136, 31); x.fill(); x.fillStyle = ink(A); x.beginPath(); x.arc(132, 380, 23, 0, 7); x.fill(); x.beginPath(); x.ellipse(132, 446, 42, 32, 0, Math.PI, 0); x.fill(); x.fillStyle = C; }
    font(600, 44); x.fillText(T[k][0], 226, 378); fitText(T[k][1], 800, 80, 560); x.fillText(T[k][1], 224, 455);
    // NFC mark and hint
    x.lineWidth = 4.5; x.lineCap = 'round'; x.beginPath(); x.ellipse(128, 618, 64, 42, 0, 0, 7); x.stroke();
    [12, 25, 38].forEach((r) => { x.beginPath(); x.arc(108, 618, r, -0.72, 0.72); x.stroke(); });
    x.fillStyle = A; x.fillRect(218, 572, 6, 94);
    x.fillStyle = C; fitText(T.tap, 600, 35, 500); x.fillText(T.tap, 246, 608); fitText(T[k][2], 600, 35, 500); x.fillText(T[k][2], 246, 654);
    x.textAlign = 'right'; font(700, 34); x.fillStyle = m === 'wave' || m === 'cut' ? ink(A) : C; if (m !== 'rings') x.fillText('onlytap.kz', W - 52, H - 50);
    x.restore();
  }
  const syncTools = () => {
    const own = kind() === 'own';
    $('#tools').classList.toggle('own', own);
    $('#logoLab').textContent = TXT[lang][own ? 'labOwn' : 'lab'];
    $('#fname').textContent = logo ? logo.fileName : TXT[lang].drop;
    all('#presets button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.bg === $('#bg').value && b.dataset.ac === $('#ac').value));
    if (used) $('#mine').textContent = TXT[lang].mine + describe();
    draw();
  };
  const picked = (n) => $(`[name=${n}]:checked + span`).textContent;
  const describe = () => (kind() === 'own' ? picked('k') : [picked('k'), $('#title').value.trim(), $('#bg').value + ' / ' + $('#ac').value, picked('p')].filter(Boolean).join(', '));
  $('#presets').innerHTML = PRESETS.map(([b, a], i) => `<button type="button" data-bg="${b}" data-ac="${a}" aria-label="Цвета ${i + 1}" style="background:linear-gradient(115deg,${b} 60%,${a} 60.500%)"></button>`).join('');
  $('#presets').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; $('#bg').value = b.dataset.bg; $('#ac').value = b.dataset.ac; syncTools(); };
  $('#tools').addEventListener('input', syncTools);
  $('#tools').addEventListener('submit', (e) => e.preventDefault());
  $('#views').onclick = (e) => { const v = e.target.dataset.v; if (!v) return; $('#view').dataset.view = v; all('#views button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v)); };

  function load(f) {
    const err = $('#logoErr'), T = TXT[lang]; err.textContent = '';
    const fail = (m) => { err.textContent = m; $('#logo').value = ''; };
    if (!f) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(f.type)) return fail(T.type);
    if (f.size > 10485760) return fail(T.big);
    const u = URL.createObjectURL(f), i = new Image();
    i.onload = () => { URL.revokeObjectURL(u); i.fileName = f.name; logo = i; $('#clear').hidden = false; syncTools(); };
    i.onerror = () => { URL.revokeObjectURL(u); fail(T.broken); };
    i.src = u;
  }
  $('#logo').onchange = (e) => load(e.target.files[0]);
  $('#clear').onclick = () => { logo = null; $('#logo').value = ''; $('#logoErr').textContent = ''; $('#clear').hidden = true; syncTools(); $('#logo').focus(); };
  const drop = $('#drop');
  ['dragenter', 'dragover'].forEach((n) => drop.addEventListener(n, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((n) => drop.addEventListener(n, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => load(e.dataTransfer.files[0]));
  $('#save').onclick = () => cv.toBlob((b) => {
    const a = document.createElement('a'), u = URL.createObjectURL(b);
    a.href = u; a.download = 'onlytap-maket.png'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  }, 'image/png');
  $('#useIt').onclick = () => {
    used = true; $(`[name=d][value=${kind() === 'card' ? 'card' : 'own'}]`).checked = true;
    if (!$('#biz').value) $('#biz').value = $('#title').value.trim();
    $('#mine').hidden = false; syncTools(); sum();
  };
  Object.entries(ICON).forEach(([k, [src]]) => { const i = new Image(); i.onload = () => { icon[k] = i; draw(); }; i.src = 'assets/home/' + src; });
  Promise.all([600, 700, 800].map((w) => document.fonts.load(w + ' 40px Onest', 'Аә2G'))).then(draw, () => {});

  // ---------- order ----------
  // price per card: [standard, custom design]
  const price = (q) => (q >= 100 ? [990, 1190] : q >= 10 ? [1490, 1990] : [1990, 2490]);
  const NAMES = {
    ru: { gis: 'Отзывы в 2GIS', insta: 'Instagram', own: 'Индивидуальный дизайн', card: 'Электронная визитка', stamp: 'Карта штампов' },
    kk: { gis: '2GIS пікірлері', insta: 'Instagram', own: 'Жеке дизайн', card: 'Электронды визитка', stamp: 'Мөртабан картасы' },
  };
  const qty = $('#qty');
  const count = () => Math.min(9999, Math.max(1, parseInt(qty.value, 10) || 1));
  const design = () => $('[name=d]:checked').value;
  const total = () => { const p = price(count())[design() === 'own' ? 1 : 0]; return [p, p * count()]; };
  function sum() {
    const [p, t] = total(), stamp = design() === 'stamp';
    $('#qtyLab').hidden = $('#qtyBox').hidden = stamp;
    if (stamp) {
      $('#total').textContent = lang === 'kk' ? '30 күн тегін' : '30 дней бесплатно';
      $('#each').textContent = lang === 'kk' ? 'кейінгі бағасын WhatsApp-та айтамыз' : 'цену после пробы назовём в WhatsApp';
    } else if (design() === 'card') {
      $('#total').textContent = lang === 'kk' ? 'Бағасын есептейміз' : 'Рассчитаем цену';
      $('#each').textContent = lang === 'kk' ? 'және WhatsApp-та жазамыз' : 'и напишем в WhatsApp';
    } else {
      $('#total').textContent = money(t);
      $('#each').textContent = count() + ' × ' + money(p) + (lang === 'kk' ? ', жеткізусіз' : ', без доставки в другие города');
    }
  }
  const setQty = (n) => { qty.value = Math.min(9999, Math.max(1, n)); sum(); };
  $('#minus').onclick = () => setQty(count() - 1);
  $('#plus').onclick = () => setQty(count() + 1);
  qty.oninput = sum; qty.onblur = () => setQty(count());
  $('#design').onchange = () => { used = false; $('#mine').hidden = true; sum(); };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-q],[data-d]'); if (!a) return;
    if (a.dataset.q) setQty(+a.dataset.q);
    if (a.dataset.d) { $(`[name=d][value=${a.dataset.d}]`).checked = true; used = false; $('#mine').hidden = true; sum(); }
  });
  $('#form').addEventListener('submit', (e) => {
    e.preventDefault(); setQty(count());
    const kk = lang === 'kk', d = design(), biz = $('#biz').value.trim(), city = $('#city').value.trim();
    const text = [
      d === 'stamp' ? (kk ? 'Сәлеметсіз бе! OnlyTap мөртабан картасын қосқым келеді.' : 'Здравствуйте! Хочу подключить карту штампов OnlyTap.') : kk ? 'Сәлеметсіз бе! OnlyTap картасына тапсырыс бергім келеді.' : 'Здравствуйте! Хочу заказать карты OnlyTap.',
      d !== 'stamp' && (kk ? 'Карта: ' : 'Карта: ') + NAMES[lang][d],
      used && (kk ? 'Конструктордағы дизайн: ' : 'Дизайн из конструктора: ') + describe(),
      d !== 'stamp' && (kk ? 'Саны: ' : 'Количество: ') + count(),
      d !== 'card' && d !== 'stamp' && (kk ? 'Сомасы: ' : 'Сумма на сайте: ') + money(total()[1]),
      biz && (kk ? 'Бизнес: ' : 'Бизнес: ') + biz,
      city && (kk ? 'Қала: ' : 'Город: ') + city,
    ].filter(Boolean).join('\n');
    window.open('https://wa.me/77066331701?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });

  // ---------- language ----------
  const texts = all('[data-kk]').map((n) => [n, n.textContent, n.dataset.kk]);
  const titleRu = document.title;
  function setLang(l) {
    lang = l; document.documentElement.lang = l;
    texts.forEach(([n, ru, kk]) => { n.textContent = l === 'kk' ? kk : ru; });
    document.title = l === 'kk' ? 'Бизнеске арналған NFC-карталар — OnlyTap.kz' : titleRu;
    const b = $('#lang'); b.textContent = l === 'kk' ? 'Рус' : 'Қаз'; b.lang = l === 'kk' ? 'ru' : 'kk';
    b.setAttribute('aria-label', l === 'kk' ? 'Русский' : 'Қазақша');
    const h = $('#hero'), file = l === 'kk' ? '-kk' : '';
    if (!h.src.endsWith(`hero-tap-10${file}.mp4`)) { h.poster = `assets/home/hero-tap${file}.jpg`; h.src = `assets/home/hero-tap-10${file}.mp4`; if (!calm && !h.held) h.play().catch(() => {}); }
    sum(); syncTools();
  }
  $('#lang').onclick = () => { setLang(lang === 'kk' ? 'ru' : 'kk'); try { localStorage.setItem('site-lang', lang); } catch {} };
  let saved = null; try { saved = localStorage.getItem('site-lang'); } catch {}
  setLang((new URLSearchParams(location.search).get('lang') || saved) === 'kk' ? 'kk' : 'ru');
}
