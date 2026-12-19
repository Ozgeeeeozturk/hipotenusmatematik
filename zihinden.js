/* Zihinden Toplama / Zihinden Çıkarma yöntemleri (aynı motor; sayfa window.ZIHIN = 'toplama' | 'cikarma' verir)
   Amaç: öğrenci yöntemin ADINI ve UYGULANIŞINI birbirine bağlasın.
   1) Öğren: her yöntem kartı adım adım canlanır
   2) Oyun (8 tur): "Hangi yöntem?" (çözüme bak → adını bul) ve "Yöntemle çöz" (adı verilen yöntemle boşlukları doldur)
   Örnekler ve sorular rastgele üretilir. */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const MOD = window.ZIHIN === 'cikarma' ? 'cikarma' : 'toplama';
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sec = a => a[Math.floor(Math.random() * a.length)];
  const karistir = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  // Adım: [x, işlem, y, sonuç]; her sayı {v, g} (g: öğrenci yazacak mı)
  const S = (v, g = true) => ({ v, g });
  const adim = (x, op, y, s) => ({ x, op, y, s });

  // ---------- Yöntemler ----------
  const TOPLAMA = [
    { id: 'onluk', ad: 'Onluk ve Birliklerine Ayırarak Toplama', renk: 'y', ic: '🧩',
      aciklama: 'Sayıları onluk ve birliklerine ayır. Onlukları kendi arasında, birlikleri kendi arasında topla; sonra iki sonucu topla.',
      uret() { let a, b; do { a = r(21, 68); b = r(12, 39); } while (a % 10 === 0 || b % 10 === 0 || a + b > 99); return { a, b }; },
      soru: ({ a, b }) => `${a} + ${b}`, cevap: ({ a, b }) => a + b,
      adimlar({ a, b }) { const o = (a - a % 10) + (b - b % 10), bi = a % 10 + b % 10; return [adim(S(a - a % 10), '+', S(b - b % 10), S(o)), adim(S(a % 10), '+', S(b % 10), S(bi)), adim(S(o, false), '+', S(bi, false), S(o + bi))]; } },
    { id: 'uzerine', ad: 'Üzerine Sayarak Toplama', renk: 'm', ic: '🪜',
      aciklama: 'Büyük sayıyı başa al. Üzerine diğer sayının onluklarını 10’ar 10’ar, ardından birliklerini ekle.',
      uret() { let a, b; do { a = r(31, 69); b = r(12, 29); } while (b % 10 === 0 || a + b > 99); return { a, b }; },
      soru: ({ a, b }) => `${a} + ${b}`, cevap: ({ a, b }) => a + b,
      adimlar({ a, b }) { const l = []; let t = a; for (let k = 0; k < Math.floor(b / 10); k++) { l.push(adim(S(t, false), '+', S(10), S(t + 10))); t += 10; } l.push(adim(S(t, false), '+', S(b % 10), S(t + b % 10))); return l; } },
    { id: 'referans', ad: '10’u Referans Alarak Parçalama', renk: 'l', ic: '🎯',
      aciklama: 'Bir sayıyı 10’un katına tamamlayacak kadar diğer sayıdan parça al. Önce 10’un katını bul, sonra kalan parçayı ekle.',
      uret() { let a, b; do { a = r(21, 67); b = r(13, 29); } while (a % 10 === 0 || a % 10 < 5 || b % 10 === 0 || 10 - a % 10 >= b || a + b > 99); return { a, b }; },
      soru: ({ a, b }) => `${a} + ${b}`, cevap: ({ a, b }) => a + b,
      adimlar({ a, b }) { const p = 10 - a % 10, k = b - p; return [adim(S(p), '+', S(k), S(b, false)), adim(S(a, false), '+', S(p, false), S(a + p)), adim(S(a + p, false), '+', S(k, false), S(a + b))]; },
      parcala: true },
    { id: 'kolay', ad: 'Kolay Toplanan Sayılardan Başlama', renk: 'p', ic: '🤝',
      aciklama: 'İkiden fazla sayıda, birlikleri toplamı 10 eden (10’un katını veren) sayıları önce topla; sonra diğerini ekle.',
      uret() { let a, c, b; do { a = r(11, 38); c = r(11, 38) ; c = c - c % 10 + (10 - a % 10) % 10; b = r(11, 29); } while (a % 10 === 0 || c < 11 || b % 10 === 0 || (a % 10 + b % 10) % 10 === 0 || b % 10 === a % 10 || a + b + c > 99); return { a, b, c }; },
      soru: ({ a, b, c }) => `${a} + ${b} + ${c}`, cevap: ({ a, b, c }) => a + b + c,
      adimlar({ a, b, c }) { return [adim(S(a), '+', S(c), S(a + c)), adim(S(a + c, false), '+', S(b), S(a + b + c))]; } },
  ];
  const CIKARMA = [
    { id: 'onluk', ad: 'Onluk ve Birliklerine Ayırarak Çıkarma', renk: 'y', ic: '🧩',
      aciklama: 'Sayıları onluk ve birliklerine ayır. Onluklar ve birlikler kendi arasında çıkarılır; elde edilen iki sayı toplanır.',
      uret() { let a, b; do { a = r(35, 98); b = r(12, 69); } while (a % 10 <= b % 10 || b % 10 === 0 || a - b < 10 || Math.floor(a / 10) <= Math.floor(b / 10)); return { a, b }; },
      soru: ({ a, b }) => `${a} − ${b}`, cevap: ({ a, b }) => a - b,
      adimlar({ a, b }) { const o = (a - a % 10) - (b - b % 10), bi = a % 10 - b % 10; return [adim(S(a - a % 10), '−', S(b - b % 10), S(o)), adim(S(a % 10), '−', S(b % 10), S(bi)), adim(S(o, false), '+', S(bi, false), S(o + bi))]; } },
    { id: 'onar', ad: 'Onar Onar ve Birer Birer Eksilterek Çıkarma', renk: 'm', ic: '🪜',
      aciklama: 'Büyük sayıdan diğer sayının önce onluklarını 10’ar 10’ar, sonra birliklerini birer birer (hep birden) çıkar.',
      uret() { let a, b; do { a = r(45, 98); b = r(12, 39); } while (b % 10 === 0 || a % 10 < b % 10 || a - b < 10); return { a, b }; },
      soru: ({ a, b }) => `${a} − ${b}`, cevap: ({ a, b }) => a - b,
      adimlar({ a, b }) { const l = []; let t = a; for (let k = 0; k < Math.floor(b / 10); k++) { l.push(adim(S(t, false), '−', S(10), S(t - 10))); t -= 10; } l.push(adim(S(t, false), '−', S(b % 10), S(t - b % 10))); return l; } },
    { id: 'referans', ad: '10’u Referans Alarak Çıkarma', renk: 'l', ic: '🎯',
      aciklama: 'Sayılardan birini 10’un katı yapacak kadar artır ya da azalt; diğer sayıya da aynı işlemi yap. Sonra 10’un katı olan sayıyı 10’ar 10’ar çıkar.',
      uret() { let a, b; do { a = r(42, 94); b = r(13, 39); } while (b % 10 === 0 || a - b < 10 || a % 10 === b % 10); return { a, b, k: b % 10 <= 4 ? -(b % 10) : 10 - b % 10 }; },
      soru: ({ a, b }) => `${a} − ${b}`, cevap: ({ a, b }) => a - b,
      adimlar({ a, b, k }) { const isl = k < 0 ? '−' : '+', l = [adim(S(a, false), isl, S(Math.abs(k)), S(a + k))]; let t = a + k; for (let i = 0; i < (b + k) / 10; i++) { l.push(adim(S(t, false), '−', S(10), S(t - 10))); t -= 10; } return l; },
      ust: ({ b, k }) => `${b} ${k < 0 ? '−' : '+'} ${Math.abs(k)} = ${b + k} yaptık; büyük sayıya da aynı işlem`,
      not: ({ b }) => `${b} sayısını 10’un katı yap; büyük sayıya da aynı işlemi uygula` },
  ];
  const Y = MOD === 'cikarma' ? CIKARMA : TOPLAMA;
  const BASLIK = MOD === 'cikarma' ? 'Zihinden Çıkarma' : 'Zihinden Toplama';

  // ---------- Çizim yardımcıları ----------
  const sayiHTML = (n, opt = {}) => n.g && opt.bos ? `<span class="zh-bos${opt.aktif ? ' aktif' : ''}" data-i="${opt.i}">${opt.deger ?? '?'}</span>` : `<span class="zh-sy">${n.v}</span>`;
  // Çözümü satır satır yaz (hepsi dolu); goster: kaç satır görünsün
  function cozumHTML(m, P, goster = 99) {
    const l = m.adimlar(P);
    return `${m.ust ? `<p class="zh-not">💡 ${m.ust(P)}</p>` : ''}<div class="zh-cozum">${l.map((s, i) => `<div class="zh-satir${i < goster ? ' gor' : ''}">${s.x.v} ${s.op} ${s.y.v} = <b>${s.s.v}</b></div>`).join('')}</div>`;
  }

  // ---------- 1) Öğren ----------
  function ogren(i = 0, satir = 0) {
    const m = Y[i], P = m.uret(), l = m.adimlar(P);
    const ciz = () => {
      stage.innerHTML = `<div class="zh-ogren">
        <div class="zh-nokta">${Y.map((_, k) => `<span class="${k === i ? 'on' : k < i ? 'tamam' : ''}"></span>`).join('')}</div>
        <div class="zh-kart r-${m.renk}">
          <div class="zh-kart-bas"><span class="zh-ic">${m.ic}</span><h2>${m.ad}</h2></div>
          <p class="zh-acik">${m.aciklama}</p>
          <div class="zh-ornek"><div class="zh-islem">${m.soru(P)} = ?</div>${cozumHTML(m, P, satir)}</div>
        </div>
        <div class="aci-actions">
          ${satir < l.length ? `<button class="btn btn-yellow" id="zhAdim">▶ ${satir ? 'Sonraki adım' : 'Adım adım göster'}</button>`
            : `<button class="btn btn-lilac" id="zhBaska">🔁 Başka örnek</button><button class="btn btn-yellow" id="zhIleri">${i + 1 < Y.length ? 'Sonraki yöntem →' : '🎮 Oyuna başla!'}</button>`}
        </div>
        <p class="zh-atla"><button class="zh-link" id="zhAtla">Yöntemleri biliyorum, oyuna geç ›</button></p>
      </div>`;
      const q = id => stage.querySelector('#' + id);
      q('zhAdim')?.addEventListener('click', () => { satir++; ciz(); });
      q('zhBaska')?.addEventListener('click', () => ogren(i, 0));
      q('zhIleri')?.addEventListener('click', () => (i + 1 < Y.length ? ogren(i + 1, 0) : oyun()));
      q('zhAtla').addEventListener('click', oyun);
    };
    ciz();
  }

  // ---------- 2) Oyun ----------
  const TUR = 8;
  let liste, idx, puan, seri;
  function oyun() {
    // her yöntem en az bir kez "hangi" ve bir kez "uygula" turunda gelsin
    const yontemler = karistir(Y.flatMap(m => [m, m])).slice(0, TUR);
    while (yontemler.length < TUR) yontemler.push(sec(Y));
    const tipler = karistir(Array.from({ length: TUR }, (_, k) => (k % 2 ? 'uygula' : 'hangi')));
    liste = yontemler.map((m, k) => ({ m, tip: tipler[k], P: m.uret() }));
    idx = 0; puan = 0; seri = 0;
    tur();
  }
  function tur() {
    const T = liste[idx];
    stage.innerHTML = `${progressBar(idx, TUR)}<div class="zh-oyun" id="zhOyun"></div>`;
    (T.tip === 'hangi' ? hangiTuru : uygulaTuru)(T, stage.querySelector('#zhOyun'));
  }
  const geri = (el, ok, m) => { el.className = 'pg-fb ' + (ok ? 'ok' : 'no'); el.innerHTML = m; };

  // "Hangi yöntem?": çözüm gösterilir, yöntemin adı seçilir
  function hangiTuru(T, kok) {
    const { m, P } = T;
    kok.innerHTML = `<div class="zh-baslik"><span class="zh-etiket">🔍 Hangi yöntem?</span></div>
      <div class="zh-defter"><div class="zh-islem">${m.soru(P)} = ?</div>${cozumHTML(m, P)}</div>
      <p class="zh-gorev">Bu çözümde hangi yöntem kullanılmış?</p>
      <div class="g-options zh-adlar">${karistir(Y).map((y, i) => `<button class="g-opt c${i % 4}" data-id="${y.id}"><span>${y.ic}</span>${y.ad}</button>`).join('')}</div>
      <p class="pg-fb" id="zhFb" aria-live="polite"></p><div class="aci-actions" id="zhAct"></div>`;
    const fb = kok.querySelector('#zhFb');
    kok.querySelectorAll('.g-opt').forEach(b => b.addEventListener('click', () => {
      const ok = b.dataset.id === m.id;
      kok.querySelectorAll('.g-opt').forEach(x => { x.disabled = true; if (x.dataset.id === m.id) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      sonuc(ok);
      geri(fb, ok, `${ok ? '✓ Doğru!' : `✗ Bu çözüm: <b>${m.ad}</b>.`}<br><small>${m.aciklama}</small>`);
      sonraki(kok);
    }));
  }

  // "Yöntemle çöz": yöntemin adı verilir, adımlardaki boşluklar doldurulur
  function uygulaTuru(T, kok) {
    const { m, P } = T, l = m.adimlar(P);
    const bos = []; l.forEach((s, si) => ['x', 'y', 's'].forEach(k => { if (s[k].g) bos.push({ si, k, v: s[k].v, yazilan: null }); }));
    let aktif = 0, deger = '', hata = false;
    kok.innerHTML = `<div class="zh-baslik"><span class="zh-etiket uygula">✏️ Yöntemle çöz</span></div>
      <div class="zh-yontem r-${m.renk}"><span>${m.ic}</span><b>${m.ad}</b></div>
      <div class="zh-defter"><div class="zh-islem">${m.soru(P)} = ?</div>${m.not ? `<p class="zh-not">💡 ${m.not(P)}</p>` : ''}<div class="zh-cozum" id="zhSatirlar"></div></div>
      <div class="zh-tus">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'].map(t => `<button type="button" data-t="${t}" class="${t === '✓' ? 'tamam' : t === '⌫' ? 'sil' : ''}">${t === '✓' ? '✓' : t}</button>`).join('')}</div>
      <p class="pg-fb" id="zhFb" aria-live="polite"></p><div class="aci-actions" id="zhAct"></div>`;
    const fb = kok.querySelector('#zhFb'), satirlar = kok.querySelector('#zhSatirlar');
    const ciz = () => {
      satirlar.innerHTML = l.map((s, si) => {
        // satır, önceki satırların boşlukları bitmeden görünmez
        const ilkBos = bos.findIndex(b => b.si === si);
        if (ilkBos > aktif && ilkBos !== -1) return `<div class="zh-satir gizli">…</div>`;
        const h = k => { const bi = bos.findIndex(b => b.si === si && b.k === k); return bi === -1 ? `<span class="zh-sy">${s[k].v}</span>` : `<span class="zh-bos${bi === aktif ? ' aktif' : ''}${bos[bi].yazilan !== null ? ' dolu' : ''}">${bos[bi].yazilan ?? (bi === aktif ? (deger || '?') : '?')}</span>`; };
        return `<div class="zh-satir gor">${h('x')} ${s.op} ${h('y')} = ${h('s')}</div>`;
      }).join('');
    };
    ciz();
    const bas = t => {
      if (aktif >= bos.length) return;
      if (t === '⌫') deger = deger.slice(0, -1);
      else if (t === '✓') { if (deger) kontrol(); return; }
      else if (deger.length < 3) deger = (deger + t).replace(/^0+(?=\d)/, '');
      ciz();
    };
    function kontrol() {
      const b = bos[aktif];
      if (+deger !== b.v) {
        hata = true; deger = '';
        const ipucu = b.k === 's' ? 'İşlemin sonucunu yaz.' : m.aciklama;
        geri(fb, false, `✗ Olmadı. ${ipucu}`); ciz();
        const el = satirlar.querySelector('.zh-bos.aktif'); el && el.classList.add('salla');
        return;
      }
      b.yazilan = deger; deger = ''; aktif++;
      geri(fb, true, aktif < bos.length ? '👍 Devam!' : `✓ ${m.soru(P)} = <b>${m.cevap(P)}</b>`);
      ciz();
      if (aktif >= bos.length) { kok.querySelectorAll('.zh-tus button').forEach(x => { x.disabled = true; }); sonuc(!hata); sonraki(kok); }
    }
    kok.querySelectorAll('.zh-tus button').forEach(b => b.addEventListener('click', () => bas(b.dataset.t)));
    const klavye = e => { if (!kok.isConnected) return document.removeEventListener('keydown', klavye); if (/^[0-9]$/.test(e.key)) bas(e.key); else if (e.key === 'Backspace') bas('⌫'); else if (e.key === 'Enter') bas('✓'); };
    document.addEventListener('keydown', klavye);
  }

  function sonuc(ok) { if (ok) { puan++; seri++; } else seri = 0; }
  function sonraki(kok) {
    const son = idx + 1 >= TUR, a = kok.querySelector('#zhAct');
    a.innerHTML = `${seri >= 3 ? `<span class="zh-seri">🔥 ${seri} seri!</span>` : ''}<button class="btn btn-yellow" id="zhNext">${son ? 'Bitir 🏁' : 'Sonraki →'}</button>`;
    const b = a.querySelector('#zhNext'); b.focus({ preventScroll: true });
    b.addEventListener('click', () => { idx++; son ? ozet() : tur(); });
  }
  function ozet() {
    const oran = puan / TUR, yildiz = oran >= 0.85 ? 3 : oran >= 0.6 ? 2 : oran > 0 ? 1 : 0;
    stage.innerHTML = `<div class="g-result">
      <div class="g-stars" aria-label="${yildiz} yıldız">${[1, 2, 3].map(k => `<span class="${k <= yildiz ? 'on' : ''}">★</span>`).join('')}</div>
      <h2>${yildiz >= 3 ? 'Yöntem ustası!' : yildiz >= 2 ? 'Çok iyi!' : 'Biraz daha pratik!'}</h2>
      <div class="g-score"><b>${puan}</b><span>/ ${TUR}</span></div>
      <p class="g-time">Hatasız tamamlanan tur</p>
      <div class="zh-ozet">${Y.map(y => `<div class="r-${y.renk}"><span>${y.ic}</span><b>${y.ad}</b></div>`).join('')}</div>
      <div class="btns g-result-btns">
        <button class="btn btn-yellow" id="zhTekrar">↻ Yeniden Oyna</button>
        <button class="btn btn-lilac" id="zhOgren">📘 Yöntemleri Tekrar Gör</button>
      </div></div>`;
    stage.querySelector('#zhTekrar').addEventListener('click', oyun);
    stage.querySelector('#zhOgren').addEventListener('click', () => ogren(0, 0));
    if (yildiz >= 2) confetti();
  }

  if (/[?&]test\b/.test(location.search)) window.__zh = { Y, liste: () => liste, BASLIK };
  ogren(0, 0);
})();
