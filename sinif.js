/* Sınıf sayfası: bir sınıfa ait oyunlar, öğretmen etkinlikleri, çalışma kâğıtları ve "Bu Hafta" */
(function () {
  initPage();
  const root = document.getElementById('sp');
  const params = new URLSearchParams(location.search);
  const GRADES = [5, 6, 7, 8];
  const g = GRADES.includes(+params.get('s')) ? +params.get('s') : 5;
  // Tema filtre çubuğu kaldırıldı (11 Aralık): sınıf sayfasında her zaman tüm içerik görünür
  let tema = '';
  if (tema && !(UNITS[g] || []).includes(tema)) tema = '';
  const COLOR = { 5: 'm', 6: 'l', 7: 'y', 8: 'm' };
  let acts = null; // öğretmen etkinlikleri (veritabanından)

  document.title = `${g}. Sınıf Matematik: Oyunlar, Etkinlikler, Çalışma Kâğıtları | Hipotenüs`;
  const canon = document.getElementById('canon'); if (canon) canon.href = `https://hipotenusmatematik.com/sinif.html?s=${g}`;

  // ---- Bu hafta (MEB taslak çerçeve planından) ----
  const AYLAR = { ocak: 0, şubat: 1, mart: 2, nisan: 3, mayıs: 4, haziran: 5, temmuz: 6, ağustos: 7, eylül: 8, ekim: 9, kasım: 10, aralık: 11 };
  function range(t) {
    const m = String(t || '').toLocaleLowerCase('tr').match(/(\d+)\s*([a-zçğıöşü]+)?\s*-\s*(\d+)\s*([a-zçğıöşü]+)/);
    if (!m) return null;
    const m2 = AYLAR[m[4]], m1 = m[2] && AYLAR[m[2]] != null ? AYLAR[m[2]] : m2;
    if (m2 == null) return null;
    const y = mo => (mo >= 8 ? 2026 : 2027);
    return [new Date(y(m1), m1, +m[1]), new Date(y(m2), m2, +m[3], 23, 59)];
  }
  function thisWeek() {
    if (typeof KAZANIM_PLAN === 'undefined') return null;
    const p = KAZANIM_PLAN.find(x => x.sinif === g); if (!p) return null;
    const now = new Date(); let last = null, prev = null;
    for (const it of p.items) {
      if (it.ozel) { prev = it; continue; }
      const r = range(it.tarih); if (!r) continue;
      if (now >= r[0] && now <= r[1]) return { w: it };
      if (now < r[0]) return { w: it, next: true, before: prev }; // tatildeyiz → sıradaki hafta
      last = it; prev = null;
    }
    return last ? { w: last } : null;
  }
  // Haftanın konusunu sitedeki temalarla eşleştir
  function weekUnits(w) {
    const up = s => s.toLocaleUpperCase('tr');
    const hay = up(`${(w.tema || []).join(' ')} ${w.konu || ''}`);
    return (UNITS[g] || []).filter(u => hay.includes(up(u)));
  }

  // Oyunlar bölümündeki ünite çubuğu: '' = tümü, yoksa seçili ünitenin adı
  let oyunUnite = '';
  const yarismaMi = x => x.type === 'Yarışma';
  const games = () => BUILTIN_GAMES.filter(x => !yarismaMi(x) && x.grades.includes(g) && (!oyunUnite || gameUnit(x, g) === oyunUnite));
  const yarismalar = () => BUILTIN_GAMES.filter(x => yarismaMi(x) && x.grades.includes(g));
  const materyaller = () => (typeof WORKSHEETS !== 'undefined' ? WORKSHEETS : []).filter(x => x.tur === 'set' && (x.grades || [x.grade]).includes(g));
  const sheets = () => (typeof WORKSHEETS !== 'undefined' ? WORKSHEETS : []).filter(x => x.tur !== 'set' && x.grade === g && (!tema || gameUnit(x, g) === tema));
  const countFor = u => BUILTIN_GAMES.filter(x => x.grades.includes(g) && gameUnit(x, g) === u).length
    + (typeof WORKSHEETS !== 'undefined' ? WORKSHEETS : []).filter(x => x.grade === g && x.unit === u).length
    + (acts ? acts.filter(a => a.unit === u).length : 0);

  function weekBox() {
    const T = thisWeek(); if (!T) return '';
    const w = T.w, us = weekUnits(w);
    const recG = BUILTIN_GAMES.filter(x => x.grades.includes(g) && us.includes(gameUnit(x, g)));
    const recS = (typeof WORKSHEETS !== 'undefined' ? WORKSHEETS : []).filter(x => x.grade === g && us.includes(x.unit));
    const out = (w.ciktilar || [])[0];
    const rec = [...recG.map(x => `<a class="sp-rec" href="${x.href}"><span>${x.icon}</span>${esc(x.title.split(':')[0])}</a>`),
      ...recS.map(x => `<a class="sp-rec" href="${x.pdf}" target="_blank" rel="noopener"><span>📄</span>${esc(x.title)}</a>`)].slice(0, 4).join('');
    return `<section class="sp-week">
      <div class="sp-week-h"><span class="sp-badge">⭐ ${T.next ? 'Sıradaki Hafta' : 'Bu Hafta'}</span><small>${w.no}. hafta · ${esc(w.tarih || '')}</small></div>
      ${T.before && T.before.ozel === 'tatil' ? `<p class="sp-holiday">🏖️ ${esc(T.before.metin)}</p>` : ''}
      <h2>${esc(w.konu ? w.konu.split('\n')[0].replace(/^M\.\d+\.\d+\.\d+\.\s*/, '') : (w.tema || []).join(', '))}</h2>
      ${us.length ? `<p class="sp-week-t">${us.map(u => `<span class="sp-wt">${esc(unitLabel(g, u))}</span>`).join(' ')}</p>` : ''}
      ${out ? `<p class="sp-out">${esc(out.metin)}</p>` : ''}
      ${rec ? `<div class="sp-recs"><b>Bu hafta için:</b>${rec}</div>` : ''}
    </section>`;
  }

  function wsCard(w) {
    return `<a class="card sp-ws" href="${w.pdf}" target="_blank" rel="noopener">
      <div class="sp-ws-ust"><span class="sp-ws-bant">📝 Çalışma Kâğıdı</span><span class="sp-ws-kagit"><img src="${w.thumb}" alt="" loading="lazy" width="397" height="562"></span></div>
      <div class="sp-ws-alt"><h3>${esc(w.title)}</h3>
        <div class="sp-ws-bilgi"><span class="sp-ws-unite">${esc(w.unit)}</span>${String(w.info).split(' · ').map(x => `<span>${x}</span>`).join('')}</div>
        <span class="sp-pdf">📄 PDF’i aç</span></div>
    </a>`;
  }

  // ---- Kategori kartları (5–8. sınıf sayfası) ----
  let bolum = params.get('b') || '';
  const say = (n, t) => `${n} ${t}`;
  const KAT = [
    { id: 'oyunlar', href: `oyunlar.html?sinif=${g}`, ik: '🎲', ad: 'Oyunlar', alt: () => say(BUILTIN_GAMES.filter(x => !yarismaMi(x) && x.grades.includes(g)).length, 'oyun') },
    { id: 'yarisma', ik: '🎤', ad: 'Yarışmalar', alt: () => yarismalar().length ? say(yarismalar().length, 'yarışma') : 'Yakında' },
    { id: 'materyal', ik: '🧰', ad: 'Sınıf İçi Materyal', alt: () => { const m = haftaMateryal(); return m ? 'Bu hafta: ' + m.title.split('·')[0].trim() : (materyaller().length ? say(materyaller().length, 'materyal') : 'Yakında'); } },
    { id: 'calisma', href: `calisma-kagitlari.html?sinif=${g}`, ik: '📝', ad: 'Çalışma Kâğıtları', alt: () => sheets().length ? say(sheets().length, 'kâğıt') : 'Yakında' },
    { id: 'etkinlik', ik: '🧩', ad: 'Öğretmen Etkinlikleri', alt: () => acts == null ? 'Yükleniyor…' : acts.length ? say(acts.length, 'etkinlik') : 'Yakında' },
    { id: 'hafta', ik: '🎯', ad: 'Bu Haftanın Kazanımı', alt: () => { const T = thisWeek(); return T ? `${T.w.no}. hafta${T.next ? ' (sıradaki)' : ''}` : 'Takvim'; } },
  ];
  if (!KAT.some(k => k.id === bolum)) bolum = '';
  document.body.classList.add('ana-lila'); // sınıf sayfası tamamen lila zeminli
  // Haftanın somut materyali: haftanın temasıyla eşleşen materyal
  function haftaMateryal() {
    const T = thisWeek(); if (!T) return null;
    const us = weekUnits(T.w);
    return materyaller().find(x => us.includes(x.unit)) || null;
  }
  function matKart(x, bu) {
    return `<a class="card sp-mat${bu ? ' bu' : ''}" href="${x.pdf}" target="_blank" rel="noopener">
      <span class="sp-mat-res"><img src="${x.thumb}" alt="" loading="lazy" width="397" height="562"></span>
      <span class="sp-mat-ic">${bu ? '<span class="sp-mat-bant">⭐ Bu haftanın materyali</span>' : ''}<b>${esc(x.title)}</b><small>${esc(x.text)}</small><span class="sp-mat-alt"><span class="sp-ws-unite">${esc(x.unit || '')}</span><span class="sp-pdf">✂️ Kes-yapıştır PDF</span></span></span>
    </a>`;
  }
  function matSec() {
    const bu = haftaMateryal(), dig = materyaller().filter(x => x !== bu);
    return `<section class="sp-sec"><div class="sp-sec-h"><h2>🧰 Sınıf İçi Materyal</h2></div>
      ${bu ? matKart(bu, true) : '<p class="sp-mat-yok">Bu haftanın konusu için somut materyal hazırlanıyor. Diğer materyallere göz atabilirsin.</p>'}
      ${dig.length ? `<h3 class="sp-mat-h">Diğer materyaller</h3><div class="sp-mat-liste">${dig.map(x => matKart(x)).join('')}</div>` : ''}
    </section>`;
  }

  // Sınıf Modu kartı: haftanın konusuyla, tahtada bu sınıf açık başlar
  function dersKart() {
    const T = thisWeek(), u = typeof Auth !== 'undefined' && Auth.current();
    const konu = T && T.w.konu ? T.w.konu.split('\n').map(k => k.replace(/^M\.\d+\.\d+\.\d+\.\s*/, '')).join(' · ') : 'Dersi tahtada aç';
    return `<a class="sp-ders" id="sinifModuKart" href="sinif-modu.html?sinif=${g}${T ? `&hafta=${T.w.no}` : ''}"${u && u.role !== 'ogretmen' ? ' hidden' : ''}>
      <span class="sp-ders-ik" aria-hidden="true">🏫</span>
      <span class="sp-ders-ic"><small>${T && T.next ? 'Sıradaki haftanın dersi' : 'Bu haftanın dersi'}${T && T.w.tarih ? ` · ${esc(T.w.tarih)}` : ''}</small><b>${esc(konu)}</b></span>
      <span class="sp-ders-ac">▶ Tahtada aç</span></a>`;
  }
  function render() {
    const gs = games(), ss = sheets();
    const units = UNITS[g] || [];
    const actList = acts ? acts.filter(a => !tema || a.unit === tema) : null;
    root.innerHTML = `
      <div class="sp-hero ${COLOR[g]}">
        <div class="wrap sp-hero-in">
          <span class="sp-num" aria-hidden="true">${g}<span class="sp-nokta">.</span></span>
          <div><h1><span class="sr-only">${g}. </span>Sınıf Matematik</h1></div>
          <nav class="sp-switch" aria-label="Sınıf değiştir">${GRADES.map(x => `<a href="sinif.html?s=${x}${bolum ? `&b=${bolum}` : ''}" class="${x === g ? 'on' : ''}" aria-current="${x === g ? 'page' : 'false'}">${x}</a>`).join('')}</nav>
        </div>
      </div>
      <div class="wrap sp-main">
        ${bolum ? `<a class="sp-geri" href="sinif.html?s=${g}">‹ ${g}. Sınıf kategorileri</a>` : ''}
        ${bolum ? '' : dersKart()}
        <div class="sp-kat" role="group" aria-label="Kategoriler"${bolum ? ' hidden' : ''}>
          ${KAT.map(k => `<a class="sp-kat-k ${k.id}" href="${k.href || `sinif.html?s=${g}&b=${k.id}`}"><span class="sp-kat-ik" aria-hidden="true">${k.ik}</span><b>${k.ad}</b><small>${k.alt()}</small></a>`).join('')}
        </div>
        <div id="spBolum">
        ${bolum === 'oyunlar' ? `<section class="sp-sec">
          <div class="sp-sec-h"><h2>🎲 Oyunlar</h2><a href="oyunlar.html?sinif=${g}">Tümü →</a></div>
          <div class="sp-unite-cubuk" role="group" aria-label="Ünite seç" style="--n:${units.length + 1 > 8 ? Math.ceil((units.length + 1) / 2) : units.length + 1}">
            <button type="button" class="sp-un r0" data-u="" aria-pressed="${!oyunUnite}">Tümü</button>
            ${units.map((u, i) => `<button type="button" class="sp-un r${(i + 1) % 3}${BUILTIN_GAMES.some(x => x.grades.includes(g) && gameUnit(x, g) === u) ? '' : ' bos'}" data-u="${esc(u)}" aria-pressed="${oyunUnite === u}" title="${esc(u)}">${i + 1}. Ünite</button>`).join('')}
          </div>
          ${oyunUnite ? `<p class="sp-unite-ad">${units.indexOf(oyunUnite) + 1}. Ünite · ${esc(oyunUnite)}</p>` : ''}
          ${gs.length ? `<div class="grid home-games sp-oyun-grid">${gs.map(x => builtinCard(x, g)).join('')}</div>` : '<div class="empty sp-empty">Bu ünitede henüz oyun yok. Diğer ünitelere göz at!</div>'}
        </section>` : ''}
        ${bolum === 'yarisma' ? `<section class="sp-sec"><div class="sp-sec-h"><h2>🎤 Yarışmalar</h2></div>${yarismalar().length ? `<div class="grid home-games sp-oyun-grid">${yarismalar().map(x => builtinCard(x, g)).join('')}</div>` : '<div class="empty sp-empty">Bu sınıf için henüz yarışma yok.</div>'}</section>` : ''}
        ${bolum === 'materyal' ? matSec() : ''}
        ${bolum === 'calisma' ? `<section class="sp-sec">
          <div class="sp-sec-h"><h2>📝 Çalışma Kâğıtları</h2><a href="calisma-kagitlari.html?sinif=${g}">Tümü →</a></div>
          ${ss.length ? `<div class="grid sp-ws-grid">${ss.map(wsCard).join('')}</div>` : '<div class="empty sp-empty">Bu seçimde henüz çalışma kâğıdı yok.</div>'}
        </section>` : ''}
        ${bolum === 'etkinlik' ? `<section class="sp-sec">
          <div class="sp-sec-h"><h2>🧩 Öğretmen Etkinlikleri</h2><a href="oyunlar.html?sinif=${g}">Tümü →</a></div>
          ${actList == null ? '<div class="grid"><div class="skeleton"></div><div class="skeleton"></div></div>'
            : actList.length ? `<div class="grid sp-act-grid">${actList.map(activityCard).join('')}</div>` : '<div class="empty sp-empty">Bu seçimde henüz öğretmen etkinliği yok.</div>'}
        </section>` : ''}
        ${bolum === 'hafta' ? (weekBox() || '<div class="empty sp-empty">Bu hafta için kazanım bilgisi bulunamadı.</div>') : ''}
        </div>

        <a class="sp-teacher" href="kazanimlar.html?sinif=${g}">
          <span>📋</span><div><b>Öğretmenler için: ${g}. sınıf haftalık kazanımlar</b><small>MEB 2026-2027 çerçeve planı · öğrenme çıktıları · süreç bileşenleri</small></div><span class="gp-go">›</span>
        </a>
      </div>`;
    const ust = (document.querySelector(".site-header")?.offsetHeight || 0) + (root.querySelector(".sp-hero")?.offsetHeight || 0);
    document.documentElement.style.setProperty("--sp-ust", ust + "px");
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('.sp-un'); if (!b) return;
    oyunUnite = b.dataset.u; render();
  });
  render();
  (async () => {
    if (typeof DB === 'undefined' || !DB.ok()) { acts = []; return render(); }
    try { acts = await DB.list({ grade: g, limit: 40 }); } catch { acts = []; }
    render();
  })();
})();
