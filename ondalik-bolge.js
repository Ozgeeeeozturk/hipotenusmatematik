/* Ondalık Bölge: alan kapma oyunu (6. sınıf, ondalık gösterimler)
   Kendi bölgenden çıkınca arkanda iz bırakırsın; bölgene geri dönünce çevrelediğin alan senin olur.
   Haritadaki ondalık sayılardan yalnızca turun kuralına uyanları çevrele (+10), uymayanı çevrelersen −5.
   İki bilgisayar rakibi de alan kapar. İzine biri çarparsa bir can gider; sen onların izini kesersen onlar elenir.
   3 tur × 60 sn, her turda farklı kural. */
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
        metin: `<b>${den(t)}</b> büyük olanları çevrele`, kisa: `${den(t)} büyük`,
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
        metin: `<b>${den(t)}</b> küçük olanları çevrele`, kisa: `${den(t)} küçük`,
        dogruUret: () => { const a = sec([t - rnd(1, 9) * 10, t - rnd(1, 3) * 100 + rnd(1, 9) * 10 + rnd(1, 9), rnd(1, 9) * 10 + rnd(0, 9), t - rnd(1, 9) * 100 - rnd(0, 9)]); return a > 0 ? ondalik(a) : null; },
        yanlisUret: () => ondalik(t + sec([rnd(1, 9) * 10, rnd(1, 9) * 100, rnd(1, 9) * 10 + rnd(1, 9)])),
        uyar: v => v < t, neden: v => `${kisa(v)} &gt; ${kisa(t)}`
      };
    },
    aralik() {
      const [a, b] = sec([[300, 600], [200, 500], [500, 800], [1000, 1500], [1500, 2000]]);
      return {
        metin: `<b>${kisa(a)}</b> ile <b>${kisa(b)}</b> arasındakileri çevrele`, kisa: `${kisa(a)} ile ${kisa(b)} arası`,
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
        metin: `<b>${ad[0].toUpperCase() + ad.slice(1)}</b> basamağında <b>${r}</b> olanları çevrele`, kisa: `${ad} basamağı ${r}`,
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
        metin: `Değeri <b>${ad}</b> olanları çevrele`, kisa: `değeri ${ad}`,
        dogruUret: () => { const e = sec(dog); return { etiket: e, deger: deger(e) }; },
        yanlisUret: () => { const e = sec(yan); return { etiket: e, deger: deger(e) }; },
        uyar: x => x === v, neden: (x, et) => `${et} = ${kisa(x)}, ${ad} ise ${kisa(v)}`
      };
    },
    yuvarla() {
      const h = rnd(2, 9) * 100 + (Math.random() < .3 ? 1000 : 0); // hedef: onda birlik
      const yuv = x => Math.round(x / 100) * 100;
      return {
        metin: `Onda birlere yuvarlanınca <b>${yaz(h, 1)}</b> olanları çevrele`, kisa: `yuvarlayınca ${yaz(h, 1)}`,
        dogruUret: () => { const v = h - 50 + rnd(0, 9) * 10 + (Math.random() < .3 ? rnd(1, 9) : 0); return { etiket: basamakSay(v) < 2 ? yaz(v, 2) : kisa(v), deger: v }; },
        yanlisUret: () => { const v = sec([h - 60, h - 70, h + 50, h + 60, h + 80, h - 100 - rnd(0, 4) * 10, h + 100 + rnd(0, 4) * 10]); return { etiket: yaz(v, 2), deger: v }; },
        uyar: v => yuv(v) === h, neden: v => `${yaz(v, 2)} → ${yaz(yuv(v), 1)} olur`
      };
    },
    islem() {
      const h = sec([1000, 1000, 500, 2000]);
      const gor = x => kisa(x);
      return {
        metin: `Sonucu <b>${kisa(h)}</b> olan işlemleri çevrele`, kisa: `sonucu ${kisa(h)}`,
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
  const N = 24, TUR = 3, SURE = 60, HIZ_O = 6.2, HIZ_B = 5.2, JETON = 10;
  const YON = { sag: [1, 0], sol: [-1, 0], yukari: [0, -1], asagi: [0, 1] };
  const TERS = { sag: 'sol', sol: 'sag', yukari: 'asagi', asagi: 'yukari' };
  const RENK = { 1: ['#7B4FA8', '#D9CBF3', '#B39BE0'], 2: ['#E5484D', '#FFD4D5', '#F59A9D'], 3: ['#2E9E78', '#C7EFDF', '#7DD3B3'] };
  let sahip, iz, jetonlar, varlik, kural, tur, puan, dogruSay, yanlisSay, can, kalan, enAlan, oyunVar = false, raf = 0, sonZaman = 0, efekt = [];
  const ix = (x, y) => y * N + x, icinde = (x, y) => x >= 0 && y >= 0 && x < N && y < N;

  function bolgeKur(id, cx, cy) { for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) if (icinde(x, y)) sahip[ix(x, y)] = id; }
  function varlikKur(id, cx, cy) { bolgeKur(id, cx, cy); return { id, x: cx, y: cy, px: cx, py: cy, yon: null, sonraki: null, ad: 0, iz: [], canli: true, dogma: 0, plan: [], eve: false }; }

  function turBaslat(k) {
    sahip = new Uint8Array(N * N); iz = new Uint8Array(N * N); jetonlar = []; efekt = [];
    varlik = [varlikKur(1, 5, 12), varlikKur(2, 18, 5), varlikKur(3, 18, 18)];
    kural = k; kalan = SURE;
    for (let i = 0; i < JETON; i++) jetonEkle();
    arayuz(); oyunVar = true; sonZaman = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(dongu);
  }
  function jetonEkle() {
    const uygun = Math.random() < .5;
    let t = null; for (let d = 0; d < 20 && !t; d++) { const a = uygun ? kural.dogruUret() : kural.yanlisUret(); if (a && a.deger > 0 && kural.uyar(a.deger) === uygun && !jetonlar.some(j => j.etiket === a.etiket)) t = a; }
    if (!t) return;
    for (let d = 0; d < 80; d++) {
      const x = rnd(1, N - 2), y = rnd(1, N - 2), c = ix(x, y);
      if (sahip[c] || iz[c] || jetonlar.some(j => Math.abs(j.x - x) + Math.abs(j.y - y) < 3) || varlik.some(v => Math.abs(v.x - x) + Math.abs(v.y - y) < 3)) continue;
      jetonlar.push({ ...t, x, y, dogru: uygun, dogan: performance.now() }); return;
    }
  }

  // ---------- Hareket ----------
  function adim(v) {
    if (v.sonraki && v.sonraki !== TERS[v.yon]) v.yon = v.sonraki;
    if (!v.yon) return;
    const [dx, dy] = YON[v.yon], nx = v.x + dx, ny = v.y + dy;
    if (!icinde(nx, ny)) { if (v.id === 1) v.yon = null; else v.plan = []; return; }
    v.px = v.x; v.py = v.y; v.x = nx; v.y = ny;
    const c = ix(nx, ny);
    if (iz[c]) { const o = varlik[iz[c] - 1]; if (o === v) return ol(v, 'kendi izine çarptın'); ol(o, v.id === 1 ? 'kesildi' : 'izine çarptı'); if (!v.canli) return; }
    if (sahip[c] === v.id) { if (v.iz.length) kapat(v); }
    else { v.iz.push(c); iz[c] = v.id; }
  }
  function kapat(v) {
    for (const c of v.iz) { iz[c] = 0; sahip[c] = v.id; }
    v.iz = [];
    // Kenardan ulaşılabilen (v'ye ait olmayan) hücreleri bul; ulaşılamayanlar çevrelenmiştir
    const gor = new Uint8Array(N * N), q = [];
    for (let i = 0; i < N; i++) for (const [x, y] of [[i, 0], [i, N - 1], [0, i], [N - 1, i]]) { const c = ix(x, y); if (sahip[c] !== v.id && !gor[c]) { gor[c] = 1; q.push(c); } }
    while (q.length) { const c = q.pop(), x = c % N, y = (c / N) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (!icinde(nx, ny)) continue; const d = ix(nx, ny); if (!gor[d] && sahip[d] !== v.id) { gor[d] = 1; q.push(d); } } }
    for (let c = 0; c < N * N; c++) if (!gor[c] && sahip[c] !== v.id) { sahip[c] = v.id; if (iz[c]) { const o = varlik[iz[c] - 1]; if (o && o !== v) ol(o, 'çevrelendi'); } }
    // Bölgeye giren jetonlar
    for (let i = jetonlar.length - 1; i >= 0; i--) { const j = jetonlar[i]; if (sahip[ix(j.x, j.y)] === v.id) { jetonlar.splice(i, 1); topla(v, j); } }
    while (jetonlar.length < JETON) jetonEkle();
  }
  const fb = () => document.getElementById('obgFb');
  function topla(v, j) {
    if (v.id !== 1) { efekt.push({ x: j.x, y: j.y, t: performance.now(), yazi: '💨', renk: '#999' }); return; }
    const f = fb(); f.className = 'pg-fb';
    if (j.dogru) { puan += 10; dogruSay++; void f.offsetWidth; f.className = 'pg-fb ok'; f.innerHTML = `✓ ${j.etiket}: kurala uyuyor (+10)`; efekt.push({ x: j.x, y: j.y, t: performance.now(), yazi: '+10', renk: '#2E9E78' }); }
    else { puan = Math.max(0, puan - 5); yanlisSay++; void f.offsetWidth; f.className = 'pg-fb no'; f.innerHTML = `✗ ${j.etiket}: ${kural.neden(j.deger, j.etiket)} (−5)`; efekt.push({ x: j.x, y: j.y, t: performance.now(), yazi: '−5', renk: '#E5484D' }); }
    hud();
  }
  function ol(v, neden) {
    if (!v.canli) return;
    for (const c of v.iz) iz[c] = 0; v.iz = [];
    efekt.push({ x: v.x, y: v.y, t: performance.now(), yazi: '💥', renk: '#E5484D' });
    if (v.id === 1) {
      can--; hud();
      const f = fb(); f.className = 'pg-fb'; void f.offsetWidth; f.className = 'pg-fb uyari'; f.textContent = neden === 'kendi izine çarptın' ? '💥 Kendi izine çarptın! Bir can gitti.' : '💥 Rakip izini kesti! Bir can gitti.';
      if (can <= 0) { oyunVar = false; return setTimeout(bitir, 900); }
      // bölgenin içinde, en yakın hücreye geri dön
      let en = null, ed = 1e9; for (let c = 0; c < N * N; c++) if (sahip[c] === 1) { const d = Math.abs(c % N - v.x) + Math.abs(((c / N) | 0) - v.y); if (d < ed) { ed = d; en = c; } }
      if (en === null) { bolgeKur(1, 5, 12); en = ix(5, 12); }
      v.x = v.px = en % N; v.y = v.py = (en / N) | 0; v.yon = null; v.sonraki = null;
    } else {
      v.canli = false; v.dogma = performance.now() + 2500;
      for (let c = 0; c < N * N; c++) if (sahip[c] === v.id) sahip[c] = 0;
      if (neden === 'kesildi') { puan += 5; hud(); efekt.push({ x: v.x, y: v.y, t: performance.now(), yazi: '+5', renk: '#7B4FA8' }); }
    }
  }
  function dogur(v) {
    for (let d = 0; d < 200; d++) {
      const x = rnd(2, N - 3), y = rnd(2, N - 3); let bos = true;
      for (let yy = y - 2; yy <= y + 2 && bos; yy++) for (let xx = x - 2; xx <= x + 2; xx++) { const c = ix(xx, yy); if (sahip[c] || iz[c]) { bos = false; break; } }
      if (bos && Math.abs(x - varlik[0].x) + Math.abs(y - varlik[0].y) > 6) { bolgeKur(v.id, x, y); Object.assign(v, { x, y, px: x, py: y, yon: null, sonraki: null, canli: true, plan: [], eve: false }); jetonlar = jetonlar.filter(j => sahip[ix(j.x, j.y)] !== v.id); return; }
    }
    v.dogma = performance.now() + 1000;
  }

  // ---------- Bilgisayar rakipleri ----------
  function botKarar(b) {
    const evde = sahip[ix(b.x, b.y)] === b.id;
    if (evde && !b.iz.length) { b.eve = false; if (!b.plan.length) planYap(b); }
    // Yakında oyuncunun izi varsa bazen keser
    for (const [ad, [dx, dy]] of Object.entries(YON)) { const nx = b.x + dx, ny = b.y + dy; if (icinde(nx, ny) && iz[ix(nx, ny)] === 1 && ad !== TERS[b.yon] && Math.random() < .35) { b.sonraki = ad; return; } }
    if (!b.eve && b.plan.length) {
      const ad = b.plan[0], [dx, dy] = YON[ad], nx = b.x + dx, ny = b.y + dy;
      if (icinde(nx, ny) && iz[ix(nx, ny)] !== b.id && ad !== TERS[b.yon]) { b.plan.shift(); b.sonraki = ad; return; }
      b.plan = []; b.eve = true;
    }
    if (!evde || b.iz.length) { b.eve = true; const y = eveYol(b); if (y) b.sonraki = y; else if (!sahip.includes(b.id)) ol(b, ''); }
  }
  function planYap(b) {
    const yonler = karistir(Object.keys(YON));
    for (const d of yonler) {
      const a = rnd(3, 6), s = sec(Object.keys(YON).filter(k => k !== d && k !== TERS[d])), bb = rnd(2, 5);
      const [dx, dy] = YON[d], [sx, sy] = YON[s];
      const ux = b.x + dx * (a + 2) + sx * bb, uy = b.y + dy * (a + 2) + sy * bb;
      if (!icinde(ux, uy) || !icinde(b.x + dx * (a + 2), b.y + dy * (a + 2))) continue;
      b.plan = [...Array(a + rnd(0, 2)).fill(d), ...Array(bb).fill(s), ...Array(a + 3).fill(TERS[d])]; return;
    }
  }
  function eveYol(b) { // BFS: kendi izine basmadan en yakın kendi hücresine ilk adım
    const geldi = new Int32Array(N * N).fill(-1), bas = ix(b.x, b.y), q = [bas]; geldi[bas] = bas;
    while (q.length) {
      const c = q.shift(), x = c % N, y = (c / N) | 0;
      if (c !== bas && sahip[c] === b.id) { let k = c; while (geldi[k] !== bas) k = geldi[k]; const kx = k % N, ky = (k / N) | 0; return Object.keys(YON).find(a => YON[a][0] === kx - b.x && YON[a][1] === ky - b.y); }
      for (const [dx, dy] of Object.values(YON)) { const nx = x + dx, ny = y + dy; if (!icinde(nx, ny)) continue; const d = ix(nx, ny); if (geldi[d] < 0 && iz[d] !== b.id) { geldi[d] = c; q.push(d); } }
    }
    return null;
  }

  // ---------- Döngü ----------
  function dongu(t) {
    if (!oyunVar) return;
    const dt = Math.min(.1, (t - sonZaman) / 1000); sonZaman = t;
    kalan -= dt; if (kalan <= 0) { kalan = 0; oyunVar = false; ciz(t); return setTimeout(turSonu, 400); }
    for (const v of varlik) {
      if (!v.canli) { if (t >= v.dogma) dogur(v); continue; }
      v.ad += dt * (v.id === 1 ? HIZ_O : HIZ_B);
      while (v.ad >= 1 && oyunVar) { v.ad -= 1; if (v.id !== 1) botKarar(v); adim(v); if (!v.canli) break; }
      if (!v.yon && v.id === 1) v.ad = 0;
    }
    if (Math.floor(kalan) !== Math.floor(kalan + dt)) { hud(); if (!sahip.includes(1) && !varlik[0].iz.length) bolgeKur(1, varlik[0].x, varlik[0].y); }
    ciz(t); raf = requestAnimationFrame(dongu);
  }

  // ---------- Çizim ----------
  let cv, g, hucre = 28, gorus = N;
  function boyutla() {
    if (!cv) return;
    const dar = matchMedia('(pointer:coarse),(max-width:700px)').matches, w = Math.max(280, Math.min(stage.clientWidth - 4, 760, innerHeight - (dar ? 330 : 250))), dpr = window.devicePixelRatio || 1;
    gorus = Math.min(N, Math.max(12, Math.floor(w / 30)));
    hucre = w / gorus; cv.style.width = w + 'px'; cv.style.height = w + 'px';
    cv.width = Math.round(w * dpr); cv.height = Math.round(w * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function ciz(t) {
    const o = varlik[0], k = o.yon ? Math.min(1, o.ad) : 1;
    const ox = o.px + (o.x - o.px) * k, oy = o.py + (o.y - o.py) * k;
    const kx = Math.max(0, Math.min(N - gorus, ox + .5 - gorus / 2)), ky = Math.max(0, Math.min(N - gorus, oy + .5 - gorus / 2));
    const H = hucre, X = x => (x - kx) * H, Y = y => (y - ky) * H;
    g.fillStyle = '#FFFDF7'; g.fillRect(0, 0, gorus * H, gorus * H);
    g.strokeStyle = '#EFE8F7'; g.lineWidth = 1;
    for (let i = 0; i <= N; i++) { g.beginPath(); g.moveTo(X(i), Y(0)); g.lineTo(X(i), Y(N)); g.stroke(); g.beginPath(); g.moveTo(X(0), Y(i)); g.lineTo(X(N), Y(i)); g.stroke(); }
    for (let c = 0; c < N * N; c++) {
      const x = c % N, y = (c / N) | 0;
      if (sahip[c]) { g.fillStyle = RENK[sahip[c]][1]; g.fillRect(X(x), Y(y), H + .5, H + .5); }
      if (iz[c]) { g.fillStyle = RENK[iz[c]][2]; g.fillRect(X(x) + H * .18, Y(y) + H * .18, H * .64, H * .64); }
    }
    g.strokeStyle = 'rgba(45,36,64,.35)'; g.lineWidth = 3; g.strokeRect(X(0), Y(0), N * H, N * H);
    // jetonlar
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const j of jetonlar) {
      const a = Math.min(1, (t - j.dogan) / 300);
      const fs = Math.max(11, H * (j.etiket.length > 7 ? .42 : .5)); g.font = `800 ${fs}px Nunito, sans-serif`;
      const w = g.measureText(j.etiket).width + H * .5, h = H * .82, cx = X(j.x) + H / 2, cy = Y(j.y) + H / 2;
      g.globalAlpha = a; g.fillStyle = '#fff'; g.strokeStyle = '#7B4FA8'; g.lineWidth = 2.5;
      g.beginPath(); g.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); g.fill(); g.stroke();
      g.fillStyle = '#2D2440'; g.fillText(j.etiket, cx, cy + 1); g.globalAlpha = 1;
    }
    // karakterler
    for (const v of varlik) {
      if (!v.canli) continue;
      const kk = v.yon ? Math.min(1, v.ad) : 1, vx = v.px + (v.x - v.px) * kk, vy = v.py + (v.y - v.py) * kk;
      const cx = X(vx) + H / 2, cy = Y(vy) + H / 2, r = H * (v.id === 1 ? .62 : .54);
      g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(cx, cy + r * .8, r * .8, r * .3, 0, 0, 7); g.fill();
      g.fillStyle = RENK[v.id][0]; g.strokeStyle = '#2D2440'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(cx - r, cy - r, 2 * r, 2 * r, r * .45); g.fill(); g.stroke();
      const [dx, dy] = v.yon ? YON[v.yon] : [0, 0];
      g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * r * .38 + dx * r * .15, cy - r * .15 + dy * r * .15, r * .24, 0, 7); g.fill(); }
      g.fillStyle = '#2D2440'; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * r * .38 + dx * r * .25, cy - r * .15 + dy * r * .25, r * .11, 0, 7); g.fill(); }
      if (v.id === 1) { g.fillStyle = '#FFD453'; g.font = `900 ${r * .7}px Nunito, sans-serif`; g.fillText('★', cx, cy - r * 1.35); }
    }
    // efektler
    efekt = efekt.filter(e => t - e.t < 900);
    for (const e of efekt) { const p = (t - e.t) / 900; g.globalAlpha = 1 - p; g.fillStyle = e.renk; g.font = `900 ${H * .75}px "Baloo 2", sans-serif`; g.fillText(e.yazi, X(e.x) + H / 2, Y(e.y) - p * H * 1.4); g.globalAlpha = 1; }
  }

  // ---------- Arayüz ----------
  let tursKurallari = [];
  const alanYaz = () => { let n = 0; for (let c = 0; c < N * N; c++) if (sahip[c] === 1) n++; return n / (N * N); };
  function hud() {
    const el = document.getElementById('obgHud'); if (!el) return;
    const alan = alanYaz(); enAlan = Math.max(enAlan, alan);
    el.innerHTML = `<span>Tur <b>${tur + 1}/${TUR}</b></span><span>⏱️ <b>${Math.ceil(kalan)}</b></span><span>⭐ <b>${puan}</b></span><span class="obg-can">${'❤️'.repeat(Math.max(0, can))}${'🤍'.repeat(Math.max(0, 3 - can))}</span><span title="Tahtanın ne kadarı senin">🟪 Alanın <b>${yaz(Math.round(alan * 100) * 10, 2)}</b></span>`;
  }
  function arayuz() {
    stage.innerHTML = `<div class="obg">
      <div class="obg-hud" id="obgHud"></div>
      <div class="obg-kural g-question">🎯 Kural: ${kural.metin}</div>
      <div class="obg-alan"><canvas id="obgCv" aria-label="Oyun alanı"></canvas></div>
      <div class="pg-fb" id="obgFb">Bölgenden çık, sayıları çevreleyip bölgene geri dön!</div>
      <div class="obg-pad" aria-label="Yön düğmeleri">
        <button data-y="yukari" aria-label="Yukarı">▲</button><button data-y="sol" aria-label="Sol">◀</button><button data-y="asagi" aria-label="Aşağı">▼</button><button data-y="sag" aria-label="Sağ">▶</button>
      </div>
    </div>`;
    cv = document.getElementById('obgCv'); g = cv.getContext('2d'); boyutla(); hud();
    if (innerWidth <= 700) stage.querySelector('.obg').scrollIntoView({ block: 'start', behavior: 'smooth' });
    stage.querySelectorAll('.obg-pad button').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); yonVer(b.dataset.y); }));
    let ts = null;
    cv.addEventListener('touchstart', e => { const p = e.touches[0]; ts = [p.clientX, p.clientY]; }, { passive: true });
    cv.addEventListener('touchmove', e => { if (!ts) return; const p = e.touches[0], dx = p.clientX - ts[0], dy = p.clientY - ts[1]; if (Math.hypot(dx, dy) > 22) { yonVer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'sag' : 'sol') : (dy > 0 ? 'asagi' : 'yukari')); ts = [p.clientX, p.clientY]; } e.preventDefault(); }, { passive: false });
  }
  function yonVer(y) { const o = varlik && varlik[0]; if (!o || !oyunVar) return; if (!o.yon) o.yon = y; o.sonraki = y; }
  addEventListener('keydown', e => {
    const y = { ArrowUp: 'yukari', ArrowDown: 'asagi', ArrowLeft: 'sol', ArrowRight: 'sag', w: 'yukari', s: 'asagi', a: 'sol', d: 'sag', W: 'yukari', S: 'asagi', A: 'sol', D: 'sag' }[e.key];
    if (y && oyunVar) { e.preventDefault(); yonVer(y); }
  });
  addEventListener('resize', () => { if (oyunVar) boyutla(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) sonZaman = performance.now(); else sonZaman = performance.now(); });

  function giris() {
    oyunVar = false; cancelAnimationFrame(raf);
    stage.innerHTML = `<div class="obg-giris">
      <div class="obg-ornek" aria-hidden="true"><span class="b">0,6</span><span class="b">0,75</span><span class="y">0,45</span><span class="b">0,52</span></div>
      <h2>Ondalık Bölge</h2>
      <ul class="obg-kurallar">
        <li>🟪 Kendi bölgenden çık: arkanda <b>iz</b> kalır.</li>
        <li>🔁 Bölgene geri dönünce çevrelediğin alan <b>senin</b> olur.</li>
        <li>🎯 Yalnızca turun <b>kuralına uyan</b> sayıları çevrele: <b>+10</b>. Uymayanı çevrelersen <b>−5</b>.</li>
        <li>⚠️ Rakipler izine çarparsa can gider. Sen onların izini kesersen <b>+5</b>!</li>
        <li>⌨️ Ok tuşları / WASD · 📱 kaydır ya da yön düğmeleri</li>
      </ul>
      <button class="btn btn-yellow obg-basla" id="obgBasla">▶ Başla</button>
    </div>`;
    document.getElementById('obgBasla').addEventListener('click', yeniOyun);
  }
  function yeniOyun() {
    tursKurallari = karistir(KURAL_ADLARI).slice(0, TUR);
    tur = 0; puan = 0; dogruSay = 0; yanlisSay = 0; can = 3; enAlan = 0;
    turKarti();
  }
  function turKarti() {
    oyunVar = false;
    const k = KURAL[tursKurallari[tur]]();
    stage.innerHTML = `<div class="obg-kart">
      <small>${tur + 1}. TUR / ${TUR}</small>
      <h2>🎯 ${k.metin}</h2>
      <p>60 saniyen var. Kurala uyan sayıları çevrele, uymayanlardan kaç!</p>
      <button class="btn btn-yellow" id="obgTur">▶ Turu Başlat</button>
    </div>`;
    document.getElementById('obgTur').addEventListener('click', () => turBaslat(k));
  }
  function turSonu() {
    hud(); tur++;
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
      <h2>${yildiz >= 3 ? 'Ondalık bölgesinin hâkimi!' : yildiz >= 2 ? 'Harika çevreledin!' : can <= 0 ? 'Canların bitti, tekrar dene!' : 'Tebrikler, bitirdin!'}</h2>
      <div class="g-score"><b>${puan}</b><span>puan</span></div>
      <p class="g-time">✓ ${dogruSay} doğru sayı · ✗ ${yanlisSay} yanlış sayı · 🟪 en büyük alanın ${yaz(Math.round(enAlan * 100) * 10, 2)}</p>
      <div class="btns g-result-btns"><button class="btn btn-yellow" id="obgTekrar">↻ Tekrar Oyna</button></div>
    </div>`;
    document.getElementById('obgTekrar').addEventListener('click', yeniOyun);
    if (yildiz >= 2) confetti();
  }

  if (TEST) window.__obg = { KURAL, get durum() { return { varlik, jetonlar, sahip, iz, puan, dogruSay, yanlisSay, can, kural, tur, kalan }; }, set kalan(v) { kalan = v; }, kapat: () => kapat(varlik[0]), yonVer, adimAt: n => { for (let i = 0; i < n; i++) adim(varlik[0]); }, bitir };
  giris();
})();
