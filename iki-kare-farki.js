/* İki Kare Farkı (8. sınıf)
   1) Dikdörtgene Çevir: a² karesinden b² köşesini çıkar, kalan şeridi döndürüp yanına koy; kenarlar (a − b) ve (a + b)
   2) Kareyi Tamamla: her doğru cevap 3×3 karenin bir karosu */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), sec = l => l[rnd(0, l.length - 1)];
  const kar = l => { const a = [...l]; for (let i = a.length - 1; i; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const X = (n, u = '') => `${n === 1 ? '' : n}x${u}`; // 3x, x²
  const BOLUM = [['Dikdörtgene Çevir', 'a² − b²'], ['Kareyi Tamamla', 'Oyun: (a − b)(a + b)']];
  const TOPLAM = 12;
  let bolum = 0, tur = 0, sorular = [], puanlar = {}, turlar;

  // Bir tur: a terimi (kx ya da sayı) ve b
  const harf = (k, b) => ({ a: X(k), b: '' + b, a2: X(k * k, '²'), b2: '' + b * b, k, n: b });
  const sayi = (a, b) => ({ a: '' + a, b: '' + b, a2: '' + a * a, b2: '' + b * b, sayi: a, n: b });
  function yeni() {
    puanlar = {}; bolum = 0; tur = 0; sorular = soruUret();
    turlar = [harf(1, sec([3, 4, 5])), harf(2, sec([5, 7])), sayi(50, sec([3, 4]))];
  }
  const puan = () => Object.values(puanlar).filter(Boolean).length;
  const basa = () => { const h = document.querySelector('.site-header'); scrollTo({ top: Math.max(0, stage.getBoundingClientRect().top + scrollY - (h ? h.offsetHeight : 0) - 4), behavior: 'instant' }); };

  function kabuk(ic) {
    stage.innerHTML = `<nav class="tk-bolum" aria-label="Bölümler">${BOLUM.map((b, i) => `<button data-b="${i}" class="${i === bolum ? 'on' : ''}" ${i === bolum ? 'aria-current="step"' : ''}><i>${i + 1}</i><span><b>${b[0]}</b><small>${b[1]}</small></span></button>`).join('')}</nav>${ic}`;
    stage.querySelectorAll('[data-b]').forEach(d => d.addEventListener('click', () => { bolum = +d.dataset.b; tur = 0; ciz(); }));
  }
  const $ = s => stage.querySelector(s);
  function ciz() { bolum ? oyun() : kur(); }
  function ileri() { tur++; if (tur >= (bolum ? 9 : 3)) { tur = 0; bolum++; } bolum > 1 ? bitis() : ciz(); basa(); }

  let hatasiz = true;
  const not = (t, ok) => { const m = $('#tkNot'); m.className = 'kk-not ' + (ok ? 'tam' : 'yok'); m.innerHTML = t; if (!ok) hatasiz = false; };
  // Seçenekli adım: yanlışta düğme söner, ipucu çıkar; doğruda devam eder
  function sor(soru, dogru, yanlislar, ipucu, sonra) {
    $('#tkSoru').innerHTML = `<p class="kk-yon g-question">${soru}</p><div class="tk-sik">${kar([dogru, ...yanlislar.filter((y, i, l) => y !== dogru && l.indexOf(y) === i)].map((t, i) => ({ t, d: !i }))).map(o => `<button data-d="${o.d ? 1 : 0}">${o.t}</button>`).join('')}</div>`;
    stage.querySelectorAll('.tk-sik button').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.d === '1') { $('#tkSoru').innerHTML = ''; sonra(); return; }
      b.disabled = true; b.classList.add('wrong'); not(typeof ipucu === 'function' ? ipucu(b.innerHTML) : ipucu);
    }));
  }
  function turSonu(mesaj) {
    puanlar[bolum + '-' + tur] = hatasiz;
    not(`${hatasiz ? '⭐ Hatasız!' : '✓ Tamamladın.'} ${mesaj}`, 1);
    $('#tkIleri').innerHTML = `<button class="btn btn-yellow" id="tkSon">${tur < 2 ? 'Sonraki Şekil →' : 'Oyuna Geç →'}</button>`;
    $('#tkSon').addEventListener('click', ileri); $('#tkSon').focus({ preventScroll: true });
  }
  const yazi = (x, y, t, c = '') => `<text x="${x}" y="${y}" class="${c}" text-anchor="middle" dominant-baseline="central">${t}</text>`;
  const govde = svg => `<div class="tk-duzen"><div class="tk-sekil"><span class="fy-qno">${tur + 1} / 3</span>${svg}</div><div class="tk-yan"><div class="tk-ifade" id="tkIf"></div><div id="tkSoru"></div><p class="kk-not" id="tkNot" aria-live="polite"></p><div class="aci-actions" id="tkIleri"></div></div></div>`;

  // ---------- 1. Dikdörtgene Çevir ----------
  function kur() {
    const T = turlar[tur], S = 230, B = 72, K = S - B, x = 48, y = 40, fark = `${T.a} − ${T.b}`, top = `${T.a} + ${T.b}`;
    hatasiz = true;
    kabuk(govde(`<svg viewBox="0 0 396 306" class="tk-svg ikf" role="img" aria-label="Kenarı ${T.a} olan karenin köşesinden kenarı ${T.b} olan kare çıkarılıyor">
      <rect class="iz" x="${x}" y="${y}" width="${S}" height="${S}"/>
      <rect class="buyuk" x="${x}" y="${y + B}" width="${S}" height="${K}"/>
      <rect class="serit" x="${x}" y="${y}" width="${K}" height="${B}"/>
      <g class="kose"><rect x="${x + K}" y="${y}" width="${B}" height="${B}"/>${yazi(x + K + B / 2, y + B / 2, '?')}</g>
      ${yazi(x + S / 2, y + S + 20, T.a, 'ka alt')}${yazi(24, y + S / 2, T.a, 'ka sol')}
      <g class="kb2">${yazi(x + K + B / 2, 20, T.b, 'kb')}${yazi(x + S + 18, y + B / 2, T.b, 'kb')}</g>
      <g class="ust">${yazi(x + K / 2, 20, '?', 'ka')}</g>
      ${yazi(x + S + B / 2, y + S + 20, T.b, 'kb son')}
      <g class="son boy" transform="rotate(-90 24 ${y + B + K / 2})">${yazi(24, y + B + K / 2, 'kaç?', 'ka')}</g></svg>`));
    const svg = $('.tk-svg'), hal = c => svg.classList.add(c), metin = (q, t) => { svg.querySelector(q).textContent = t; };
    const ifade = t => { $('#tkIf').innerHTML = t; };
    ifade(`<span class="r-a">${T.a2}</span>`);
    // a) köşeyi çıkar
    sor(`Kenarı <b>${T.a}</b> olan karenin köşesinden, kenarı <b>${T.b}</b> olan kareyi çıkaracağız. Küçük karenin alanı kaç?`, T.b2, ['' + 2 * T.n, T.sayi ? '' + T.sayi * T.n : X(T.k * T.n), '' + 10 * T.n], `Karenin alanı bir kenarın <b>kendisiyle çarpımıdır</b>: ${T.b} · ${T.b}`, () => {
      metin('.kose text', '−' + T.b2); hal('k1');
      ifade(`<span class="r-a">${T.a2}</span> − <span class="r-b">${T.b2}</span>`); not(`✓ Köşe gitti: −${T.b2}. Kalan şekli dikdörtgene çevirelim.`, 1);
      // b) sarı şeridin uzun kenarı
      sor(`Sarı parçanın kısa kenarı <b>${T.b}</b>. Üstteki <b>uzun kenarı</b> kaç?`, fark, [T.a, top, `${T.b} − ${T.a}`], `Üst kenarın tamamı ${T.a} idi. ${T.b} kadarı köşeyle birlikte gitti.`, () => {
        metin('.ust text', fark); not(`✓ Uzun kenarı ${fark}`, 1);
        $('#tkSoru').innerHTML = '<p class="kk-yon">Sarı parçayı döndür, mor parçanın yanına koy.</p><button class="btn btn-lilac" id="tkKes">↻ Döndür ve yanına koy</button>';
        $('#tkKes').addEventListener('click', () => {
          hal('k2'); not('Dikdörtgen oldu! Hiçbir parça atılmadı, alan <b>aynı kaldı</b>.', 1);
          // c, d) dikdörtgenin kenarları
          sor(`Dikdörtgenin <b>uzun kenarı</b> kaç? Alttaki <b>${T.a}</b> ve <b>${T.b}</b> yan yana.`, top, [fark, T.sayi ? '' + T.sayi * T.n : X(T.k * T.n), T.a], `Alttaki iki uzunluğu <b>topla</b>: ${T.a} ve ${T.b}`, () => {
            metin('.alt', top); hal('k3'); not(`✓ Uzun kenar: ${top}`, 1);
            sor('Peki dikdörtgenin <b>kısa kenarı</b> kaç?', fark, [T.a, T.b, top], `Döndürdüğün sarı parçanın uzun kenarını hatırla. Mor parçanın boyu da onunla aynı.`, () => {
              metin('.boy text', fark); hal('k4');
              const car = `<span class="r-ab">(${fark})</span> · <span class="r-ab">(${top})</span>`;
              ifade(T.sayi ? `${T.sayi - T.n} · ${T.sayi + T.n} <em>=</em> ${car} <em>=</em> <span class="r-a">${T.a2}</span> − <span class="r-b">${T.b2}</span> <em>=</em> <strong>${T.sayi ** 2 - T.n ** 2}</strong>` : `<span class="r-a">${T.a2}</span> − <span class="r-b">${T.b2}</span> <em>=</em> ${car}`);
              turSonu(T.sayi ? `<b>${T.sayi - T.n} · ${T.sayi + T.n}</b> çarpımını zihinden buldun!` : `İki karenin farkı, <b>fark ile toplamın çarpımına</b> eşit.`);
            });
          });
        });
      });
    });
  }

  // ---------- 2. Kareyi Tamamla ----------
  const kutu = '<span class="tk-bosluk">?</span>';
  function soruUret() {
    const b = kar([3, 4, 5, 6, 7, 8, 9]), k = sec([2, 3]), kb = sec([5, 7]), n = sec([2, 3, 4]), q = sec([15, 25, 35]), c = (a, b) => `(${a} − ${b})(${a} + ${b})`;
    return [
      { q: `x² − ${b[0] ** 2} hangisine eşittir?`, d: c('x', b[0]), y: [`(x − ${b[0]})²`, `(x + ${b[0]})²`, c('x', b[0] ** 2)], i: `${b[0] ** 2} hangi sayının karesi? Dikdörtgenin kenarlarından biri <b>fark</b>, biri <b>toplam</b>.` },
      { q: `(x − ${b[1]})(x + ${b[1]}) = ${kutu}`, d: `x² − ${b[1] ** 2}`, y: [`x² + ${b[1] ** 2}`, `x² − ${2 * b[1]}`, `x² − ${X(2 * b[1])} + ${b[1] ** 2}`], i: `−${X(b[1])} ile +${X(b[1])} birbirini götürür. Geriye x² ve −${b[1]}² kalır.` },
      { q: `x² − ${kutu} = ${c('x', b[2])}`, d: '' + b[2] ** 2, y: ['' + 2 * b[2], '' + b[2], '' + 10 * b[2]], i: `Çıkarılan küçük karenin kenarı ${b[2]}. Alanı: ${b[2]} · ${b[2]}` },
      { q: `${k * k}x² − ${kb * kb} hangisine eşittir?`, d: c(k + 'x', kb), y: [c(k * k + 'x', kb), `(${k}x − ${kb})²`, c('x', kb)], i: `${k * k}x² = (${k}x)² ve ${kb * kb} = ${kb}²` },
      { q: 'Hangisi iki kare farkı <b>değildir</b>?', d: `x² + ${b[3] ** 2}`, y: [`x² − ${b[3] ** 2}`, `${b[4] ** 2} − x²`, `4x² − 9`], i: 'İki kare olmalı ve aralarında <b>eksi</b> bulunmalı.' },
      { q: `${50 + n} · ${50 - n} = 50² − ${kutu}`, d: '' + n * n, y: ['' + n, '' + 50 * n, '' + 10 * n], i: `(50 + ${n})(50 − ${n}) = 50² − ${n}²` },
      { q: `${b[5] ** 2} − x² hangisine eşittir?`, d: c(b[5], 'x'), y: [c('x', b[5]), `(${b[5]} − x)²`, c(b[5] ** 2, 'x')], i: `Bu kez büyük kare ${b[5]}². Farkta önce <b>${b[5]}</b> yazılır.` },
      { q: `${q + 10}² − ${q}² = ${kutu}`, d: '' + 10 * (2 * q + 10), y: ['100', '' + (2 * q + 10), '' + 5 * (2 * q + 10)], i: `(${q + 10} − ${q}) · (${q + 10} + ${q}) = 10 · ${2 * q + 10}` },
      { q: `Kenarı x metre olan kare bahçenin köşesine, kenarı ${b[6]} metre olan kare havuz yapılıyor. Kalan alan kaç m²?`, uzun: 1, d: c('x', b[6]), y: [`(x − ${b[6]})²`, `x² + ${b[6] ** 2}`, `(x + ${b[6]})²`], i: `Kalan alan: x² − ${b[6] ** 2}. Şimdi çarpanlarına ayır.` },
    ];
  }
  function oyun() {
    const S = sorular[tur]; hatasiz = true;
    const karo = i => { const p = puanlar['1-' + i]; return `<i class="${i < tur ? (p ? 'altin' : 'lila') : i === tur ? 'simdi' : ''}">${i < tur ? (p ? '★' : '✓') : i + 1}</i>`; };
    kabuk(`<div class="tk-duzen tk-oyun"><div class="tk-sekil"><div class="tk-mozaik" id="tkMoz">${[...Array(9).keys()].map(karo).join('')}</div><p class="tk-aciklama">İlk denemede bulursan karo <b>altın</b> olur.</p></div>
      <div class="tk-yan"><div class="tk-ifade ${S.uzun ? 'uzun' : ''}" id="tkIf">${S.q}</div><div id="tkSoru"></div><p class="kk-not" id="tkNot" aria-live="polite"></p><div class="aci-actions" id="tkIleri"></div></div></div>`);
    sor(S.uzun || /hangisi/i.test(S.q) ? '' : 'Soru işaretinin yerine ne gelmeli?', S.d, S.y, S.i, () => {
      puanlar['1-' + tur] = hatasiz;
      const k = $('#tkMoz').children[tur]; k.className = (hatasiz ? 'altin' : 'lila') + ' yeni'; k.textContent = hatasiz ? '★' : '✓';
      $('#tkIf').innerHTML = S.q.includes(kutu) ? S.q.replace(kutu, `<span class="tk-bosluk dolu">${S.d}</span>`) : `${S.q}<br><span class="tk-bosluk dolu">${S.d}</span>`;
      not(hatasiz ? '⭐ Altın karo!' : '✓ Doğru, karo yerine oturdu.', 1);
      $('#tkIleri').innerHTML = `<button class="btn btn-yellow" id="tkSon">${tur < 8 ? 'Sonraki Karo →' : 'Bitir 🏁'}</button>`;
      $('#tkSon').addEventListener('click', ileri); $('#tkSon').focus({ preventScroll: true });
    });
    const yon = $('.kk-yon'); if (yon && !yon.textContent) yon.innerHTML = '';
  }

  function bitis() {
    const p = puan(), o = p / TOPLAM, y = o >= 0.85 ? 3 : o >= 0.55 ? 2 : p > 0 ? 1 : 0;
    stage.innerHTML = `<div class="g-result">
      <div class="g-stars" aria-label="${y} yıldız">${[1, 2, 3].map(k => `<span class="${k <= y ? 'on' : ''}">★</span>`).join('')}</div>
      <h2>Kare tamamlandı!</h2>
      <div class="g-score"><b>${p}</b><span>/ ${TOPLAM}</span></div><p class="g-time">İlk denemede doğru</p>
      <div class="tk-ozet"><span><i class="r-a">a²</i> − <i class="r-b">b²</i> = <i class="r-ab">(a − b)</i> · <i class="r-ab">(a + b)</i></span></div>
      <div class="btns g-result-btns"><button class="btn btn-yellow" id="tkBas">↻ Yeni Sayılarla Oyna</button><a class="btn btn-lilac" href="oyunlar.html">🎲 Diğer Oyunlar</a></div></div>`;
    $('#tkBas').addEventListener('click', () => { yeni(); ciz(); basa(); });
    if (y >= 2) confetti();
  }
  yeni(); ciz();
})();
