/* Ters Çevir Eksisi (8. sınıf): üsteki eksi ile tabandaki eksiyi ayırt etme.
   10 soru, hepsi aynı adımlarla: eksiye dokun → ters çevir → neyi çarpıyoruz? → işaret → sonuç */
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
  const yaz = v => v.toLocaleString('tr-TR');
  const sonuc = s => kes(1, yaz(deger(s)), eksiMi(s));

  const SORU = [P(5, 2), PR(3, 4), PR(2, 3), EK(3, 4), P(2, 5), PR(4, 2), EK(5, 2), PR(5, 3), EK(2, 3), PR(10, 4)];
  const AD = ['Taban artı, üs eksi', 'Parantez var, üs çift', 'Parantez var, üs tek', 'Parantez yok']; // yalnız ilk dört soruda yazar
  const ye = s => (s.b === 2 ? 'ye' : 'e');
  const kural = s => (s.eks ? `Parantez yok: üs yalnız <b>${s.b}</b>’${ye(s)} ait. Öndeki eksi çarpılmaz, bekler; sonuç <b>eksi</b>.`
    : !s.par ? 'Üsteki eksi sayıyı <b>ters çevirir</b>. Sonucu eksi yapmaz!'
    : s.n % 2 ? '<b>Tek</b> sayıda eksiden biri eşsiz kalır → sonuç <b>eksi</b>.' : 'Parantezdeki eksi de çarpılır. <b>Çift</b> sayıda eksi eşleşir → sonuç <b>artı</b>.');
  const TOPLAM = SORU.length;
  let adim = 0, puan = 0, hatasiz = true;
  const $ = s => stage.querySelector(s);
  const basa = () => { const h = document.querySelector('.site-header'); scrollTo({ top: Math.max(0, stage.getBoundingClientRect().top + scrollY - (h ? h.offsetHeight : 0) - 4), behavior: 'instant' }); };
  function ileri(yazi) {
    $('#tcIleri').innerHTML = `<button class="btn btn-yellow">${yazi || 'Devam →'}</button>`;
    const b = $('#tcIleri button'); b.focus({ preventScroll: true });
    b.addEventListener('click', () => { adim++; goster(); basa(); });
  }
  const kabuk = (et, ic) => { stage.innerHTML = `${progressBar(adim, TOPLAM)}<div class="tc-kutu"><span class="fy-qno">${et}</span>${ic}<div class="aci-actions" id="tcIleri"></div></div>`; };
  const notYaz = (t, ok) => { if (!ok) hatasiz = false; const m = $('#tcNot'); m.className = 'tc-not ' + (ok ? 'tam' : 'yok'); m.innerHTML = t; };
  function secenek(kap, liste, dogru, yanlis, oldu) { // liste: [html, yanlış açıklaması]
    kap.innerHTML = `<div class="tc-sec">${liste.map((o, i) => `<button data-i="${i}">${o[0]}</button>`).join('')}</div>`;
    kap.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      if (+b.dataset.i !== dogru) { b.classList.add('hata'); b.disabled = true; notYaz(liste[+b.dataset.i][1] || yanlis); return; }
      oldu();
    }));
  }

  // Satır kutuya sığana kadar yazıyı küçültür; yeni punto (px) döner
  function sigdir() {
    const k = $('#tcSahne'), x = k && k.querySelector('.tc-satir');
    if (!x) return 0;
    x.style.fontSize = '';
    const c = getComputedStyle(k), yer = k.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), p = parseFloat(getComputedStyle(x).fontSize);
    const y = Math.min(p, Math.floor(p * yer / x.offsetWidth * 98) / 100);
    x.style.fontSize = y + 'px';
    return y;
  }
  addEventListener('resize', sigdir);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sigdir);

  // ---------- Soru ----------
  function soru(k) {
    const s = SORU[k], eksi = eksiMi(s);
    const T = s.par ? `<span class="tc-par">${kes(1, s.b, 1)}</span>` : kes(1, s.b); // üssün çarptığı sayı: tabanın tersi
    hatasiz = true;
    kabuk(`${k + 1}. Soru${AD[k] ? ' · ' + AD[k] : ''}`, `<div class="tc-sahne" id="tcSahne"></div><p class="tc-yon" id="tcYon"></p><div id="tcSoru"></div><p class="tc-not" id="tcNot" aria-live="polite"></p><div id="tcKural"></div>`);
    const on = s.eks ? `<i class="tc-say">${E}</i>` : '', es = '<span class="tc-esit">=</span>';
    const ters1 = `${on}${kes(1, us({ ...s, eks: 0 }, 1))}`;
    const acilim = `${on}${s.eks ? '(' : ''}${Array(s.n).fill(T).join(' · ')}${s.eks ? ')' : ''}`;
    // bütün işlem tek satırda: ifade = ters çevrilmiş hali = açılım = sonuç
    const sahne = (parca, don) => {
      $('#tcSahne').innerHTML = `<div class="tc-satir">${parca.map((p, i) => `${i ? es : ''}<span class="${don && i ? 'tc-don' : ''}">${p}</span>`).join('')}</div>`;
      return sigdir();
    };

    // 1) ters çevir eksisini bul
    const dok = (t, c) => `<button class="tc-dok" data-c="${c}">${t}</button>`;
    sahne([`<span class="tc-us">${s.eks ? dok(E, 'say') : ''}${s.par ? `(${dok(E, 'say')}${s.b})` : dok(s.b, 'taban')}<sup>${dok(E, 'us')}${s.n}</sup></span>`, '<span class="tc-bos">?</span>']);
    $('#tcYon').innerHTML = '<b>Ters çevir eksisi</b> hangisi? Üzerine dokun.';
    stage.querySelectorAll('.tc-dok').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.c === 'us') { ters(); return; }
      b.classList.add('hata');
      notYaz(b.dataset.c === 'say' ? 'Bu, <b>sayının kendi eksisi</b>. Ters çevirmez! Ters çevir eksisi yukarıda, üssün önünde.' : `${s.b} taban. Yukarıdaki küçük eksiyi ara.`);
    }));

    // 2) üs kime ait?
    function ters() {
      sahne([us(s), ters1], 1);
      notYaz(`🔄 Ters döndü! Üsteki eksi işini bitirdi ve gitti.${s.par || s.eks ? ' Sayının eksisi hâlâ yerinde.' : ''}`, 1);
      $('#tcYon').innerHTML = `Üs <b>${s.n}</b>. Hangi sayı ${s.n} kez çarpılacak?`;
      const L = [
        [kes(1, s.b), 'Parantez var! Üs, parantezin <b>tamamına</b> ait; eksi de içinde.', !s.par],
        [`<span class="tc-par">${kes(1, s.b, 1)}</span>`, s.eks ? `Parantez yok! Üs yalnız hemen altındaki <b>${s.b}</b>’${ye(s)} ait. Eksi önde bekliyor.` : 'Tabanda eksi yok. Üsteki eksi sayıyı eksi yapmaz, ters çevirir.', s.par],
        [taban(s), 'Ters çevirmeyi unuttun! Sayının tersi çarpılacak.'],
      ];
      secenek($('#tcSoru'), L, L.findIndex(x => x[2]), '', isaret);
    }
    // 3) işaret
    function isaret() {
      if (sahne([us(s), ters1, acilim]) < 15) sahne([us(s), acilim]); // telefonda yazı okunur kalsın
      notYaz(s.par ? `✓ ${s.n} tane eksi çarpılıyor. İkişer ikişer eşleştir: ${Array.from({ length: Math.floor(s.n / 2) }, () => `<span class="tc-cift">${E}${E}</span>`).join('')}${s.n % 2 ? `<span class="tc-tek">${E}</span>` : ''}`
        : s.eks ? `✓ Yalnız ${kes(1, s.b)} çarpılıyor. Öndeki <b>tek eksi</b> yerinde duruyor.` : '✓ Çarpılan sayılarda hiç eksi yok.', 1);
      $('#tcYon').innerHTML = 'Sonucun işareti ne olur?';
      const ipucu = s.par ? (eksi ? 'Eşi olmayan bir eksi kaldı. Tekrar bak.' : 'Her eksinin bir eşi var. Eşleşen iki eksi artı yapar.') : s.eks ? 'Öndeki eksinin eşi yok, kaybolmaz.' : 'Üsteki eksi ters çevirdi ve bitti; sonucu eksi yapmaz.';
      secenek($('#tcSoru'), [['Artı ( + )'], [`Eksi ( ${E} )`]], eksi ? 1 : 0, ipucu, deg);
    }
    // 4) değer
    function deg() {
      const d = yaz(deger(s)), c = s.b * s.n;
      notYaz(`✓ Sonuç ${eksi ? 'eksi' : 'artı'}.`, 1);
      $('#tcYon').innerHTML = 'Öyleyse sonuç kaç?';
      const L = shuffle([[sonuc(s), '', 1], [`${eksi ? E : ''}${d}`, 'Ters çevirmeyi unuttun: sayı paydada olmalı.'], [kes(1, d, !eksi), `İşareti az önce buldun: ${eksi ? 'eksi' : 'artı'}.`], [kes(1, c, eksi), `${s.b} × ${s.n} yapma! ${s.n} tane ${s.b} yan yana çarpılır.`]]);
      secenek($('#tcSoru'), L, L.findIndex(x => x[2]), '', () => {
        if (hatasiz) puan++;
        if (sahne([us(s), ters1, acilim, sonuc(s)]) < 15) sahne([us(s), ters1, sonuc(s)]); // telefonda yazı çok küçülecekse açılım çıkar
        $('#tcYon').innerHTML = ''; $('#tcSoru').innerHTML = ''; notYaz(hatasiz ? '✓ Doğru! Hiç hata yapmadın.' : '✓ Doğru sonuca ulaştın.', 1);
        $('#tcKural').innerHTML = `<div class="tc-kural">📌 ${kural(s)}</div>${k === 3 ? `<div class="tc-karsi"><div>${us(PR(3, 4))}<span class="tc-esit">=</span>${sonuc(PR(3, 4))}<small>Eksi parantezin içinde: 4 eksi eşleşti</small></div><div>${us(EK(3, 4))}<span class="tc-esit">=</span>${sonuc(EK(3, 4))}<small>Eksi dışarıda: tek başına kaldı</small></div></div>` : ''}`;
        ileri(k + 1 < TOPLAM ? 'Sonraki Soru →' : 'Bitir 🏁');
      });
    }
  }

  function bitis() {
    const p = puan / TOPLAM, y = p >= 0.9 ? 3 : p >= 0.6 ? 2 : p > 0 ? 1 : 0;
    stage.innerHTML = `
      <div class="g-result">
        <div class="g-stars" aria-label="${y} yıldız">${[1, 2, 3].map(k => `<span class="${k <= y ? 'on' : ''}">★</span>`).join('')}</div>
        <h2>Eksileri ayırt ettin!</h2>
        <div class="g-score"><b>${puan}</b><span>/ ${TOPLAM}</span></div>
        <p class="g-time">Hatasız çözülen soru</p>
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
    if (adim < TOPLAM) soru(adim); else bitis();
  }
  goster();
})();
