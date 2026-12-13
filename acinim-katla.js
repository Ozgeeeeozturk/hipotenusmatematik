/* Açınım Dedektifi: açınım kapatılınca karşılıklı gelen yüzleri, çakışan ayrıtları ve buluşan köşeleri bul; sonra 3B katlayıp gör */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const ses = ad => { try { Ses.cal(ad); } catch (e) {} };
  const rnd = n => Math.floor(Math.random() * n);
  const karistir = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Küpün 11 açınımı (X = yüz)
  const NETLER = [
    'X...|XXXX|X...', 'X...|XXXX|.X..', 'X...|XXXX|..X.', 'X...|XXXX|...X', '.X..|XXXX|.X..', '.X..|XXXX|..X.',
    'XX..|.XXX|.X..', 'XX..|.XXX|..X.', 'XX..|.XXX|...X', 'XX..|.XX.|..XX', 'XXX..|..XXX',
  ];
  // Cismin boyutları: en (x), boy (y), yükseklik (z)
  const CISIMLER = [
    { ad: 'küp', x: 3, y: 3, z: 3 },
    { ad: 'kare dik prizma', x: 2, y: 2, z: 4 },
    { ad: 'kare dik prizma', x: 3, y: 3, z: 2 },
    { ad: 'dikdörtgenler prizması', x: 4, y: 2, z: 3 },
    { ad: 'dikdörtgenler prizması', x: 2, y: 3, z: 4 },
  ];
  // Yüz numaraları: 0 alt, 1 üst, 2 ön, 3 arka, 4 sol, 5 sağ → karşılığı ve ekseni
  const KARSI = [1, 0, 3, 2, 5, 4];
  const EKSEN = ['z', 'z', 'y', 'y', 'x', 'x'];
  const RENK = [
    { ad: 'mor', c: '#9B6FD0' }, { ad: 'turuncu', c: '#FFA94D' }, { ad: 'mavi', c: '#4DABF7' },
    { ad: 'kırmızı', c: '#FF6B6B' }, { ad: 'sarı', c: '#FFD43B' }, { ad: 'yeşil', c: '#51CF66' },
  ];
  const YON = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] };
  // Küpü bir yöne yuvarlayınca yüzlerin yeni yerleri
  function yuvarla(s, d) {
    const { b, t, n, s: g, e, w } = s;
    if (d === 'E') return { b: e, e: t, t: w, w: b, n, s: g };
    if (d === 'W') return { b: w, w: t, t: e, e: b, n, s: g };
    if (d === 'N') return { b: n, n: t, t: g, s: b, e, w };
    return { b: g, s: t, t: n, n: b, e, w };
  }
  const yanYuz = (s, d) => ({ N: s.n, S: s.s, E: s.e, W: s.w })[d];
  const anahtar = a => a.slice().sort((p, q) => p - q).join('-');

  // Açınımı kur: hücreler, ağaç (ebeveyn + yön), yüz numaraları, boyutlar, konumlar
  function kur(desen, cisim) {
    const satir = desen.split('|'), hucre = [];
    satir.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'X') hucre.push({ x, y }); }));
    const bul = (x, y) => hucre.find(h => h.x === x && h.y === y);
    const kok = hucre[0];
    kok.s = { b: 0, t: 1, n: 3, s: 2, e: 5, w: 4 }; kok.ebeveyn = null;
    const sira = [kok];
    for (let i = 0; i < sira.length; i++) {
      const h = sira[i];
      for (const d in YON) {
        const k = bul(h.x + YON[d][0], h.y + YON[d][1]);
        if (k && !k.s) { k.s = yuvarla(h.s, d); k.ebeveyn = h; k.yon = d; sira.push(k); }
      }
    }
    const ext = a => cisim[a];
    sira.forEach((h, i) => {
      h.id = i; h.yuz = h.s.b;
      h.w = ext(EKSEN[h.s.e]); h.h = ext(EKSEN[h.s.n]);
      if (!h.ebeveyn) { h.px = 0; h.py = 0; }
      else {
        const p = h.ebeveyn;
        if (h.yon === 'E') { h.px = p.px + p.w; h.py = p.py; }
        else if (h.yon === 'W') { h.px = p.px - h.w; h.py = p.py; }
        else if (h.yon === 'N') { h.px = p.px; h.py = p.py - h.h; }
        else { h.px = p.px; h.py = p.py + p.h; }
      }
      // Kenarlar: komşu varsa menteşe, yoksa dış ayrıt
      h.kenar = {};
      for (const d in YON) {
        const k = bul(h.x + YON[d][0], h.y + YON[d][1]);
        h.kenar[d] = { dis: !k, ayrit: anahtar([h.s.b, yanYuz(h.s, d)]) };
      }
    });
    // Köşe noktaları: düz açınımdaki her nokta → cismin hangi köşesi
    const nokta = new Map();
    const KOSE = { NW: ['N', 'W', 0, 0], NE: ['N', 'E', 1, 0], SW: ['S', 'W', 0, 1], SE: ['S', 'E', 1, 1] };
    sira.forEach(h => {
      for (const k in KOSE) {
        const [d1, d2, ax, ay] = KOSE[k];
        const X = +(h.px + ax * h.w).toFixed(3), Y = +(h.py + ay * h.h).toFixed(3), key = X + ',' + Y;
        if (!nokta.has(key)) nokta.set(key, { X, Y, kose: anahtar([h.s.b, yanYuz(h.s, d1), yanYuz(h.s, d2)]), sahip: h, kx: ax, ky: ay });
      }
    });
    return { hucre: sira, nokta: [...nokta.values()], cisim };
  }

  // ---- Oyun durumu ----
  const MODLAR = {
    yuz: { ad: 'Karşılıklı Yüzler', ik: '🎨', aciklama: 'Kapanınca karşı karşıya gelen yüzü bul' },
    ayrit: { ad: 'Çakışan Ayrıtlar', ik: '📏', aciklama: 'Kapanınca üst üste gelen ayrıtı bul' },
    kose: { ad: 'Buluşan Köşeler', ik: '📍', aciklama: 'Kapanınca aynı köşede buluşan noktaları bul' },
  };
  const TUR = 8;
  const S = { mod: null, no: 0, ilk: 0, net: null, soru: null, f: 0, rx: 0, rz: 0, kilit: false, yanlis: 0, bulunan: [] };
  let anim = null;

  stage.innerHTML = `
    <div class="ak-ust">
      <div class="ak-modlar" role="group" aria-label="Etkinlik seç">${Object.entries(MODLAR).map(([k, m]) => `<button class="ak-mod" data-mod="${k}"><span aria-hidden="true">${m.ik}</span><b>${m.ad}</b><small>${m.aciklama}</small></button>`).join('')}</div>
    </div>
    <div class="ak-oyun" hidden>
      <div class="ak-bas"><span class="ak-sayac" id="akSayac"></span><span class="ak-puan" id="akPuan"></span></div>
      <p class="ak-soru" id="akSoru"></p>
      <div class="an-scene ak-sahne" id="akSahne"><div class="an-world" id="akDunya"></div><span class="an-drag" id="akSurukle" hidden>👆 Sürükle ve döndür</span></div>
      <p class="ak-geri" id="akGeri" aria-live="polite"></p>
      <div class="ak-tuslar">
        <button class="btn btn-lilac" id="akKatla">📦 Katlayıp bak</button>
        <div class="ak-katlama" id="akKatlama" hidden>
          <button class="btn btn-lilac" id="akAcKapa">📦 Kapat</button>
          <label class="an-slider"><span>Açık</span><input type="range" id="akAralik" min="0" max="100" value="0" aria-label="Kapanma miktarı"><span>Kapalı</span></label>
        </div>
        <button class="btn btn-yellow" id="akSonraki" hidden>Sonraki ▶</button>
      </div>
      <button class="ak-degis" id="akDegis">↺ Etkinliği değiştir</button>
    </div>
    <div class="ak-son" id="akSon" hidden></div>`;
  const $ = id => stage.querySelector('#' + id);
  const sahne = $('akSahne'), dunya = $('akDunya');

  function modSec(m) {
    S.mod = m; S.no = 0; S.ilk = 0;
    stage.querySelector('.ak-ust').hidden = true; stage.querySelector('.ak-oyun').hidden = false; $('akSon').hidden = true;
    yeniSoru();
  }
  stage.querySelectorAll('.ak-mod').forEach(b => b.addEventListener('click', () => modSec(b.dataset.mod)));
  $('akDegis').addEventListener('click', () => { cancelAnimationFrame(anim); stage.querySelector('.ak-ust').hidden = false; stage.querySelector('.ak-oyun').hidden = true; $('akSon').hidden = true; });

  function yeniSoru() {
    S.no++; S.yanlis = 0; S.bulunan = []; S.kilit = false; S.f = 0; S.rx = 0; S.rz = 0; S.dondu = false;
    sahne.classList.remove('katli');
    // Küp ile başla, ilerledikçe prizmalar gelsin
    const cisim = S.no <= 2 ? CISIMLER[0] : CISIMLER[rnd(CISIMLER.length)];
    S.net = kur(NETLER[rnd(NETLER.length)], cisim);
    const renk = karistir(RENK);
    S.net.hucre.forEach((h, i) => { h.renk = renk[i]; });
    const H = S.net.hucre;
    if (S.mod === 'yuz') {
      const h = H[rnd(6)], karsi = H.find(k => k.yuz === KARSI[h.yuz]);
      S.soru = { hedef: h, cevap: karsi };
      $('akSoru').innerHTML = `Bu ${cisim.ad} açınımı kapatılınca <b class="ak-renk" style="--r:${h.renk.c}">${h.renk.ad}</b> yüzün <b>karşısına</b> hangi yüz gelir? Yüze dokun.`;
    } else if (S.mod === 'ayrit') {
      const disler = [];
      H.forEach(h => { for (const d in h.kenar) if (h.kenar[d].dis) disler.push({ h, d, ayrit: h.kenar[d].ayrit }); });
      const q = disler[rnd(disler.length)], c = disler.find(x => x.ayrit === q.ayrit && !(x.h === q.h && x.d === q.d));
      S.soru = { hedef: q, cevap: c };
      $('akSoru').innerHTML = `Açınım kapatılınca <b class="ak-renk" style="--r:#E03131">kırmızı ayrıt</b> hangi ayrıtla <b>çakışır</b> (üst üste gelir)? O ayrıta dokun.`;
    } else {
      const say = k => S.net.nokta.filter(p => p.kose === k).length;
      const adaylar = S.net.nokta.filter(p => say(p.kose) >= 2);
      const p = adaylar[rnd(adaylar.length)];
      S.soru = { hedef: p, cevap: S.net.nokta.filter(x => x.kose === p.kose && x !== p) };
      const n = S.soru.cevap.length;
      $('akSoru').innerHTML = `Açınım kapatılınca <b class="ak-renk" style="--r:#1C7ED6">mavi nokta</b> ile <b>aynı köşede buluşan</b> ${n === 1 ? 'noktayı' : `<b>${n}</b> noktayı`} bul. Noktalara dokun.`;
    }
    $('akSayac').textContent = `Soru ${S.no}/${TUR}`;
    $('akPuan').textContent = `⭐ İlk denemede: ${S.ilk}`;
    $('akGeri').textContent = ''; $('akGeri').className = 'ak-geri';
    const serbest = true; // her modda öğrenci istediği kadar açıp kapatır, döndürür
    $('akSonraki').hidden = true; $('akKatla').hidden = serbest; $('akKatla').textContent = '📦 Katlayıp bak';
    $('akKatlama').hidden = !serbest;
    $('akSurukle').hidden = !serbest;
    ciz();
  }

  // ---- 3B çizim (iç içe yüzler; f=0 düz açınım, f=1 kapalı cisim) ----
  function ciz() {
    const { hucre, cisim } = S.net;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    hucre.forEach(h => { x0 = Math.min(x0, h.px); x1 = Math.max(x1, h.px + h.w); y0 = Math.min(y0, h.py); y1 = Math.max(y1, h.py + h.h); });
    const W = sahne.clientWidth || 600, Hs = sahne.clientHeight || 400;
    // Döndürünce (perspektif) taşmasın diye biraz pay bırak
    const U = Math.max(12, Math.min(52, (W - 40) * 0.82 / (x1 - x0), (Hs - 50) * 0.82 / (y1 - y0)));
    S.U = U; S.merkez = [(x0 + x1) / 2, (y0 + y1) / 2];
    dunya.innerHTML = '';
    const el = {};
    const K = S.soru;
    hucre.forEach(h => {
      const f = document.createElement('div');
      f.className = 'an-face ak-yuz';
      f.dataset.id = h.id;
      const renkli = S.mod === 'yuz';
      f.style.cssText = `width:${h.w * U}px;height:${h.h * U}px;--fc:${renkli ? h.renk.c : '#F8D7E6'};background-size:${U}px ${U}px`;
      // Dış ayrıtlar (dokunulabilir şeritler)
      if (S.mod === 'ayrit') for (const d in h.kenar) if (h.kenar[d].dis) {
        const s = document.createElement('button');
        s.className = `ak-ayrit ${d}`; s.dataset.id = h.id; s.dataset.d = d; s.setAttribute('aria-label', 'Ayrıt');
        if (K.hedef.h === h && K.hedef.d === d) s.classList.add('soru');
        f.appendChild(s);
      }
      el[h.id] = f;
      if (!h.ebeveyn) {
        f.style.left = `${(h.px - S.merkez[0]) * U}px`; f.style.top = `${(h.py - S.merkez[1]) * U}px`;
        dunya.appendChild(f);
      } else {
        const p = h.ebeveyn;
        const pos = {
          S: [0, p.h * U, '50% 0', 'rotateX(calc(var(--f) * 90deg))'],
          N: [0, -h.h * U, '50% 100%', 'rotateX(calc(var(--f) * -90deg))'],
          W: [-h.w * U, 0, '100% 50%', 'rotateY(calc(var(--f) * 90deg))'],
          E: [p.w * U, 0, '0 50%', 'rotateY(calc(var(--f) * -90deg))'],
        }[h.yon];
        f.style.left = `${pos[0]}px`; f.style.top = `${pos[1]}px`; f.style.transformOrigin = pos[2]; f.style.transform = pos[3];
        el[p.id].appendChild(f);
      }
    });
    // Köşe noktaları
    if (S.mod === 'kose') S.net.nokta.forEach((p, i) => {
      const n = document.createElement('button');
      n.className = 'ak-nokta'; n.dataset.i = i; n.setAttribute('aria-label', 'Nokta');
      n.style.left = `${p.kx * 100}%`; n.style.top = `${p.ky * 100}%`;
      if (p === K.hedef) n.classList.add('soru');
      el[p.sahip.id].appendChild(n);
    });
    S.el = el;
    uygula();
  }
  function uygula() {
    // Ayrıt/köşe modunda katlanırken yüzler yarı saydam: kırmızı ayrıt ve mavi noktalar her açıdan görünsün
    sahne.classList.toggle('cam', S.mod !== 'yuz' && S.f > 0.02);
    $('akAralik').value = Math.round(S.f * 100);
    $('akAcKapa').textContent = S.f > 0.5 ? '📂 Aç' : '📦 Kapat';
    dunya.style.setProperty('--f', S.f);
    const kok = S.net.hucre[0], z = S.net.cisim[EKSEN[kok.s.t]];
    // Katlandıkça dönme merkezi açınımın ortasından cismin ortasına kaysın
    const dx = (kok.px + kok.w / 2 - S.merkez[0]) * S.U * S.f, dy = (kok.py + kok.h / 2 - S.merkez[1]) * S.U * S.f;
    dunya.style.transform = `rotateX(${S.rx}deg) rotateZ(${S.rz}deg) translate3d(${-dx}px, ${-dy}px, ${-z * S.U * S.f / 2}px)`;
  }
  function katla(hedef, sonra) {
    cancelAnimationFrame(anim);
    const f0 = S.f, rx0 = S.rx, rz0 = S.rz, t0 = performance.now(), dur = 1500;
    const kendi = hedef && S.dondu;
    const rxH = kendi ? rx0 : hedef ? 55 : 0, rzH = kendi ? rz0 : hedef ? -30 : 0;
    if (!hedef) S.dondu = false;
    const adim = now => {
      const k = Math.min(1, (now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      S.f = f0 + (hedef - f0) * e; S.rx = rx0 + (rxH - rx0) * e; S.rz = rz0 + (rzH - rz0) * e; uygula();
      if (k < 1) anim = requestAnimationFrame(adim); else if (sonra) sonra();
    };
    anim = requestAnimationFrame(adim);
  }

  // Katlayınca gösterilecek vurgular
  function vurgula() {
    const K = S.soru;
    sahne.classList.add('katli');
    if (S.mod === 'yuz') {
      Object.values(S.el).forEach(f => f.classList.add('soluk'));
      S.el[K.hedef.id].classList.remove('soluk'); S.el[K.cevap.id].classList.remove('soluk');
      S.el[K.hedef.id].classList.add('parla'); S.el[K.cevap.id].classList.add('parla');
    } else if (S.mod === 'ayrit') {
      dunya.querySelectorAll('.ak-ayrit').forEach(s => {
        const ok = (+s.dataset.id === K.cevap.h.id && s.dataset.d === K.cevap.d);
        if (ok) s.classList.add('cevap');
      });
    } else {
      K.cevap.forEach(p => dunya.querySelector(`.ak-nokta[data-i="${S.net.nokta.indexOf(p)}"]`).classList.add('cevap'));
    }
  }

  function geri(metin, tur) { const g = $('akGeri'); g.innerHTML = metin; g.className = 'ak-geri ' + (tur || ''); }
  const OVGU = ['Harika! 🎉', 'Süpersin! 🌟', 'Tam isabet! 🎯', 'Mükemmel! 💜', 'Uzamsal dahisin! 🧠'];
  const IPUCU = {
    yuz: 'Karşılıklı yüzler kapanınca <b>birbirine değmez</b>. Düz bir sırada <b>bir yüz atlayarak</b> bak: aradaki yüz onları ayırır.',
    ayrit: '<b>Köşeye bak:</b> açınımda içe dönük (L şeklinde) bir köşede buluşan iki ayrıt kapanınca üst üste gelir. Sonra bir sonraki ayrıt çiftine geç.',
    kose: 'Nokta bir köşedir; kapanınca o köşede <b>3 yüz</b> buluşur. Mavi noktanın değdiği yüzlerin, menteşe çizgileriyle birleşen köşelerine bak.',
  };

  function dogru() {
    S.kilit = true; if (!S.yanlis) S.ilk++;
    ses('dogru');
    geri(`${OVGU[rnd(OVGU.length)]} Şimdi katlanışını izle!`, 'iyi');
    $('akPuan').textContent = `⭐ İlk denemede: ${S.ilk}`;
    $('akKatla').hidden = true;
    vurgula(); katla(1, () => { $('akSonraki').hidden = false; $('akSurukle').hidden = false; });
    $('akSonraki').hidden = false;
  }
  function yanlis(el) {
    S.yanlis++; ses('yanlis');
    if (el) { el.classList.add('hata'); setTimeout(() => el.classList.remove('hata'), 700); }
    geri(`🤔 Bir daha düşün! ${IPUCU[S.mod]}${S.yanlis >= 2 ? ' İstersen <b>📦 Katlayıp bak</b> ile dene.' : ''}`, 'dikkat');
  }

  sahne.addEventListener('click', e => {
    if (S.surukledi) { S.surukledi = false; return; }
    if (S.kilit) return;
    if (S.f > 0.01) { geri('📂 Cevap vermek için önce açınımı <b>aç</b>: “Aç” düğmesine bas ya da kaydırıcıyı “Açık”a getir.', 'dikkat'); return; }
    const K = S.soru;
    if (S.mod === 'yuz') {
      const f = e.target.closest('.ak-yuz'); if (!f) return;
      const id = +f.dataset.id; if (id === K.hedef.id) return;
      if (id === K.cevap.id) { f.classList.add('secili'); dogru(); } else yanlis(f);
    } else if (S.mod === 'ayrit') {
      const s = e.target.closest('.ak-ayrit'); if (!s || s.classList.contains('soru')) return;
      if (+s.dataset.id === K.cevap.h.id && s.dataset.d === K.cevap.d) { s.classList.add('cevap'); dogru(); } else yanlis(s);
    } else {
      const n = e.target.closest('.ak-nokta'); if (!n || n.classList.contains('soru') || n.classList.contains('cevap')) return;
      const p = S.net.nokta[+n.dataset.i];
      if (K.cevap.includes(p)) {
        n.classList.add('cevap'); S.bulunan.push(p);
        if (S.bulunan.length === K.cevap.length) dogru();
        else { ses('dogru'); geri(`👍 Bir nokta buldun! ${K.cevap.length - S.bulunan.length} nokta daha var.`, 'iyi'); }
      } else yanlis(n);
    }
  });

  // Katlayıp bak: kapat, 2 sn sonra geri aç (soruya devam)
  $('akKatla').addEventListener('click', () => {
    if (S.kilit) return;
    S.kilit = true; S.yanlis = Math.max(S.yanlis, 1); // bakınca ilk deneme yıldızı gider
    $('akKatla').hidden = true;
    katla(1, () => setTimeout(() => katla(0, () => { S.kilit = false; $('akKatla').hidden = false; }), 1600));
  });
  $('akAcKapa').addEventListener('click', () => katla(S.f > 0.5 ? 0 : 1));
  $('akAralik').addEventListener('input', e => {
    cancelAnimationFrame(anim);
    S.f = e.target.value / 100;
    if (!S.dondu) { S.rx = 55 * S.f; S.rz = -30 * S.f; }
    uygula();
  });
  $('akSonraki').addEventListener('click', () => {
    sahne.classList.remove('katli');
    if (S.no >= TUR) return bitir();
    yeniSoru();
  });

  function bitir() {
    const y = S.ilk >= TUR - 1 ? 3 : S.ilk >= TUR - 3 ? 2 : 1;
    ses('tebrik'); try { confetti(); } catch (e) {}
    stage.querySelector('.ak-oyun').hidden = true;
    const son = $('akSon'); son.hidden = false;
    son.innerHTML = `<div class="g-stars">${[1, 2, 3].map(k => `<span class="${k <= y ? 'on' : ''}">★</span>`).join('')}</div>
      <h2>${MODLAR[S.mod].ad} tamam! 🏁</h2><p>İlk denemede doğru: <b>${S.ilk}/${TUR}</b></p>
      <div class="btns"><button class="btn btn-yellow" id="akTekrar">↻ Yeniden oyna</button><button class="btn btn-lilac" id="akBaska">🎲 Başka etkinlik</button></div>`;
    $('akTekrar').addEventListener('click', () => modSec(S.mod));
    $('akBaska').addEventListener('click', () => { son.hidden = true; stage.querySelector('.ak-ust').hidden = false; });
  }

  // Katlıyken sürükleyerek döndür
  let drag = null;
  sahne.addEventListener('pointerdown', e => {
    S.surukledi = false;
    drag = { x: e.clientX, y: e.clientY, rx: S.rx, rz: S.rz, id: e.pointerId, oynadi: false };
  });
  sahne.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.oynadi) {
      if (Math.hypot(dx, dy) < 6) return;
      drag.oynadi = true; S.surukledi = true; S.dondu = true; cancelAnimationFrame(anim);
      try { sahne.setPointerCapture(drag.id); } catch {}
    }
    S.rz = drag.rz - dx * 0.5; S.rx = drag.rx - dy * 0.5; uygula();
  });
  const bit = () => { if (drag && !drag.oynadi) S.surukledi = false; drag = null; };
  sahne.addEventListener('pointerup', bit); sahne.addEventListener('pointercancel', bit);
  // Sahne boyutu değişince (ilk yerleşim, telefon döndürme) açınımı yeniden sığdır
  let sonG = 0;
  new ResizeObserver(() => { const w = sahne.clientWidth + 'x' + sahne.clientHeight; if (sahne.clientWidth && w !== sonG && S.net && S.f < 0.01) { sonG = w; ciz(); } }).observe(sahne);

  // Test için: ?mod=yuz|ayrit|kose doğrudan başlatır
  const m = new URLSearchParams(location.search).get('mod');
  if (MODLAR[m]) modSec(m);
})();
