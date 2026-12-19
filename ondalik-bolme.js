/* Ondalık Gösterimlerde Bölme: "basamakları eşitle, virgülleri birlikte sil, tam sayılarla böl"
   Öğretme odaklı akış (her normal turda):
   2) Basamakları eşitle: virgülden sonra basamağı az olan sayının sonuna sıfır ekle (1,2 = 1,20; değer değişmez)
   3) Virgülleri birlikte sil: ikisi de aynı sayıyla (10, 100) çarpılır, bölüm değişmez (120 kuruş : 6 kuruş)
   4) Tam sayılarla böl, çarpmayla kontrol et
   Ara turlarda "Hata Dedektifi": yaygın yanlış çözümü bul (eşitlemeden virgül silmek, yalnız bölenin virgülünü silmek). */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sec = a => a[Math.floor(Math.random() * a.length)];
  const ISIM = ['Ece', 'Can', 'Mert', 'Zeynep', 'Elif', 'Ali'];

  // Sayıyı "yüzde birler" tamsayısı + basamak sayısıyla tut: {n: 120, p: 2} = 1,20
  const yaz = (n, p) => { if (!p) return String(n); const s = String(n).padStart(p + 1, '0'); return s.slice(0, -p) + ',' + s.slice(-p); };
  const sadelestir = (n, p) => { while (p > 0 && n % 10 === 0) { n /= 10; p--; } return { n, p }; };

  // Bağlamlar: TL→kuruş, metre→santimetre (iki basamakta somut birim)
  const BAGLAM = [
    { ic: '🍬', bir: 'TL', alt: 'kuruş', soru: (a, b) => `Bir şeker <b>${b} TL</b>. <b>${a} TL</b> ile kaç şeker alınır?` },
    { ic: '🎀', bir: 'm', alt: 'cm', soru: (a, b) => `<b>${a} m</b> kurdele <b>${b} m</b>’lik parçalara kesiliyor. Kaç parça olur?` },
    { ic: '🧃', bir: 'L', alt: null, soru: (a, b) => `<b>${a} L</b> meyve suyu <b>${b} L</b>’lik bardaklara dolduruluyor. Kaç bardak dolar?` },
    { ic: '🪙', bir: 'TL', alt: 'kuruş', soru: (a, b) => `Kumbarada <b>${a} TL</b> var, hepsi <b>${b} TL</b>’lik bozuk paralarla. Kaç bozuk para var?` },
  ];

  // Bölüm tam sayı olacak şekilde bölünen ve bölen üret; basamak sayıları çoğunlukla farklı olsun (öğrenilecek adım bu)
  function problem(zorluk) {
    for (let deneme = 0; deneme < 500; deneme++) {
      const pd = sec([1, 2, 2]), pv = sec(pd === 2 ? [0, 1, 1] : [0, 2, 2]);
      const dB = pd === 1 ? sec([r(1, 9), r(1, 9), r(11, 45)]) : sec([r(1, 9), r(11, 99), r(11, 99), r(101, 250)]); // bölen (virgülsüz); bazen 1’den büyük
      const bolen = sadelestir(dB, pd); if (bolen.p !== pd) continue;   // 0,10 gibi gereksiz sıfırlı bölen olmasın
      const q = zorluk ? r(4, 40) : r(2, 20);
      // bölünen = q × bölen; yüzde birler cinsinden hesapla
      const P = 2, D = dB * 10 ** (P - pd), N = q * D;
      if (N % 10 ** (P - pv)) continue;
      const bolunen = sadelestir(N / 10 ** (P - pv), pv); if (bolunen.p !== pv) continue;
      if (bolunen.n > 9999 || bolen.n === 0) continue;
      if (bolunen.p === bolen.p) continue;
      return { a: bolunen, b: bolen, q };
    }
    return { a: { n: 12, p: 1 }, b: { n: 6, p: 2 }, q: 20 };
  }

  const TURLAR = () => {
    const t = ['normal', 'normal', 'hata', 'normal', 'normal', 'hata', 'normal', 'normal'];
    return t.map((tip, i) => ({ tip, ...problem(i >= 4), bag: sec(BAGLAM), hataTur: sec(['eşitlemeden', 'yalnızBölen']) }));
  };
  const TUR = 8;
  let liste = TURLAR(), idx = 0, puan = 0;

  // ---------- Sayı kartı: basamakları kutu kutu ----------
  function kart(x, ad, opt = {}) {
    const s = yaz(x.n, x.p), [tam, ond = ''] = s.split(',');
    const kutu = (c, cls = '') => `<span class="ob-b ${cls}">${c}</span>`;
    let h = tam.split('').map(c => kutu(c)).join('');
    if (x.p && !opt.virgulsuz) h += `<span class="ob-v${opt.virgulUcar ? ' ucar' : ''}">,</span>`;
    h += ond.split('').map((c, i) => kutu(c, i >= opt.eskiP ? 'yeni' : 'ond')).join('');
    return `<div class="ob-kart${opt.vurgu ? ' vurgu' : ''}" data-ad="${ad}"><small>${ad}</small><div class="ob-sayi">${h}</div>${opt.dugme || ''}</div>`;
  }

  function tur() {
    const T = liste[idx];
    stage.innerHTML = `${progressBar(idx, TUR)}<div class="ob-oyun" id="obOyun"></div>`;
    (T.tip === 'hata' ? hataTuru : normalTur)(T, stage.querySelector('#obOyun'));
  }

  // ---------- Normal tur ----------
  function normalTur(T, kok) {
    const A = { ...T.a }, B = { ...T.b }, eskiA = A.p, eskiB = B.p;
    const metinA = yaz(A.n, A.p), metinB = yaz(B.n, B.p);
    let adim = 'esitle', hata = false;
    kok.innerHTML = `
      <div class="ob-soru"><span class="ob-ic">${T.bag.ic}</span><p>${T.bag.soru(metinA, metinB)}</p></div>
      <div class="ob-islem">${metinA} : ${metinB} = <b>?</b></div>
      <div class="ob-adimlar">
        <span data-a="esitle">1 ⚖️ Eşitle</span><span data-a="sil">2 ✂️ Virgülleri sil</span><span data-a="bol">3 ➗ Böl</span>
      </div>
      <div class="ob-alan" id="obAlan"></div>
      <p class="pg-fb" id="obFb" aria-live="polite"></p>
      <div class="aci-actions" id="obActions"></div>`;
    const alan = kok.querySelector('#obAlan'), fb = kok.querySelector('#obFb');
    const geri = (ok, m) => { fb.className = 'pg-fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = m; };
    const adimlar = () => {
      const sira = ['esitle', 'sil', 'bol', 'bitti'];
      kok.querySelectorAll('.ob-adimlar span').forEach(s => { s.className = s.dataset.a === adim ? 'aktif' : sira.indexOf(s.dataset.a) < sira.indexOf(adim) ? 'tamam' : ''; });
    };

    // 2) Basamakları eşitle
    function esitle() {
      adim = 'esitle'; adimlar();
      const ciz = () => {
        const bitti = A.p === B.p;
        const dug = ad => bitti ? '' : `<button class="ob-sifir" data-s="${ad}">+ 0 ekle</button>`;
        alan.innerHTML = `<p class="ob-gorev">⚖️ Virgülden sonraki basamak sayıları eşit olsun. <b>Basamağı az olan</b> sayının sonuna sıfır ekle.</p>
          <div class="ob-kartlar">${kart(A, 'Bölünen', { eskiP: eskiA, dugme: dug('A'), vurgu: !bitti && A.p < B.p })}<span class="ob-bol">:</span>${kart(B, 'Bölen', { eskiP: eskiB, dugme: dug('B'), vurgu: !bitti && B.p < A.p })}</div>
          <p class="ob-sayac">Virgülden sonra: <b>${A.p}</b> basamak · <b>${B.p}</b> basamak</p>`;
        alan.querySelectorAll('.ob-sifir').forEach(b => b.addEventListener('click', () => {
          const X = b.dataset.s === 'A' ? A : B, Y = X === A ? B : A;
          if (X.p >= Y.p) { hata = true; geri(false, `✗ Bu sayının virgülden sonra zaten ${X.p} basamağı var. Sıfırı <b>basamağı az olana</b> ekle.`); return; }
          X.n *= 10; X.p++;
          geri(true, X.p === Y.p ? `✓ Eşitlendi! <b>${yaz(X.n / 10, X.p - 1)} = ${yaz(X.n, X.p)}</b>: sona sıfır eklemek değeri değiştirmez.` : '👍 Bir sıfır daha!');
          ciz();
          if (A.p === B.p) setTimeout(sil, 1700);
        }));
      };
      ciz();
    }

    // 3) Virgülleri birlikte sil
    function sil() {
      adim = 'sil'; adimlar();
      const k = 10 ** A.p, birim = A.p === 2 && T.bag.alt ? T.bag.alt : A.p === 2 ? 'yüzde bir' : 'onda bir';
      alan.innerHTML = `<p class="ob-gorev">✂️ Basamaklar eşit! Şimdi <b>iki virgülü birlikte</b> sil.</p>
        <div class="ob-kartlar">${kart(A, 'Bölünen', { eskiP: eskiA })}<span class="ob-bol">:</span>${kart(B, 'Bölen', { eskiP: eskiB })}</div>
        <div class="aci-actions"><button class="btn btn-yellow" id="obSil">✂️ İki virgülü birlikte sil</button></div>`;
      alan.querySelector('#obSil').addEventListener('click', () => {
        alan.querySelectorAll('.ob-v').forEach(v => v.classList.add('ucar'));
        setTimeout(() => {
          alan.innerHTML = `<div class="ob-kartlar">${kart({ n: A.n, p: 0 }, 'Bölünen')}<span class="ob-bol">:</span>${kart({ n: B.n, p: 0 }, 'Bölen')}</div>
            <p class="ob-neden">💡 İki sayıyı da <b>${k}</b> ile çarptık, bu yüzden bölüm değişmez.<br>${yaz(A.n, A.p)} ${T.bag.bir} = <b>${A.n} ${birim}</b> · ${yaz(B.n, B.p)} ${T.bag.bir} = <b>${B.n} ${birim}</b></p>`;
          geri(true, `✓ ${A.n} : ${B.n} ile aynı sonucu buluruz!`);
          setTimeout(bol, 1800);
        }, 650);
      });
    }

    // 4) Tam sayılarla böl
    function bol() {
      adim = 'bol'; adimlar();
      alan.innerHTML = `<div class="ob-islem kucuk">${A.n} : ${B.n} = <b id="obYaz">?</b></div>
        <div class="ob-tus">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'].map(t => `<button type="button" data-t="${t}" class="${t === '✓' ? 'tamam' : t === '⌫' ? 'sil' : ''}">${t === '✓' ? '✓ Tamam' : t}</button>`).join('')}</div>`;
      let v = '';
      const yazEl = alan.querySelector('#obYaz');
      const bas = t => {
        if (adim !== 'bol') return;
        if (t === '⌫') v = v.slice(0, -1);
        else if (t === '✓') { if (v) kontrol(); return; }
        else if (v.length < 4) v = (v + t).replace(/^0+/, '');
        yazEl.textContent = v || '?';
      };
      alan.querySelectorAll('.ob-tus button').forEach(b => b.addEventListener('click', () => bas(b.dataset.t)));
      const klavye = e => { if (adim !== 'bol') return document.removeEventListener('keydown', klavye); if (/^[0-9]$/.test(e.key)) bas(e.key); else if (e.key === 'Backspace') bas('⌫'); else if (e.key === 'Enter') bas('✓'); };
      document.addEventListener('keydown', klavye);
      let deneme = 0;
      function kontrol() {
        const ok = +v === T.q;
        if (!ok && deneme === 0) { deneme++; hata = true; geri(false, `✗ Tekrar dene. İpucu: <b>${B.n} × ? = ${A.n}</b>`); v = ''; yazEl.textContent = '?'; return; }
        if (ok && !hata) puan++;
        adim = 'bitti'; adimlar();
        alan.querySelectorAll('.ob-tus button').forEach(b => { b.disabled = true; });
        yazEl.textContent = T.q;
        geri(ok, `${ok ? '✓ Doğru!' : `✗ Doğru cevap ${T.q}.`} <b>${metinA} : ${metinB} = ${T.q}</b><br>Kontrol: ${T.q} × ${metinB} = ${metinA} ✔`);
        sonraki();
      }
    }
    esitle();
  }

  // ---------- Hata Dedektifi turu ----------
  function hataTuru(T, kok) {
    const A = T.a, B = T.b, mA = yaz(A.n, A.p), mB = yaz(B.n, B.p), kim = sec(ISIM);
    let yanlisIslem, yanlisSonuc;
    if (T.hataTur === 'eşitlemeden') {
      // basamakları eşitlemeden iki virgülü de silmek
      yanlisIslem = `${A.n} : ${B.n}`; yanlisSonuc = yaz(Math.round(A.n / B.n * 100), 2).replace(/,?0+$/, '').replace(/,$/, '');
    } else {
      // yalnızca bölenin virgülünü silmek
      yanlisIslem = `${mA} : ${B.n}`; const v = (A.n / 10 ** A.p) / B.n; yanlisSonuc = String(+v.toFixed(3)).replace('.', ',');
    }
    const neden = T.hataTur === 'eşitlemeden' ? 'Basamakları eşitlemeden virgülleri sildi' : 'Yalnızca bölenin virgülünü sildi';
    const secenekler = shuffle([neden, 'Bölme işleminde hesap hatası yaptı', T.hataTur === 'eşitlemeden' ? 'Yalnızca bölenin virgülünü sildi' : 'Basamakları eşitlemeden virgülleri sildi']);
    let hata = false;
    kok.innerHTML = `
      <div class="ob-soru dedektif"><span class="ob-ic">🕵️</span><p><b>Hata Dedektifi!</b> ${kim} şu soruyu çözdü: <b>${mA} : ${mB}</b></p></div>
      <div class="ob-defter">
        <p><span class="ob-d-adim">Soru:</span> ${mA} : ${mB}</p>
        <p><span class="ob-d-adim">1. adım:</span> ${yanlisIslem}</p>
        <p><span class="ob-d-adim">2. adım:</span> <b>${yanlisSonuc}</b></p>
        <span class="ob-imza">✏️ ${kim}</span>
      </div>
      <div class="ob-alan" id="obAlan"></div>
      <p class="pg-fb" id="obFb" aria-live="polite"></p>
      <div class="aci-actions" id="obActions"></div>`;
    const alan = kok.querySelector('#obAlan'), fb = kok.querySelector('#obFb');
    const geri = (ok, m) => { fb.className = 'pg-fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = m; };
    alan.innerHTML = `<p class="ob-gorev">🔍 ${kim} nerede hata yaptı?</p>
      <div class="g-options ob-uc">${secenekler.map((s, i) => `<button class="g-opt c${i}" data-s="${s}">${s}</button>`).join('')}</div>`;
    alan.querySelectorAll('.g-opt').forEach(b => b.addEventListener('click', () => {
      const ok = b.dataset.s === neden;
      alan.querySelectorAll('.g-opt').forEach(x => { x.disabled = true; if (x.dataset.s === neden) x.classList.add('right'); });
      if (!ok) { b.classList.add('wrong'); hata = true; }
      if (ok) puan++;
      // doğru çözüm yolu
      const p = Math.max(A.p, B.p), eA = A.n * 10 ** (p - A.p), eB = B.n * 10 ** (p - B.p);
      geri(ok, `${ok ? '✓ Yakaladın!' : '✗ Hata başka yerde.'} ${neden}.`);
      alan.insertAdjacentHTML('beforeend', `<div class="ob-dogru">
        <b>Doğru yol:</b>
        <p>⚖️ Eşitle: ${yaz(eA, p)} : ${yaz(eB, p)}</p>
        <p>✂️ Virgülleri birlikte sil: ${eA} : ${eB}</p>
        <p>➗ Böl: <b>${T.q}</b> ${T.q > A.n / 10 ** A.p ? '<small>(bölen 1’den küçük, sonuç büyüdü)</small>' : ''}</p>
      </div>`);
      sonraki();
    }));
  }

  function sonraki() {
    const son = idx + 1 >= TUR, a = stage.querySelector('#obActions');
    a.innerHTML = `<button class="btn btn-yellow" id="obNext">${son ? 'Bitir 🏁' : 'Sonraki →'}</button>`;
    const b = a.querySelector('#obNext'); b.focus({ preventScroll: true });
    b.addEventListener('click', () => { idx++; son ? ozet() : tur(); });
  }

  function ozet() {
    const oran = puan / TUR, yildiz = oran >= 0.85 ? 3 : oran >= 0.6 ? 2 : oran > 0 ? 1 : 0;
    stage.innerHTML = `
      <div class="g-result">
        <div class="g-stars" aria-label="${yildiz} yıldız">${[1, 2, 3].map(k => `<span class="${k <= yildiz ? 'on' : ''}">★</span>`).join('')}</div>
        <h2>${yildiz >= 3 ? 'Virgül ustası!' : yildiz >= 2 ? 'Çok iyi!' : 'Biraz daha pratik!'}</h2>
        <div class="g-score"><b>${puan}</b><span>/ ${TUR}</span></div>
        <p class="g-time">Hiç hata yapmadan çözülen soru</p>
        <p class="pg-rule">⚖️ Basamakları sıfırla <b>eşitle</b> → ✂️ iki virgülü <b>birlikte</b> sil → ➗ tam sayılarla <b>böl</b>. Bölen 1’den küçükse sonuç büyür!</p>
        <div class="btns g-result-btns">
          <button class="btn btn-yellow" id="obAgain">↻ Yeni Sorular</button>
          <a class="btn btn-lilac" href="oyunlar.html">🎲 Diğer Oyunlar</a>
        </div>
      </div>`;
    stage.querySelector('#obAgain').addEventListener('click', () => { idx = 0; puan = 0; liste = TURLAR(); tur(); });
    if (yildiz >= 2) confetti();
  }

  if (/[?&]test\b/.test(location.search)) window.__od = { problem, yaz, liste: () => liste };
  tur();
})();
