/* Ters Çevir Eksisi (8. sınıf): üsteki eksi ile tabandaki eksiyi ayırt etme.
   Keşif merdiveni → 4 istasyon (2ⁿ, parantezli çift, parantezli tek, parantezsiz) → işaret ayırma → 8 soru */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const E = '−';
  // İfade: b taban (mutlak), par: (−b), eks: −b (parantezsiz), n: üssün mutlak değeri
  const taban = s => (s.par ? `(${E}${s.b})` : `${s.b}`);
  const us = (s, poz) => `<span class="tc-us">${s.eks ? E : ''}${taban(s)}<sup>${poz ? '' : E}${s.n}</sup></span>`;
  const P = (b, n) => ({ b, n }), PR = (b, n) => ({ b, n, par: 1 }), EK = (b, n) => ({ b, n, eks: 1 });
  const kes = (a, b, eksi) => `<span class="tc-kesir">${eksi ? `<i>${E}</i>` : ''}<span><u>${a}</u><u>${b}</u></span></span>`;
  const eksiMi = s => !!(s.eks || (s.par && s.n % 2));
  const deger = s => Math.pow(s.b, s.n);
  const sonuc = s => kes(1, deger(s), eksiMi(s));

  const IST = [
    { s: P(5, 2), ad: 'Taban artı, üs eksi', kural: 'Üsteki eksi sayıyı <b>ters çevirir</b>. Sonucu eksi yapmaz!' },
    { s: PR(3, 4), ad: 'Parantez var, üs çift', kural: 'Parantezdeki eksi de çarpılır. <b>Çift</b> sayıda eksi eşleşir → sonuç <b>artı</b>.' },
    { s: PR(2, 3), ad: 'Parantez var, üs tek', kural: '<b>Tek</b> sayıda eksiden biri eşsiz kalır → sonuç <b>eksi</b>.' },
    { s: EK(3, 4), ad: 'Parantez yok', kural: `Üs yalnız <b>3</b>’e ait; öndeki eksi çarpılmaz, bekler. Üs tek de olsa çift de olsa sonuç <b>eksi</b>.` },
  ];
  const AYIR = [P(7, 3), PR(7, 3), PR(7, 4), EK(7, 4), EK(7, 3), PR(2, 6)];

  const SORU = [
    { q: `${us(P(4, 2))} ifadesi hangisine eşittir?`, o: [kes(1, 16), kes(1, 16, 1), `${E}16`, kes(1, 8)], a: 0, ac: `Üsteki eksi ters çevirir: ${kes(1, '4 · 4')} = ${kes(1, 16)}. Taban artı, sonuç da artı.` },
    { q: `${us(PR(6, 2))} ifadesi hangisine eşittir?`, o: [`${E}36`, kes(1, 36, 1), kes(1, 36), kes(1, 12, 1)], a: 2, ac: `Ters çevir: ${kes(1, `(${E}6) · (${E}6)`)}. İki eksi eşleşti, sonuç artı.` },
    { q: `${us(EK(5, 2))} ifadesi hangisine eşittir?`, o: [kes(1, 25), kes(1, 25, 1), '25', kes(1, 10, 1)], a: 1, ac: `Parantez yok: üs yalnız 5’e ait. 5 ters dönüp ${kes(1, 25)} olur, öndeki eksi yerinde kalır.` },
    { q: `${us(PR(4, 3))} ifadesi hangisine eşittir?`, o: ['64', kes(1, 64), kes(1, 12, 1), kes(1, 64, 1)], a: 3, ac: `Ters çevir: paydada üç tane (${E}4) var. Biri eşsiz kaldı, sonuç eksi.` },
    { q: `${kes(1, 32)} sayısı hangisine eşittir?`, o: [us(EK(2, 5)), us(P(2, 5)), us(P(2, 5), 1), us(PR(2, 5))], a: 1, ac: `2 · 2 · 2 · 2 · 2 = 32; payda olması için üs ${E}5 olmalı. ${us(PR(2, 5))} ve ${us(EK(2, 5))} ise eksi çıkar.` },
    { q: `Hangisi ${kes(1, 49)} sayısına <b>eşit değildir</b>?`, o: [us(P(7, 2)), us(PR(7, 2)), us(EK(7, 2)), `<span class="tc-us">(${kes(1, 7)})<sup>2</sup></span>`], a: 2, ac: `${us(EK(7, 2))} parantezsiz: öndeki eksi yerinde kalır, sonuç ${kes(1, 49, 1)}.` },
    { q: 'Hangi iki ifade <b>birbirine eşittir</b>?', o: [[EK(2, 4), PR(2, 4)], [P(2, 3), PR(2, 3)], [EK(2, 3), PR(2, 3)], [P(2, 4), EK(2, 4)]].map(c => `${us(c[0])}<em>ile</em>${us(c[1])}`), a: 2, ac: `Üs tekken ikisi de ${kes(1, 8, 1)}. Üs çiftken parantez sonucu değiştirir.` },
    { q: `Arda, ${us(EK(2, 6))} ifadesini ${kes(1, 64)} buldu. Hatası nedir?`, uzun: 1, o: ['Hatası yok, üs çift olunca sonuç artı olur.', 'Ters çevirmemeliydi, sonuç 64 olmalıydı.', `Üsteki eksiyi öne almalıydı, sonuç ${E}64 olmalıydı.`, `Parantez yok; öndeki eksi çarpılmaz, sonuç ${kes(1, 64, 1)} olmalıydı.`], a: 3, ac: `Arda, ifadeyi ${us(PR(2, 6))} gibi düşünmüş. Burada üs yalnız 2’ye ait.` },
  ];

  const TOPLAM = 1 + IST.length + 1 + SORU.length;
  let adim = 0, puan = 0;
  const $ = s => stage.querySelector(s);
  const basa = () => { const h = document.querySelector('.site-header'); scrollTo({ top: Math.max(0, stage.getBoundingClientRect().top + scrollY - (h ? h.offsetHeight : 0) - 4), behavior: 'instant' }); };
  function ileri(yazi) {
    $('#tcIleri').innerHTML = `<button class="btn btn-yellow">${yazi || 'Devam →'}</button>`;
    const b = $('#tcIleri button'); b.focus({ preventScroll: true });
    b.addEventListener('click', () => { adim++; goster(); basa(); });
  }
  const kabuk = (et, ic) => { stage.innerHTML = `${progressBar(adim, TOPLAM)}<div class="tc-kutu"><span class="fy-qno">${et}</span>${ic}<div class="aci-actions" id="tcIleri"></div></div>`; };
  const notYaz = (t, ok) => { const m = $('#tcNot'); m.className = 'tc-not ' + (ok ? 'tam' : 'yok'); m.innerHTML = t; };
  function secenek(kap, liste, dogru, yanlis, oldu) { // liste: [html, yanlış açıklaması]
    kap.innerHTML = `<div class="tc-sec">${liste.map((o, i) => `<button data-i="${i}">${o[0]}</button>`).join('')}</div>`;
    kap.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      if (+b.dataset.i !== dogru) { b.classList.add('hata'); b.disabled = true; notYaz(liste[+b.dataset.i][1] || yanlis); return; }
      oldu();
    }));
  }

  // ---------- Keşif: üs 1 azaldıkça 2’ye bölünür ----------
  function kesif() {
    kabuk('Keşif', `<p class="tc-yon">Üs her basamakta <b>1 azalıyor</b>, sonuç <b>2’ye bölünüyor</b>. Sıfırın altına inince ne olur?</p>
      <div class="tc-merdiven" id="tcMer"></div><div id="tcSoru"></div><p class="tc-not" id="tcNot" aria-live="polite"></p>`);
    const D = [[3, '8'], [2, '4'], [1, '2'], [0, '1'], [-1, kes(1, 2)], [-2, kes(1, 4)]];
    let acik = 4;
    const ciz = () => { $('#tcMer').innerHTML = D.map(([n, v], i) => `<div class="${n < 0 ? 'eksi' : ''}${i === acik ? ' simdi' : ''}${i > acik ? ' kapali' : ''}"><span class="tc-us">2<sup>${n < 0 ? E + -n : n}</sup></span><b>=</b><span class="tc-d">${i < acik ? v : '?'}</span>${i ? '<small>÷ 2</small>' : ''}</div>`).join(''); };
    const sor = () => {
      ciz();
      if (acik === 4) secenek($('#tcSoru'), [[`${E}2`, 'Bir önceki sonuç 1. Onu 2’ye böl: 1 ÷ 2 kaç eder?'], [kes(1, 2)], ['0', '1’i 2’ye bölünce 0 olmaz, yarım kalır.']], 1, '', () => { acik = 5; notYaz('✓ 1 ÷ 2 = yarım. Sayı eksi olmadı, küçüldü!', 1); sor(); });
      else secenek($('#tcSoru'), [[`${E}4`, 'Yarımı 2’ye bölünce eksi olmaz; daha küçük bir parça olur.'], ['1', 'Yarımın yarısı kaçtır?'], [kes(1, 4)]], 2, '', () => {
        acik = 6; ciz(); $('#tcSoru').innerHTML = '';
        notYaz(`🔄 <span class="tc-us">2<sup>2</sup></span> = 4 idi, <span class="tc-us">2<sup>${E}2</sup></span> = ${kes(1, 4)} oldu. Üsteki eksi bir <b>ters çevir eksisidir</b>!`, 1); ileri('İstasyonlara geç →');
      });
    };
    sor();
  }

  // ---------- İstasyon ----------
  function istasyon(k) {
    const I = IST[k], s = I.s, B = taban(s), eksi = eksiMi(s);
    kabuk(`${k + 1}. İstasyon · ${I.ad}`, `<div class="tc-sahne" id="tcSahne"></div><p class="tc-yon" id="tcYon"></p><div id="tcSoru"></div><p class="tc-not" id="tcNot" aria-live="polite"></p><div id="tcKural"></div>`);
    const sahne = (h, don) => { $('#tcSahne').innerHTML = `<div class="${don ? 'tc-don' : ''}">${h}</div>`; };
    const on = s.eks ? `<i class="tc-say">${E}</i>` : '';

    // 1) ters çevir eksisini bul
    const dok = (t, c) => `<button class="tc-dok" data-c="${c}">${t}</button>`;
    sahne(`<span class="tc-us">${s.eks ? dok(E, 'say') : ''}${s.par ? `(${dok(E, 'say')}${s.b})` : dok(s.b, 'taban')}<sup>${dok(E, 'us')}${s.n}</sup></span>`);
    $('#tcYon').innerHTML = '<b>Ters çevir eksisi</b> hangisi? Üzerine dokun.';
    stage.querySelectorAll('.tc-dok').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.c === 'us') { ters(); return; }
      b.classList.add('hata');
      notYaz(b.dataset.c === 'say' ? 'Bu, <b>sayının kendi eksisi</b>. Ters çevirmez! Ters çevir eksisi yukarıda, üssün önünde.' : `${s.b} taban. Yukarıdaki küçük eksiyi ara.`);
    }));

    // 2) üs kime ait?
    function ters() {
      sahne(`${on}${kes(1, us({ ...s, eks: 0 }, 1))}`, 1);
      notYaz(`🔄 Ters döndü! Üsteki eksi işini bitirdi ve gitti.${s.par || s.eks ? ' Sayının eksisi hâlâ yerinde.' : ''}`, 1);
      $('#tcYon').innerHTML = `Üs <b>${s.n}</b>. Hangi sayı ${s.n} kez çarpılacak?`;
      const eksili = [`(${E}${s.b})`, s.eks ? `Parantez yok! Üs yalnız hemen altındaki <b>${s.b}</b>’e ait. Eksi önde bekliyor.` : 'Tabanda eksi yok. Üsteki eksi tabana geçmez.'];
      const artili = [`${s.b}`, `Parantez var! Üs, parantezin <b>tamamına</b> ait; eksi de içinde.`];
      secenek($('#tcSoru'), [artili, eksili], s.par ? 1 : 0, '', isaret);
    }
    // 3) işaret
    function isaret() {
      sahne(`${on}${kes(1, Array(s.n).fill(B).join(' · '))}`);
      notYaz(s.par ? `✓ Paydada ${s.n} tane eksi var. İkişer ikişer eşleştir: ${Array.from({ length: Math.floor(s.n / 2) }, () => `<span class="tc-cift">${E}${E}</span>`).join('')}${s.n % 2 ? `<span class="tc-tek">${E}</span>` : ''}`
        : s.eks ? `✓ Yalnız ${s.b} çarpılıyor. Öndeki <b>tek eksi</b> yerinde duruyor.` : `✓ ${s.b} · ${s.b}: hiç eksi yok.`, 1);
      $('#tcYon').innerHTML = 'Sonucun işareti ne olur?';
      const ipucu = s.par ? (eksi ? 'Eşi olmayan bir eksi kaldı. Tekrar bak.' : 'Her eksinin bir eşi var. Eşleşen iki eksi artı yapar.') : s.eks ? 'Öndeki eksinin eşi yok, kaybolmaz.' : 'Üsteki eksi ters çevirdi ve bitti; sonucu eksi yapmaz.';
      secenek($('#tcSoru'), [['Artı ( + )'], [`Eksi ( ${E} )`]], eksi ? 1 : 0, ipucu, deg);
    }
    // 4) değer
    function deg() {
      const d = deger(s), c = s.b * s.n;
      notYaz(`✓ Sonuç ${eksi ? 'eksi' : 'artı'}.`, 1);
      $('#tcYon').innerHTML = 'Öyleyse sonuç kaç?';
      const L = shuffle([[sonuc(s), '', 1], [`${eksi ? E : ''}${d}`, 'Ters çevirmeyi unuttun: sayı paydada olmalı.'], [kes(1, d, !eksi), `İşareti az önce buldun: ${eksi ? 'eksi' : 'artı'}.`], [kes(1, c, eksi), `${s.b} × ${s.n} yapma! ${s.n} tane ${s.b} yan yana çarpılır.`]]);
      secenek($('#tcSoru'), L, L.findIndex(x => x[2]), '', () => {
        sahne(`${us(s)}<span class="tc-esit">=</span>${sonuc(s)}`, 1);
        $('#tcYon').innerHTML = ''; $('#tcSoru').innerHTML = ''; notYaz('✓ Doğru!', 1);
        $('#tcKural').innerHTML = `<div class="tc-kural">📌 ${I.kural}</div>${k === 3 ? `<div class="tc-karsi"><div>${us(PR(3, 4))}<span class="tc-esit">=</span>${sonuc(PR(3, 4))}<small>Eksi parantezin içinde: 4 eksi eşleşti</small></div><div>${us(EK(3, 4))}<span class="tc-esit">=</span>${sonuc(EK(3, 4))}<small>Eksi dışarıda: tek başına kaldı</small></div></div>` : ''}`;
        ileri(k === 3 ? 'İşaretleri ayır →' : 'Sonraki istasyon →');
      });
    }
  }

  // ---------- Artı mı, eksi mi? ----------
  function ayir() {
    kabuk('Artı mı, eksi mi?', `<p class="tc-yon">Hesap yapma! Sonucun yalnız <b>işaretini</b> seç.</p><div class="tc-ayir">${AYIR.map((s, i) => `<div data-i="${i}">${us(s)}<span><button data-e="0" aria-label="Artı">+</button><button data-e="1" aria-label="Eksi">${E}</button></span></div>`).join('')}</div><p class="tc-not" id="tcNot" aria-live="polite"></p>`);
    let kalan = AYIR.length;
    stage.querySelectorAll('.tc-ayir button').forEach(b => b.addEventListener('click', () => {
      const kart = b.closest('[data-i]'), s = AYIR[+kart.dataset.i];
      if (!!+b.dataset.e !== eksiMi(s)) {
        b.classList.add('hata');
        notYaz(s.par ? `${us(s)}: Parantezde ${s.n} eksi çarpılıyor; ${s.n} ${s.n % 2 ? 'tek' : 'çift'} sayı.` : s.eks ? `${us(s)}: Parantez yok, öndeki eksi yerinde kalır.` : `${us(s)}: Taban artı. Üsteki eksi yalnız ters çevirir.`);
        return;
      }
      kart.className = 'bitti'; b.classList.add('tam'); kart.querySelectorAll('button').forEach(x => { x.disabled = true; });
      if (--kalan) notYaz('✓ Doğru!', 1); else { notYaz('✓ Hepsini ayırdın! Şimdi sorulara geçelim.', 1); ileri('Sorulara başla →'); }
    }));
  }

  // ---------- Sorular ----------
  function soru(k) {
    const Q = SORU[k];
    kabuk(`${k + 1}. Soru`, `<p class="tc-q">${Q.q}</p>
      <div class="g-options pg-opts tc-opts${Q.uzun ? ' uzun' : ''}">${Q.o.map((o, i) => `<button class="g-opt c${i}" data-i="${i}"><b>${'ABCD'[i]}</b><span>${o}</span></button>`).join('')}</div>
      <p class="pg-fb tc-fb" id="tcFb" aria-live="polite"></p>`);
    let bitti = false;
    stage.querySelectorAll('.g-opt').forEach(b => b.addEventListener('click', () => {
      if (bitti) return; bitti = true;
      const ok = +b.dataset.i === Q.a; if (ok) puan++; else b.classList.add('wrong');
      stage.querySelectorAll('.g-opt').forEach(o => { o.disabled = true; if (+o.dataset.i === Q.a) o.classList.add('right'); });
      const f = $('#tcFb'); f.className = 'pg-fb tc-fb ' + (ok ? 'ok' : 'no');
      f.innerHTML = `${ok ? '✓ Doğru!' : `✗ Doğru cevap ${'ABCD'[Q.a]}.`} ${Q.ac}`;
      ileri(k + 1 < SORU.length ? 'Sonraki Soru →' : 'Bitir 🏁');
    }));
  }

  function bitis() {
    const p = puan / SORU.length, y = p >= 0.9 ? 3 : p >= 0.6 ? 2 : p > 0 ? 1 : 0;
    stage.innerHTML = `
      <div class="g-result">
        <div class="g-stars" aria-label="${y} yıldız">${[1, 2, 3].map(k => `<span class="${k <= y ? 'on' : ''}">★</span>`).join('')}</div>
        <h2>Eksileri ayırt ettin!</h2>
        <div class="g-score"><b>${puan}</b><span>/ ${SORU.length}</span></div>
        <p class="g-time">Doğru cevap</p>
        <div class="tc-ozet">${[P(2, 4), PR(2, 4), PR(2, 3), EK(2, 4)].map((s, i) => `<div>${us(s)}<span class="tc-esit">=</span>${sonuc(s)}<small>${['Yalnız ters çevir', 'Parantez, çift: artı', 'Parantez, tek: eksi', 'Parantez yok: hep eksi'][i]}</small></div>`).join('')}</div>
        <div class="btns g-result-btns">
          <button class="btn btn-yellow" id="tcBas">↻ Baştan Başla</button>
          <a class="btn btn-lilac" href="oyunlar.html">🎲 Diğer Oyunlar</a>
        </div>
      </div>`;
    $('#tcBas').addEventListener('click', () => { adim = 0; puan = 0; goster(); });
    if (y >= 2) confetti();
  }

  function goster() {
    if (adim === 0) kesif();
    else if (adim <= IST.length) istasyon(adim - 1);
    else if (adim === IST.length + 1) ayir();
    else if (adim < TOPLAM) soru(adim - IST.length - 2);
    else bitis();
  }
  goster();
})();
