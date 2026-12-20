/* Ondalık Yılan: yılan oyunu (6. sınıf, ondalık gösterimler)
   Yılanı yönlendir, turun kuralına uyan ondalık sayıları ye (+10, uzar); uymayanı yersen −5, kısalır.
   Duvara ya da kendi kuyruğuna çarpınca can gider (3 can). 3 tur × 60 sn, her turda farklı kural. */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const TEST = /[?&]test\b/.test(location.search);
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sec = a => a[Math.floor(Math.random() * a.length)];
  const karistir = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  // ---------- Sayılar: değerler binde birlik tam sayı olarak tutulur (0,45 → 450) ----------
  const yaz = (v, d) => { const s = (v / 1000).toFixed(d); return s.replace('.', ','); }; // d basamak
  const kisa = v => { for (let d = 0; d <= 3; d++) if (Math.round(v / Math.pow(10, 3 - d)) * Math.pow(10, 3 - d) === v) return yaz(v, d); return yaz(v, 3); };
  const ondalik = (v) => ({ etiket: kisa(v), deger: v }); // en kısa yazım
  // -den/-dan/-ten/-tan: sayının okunuşunun son sözcüğüne göre (0,75 → beş → ’ten; 0,6 → altı → ’dan)
  const den = v => { const s = kisa(v), d = s[s.length - 1]; return s + '’' + ({ 0: 'dan', 1: 'den', 2: 'den', 3: 'ten', 4: 'ten', 5: 'ten', 6: 'dan', 7: 'den', 8: 'den', 9: 'dan' })[d]; };
  const basamakSay = v => (kisa(v).split(',')[1] || '').length;

  // ---------- Kurallar ----------
  // Her kural: metin (kart), dogruUret(), yanlisUret(), neden(t) (yanlış toplandığında açıklama)
  const KURAL = {
    buyuk() {
      const t = sec([500, 400, 750, 300, 1200]);
      return {
        metin: `<b>${den(t)}</b> büyük olanları ye`, kisa: `${den(t)} büyük`,
        dogruUret: () => ondalik(t + sec([rnd(1, 9) * 100, rnd(1, 9) * 10, rnd(11, 99) * 10, rnd(1, 9) * 100 + rnd(1, 9) * 10].filter(x => t + x < 2000))),
        yanlisUret: () => { // yanılgı: basamak sayısı çok olan daha büyük sanılır (0,125 > 0,5?)
          const a = sec([t - rnd(1, 9) * 10, t - rnd(1, 3) * 100 + rnd(1, 9) * 10 + rnd(1, 9), Math.floor(t / 1000) * 1000 + rnd(1, 9) * 10 + rnd(1, 9), t - rnd(1, 9) * 100]);
          return a > 0 ? ondalik(a) : null;
        },
        uyar: v => v > t, neden: v => `${kisa(v)} &lt; ${kisa(t)}`
      };
    },
    kucuk() {
      const t = sec([500, 600, 250, 800, 1000]);
      return {
        metin: `<b>${den(t)}</b> küçük olanları ye`, kisa: `${den(t)} küçük`,
        dogruUret: () => { const a = sec([t - rnd(1, 9) * 10, t - rnd(1, 3) * 100 + rnd(1, 9) * 10 + rnd(1, 9), rnd(1, 9) * 10 + rnd(0, 9), t - rnd(1, 9) * 100 - rnd(0, 9)]); return a > 0 ? ondalik(a) : null; },
        yanlisUret: () => ondalik(t + sec([rnd(1, 9) * 10, rnd(1, 9) * 100, rnd(1, 9) * 10 + rnd(1, 9)])),
        uyar: v => v < t, neden: v => `${kisa(v)} &gt; ${kisa(t)}`
      };
    },
    aralik() {
      const [a, b] = sec([[300, 600], [200, 500], [500, 800], [1000, 1500], [1500, 2000]]);
      return {
        metin: `<b>${kisa(a)}</b> ile <b>${kisa(b)}</b> arasındakileri ye`, kisa: `${kisa(a)} ile ${kisa(b)} arası`,
        dogruUret: () => ondalik(a + rnd(1, (b - a) / 10 - 1) * 10 + (Math.random() < .4 ? rnd(1, 9) : 0)),
        yanlisUret: () => ondalik(sec([a - rnd(1, 9) * 10, b + rnd(1, 9) * 10, Math.floor(a / 1000) * 1000 + rnd(1, 9) * 10 + rnd(1, 9), b + rnd(1, 4) * 100].filter(x => x > 0 && (x < a || x > b)))),
        uyar: v => v > a && v < b, neden: v => (v <= a ? `${kisa(v)} &lt; ${kisa(a)}` : `${kisa(v)} &gt; ${kisa(b)}`)
      };
    },
    basamak() {
      const onda = Math.random() < .6, r = rnd(1, 9), ad = onda ? 'onda birler' : 'yüzde birler';
      const yap = (tam, o, y) => tam * 1000 + o * 100 + y * 10;
      const diger = () => { let x; do x = rnd(0, 9); while (x === r); return x; };
      return {
        metin: `<b>${ad[0].toUpperCase() + ad.slice(1)}</b> basamağında <b>${r}</b> olanları ye`, kisa: `${ad} basamağı ${r}`,
        dogruUret: () => { const v = onda ? yap(rnd(0, 3), r, rnd(0, 9)) : yap(rnd(0, 3), rnd(0, 9), r); return { etiket: yaz(v, 2), deger: v }; },
        yanlisUret: () => { // rakam yanlış basamakta
          const v = sec([onda ? yap(rnd(0, 3), diger(), r) : yap(rnd(0, 3), r, diger()), yap(r, diger(), diger()), onda ? yap(rnd(0, 3), diger(), diger()) : yap(rnd(0, 3), diger(), diger())]);
          return { etiket: yaz(v, 2), deger: v };
        },
        uyar: v => (onda ? Math.floor(v / 100) % 10 : Math.floor(v / 10) % 10) === r,
        neden: v => `${yaz(v, 2)} sayısının ${ad} basamağında ${onda ? Math.floor(v / 100) % 10 : Math.floor(v / 10) % 10} var`
      };
    },
    esit() {
      const h = sec([[500, '1/2', ['0,5', '0,50', '5/10', '50/100', '0,500', '500/1000'], ['0,05', '5/100', '0,25', '1,2', '0,55', '2/10']],
        [250, '1/4', ['0,25', '25/100', '0,250', '250/1000'], ['0,4', '1,4', '0,025', '0,205', '0,52', '4/10']],
        [750, '3/4', ['0,75', '75/100', '0,750', '750/1000'], ['0,34', '3,4', '0,075', '0,7', '7/10', '0,57']],
        [200, '1/5', ['0,2', '0,20', '2/10', '20/100', '200/1000'], ['0,15', '1,5', '0,02', '0,5', '5/10', '2/100']],
        [300, '3/10', ['0,3', '0,30', '30/100', '300/1000'], ['0,03', '3,1', '0,13', '3/100', '0,310', '1/3']]]);
      const [v, ad, dog, yan] = h;
      const deger = e => { if (e.includes('/')) { const [p, q] = e.split('/').map(x => parseFloat(x.replace(',', '.'))); return Math.round(p / q * 1000); } return Math.round(parseFloat(e.replace(',', '.')) * 1000); };
      return {
        metin: `Değeri <b>${ad}</b> olanları ye`, kisa: `değeri ${ad}`,
        dogruUret: () => { const e = sec(dog); return { etiket: e, deger: deger(e) }; },
        yanlisUret: () => { const e = sec(yan); return { etiket: e, deger: deger(e) }; },
        uyar: x => x === v, neden: (x, et) => `${et} = ${kisa(x)}, ${ad} ise ${kisa(v)}`
      };
    },
    yuvarla() {
      const h = rnd(2, 9) * 100 + (Math.random() < .3 ? 1000 : 0); // hedef: onda birlik
      const yuv = x => Math.round(x / 100) * 100;
      return {
        metin: `Onda birlere yuvarlanınca <b>${yaz(h, 1)}</b> olanları ye`, kisa: `yuvarlayınca ${yaz(h, 1)}`,
        dogruUret: () => { const v = h - 50 + rnd(0, 9) * 10 + (Math.random() < .3 ? rnd(1, 9) : 0); return { etiket: basamakSay(v) < 2 ? yaz(v, 2) : kisa(v), deger: v }; },
        yanlisUret: () => { const v = sec([h - 60, h - 70, h + 50, h + 60, h + 80, h - 100 - rnd(0, 4) * 10, h + 100 + rnd(0, 4) * 10]); return { etiket: yaz(v, 2), deger: v }; },
        uyar: v => yuv(v) === h, neden: v => `${yaz(v, 2)} → ${yaz(yuv(v), 1)} olur`
      };
    },
    islem() {
      const h = sec([1000, 1000, 500, 2000]);
      const gor = x => kisa(x);
      return {
        metin: `Sonucu <b>${kisa(h)}</b> olan işlemleri ye`, kisa: `sonucu ${kisa(h)}`,
        dogruUret: () => {
          const t = rnd(0, 3); let a;
          if (t === 0) { a = rnd(1, h / 10 - 1) * 10; return { etiket: `${gor(a)} + ${gor(h - a)}`, deger: h }; }
          if (t === 1) { a = rnd(1, 9) * 100; return { etiket: `${gor(h + a)} − ${gor(a)}`, deger: h }; }
          if (t === 2) { const c = sec([[2, h / 2], [4, h / 4], [5, h / 5], [10, h / 10]].filter(([, x]) => x % 10 === 0)); return { etiket: `${gor(c[1])} × ${c[0]}`, deger: h }; }
          a = rnd(1, 9) * 10; return { etiket: `${gor(h + a)} − ${gor(a)}`, deger: h };
        },
        yanlisUret: () => { // yanılgı: virgül hizası, 0,4 + 0,6 = 0,10 gibi
          const t = rnd(0, 3); let a;
          if (t === 0) { a = rnd(1, h / 100 - 1 || 1) * 100; const b = h - a - sec([100, 10, -10]); if (b <= 0) return null; return { etiket: `${gor(a)} + ${gor(b)}`, deger: a + b }; }
          if (t === 1) { a = rnd(1, 9) * 10; return { etiket: `${gor(h + a * 10)} − ${gor(a)}`, deger: h + a * 9 }; }
          if (t === 2) { const c = sec([2, 4, 5]); const x = h / c + sec([10, -10, 100]); return { etiket: `${gor(x)} × ${c}`, deger: x * c }; }
          a = rnd(1, 9) * 100; return { etiket: `${gor(a)} × ${gor(h / 10)}`, deger: Math.round(a * h / 10 / 1000) };
        },
        uyar: v => v === h, neden: (v, et) => `${et} = ${kisa(v)}`
      };
    }
  };
  const KURAL_ADLARI = Object.keys(KURAL);

  // ---------- Tahta ----------
  const TUR = 3, SURE = 60, JETON = 6;
  const YON = { sag: [1, 0], sol: [-1, 0], yukari: [0, -1], asagi: [0, 1] };
  const TERS = { sag: 'sol', sol: 'sag', yukari: 'asagi', asagi: 'yukari' };
  let SX = 20, SY = 15, yilan, eski, yon, kuyruk, buyu, jetonlar, kural, tur, puan, dogruSay, yanlisSay, can, kalan, enUzun,
    oyunVar = false, bekle = true, raf = 0, sonZaman = 0, ad = 0, efekt = [], dokunulmaz = 0, tursKurallari = [];
  const hiz = () => Math.min(9, 5.5 + (yilan.length - 4) * 0.12); // kare/sn

  function yilanKur() {
    const y = Math.floor(SY / 2), x = Math.min(6, Math.floor(SX / 3));
    yilan = [[x, y], [x - 1, y], [x - 2, y], [x - 3, y]]; eski = yilan.map(p => p.slice());
    yon = null; kuyruk = []; buyu = 0; bekle = true; ad = 0;
  }
  function turBaslat(k) {
    kural = k; kalan = SURE; jetonlar = []; efekt = [];
    arayuz(); yilanKur();
    for (let i = 0; i < JETON; i++) jetonEkle();
    hud(); oyunVar = true; sonZaman = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(dongu);
  }
  const genis = j => (j.etiket.length > 6 ? 3 : 2);
  const jetonAt = (x, y) => jetonlar.find(j => y === j.y && x >= j.x && x < j.x + genis(j));
  function jetonEkle(uygunMu) {
    const dogruVar = jetonlar.filter(j => j.dogru).length;
    const uygun = uygunMu !== undefined ? uygunMu : dogruVar < 2 ? true : Math.random() < .5;
    let t = null;
    for (let d = 0; d < 30 && !t; d++) { const a = uygun ? kural.dogruUret() : kural.yanlisUret(); if (a && a.deger > 0 && kural.uyar(a.deger) === uygun && !jetonlar.some(j => j.etiket === a.etiket)) t = a; }
    if (!t) return;
    const w = t.etiket.length > 6 ? 3 : 2, [hx, hy] = yilan[0];
    for (let d = 0; d < 150; d++) {
      const x = rnd(0, SX - w), y = rnd(0, SY - 1);
      let bos = true;
      for (let i = -1; i <= w && bos; i++) { if (jetonAt(x + i, y) || jetonAt(x + i, y - 1) || jetonAt(x + i, y + 1)) bos = false; }
      for (let i = 0; i < w && bos; i++) if (yilan.some(p => p[0] === x + i && p[1] === y)) bos = false;
      if (bos && Math.abs(x - hx) + Math.abs(y - hy) < 4) bos = false;
      if (bos) { jetonlar.push({ ...t, x, y, dogru: uygun, dogan: performance.now() }); return; }
    }
  }

  // ---------- Hareket ----------
  function adim() {
    while (kuyruk.length && (kuyruk[0] === yon || kuyruk[0] === TERS[yon])) kuyruk.shift();
    if (kuyruk.length) yon = kuyruk.shift();
    if (!yon) return;
    const [dx, dy] = YON[yon], [hx, hy] = yilan[0], nx = hx + dx, ny = hy + dy;
    eski = yilan.map(p => p.slice());
    if (nx < 0 || ny < 0 || nx >= SX || ny >= SY) return carp('duvar');
    const kuyrukGider = buyu <= 0;
    const govde = yilan.slice(0, kuyrukGider ? -1 : undefined);
    if (performance.now() > dokunulmaz && govde.some(p => p[0] === nx && p[1] === ny)) return carp('kuyruk');
    yilan.unshift([nx, ny]);
    if (buyu > 0) { buyu--; eski.push(eski[eski.length - 1].slice()); } else yilan.pop();
    const j = jetonAt(nx, ny);
    if (j) ye(j);
  }
  const fb = () => document.getElementById('obgFb');
  function ye(j) {
    jetonlar.splice(jetonlar.indexOf(j), 1);
    const f = fb(); f.className = 'pg-fb'; void f.offsetWidth;
    const [hx, hy] = yilan[0];
    if (j.dogru) {
      puan += 10; dogruSay++; buyu += 2;
      f.className = 'pg-fb ok'; f.innerHTML = `✓ ${j.etiket}: kurala uyuyor (+10)`;
      efekt.push({ x: hx, y: hy, t: performance.now(), yazi: '+10', renk: '#2E9E78' });
    } else {
      puan = Math.max(0, puan - 5); yanlisSay++;
      for (let i = 0; i < 2 && yilan.length > 2; i++) { yilan.pop(); eski.pop(); }
      f.className = 'pg-fb no'; f.innerHTML = `✗ ${j.etiket}: ${kural.neden(j.deger, j.etiket)} (−5)`;
      efekt.push({ x: hx, y: hy, t: performance.now(), yazi: '−5', renk: '#E5484D' });
    }
    enUzun = Math.max(enUzun, yilan.length + buyu);
    jetonEkle(); hud();
  }
  function carp(neden) {
    can--; const [hx, hy] = yilan[0];
    efekt.push({ x: hx, y: hy, t: performance.now(), yazi: '💥', renk: '#E5484D' });
    const f = fb(); f.className = 'pg-fb'; void f.offsetWidth; f.className = 'pg-fb uyari';
    f.textContent = (neden === 'duvar' ? '💥 Duvara çarptın!' : '💥 Kendi kuyruğuna çarptın!') + (can > 0 ? ' Bir can gitti. Yön seçince devam.' : '');
    hud();
    if (can <= 0) { oyunVar = false; ciz(performance.now()); return setTimeout(bitir, 1000); }
    yilanKur(); dokunulmaz = performance.now() + 600;
    jetonlar = jetonlar.filter(j => !(j.y === yilan[0][1] && j.x <= yilan[0][0] + 1 && j.x + genis(j) > yilan[3][0] - 1));
    while (jetonlar.length < JETON) { const n = jetonlar.length; jetonEkle(); if (jetonlar.length === n) break; }
  }

  // ---------- Döngü ----------
  function dongu(t) {
    if (!oyunVar) return;
    const dt = Math.min(.1, (t - sonZaman) / 1000); sonZaman = t;
    if (!bekle) {
      const once = Math.ceil(kalan); kalan -= dt;
      if (kalan <= 0) { kalan = 0; oyunVar = false; hud(); ciz(t); return setTimeout(turSonu, 400); }
      if (Math.ceil(kalan) !== once) hud();
      ad += dt * hiz();
      while (ad >= 1 && oyunVar && !bekle) { ad -= 1; adim(); }
    }
    ciz(t); if (oyunVar) raf = requestAnimationFrame(dongu);
  }

  // ---------- Çizim ----------
  let cv, g, H = 34;
  function boyutla() {
    if (!cv) return;
    const dar = matchMedia('(pointer:coarse),(max-width:700px)').matches, dpr = window.devicePixelRatio || 1;
    const ust = (document.querySelector('.site-header') || {}).offsetHeight || 0;
    const w = Math.max(280, stage.clientWidth - 4), h = Math.max(300, innerHeight - ust - (dar ? 340 : 165));
    const min = dar ? 24 : 32;
    SX = Math.max(12, Math.min(24, Math.floor(w / min))); H = w / SX;
    SY = Math.max(12, Math.min(20, Math.floor(h / H)));
    cv.style.width = SX * H + 'px'; cv.style.height = SY * H + 'px';
    cv.width = Math.round(SX * H * dpr); cv.height = Math.round(SY * H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function ciz(t) {
    const k = bekle || !yon ? 1 : Math.min(1, ad);
    g.fillStyle = '#FFFDF7'; g.fillRect(0, 0, SX * H, SY * H);
    for (let y = 0; y < SY; y++) for (let x = 0; x < SX; x++) if ((x + y) % 2) { g.fillStyle = '#F6F1FC'; g.fillRect(x * H, y * H, H, H); }
    // jetonlar
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const j of jetonlar) {
      const a = Math.min(1, (t - j.dogan) / 300), w = genis(j) * H - 6, h = H * .8, cx = j.x * H + genis(j) * H / 2, cy = j.y * H + H / 2;
      g.globalAlpha = a; g.fillStyle = '#fff'; g.strokeStyle = '#F2A93B'; g.lineWidth = 2.5;
      g.beginPath(); g.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); g.fill(); g.stroke();
      let fs = H * .46; g.font = `800 ${fs}px Nunito, sans-serif`;
      const tw = g.measureText(j.etiket).width; if (tw > w - 8) { fs *= (w - 8) / tw; g.font = `800 ${fs}px Nunito, sans-serif`; }
      g.fillStyle = '#2D2440'; g.fillText(j.etiket, cx, cy + 1); g.globalAlpha = 1;
    }
    // yılan (kuyruktan başa)
    const yanip = performance.now() < dokunulmaz && Math.floor(t / 100) % 2;
    const n = yilan.length, poz = i => { const a = yilan[i], b = eski[i] || a; return [(b[0] + (a[0] - b[0]) * k + .5) * H, (b[1] + (a[1] - b[1]) * k + .5) * H]; };
    if (!yanip) {
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (const [renk, kal] of [['#2D2440', .78], ['#7B4FA8', .62]]) {
        g.strokeStyle = renk; g.lineWidth = H * kal; g.beginPath();
        for (let i = n - 1; i >= 0; i--) { const [x, y] = poz(i); i === n - 1 ? g.moveTo(x, y) : g.lineTo(x, y); }
        if (n === 1) g.lineTo(poz(0)[0] + .1, poz(0)[1]);
        g.stroke();
      }
      // benekler
      g.fillStyle = '#B39BE0'; for (let i = 2; i < n; i += 2) { const [x, y] = poz(i); g.beginPath(); g.arc(x, y, H * .1, 0, 7); g.fill(); }
      // baş
      const [hx, hy] = poz(0), [dx, dy] = YON[yon || 'sag'];
      g.fillStyle = '#7B4FA8'; g.strokeStyle = '#2D2440'; g.lineWidth = 2.5; g.beginPath(); g.arc(hx, hy, H * .46, 0, 7); g.fill(); g.stroke();
      const px = -dy, py = dx;
      for (const s of [-1, 1]) {
        const ex = hx + dx * H * .14 + px * s * H * .19, ey = hy + dy * H * .14 + py * s * H * .19;
        g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, H * .13, 0, 7); g.fill();
        g.fillStyle = '#2D2440'; g.beginPath(); g.arc(ex + dx * H * .04, ey + dy * H * .04, H * .065, 0, 7); g.fill();
      }
      if (yon && Math.floor(t / 300) % 3 === 0) { g.strokeStyle = '#E5484D'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(hx + dx * H * .45, hy + dy * H * .45); g.lineTo(hx + dx * H * .7, hy + dy * H * .7); g.stroke(); }
    }
    if (bekle && oyunVar) {
      g.fillStyle = 'rgba(45,36,64,.55)'; g.beginPath(); g.roundRect(SX * H / 2 - H * 4.5, SY * H / 2 - H * .9, H * 9, H * 1.8, H * .6); g.fill();
      g.fillStyle = '#fff'; g.font = `800 ${H * .5}px Nunito, sans-serif`; g.fillText('Başlamak için bir yön seç', SX * H / 2, SY * H / 2 + 1);
    }
    efekt = efekt.filter(e => t - e.t < 900);
    for (const e of efekt) { const p = (t - e.t) / 900; g.globalAlpha = 1 - p; g.fillStyle = e.renk; g.font = `900 ${H * .75}px "Baloo 2", sans-serif`; g.fillText(e.yazi, e.x * H + H / 2, e.y * H - p * H * 1.4); g.globalAlpha = 1; }
  }

  // ---------- Arayüz ----------
  function hud() {
    const el = document.getElementById('obgHud'); if (!el) return;
    el.innerHTML = `<span>Tur <b>${tur + 1}/${TUR}</b></span><span>⏱️ <b>${Math.ceil(kalan)}</b></span><span>⭐ <b>${puan}</b></span><span class="obg-can">${'❤️'.repeat(Math.max(0, can))}${'🤍'.repeat(Math.max(0, 3 - can))}</span><span>🐍 <b>${yilan ? yilan.length + buyu : 4}</b></span>`;
  }
  function arayuz() {
    stage.innerHTML = `<div class="obg">
      <div class="obg-hud" id="obgHud"></div>
      <div class="obg-kural g-question">🎯 Kural: ${kural.metin}</div>
      <div class="obg-alan"><canvas id="obgCv" aria-label="Oyun alanı"></canvas></div>
      <div class="pg-fb" id="obgFb">Kurala uyan sayıları ye, uymayanlardan kaç!</div>
      <div class="obg-pad" aria-label="Yön düğmeleri">
        <button data-y="yukari" aria-label="Yukarı">▲</button><button data-y="sol" aria-label="Sol">◀</button><button data-y="asagi" aria-label="Aşağı">▼</button><button data-y="sag" aria-label="Sağ">▶</button>
      </div>
    </div>`;
    cv = document.getElementById('obgCv'); g = cv.getContext('2d'); boyutla();
    const ust = (document.querySelector('.site-header') || {}).offsetHeight || 0;
    scrollTo({ top: stage.querySelector('.obg').getBoundingClientRect().top + scrollY - ust - 6, behavior: 'smooth' });
    stage.querySelectorAll('.obg-pad button').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); yonVer(b.dataset.y); }));
    let ts = null;
    cv.addEventListener('touchstart', e => { const p = e.touches[0]; ts = [p.clientX, p.clientY]; }, { passive: true });
    cv.addEventListener('touchmove', e => { if (!ts) return; const p = e.touches[0], dx = p.clientX - ts[0], dy = p.clientY - ts[1]; if (Math.hypot(dx, dy) > 22) { yonVer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'sag' : 'sol') : (dy > 0 ? 'asagi' : 'yukari')); ts = [p.clientX, p.clientY]; } e.preventDefault(); }, { passive: false });
  }
  function yonVer(y) {
    if (!oyunVar) return;
    if (bekle) { if (y === 'sol') return; yon = y; kuyruk = []; bekle = false; ad = 0; sonZaman = performance.now(); return; }
    const son = kuyruk.length ? kuyruk[kuyruk.length - 1] : yon;
    if (y === son || y === TERS[son] || kuyruk.length >= 2) return;
    kuyruk.push(y);
  }
  addEventListener('keydown', e => {
    const y = { ArrowUp: 'yukari', ArrowDown: 'asagi', ArrowLeft: 'sol', ArrowRight: 'sag', w: 'yukari', s: 'asagi', a: 'sol', d: 'sag', W: 'yukari', S: 'asagi', A: 'sol', D: 'sag' }[e.key];
    if (y && oyunVar) { e.preventDefault(); yonVer(y); }
  });
  document.addEventListener('visibilitychange', () => { sonZaman = performance.now(); });

  function giris() {
    oyunVar = false; cancelAnimationFrame(raf);
    stage.innerHTML = `<div class="obg-giris">
      <div class="obg-ornek" aria-hidden="true"><span class="b">0,6</span><span class="b">0,75</span><span class="y">0,45</span><span class="b">3/4</span></div>
      <h2>Ondalık Yılan</h2>
      <ul class="obg-kurallar">
        <li>🐍 Yılanını yönlendir, haritadaki sayıları ye.</li>
        <li>🎯 Turun <b>kuralına uyan</b> sayıyı yersen <b>+10</b> puan, yılanın uzar.</li>
        <li>✗ Kurala uymayan sayıyı yersen <b>−5</b> puan, yılanın kısalır.</li>
        <li>💥 Duvara ya da kendi kuyruğuna çarparsan bir can gider (3 can).</li>
        <li>⌨️ Ok tuşları / WASD · 📱 kaydır ya da yön düğmeleri</li>
      </ul>
      <button class="btn btn-yellow obg-basla" id="obgBasla">▶ Başla</button>
    </div>`;
    document.getElementById('obgBasla').addEventListener('click', yeniOyun);
  }
  function yeniOyun() {
    tursKurallari = karistir(KURAL_ADLARI).slice(0, TUR);
    tur = 0; puan = 0; dogruSay = 0; yanlisSay = 0; can = 3; enUzun = 4;
    turKarti();
  }
  function turKarti() {
    oyunVar = false;
    const k = KURAL[tursKurallari[tur]]();
    stage.innerHTML = `<div class="obg-kart">
      <small>${tur + 1}. TUR / ${TUR}</small>
      <h2>🎯 ${k.metin}</h2>
      <p>60 saniyen var. Kurala uyan sayıları ye, uymayanlardan kaç!</p>
      <button class="btn btn-yellow" id="obgTur">▶ Turu Başlat</button>
    </div>`;
    document.getElementById('obgTur').addEventListener('click', () => turBaslat(k));
  }
  function turSonu() {
    tur++;
    if (tur >= TUR) return bitir();
    const f = fb(); if (f) { f.className = 'pg-fb'; f.textContent = '⏰ Süre bitti!'; }
    setTimeout(turKarti, 900);
  }
  function bitir() {
    oyunVar = false; cancelAnimationFrame(raf);
    const top = dogruSay + yanlisSay, oran = top ? dogruSay / top : 0;
    const yildiz = dogruSay >= 15 && oran >= .8 ? 3 : dogruSay >= 8 && oran >= .6 ? 2 : 1;
    stage.innerHTML = `<div class="g-result">
      <div class="g-stars" aria-label="${yildiz} yıldız">${[1, 2, 3].map(k => `<span class="${k <= yildiz ? 'on' : ''}">★</span>`).join('')}</div>
      <h2>${yildiz >= 3 ? 'Ondalık yılanların şampiyonu!' : yildiz >= 2 ? 'Harika beslendin!' : can <= 0 ? 'Canların bitti, tekrar dene!' : 'Tebrikler, bitirdin!'}</h2>
      <div class="g-score"><b>${puan}</b><span>puan</span></div>
      <p class="g-time">✓ ${dogruSay} doğru sayı · ✗ ${yanlisSay} yanlış sayı · 🐍 en uzun ${enUzun} boğum</p>
      <div class="btns g-result-btns"><button class="btn btn-yellow" id="obgTekrar">↻ Tekrar Oyna</button></div>
    </div>`;
    document.getElementById('obgTekrar').addEventListener('click', yeniOyun);
    if (yildiz >= 2) confetti();
  }

  if (TEST) window.__oyl = { KURAL, get durum() { return { yilan, jetonlar, puan, dogruSay, yanlisSay, can, kural, tur, kalan, yon, bekle, SX, SY, H }; }, set kalan(v) { kalan = v; }, yonVer, bitir, jetonKoy: (dogru) => { const k = dogru ? kural.dogruUret() : kural.yanlisUret(); const [hx, hy] = yilan[0], [dx, dy] = YON[yon || 'sag']; jetonlar.push({ ...k, x: hx + dx * 2, y: hy + dy * 2, dogru, dogan: 0 }); } };
  giris();
})();
