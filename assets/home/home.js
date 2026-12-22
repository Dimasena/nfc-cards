{
  const $ = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  let lang = 'ru';
  const nbsp = '\u00a0';
  const money = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, nbsp) + nbsp + '₸';

  // ---------- hero demo ----------
  const demo = $('#demo');
  demo.addEventListener('click', (e) => {
    const v = e.target.dataset.v; if (!v) return;
    demo.dataset.on = v;
    all('.pick button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v));
    demo.classList.remove('tap'); void demo.offsetWidth; demo.classList.add('tap');
  });

  // ---------- order ----------
  // price per card: [standard, custom design]
  const price = (q) => (q >= 100 ? [990, 1190] : q >= 10 ? [1490, 1990] : [1990, 2490]);
  const NAMES = {
    ru: { gis: 'Отзывы в 2GIS', insta: 'Instagram', own: 'Индивидуальный дизайн', card: 'Электронная визитка' },
    kk: { gis: '2GIS пікірлері', insta: 'Instagram', own: 'Жеке дизайн', card: 'Электронды визитка' },
  };
  const qty = $('#qty');
  const count = () => Math.min(9999, Math.max(1, parseInt(qty.value, 10) || 1));
  const design = () => $('[name=d]:checked').value;
  const total = () => { const p = price(count())[design() === 'own' ? 1 : 0]; return [p, p * count()]; };
  function sum() {
    const [p, t] = total();
    if (design() === 'card') {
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
  $('#design').onchange = sum;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-q],[data-d]'); if (!a) return;
    if (a.dataset.q) setQty(+a.dataset.q);
    if (a.dataset.d) { $(`[name=d][value=${a.dataset.d}]`).checked = true; sum(); }
  });
  $('#form').addEventListener('submit', (e) => {
    e.preventDefault(); setQty(count());
    const kk = lang === 'kk', d = design(), biz = $('#biz').value.trim(), city = $('#city').value.trim();
    const text = [
      kk ? 'Сәлеметсіз бе! OnlyTap картасына тапсырыс бергім келеді.' : 'Здравствуйте! Хочу заказать карты OnlyTap.',
      (kk ? 'Карта: ' : 'Карта: ') + NAMES[lang][d],
      (kk ? 'Саны: ' : 'Количество: ') + count(),
      d !== 'card' && (kk ? 'Сомасы: ' : 'Сумма на сайте: ') + money(total()[1]),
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
    sum();
  }
  $('#lang').onclick = () => { setLang(lang === 'kk' ? 'ru' : 'kk'); try { localStorage.setItem('site-lang', lang); } catch {} };
  let saved = null; try { saved = localStorage.getItem('site-lang'); } catch {}
  setLang((new URLSearchParams(location.search).get('lang') || saved) === 'kk' ? 'kk' : 'ru');
}
