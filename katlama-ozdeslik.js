/* Katlama ve Kesme: Özdeşlikler (8. sınıf). Kâğıt ekranda gerçekten katlanır, kesilir, açılır; kalan alan iki kare farkıyla yazılır.
   Bütün sorular, sayılar ve çizimler Hipotenüs’e aittir. Kâğıt 100 × 100 birim; "sag": sol yarı sağın üstüne, "alt": üst yarı altın üstüne. */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const E = '−', u2 = t => `${t}<sup>2</sup>`;
  const D = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const kay = (p, dx, dy) => p.map(([x, y]) => [x + dx, y + dy]);

  // kat: [yön, çizgi]; kes: katlı kâğıtta kesilen çokgen; et: [x, y, yazı]; tek: bir kattan çıkan alan
  // k(A−B)(A+B): çarpanlı sonuç; S: kenar, R: x’in önündeki sayı (toplam kesilen = R²)
  const SORULAR = [
    { renk: ['#8FC7F2', '#5FA6DD'], kat: [['sag', 50]], kes: [[62, 64], [90, 64], [90, 36]], et: [[76, 73, '2x'], [95, 52, '2x']],
      metin: 'Defne, bir kenarı <b>10 cm</b> olan kare kâğıdı bir kez ortadan katlıyor. Katlı kâğıdın <b>içinden</b>, dik kenarları <b>2x cm</b> ve <b>2x cm</b> olan bir dik üçgen kesip çıkarıyor ve kâğıdı açıyor.',
      sekil: 'Üçgenin alanı = 2x · 2x ÷ 2', tek: ['2x²', '4x²', '4x'], parca: 2, parcaNot: 'Kesik, kat çizgisine değmiyor. Her kattan ayrı bir üçgen çıktı.',
      yan: h => [[h[0]], [h[0], kay(h[0], -52, 0)]], S: '10', S2: '100', R: '2x', T: '4x²', k: 4, A: '5', B: 'x' },
    { renk: ['#FFB27A', '#EE8B45'], kat: [['sag', 50]], kes: D(50, 36, 14, 28), et: [[57, 31, 'x'], [70, 52, '2x']],
      metin: 'Baran, bir kenarı <b>12 cm</b> olan kare kâğıdı bir kez ortadan katlıyor. <b>Kat çizgisine bitişik</b>, kenarları <b>x cm</b> ve <b>2x cm</b> olan bir dikdörtgen kesip çıkarıyor ve kâğıdı açıyor.',
      sekil: 'Dikdörtgenin alanı = x · 2x', tek: ['2x²', '3x', '4x²'], parca: 1, parcaNot: 'Kesik, kat çizgisine bitişik. İki parça birleşti ve kenarı 2x olan <b>tek bir kare</b> delik oluştu.',
      yan: () => [[D(50, 36, 14, 28)], [D(14, 36, 14, 28), D(72, 36, 14, 28)]], S: '12', S2: '144', R: '2x', T: '4x²', k: 4, A: '6', B: 'x' },
    { renk: ['#9EE6C9', '#5CC79E'], kat: [['sag', 50], ['alt', 50]], kes: D(63, 63, 24, 24), et: [[75, 60, '2x'], [93, 77, '2x']],
      metin: 'Mira, bir kenarı <b>16 cm</b> olan kare kâğıdı önce sağa, sonra aşağıya katlıyor. Katlı kâğıdın <b>içinden</b>, bir kenarı <b>2x cm</b> olan bir kare kesip çıkarıyor ve kâğıdı açıyor.',
      sekil: 'Karenin alanı = 2x · 2x', tek: ['4x²', '2x²', '4x'], parca: 4, parcaNot: 'Kâğıt 4 kattı ve kesik kat çizgilerine değmiyor. Dört ayrı delik oluştu.',
      yan: h => [[h[0]], [h[0], D(13, 63, 24, 24)]], S: '16', S2: '256', R: '4x', T: '16x²', k: 16, A: '4', B: 'x' },
    { renk: ['#C8A2E8', '#A777D1'], kat: [['sag', 50], ['alt', 50]], kes: D(50, 50, 18, 18), et: [[59, 75, 'x'], [73, 61, 'x']],
      metin: 'Kuzey, bir kenarı <b>6y cm</b> olan kare kâğıdı önce sağa, sonra aşağıya katlıyor. <b>Kat çizgilerinin birleştiği köşeden</b>, bir kenarı <b>x cm</b> olan bir kare kesip çıkarıyor ve kâğıdı açıyor.',
      sekil: 'Karenin alanı = x · x', tek: ['x²', '2x', '4x²'], parca: 1, parcaNot: 'Bu köşe, kâğıdın tam ortasıydı. Dört küçük kare birleşti ve kenarı 2x olan <b>tek bir kare</b> delik oluştu.',
      yan: () => [[D(50, 50, 18, 18)], [D(0, 0, 18, 18), D(82, 0, 18, 18), D(0, 82, 18, 18), D(82, 82, 18, 18)]], S: '6y', S2: '36y²', R: '2x', T: '4x²', k: 4, A: '3y', B: 'x' },
    { renk: ['#FFD84D', '#E8B800'], kat: [['sag', 50], ['sag', 75]], kes: D(80.5, 43, 14, 14), et: [[87.5, 39, '2x'], [87.5, 66, '2x']],
      metin: 'Asya, bir kenarı <b>20 cm</b> olan kare kâğıdı <b>iki kez üst üste sağa</b> katlayıp ince bir şerit yapıyor. Şeridin <b>içinden</b>, bir kenarı <b>2x cm</b> olan bir kare kesip çıkarıyor ve kâğıdı açıyor.',
      sekil: 'Karenin alanı = 2x · 2x', tek: ['4x²', '2x²', '8x'], parca: 4, parcaNot: 'Şerit 4 kattı. Dört kare delik <b>yan yana</b> dizildi.',
      yan: h => [[h[0], D(55.5, 43, 14, 14)], [D(18, 18, 14, 14), D(68, 18, 14, 14), D(18, 68, 14, 14), D(68, 68, 14, 14)]], S: '20', S2: '400', R: '4x', T: '16x²', k: 16, A: '5', B: 'x' },
    { renk: ['#FFB3C4', '#F0869F'], kat: [['sag', 50], ['alt', 50]], kes: D(78, 78, 22, 22), et: [[89, 75, '3x'], [73, 91, '3x']],
      metin: 'Toprak, bir kenarı <b>10y cm</b> olan kare kâğıdı önce sağa, sonra aşağıya katlıyor. <b>Kat çizgilerinin karşısındaki köşeden</b>, bir kenarı <b>3x cm</b> olan bir kare kesip çıkarıyor ve kâğıdı açıyor.',
      sekil: 'Karenin alanı = 3x · 3x', tek: ['9x²', '3x²', '6x'], parca: 4, parcaNot: 'Bu köşe, kâğıdın kendi köşesiydi. <b>Dört köşeden</b> birer kare eksildi.',
      yan: () => [[D(78, 78, 22, 22)], [D(28, 28, 44, 44)]], S: '10y', S2: '100y²', R: '6x', T: '36x²', k: 4, A: '5y', B: '3x' },
    { renk: ['#7FD6DC', '#45B3BB'], kat: [['sag', 50], ['alt', 50]], kes: [[50, 50], [68, 50], [50, 86]], et: [[59, 47, '3x'], [44, 70, '6x']],
      metin: 'Ela, bir kenarı <b>18 cm</b> olan kare kâğıdı önce sağa, sonra aşağıya katlıyor. <b>Kat çizgilerinin birleştiği köşeden</b>, dik kenarları <b>3x cm</b> ve <b>6x cm</b> olan bir dik üçgen kesip çıkarıyor ve kâğıdı açıyor.',
      sekil: 'Üçgenin alanı = 3x · 6x ÷ 2', tek: ['9x²', '18x²', '9x'], parca: 1, parcaNot: 'Dört dik üçgen ortada birleşti ve <b>tek bir eşkenar dörtgen</b> delik oluştu.',
      yan: h => [[h[0]], [h[0], kay(h[0], -36, 0)].concat([kay(h[0], 0, -42), kay(h[0], -36, -42)])], S: '18', S2: '324', R: '6x', T: '36x²', k: 36, A: '3', B: 'x' },
    { ozel: 1, metin: 'Atlas, bir kenarı <b>3x cm</b> olan kare kartonun köşesinden, bir kenarı <b>y cm</b> olan bir kareyi kesip atıyor. Kalan parçayı düz bir çizgiyle ikiye ayırıyor ve küçük parçayı <b>döndürüp</b> diğerinin yanına ekleyerek bir dikdörtgen yapıyor.' },
  ];
  // Yazım yardımcıları: "4x²" → üslü html
  const h = t => String(t).replace(/([a-z0-9])²/g, '$1<sup>2</sup>').replace(/-/g, E);
  const car = (k, a, b) => `${k > 1 ? k : ''}(${a} ${E} ${b})(${a} + ${b})`;

  // ---------- Kâğıt ----------
  const ayna = (p, [y, c]) => p.map(([a, b]) => (y === 'sag' ? [2 * c - a, b] : [a, 2 * c - b]));
  // son: katlı haldeki kesikler → n. aşamadaki (n kat kalmış) kesikler
  function delikler(kat, son, n) { let l = son; for (let i = kat.length - 1; i >= n; i--) l = l.concat(l.map(p => ayna(p, kat[i]))); return l; }
  function bolge(kat, n) { let r = [0, 0, 100, 100]; for (let i = 0; i < n; i++) r = kat[i][0] === 'sag' ? [kat[i][1], r[1], r[2], r[3]] : [r[0], kat[i][1], r[2], r[3]]; return r; }
  const yol = p => 'M' + p.map(q => q.map(v => +v.toFixed(2)).join(' ')).join('L') + 'Z';
  const ton = (Q, n) => (n === 0 ? Q.renk[0] : Q.renk[1]);
  function levha(Q, n, kesikler, renk) {
    const [a, b, c, d] = bolge(Q.kat, n);
    // delikler maskeyle açılır: üst üste gelen ya da birleşen kesiklerde iz kalmaz
    const id = 'km' + (++levha.no);
    return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-120" y="-120" width="340" height="340"><rect x="${a}" y="${b}" width="${c - a}" height="${d - b}" fill="#fff"/>${kesikler.map(p => `<path d="${yol(p)}" fill="#000" stroke="#000" stroke-width=".4"/>`).join('')}</mask><rect x="${a}" y="${b}" width="${c - a}" height="${d - b}" fill="${renk}" mask="url(#${id})"/>`;
  }
  levha.no = 0;
  const kivrim = (Q, n) => { // açılmış kâğıtta kat izleri
    let g = ''; for (let i = 0; i < Q.kat.length; i++) { if (i < n) continue; const [y, c] = Q.kat[i], r = bolge(Q.kat, n), l = [c]; for (let j = i - 1; j >= n; j--) if (Q.kat[j][0] === y) l.push(...l.map(v => 2 * Q.kat[j][1] - v)); l.forEach(v => { g += y === 'sag' ? `<path d="M${v} ${r[1]}V${r[3]}"/>` : `<path d="M${r[0]} ${v}H${r[2]}"/>`; }); }
    return `<g stroke="#2D2440" stroke-opacity=".45" stroke-width=".7" stroke-dasharray="2.5 2" fill="none">${g}</g>`;
  };
  const cerceve = ic => `<svg viewBox="-12 -13 124 124" class="kko-svg" role="img" aria-label="Kâğıt modeli"><g style="filter:drop-shadow(0 1.5px 1.5px rgba(45,36,64,.35))">${ic}</g></svg>`;
  const yaziS = (x, y, t, c = '') => `<text x="${x}" y="${y}" text-anchor="middle" class="kko-et ${c}">${t}</text>`;
  const kenar = t => `<path d="M0 -4H100M0 -6V-2M100 -6V-2" stroke="#2D2440" stroke-width=".8"/>` + yaziS(50, -6.5, t + ' cm');
  // n kat varken, n+1. katlama/açma: c −1 (açık) → 1 (kapalı)
  function ara(Q, n, son, c) {
    const [y, cz] = Q.kat[n], k = delikler(Q.kat, son, n + 1);
    const t = y === 'sag' ? `translate(${cz} 0) scale(${c.toFixed(3)} 1) translate(${-cz} 0)` : `translate(0 ${cz}) scale(1 ${c.toFixed(3)}) translate(0 ${-cz})`;
    return cerceve(levha(Q, n + 1, k, ton(Q, n)) + `<g transform="${t}">${levha(Q, n + 1, k, c > 0 ? Q.renk[1] : ton(Q, n))}</g>`);
  }
  const duz = (Q, n, son, ek = '') => cerceve(levha(Q, n, delikler(Q.kat, son, n), ton(Q, n)) + ek);
  const sade = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function oynat(ms, ciz, bitti) {
    if (sade || document.hidden) { ciz(1); bitti(); return; }
    let t0 = null, son = false; const bit = () => { if (!son) { son = true; ciz(1); bitti(); } };
    const f = t => { if (son) return; if (t0 === null) t0 = t; const p = Math.min(1, (t - t0) / ms); ciz(p < .5 ? 2 * p * p : 1 - Math.pow(2 - 2 * p, 2) / 2); p < 1 ? requestAnimationFrame(f) : bit(); };
    requestAnimationFrame(f); setTimeout(bit, ms + 600);
  }
  const mini = (Q, l) => `<svg viewBox="-4 -4 108 108" class="kko-mini">${levha(Q, 0, l, Q.renk[0])}${kivrim(Q, 0)}</svg>`;

  // ---------- Akış ----------
  let idx = 0, puan = 0, hatasiz = true;
  const $ = s => stage.querySelector(s);
  const basa = () => { const b = document.querySelector('.site-header'); scrollTo({ top: Math.max(0, stage.getBoundingClientRect().top + scrollY - (b ? b.offsetHeight : 0) - 4), behavior: 'instant' }); };
  const not = (t, ok) => { if (!ok) hatasiz = false; const m = $('#kkoNot'); m.className = 'kko-not ' + (ok ? 'tam' : 'yok'); m.innerHTML = t; };
  const kayit = t => $('#kkoKayit').insertAdjacentHTML('beforeend', `<li>${t}</li>`);
  function sor(baslik, liste, oldu, sinif = '') { // liste: [html, doğru mu, yanlış açıklaması]
    const L = shuffle(liste);
    $('#kkoYon').innerHTML = baslik;
    $('#kkoIs').innerHTML = `<div class="kko-sec ${sinif}">${L.map((o, i) => `<button data-i="${i}"${o[1] ? ' data-d' : ''}>${o[0]}</button>`).join('')}</div>`;
    $('#kkoIs').querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      const o = L[+b.dataset.i];
      if (!o[1]) { b.classList.add('hata'); b.disabled = true; not(o[2]); return; }
      $('#kkoIs').innerHTML = ''; oldu();
    }));
  }
  function dugme(yazi, baslik, is) {
    $('#kkoYon').innerHTML = baslik;
    $('#kkoIs').innerHTML = `<button class="btn btn-yellow" id="kkoD">${yazi}</button>`;
    $('#kkoD').addEventListener('click', () => { $('#kkoIs').innerHTML = ''; is(); });
  }
  function kur(Q) {
    hatasiz = true;
    stage.innerHTML = `${progressBar(idx, SORULAR.length)}
      <div class="kko-soru"><span class="fy-qno">${idx + 1}. Soru</span><p>${Q.metin}</p><p class="kko-q">${Q.ozel ? 'Bu işlem hangi özdeşliği modeller?' : 'Kalan kâğıdın alanını (cm²) veren ifade hangisidir?'}</p></div>
      <div class="kko-duzen"><div class="kko-sahne"><div id="kkoS"></div><div id="kkoTekrar"></div></div>
        <div class="kko-sag"><ol class="kko-kayit" id="kkoKayit"></ol><p class="kko-yon" id="kkoYon"></p><div id="kkoIs"></div><p class="kko-not" id="kkoNot" aria-live="polite"></p><div class="aci-actions" id="kkoIleri"></div></div></div>`;
  }
  function tamam(aciklama) {
    if (hatasiz) puan++;
    $('#kkoYon').innerHTML = '';
    not(`${hatasiz ? '⭐ Hatasız!' : '✓ Tamamladın.'} ${aciklama}`, 1);
    const son = idx + 1 >= SORULAR.length;
    $('#kkoIleri').innerHTML = `<button class="btn btn-yellow" id="kkoSon">${son ? 'Bitir 🏁' : 'Sonraki Soru →'}</button>`;
    $('#kkoSon').addEventListener('click', () => { idx++; son ? bitis() : tur(); basa(); });
  }

  function tur() {
    const Q = SORULAR[idx]; kur(Q);
    if (Q.ozel) { tasima(); return; }
    const N = Q.kat.length, kat = 2 ** N, S = i => { $('#kkoS').innerHTML = i; };
    S(duz(Q, 0, [], kenar(Q.S)));
    const katla = n => dugme(n ? 'Bir daha katla 📄' : 'Kâğıdı katla 📄', n ? `Şimdi <b>${Q.kat[n][0] === 'sag' ? 'yine sağa' : 'aşağıya'}</b> katla.` : 'Kâğıdı <b>sağa</b> katla ve izle.', () => {
      oynat(1100, p => S(ara(Q, n, [], -1 + 2 * p)), () => { S(duz(Q, n + 1, [])); n + 1 < N ? katla(n + 1) : katSor(); });
    });
    const katSor = () => sor('Kâğıt şimdi <b>kaç kat</b> oldu?', (N === 1 ? [2, 1, 4] : [4, 2, 3]).map((v, i) => [`${v} kat`, !i, N === 1 ? 'Bir kez katladın: her noktada üst üste kaç kâğıt var?' : 'Her katlamada kat sayısı <b>2 katına</b> çıkar: 1 → 2 → ?']), () => {
      kayit(`Kâğıt <b>${kat} kat</b>`); not(`✓ ${kat} kat. Makas bir kez kesse de ${kat} parça çıkar.`, 1);
      const [x, y] = Q.kes[0];
      S(duz(Q, N, [], `<path d="${yol(Q.kes)}" fill="#fff" fill-opacity=".35" stroke="#C2415B" stroke-width="1" stroke-dasharray="3 2"/>` + Q.et.map(e => yaziS(...e)).join('')));
      dugme('Kes ✂️', 'Kırmızı çizgiden <b>kes</b>.', () => oynat(900, p => S(duz(Q, N, [Q.kes], `<g transform="translate(${(8 * p).toFixed(1)} ${(-30 * p).toFixed(1)}) rotate(${(18 * p).toFixed(1)} ${x} ${y})" opacity="${(1 - p * .95).toFixed(2)}"><path d="${yol(Q.kes)}" fill="${Q.renk[1]}" stroke="#2D2440" stroke-width=".6"/></g>`)), () => { S(duz(Q, N, [Q.kes], Q.et.map(e => yaziS(...e)).join(''))); tekSor(); }));
    });
    const tekSor = () => sor(`<b>Bir kattan</b> çıkan parçanın alanı kaç cm²? <small>${h(Q.sekil)}</small>`, Q.tek.map((t, i) => [h(t), !i, `Tekrar hesapla: ${h(Q.sekil)}.`]), () => {
      kayit(`Bir parça: <b>${h(Q.tek[0])}</b>`); not(`✓ ${h(Q.sekil)} = ${h(Q.tek[0])}`, 1); tahmin();
    });
    const acik = delikler(Q.kat, [Q.kes], 0);
    const tahmin = () => sor('Kâğıdı <b>açınca</b> hangisi gibi görünür? Önce tahmin et!', [[mini(Q, acik), 1]].concat(Q.yan([Q.kes]).map(l => [mini(Q, l), 0, `Kâğıt ${kat} kattı. Kesiği her kat çizgisine göre <b>ayna gibi</b> yansıt.`])), () => {
      not('✓ Güzel tahmin! Şimdi aç ve gör.', 1); ac(N - 1);
    }, 'resim');
    const ac = n => dugme(n < N - 1 ? 'Bir daha aç 📖' : 'Kâğıdı aç 📖', 'Tahminini kontrol et.', () => ac_(n, () => (n ? ac(n - 1) : acildi())));
    const ac_ = (n, son) => oynat(1200, p => S(ara(Q, n, [Q.kes], 1 - 2 * p)), () => { S(duz(Q, n, [Q.kes], n ? '' : kivrim(Q, 0) + kenar(Q.S))); son(); });
    const acildi = () => {
      not(`👀 ${Q.parcaNot}`, 1); tekrarDugmesi();
      const bir = h(Q.tek[0]);
      const top = { '2x²': '4x²', '4x²': '16x²', 'x²': '4x²', '9x²': '36x²' }[Q.tek[0]], aralik = { '4x²': ['2x²', '8x²'], '16x²': ['4x²', '8x²'], '36x²': ['9x²', '18x²'] }[top];
      sor('Kâğıttan <b>toplam</b> kaç cm² kesildi?', [[h(top), 1]].concat(aralik.map(t => [h(t), 0, `${kat} katın her birinden ${bir} çıktı: ${kat} · ${bir} = ?`])), () => {
        kayit(`Toplam kesilen: ${kat} · ${bir} = <b>${h(top)}</b>`); kayit(`Kalan: <b>${h(Q.S2)} ${E} ${h(Q.T)}</b>`);
        not(`✓ Kâğıdın tamamı ${h(Q.S2)}, kesilen ${h(Q.T)}.`, 1); sonSor();
      });
    };
    const sonSor = () => {
      const kok = `${Q.S} ve ${Q.R}`;
      sor(`<b>${h(Q.S2)} ${E} ${h(Q.T)}</b> ifadesi hangisine eşittir?`, [
        [car(Q.k, Q.A, Q.B), 1],
        [car(Q.k, Q.B, Q.A), 0, 'Sıra önemli: <b>tamamından kesilen</b> çıkarılır. Büyük olan, kâğıdın alanı önde olmalı.'],
        [car(1, Q.S, h(Q.T).replace('<sup>2</sup>', '')), 0, `İki kare farkında <b>karekökler</b> yazılır: ${h(Q.S2)} ve ${h(Q.T)} hangi ifadelerin karesi? (${kok})`],
        [car(Q.k / 2, Q.A, Q.B), 0, `Ortak çarpanı kontrol et: iki terimi de bölen en büyük sayı ${Q.k}.`],
      ], () => {
        kayit(`<b>${car(Q.k, Q.A, Q.B)}</b>`);
        tamam(`${h(Q.S2)} ${E} ${h(Q.T)} = ${Q.k} · [${u2(Q.A.length > 1 ? `(${Q.A})` : Q.A)} ${E} ${u2(Q.B.length > 1 ? `(${Q.B})` : Q.B)}] = ${car(Q.k, Q.A, Q.B)}`);
      }, 'uzun');
    };
    const tekrarDugmesi = () => {
      $('#kkoTekrar').innerHTML = '<button class="btn btn-lilac kko-tk">↻ Katla ve aç, tekrar izle</button>';
      const b = $('#kkoTekrar button');
      b.addEventListener('click', () => {
        b.disabled = true; let adim = []; for (let i = 0; i < N; i++) adim.push([i, 1]); for (let i = N - 1; i >= 0; i--) adim.push([i, 0]);
        const git = () => { const a = adim.shift(); if (!a || !b.isConnected) { if (b.isConnected) { S(duz(Q, 0, [Q.kes], kivrim(Q, 0) + kenar(Q.S))); b.disabled = false; } return; }
          oynat(1000, p => { if (b.isConnected) S(ara(Q, a[0], [Q.kes], a[1] ? -1 + 2 * p : 1 - 2 * p)); }, () => setTimeout(git, 250)); };
        git();
      });
    };
    katla(0);
  }

  // ---------- Kes, döndür, birleştir ----------
  function tasima() {
    const a = 72, b = 24, k = a - b, S = i => { $('#kkoS').innerHTML = `<svg viewBox="-10 -13 118 98" class="kko-svg" role="img" aria-label="Karton modeli">${i}</svg>`; };
    const R1 = '#8FC7F2', R2 = '#FFD84D', cz = 'stroke="#2D2440" stroke-width=".8"';
    const dik = (x, y, w, g, r) => `<rect x="${x}" y="${y}" width="${w}" height="${g}" fill="${r}" ${cz}/>`;
    const alt = dik(0, b, a, k, R1), et = yaziS;
    const kare = `<path d="M0 0H${k}V${b}H${a}V${a}H0Z" fill="${R1}" ${cz}/>`;
    const olcu = et(a / 2, a + 7, '3x') + et(-5, a / 2, '3x');
    S(kare + dik(k, 0, b, b, '#FFB3C4') + olcu + et(k + b / 2, b / 2 + 2, 'y') + et(a + 4, b / 2 + 2, 'y'));
    dugme('Köşeyi kes ✂️', 'Köşedeki pembe kareyi <b>kesip at</b>.', () => oynat(900, p => S(kare + olcu + `<g transform="translate(${26 * p} ${-18 * p}) rotate(${30 * p} ${k + 12} 12)" opacity="${1 - p}">${dik(k, 0, b, b, '#FFB3C4')}</g>`), () => {
      S(kare + olcu + et(a + 4, b / 2 + 2, 'y') + et(k + b / 2, b - 3, 'y'));
      const n = t => [t, 0, 'Tamamından kesilen kareyi çıkar: kareler 3x · 3x ve y · y.'];
      sor('Kalan parçanın alanı nedir?', [[h('9x²') + ` ${E} ` + h('y²'), 1], n(h('3x²') + ` ${E} ` + h('y²')), n(`(3x ${E} y)<sup>2</sup>`)], () => {
        kayit(`Kalan: <b>${h('9x²')} ${E} ${h('y²')}</b>`); not('✓ Büyük kare eksi küçük kare.', 1);
        S(alt + dik(0, 0, k, b, R2) + olcu);
        dugme('Döndür ve ekle 🔄', 'Kalan parça ikiye ayrıldı. Sarı parçayı <b>döndürüp</b> mavinin yanına ekle.', () => oynat(1500, p => {
          // merkez (k/2, b/2) → (a + b/2, b + k/2), 90° dönerek
          const mx = k / 2 + (a + b / 2 - k / 2) * p, my = b / 2 + (b + k / 2 - b / 2) * p - 12 * Math.sin(Math.PI * p);
          S(alt + `<g transform="translate(${mx.toFixed(2)} ${my.toFixed(2)}) rotate(${(90 * p).toFixed(1)})">${dik(-k / 2, -b / 2, k, b, R2)}</g>`);
        }, () => {
          const bas = alt + dik(a, b, b, k, R2), alt1 = et(a / 2, a + 7, '3x') + et(a + b / 2, a + 7, 'y');
          S(bas + alt1); not('✓ Hiçbir parça eksilmedi, artmadı: alan <b>aynı</b>, şekil dikdörtgen oldu.', 1);
          const bilgi = 'Uzun kenarda mavinin 3x’i ile sarının y’si yan yana. Kısa kenar, 3x’ten kesilen y çıkınca kalan uzunluk.';
          sor('Yeni dikdörtgenin kenarları nedir?', [[`3x ${E} y &nbsp;ve&nbsp; 3x + y`, 1], ['3x &nbsp;ve&nbsp; y', 0, bilgi], [`3x &nbsp;ve&nbsp; 3x ${E} y`, 0, bilgi]], () => {
            S(bas + alt1 + et(-7, b + k / 2 + 2, '', '') + `<text transform="translate(-4 ${b + k / 2}) rotate(-90)" text-anchor="middle" class="kko-et">3x ${E} y</text>` + `<path d="M0 ${b - 4}H${a + b}M0 ${b - 6}V${b - 2}M${a + b} ${b - 6}V${b - 2}" ${cz}/>` + et((a + b) / 2, b - 7, '3x + y'));
            kayit(`Kenarlar: <b>3x ${E} y</b> ve <b>3x + y</b>`); not('✓ Kısa kenar 3x − y, uzun kenar 3x + y.'.replace('-', E), 1);
            const sol = `${h('9x²')} ${E} ${h('y²')} = `;
            sor('Bu işlem hangi özdeşliği modeller?', [
              [sol + `(3x ${E} y)(3x + y)`, 1],
              [`(3x ${E} y)<sup>2</sup> = ${h('9x²')} ${E} 6xy + ${h('y²')}`, 0, 'Bu da doğru bir özdeşlik ama şeklimiz bir kare değil, kenarları farklı bir dikdörtgen.'],
              [sol + `(3x ${E} y)(3x ${E} y)`, 0, 'Uzun kenara y <b>eklendi</b>, çıkarılmadı.'],
              [`(3x + y)<sup>2</sup> = ${h('9x²')} + 6xy + ${h('y²')}`, 0, 'Kartona yeni parça eklemedik; köşeden y² kestik.'.replace('y²', h('y²'))],
            ], () => { kayit(`<b>${sol}(3x ${E} y)(3x + y)</b>`); tamam('Aynı alanı iki yoldan yazdık: iki kare farkı.'); }, 'uzun');
          });
        }));
      });
    }));
  }

  function bitis() {
    const p = puan / SORULAR.length, y = p >= 0.9 ? 3 : p >= 0.6 ? 2 : p > 0 ? 1 : 0;
    stage.innerHTML = `
      <div class="g-result">
        <div class="g-stars" aria-label="${y} yıldız">${[1, 2, 3].map(k => `<span class="${k <= y ? 'on' : ''}">★</span>`).join('')}</div>
        <h2>Hepsi tamam!</h2>
        <div class="g-score"><b>${puan}</b><span>/ ${SORULAR.length}</span></div>
        <p class="g-time">Hatasız çözülen soru</p>
        <p class="pg-rule">1) <b>Kat sayısını</b> bul: 1 → 2 → 4 · 2) <b>Bir parçanın</b> alanını hesapla · 3) Kat sayısıyla <b>çarp</b> · 4) Kâğıdın tamamından <b>çıkar</b> · 5) <b>İki kare farkı</b> ile çarpanlara ayır</p>
        <div class="btns g-result-btns">
          <button class="btn btn-yellow" id="kkoBas">↻ Baştan Başla</button>
          <a class="btn btn-lilac" href="oyunlar.html">🎲 Diğer Oyunlar</a>
        </div>
      </div>`;
    $('#kkoBas').addEventListener('click', () => { idx = 0; puan = 0; tur(); });
    if (y >= 2) confetti();
  }
  // Denetim (yalnız ?test): alanlar sayısal olarak tutuyor mu, kesikler çizimle uyuşuyor mu?
  if (new URLSearchParams(location.search).has('test')) window.__kko = { git: i => { idx = i; tur(); }, sorular: SORULAR, delikler };
  tur();
})();
