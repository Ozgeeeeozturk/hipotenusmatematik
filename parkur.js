/* Çokgen Parkuru (5. sınıf, Çokgenler ve Çember): blok dünyada engelli parkur. Lavın üstünden zıpla, kontrol noktalarında
   cevap bloklarına kafa atarak kilitli duvarı aç. Özgün çizimler, Web Audio sesleri (games.js / ses.js). */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const karistir = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ses = ad => { try { Ses.cal(ad); } catch (e) {} };

  // ---- Sorular: 5. sınıf Çokgenler ve Çember (2026-2027 Maarif, MAT.5.3.5 – 5.3.7) ----
  const sec = a => a[rnd(0, a.length - 1)];
  const ADLAR = { 3: 'Üçgen', 4: 'Dörtgen', 5: 'Beşgen', 6: 'Altıgen', 7: 'Yedigen', 8: 'Sekizgen' };
  const cokgenNokta = (n, duzgun) => { // birim kare içinde (0..1) dışbükey çokgen
    const b = -Math.PI / 2 + (n % 2 ? 0 : Math.PI / n), p = [];
    for (let k = 0; k < n; k++) {
      const a = b + 2 * Math.PI * k / n + (duzgun ? 0 : (Math.random() - 0.5) * (1.6 / n)), r = duzgun ? 0.46 : 0.36 + Math.random() * 0.12;
      p.push([0.5 + r * Math.cos(a), 0.52 + r * Math.sin(a)]);
    }
    return p;
  };
  const yakin = (n, alt = 2) => { const s = new Set([n]); for (const d of karistir([-1, 1, 2, -2])) { if (s.size < 3 && n + d >= alt) s.add(n + d); } return karistir([...s]); };
  const SORU = {
    // MAT.5.3.5: çokgen = ardışık kesişen doğruların oluşturduğu kapalı şekil
    cokgenMi() {
      const n = rnd(3, 6), t = sec(['kapali', 'kapali', 'acik', 'yay', 'daire']);
      return { metin: 'Bu şekil\nçokgen mi?', cevap: t === 'kapali' ? 'Çokgen' : 'Değil', secenek: ['Çokgen', 'Değil'],
        sekil: t === 'daire' ? { tur: 'daire' } : { tur: 'cokgen', pts: cokgenNokta(n), acik: t === 'acik', yay: t === 'yay' },
        ipucu: 'Çokgen, <b>doğru parçalarıyla</b> çevrili <b>kapalı</b> bir şekildir. Açık uç ya da eğri kenar varsa çokgen değildir.' };
    },
    kacDogru() {
      const n = rnd(3, 6);
      return { metin: 'Bu çokgen kaç\ndoğrunun kesişmesiyle\noluşmuş?', cevap: n, secenek: yakin(n), sekil: { tur: 'cokgen', pts: cokgenNokta(n), uzat: true },
        ipucu: 'Çokgenin her kenarı bir doğrudan gelir: <b>doğru sayısı = kenar sayısı</b>.' };
    },
    enAz() {
      return { metin: 'Çokgen oluşturmak için\nen az kaç doğru\ngerekir?', cevap: 3, secenek: karistir([2, 3, 4]), sekil: { tur: 'iki' },
        ipucu: 'İki doğru kapalı bir bölge oluşturamaz. Son doğru ilk doğruyla kesişecek biçimde <b>en az 3 doğru</b> gerekir.' };
    },
    // MAT.5.3.6: kenar ve açı özellikleri
    eleman() {
      const n = rnd(3, 8), ne = sec(['kenarı', 'köşesi', 'iç açısı']);
      return { metin: `Bu çokgenin\nkaç ${ne} var?`, cevap: n, secenek: yakin(n, 3), sekil: { tur: 'cokgen', pts: cokgenNokta(n), kose: true },
        ipucu: 'Bir çokgende <b>kenar, köşe ve iç açı sayıları eşittir</b>. Köşeleri tek tek say!' };
    },
    ad() {
      const n = rnd(3, 6), s = new Set([ADLAR[n]]); while (s.size < 3) s.add(ADLAR[rnd(3, 6)]);
      return { metin: 'Bu çokgenin\nadı nedir?', cevap: ADLAR[n], secenek: karistir([...s]), sekil: { tur: 'cokgen', pts: cokgenNokta(n) },
        ipucu: 'Çokgenler kenar sayısına göre adlandırılır: 3 → üçgen, 4 → dörtgen, 5 → beşgen, 6 → altıgen.' };
    },
    dikAci() {
      const t = sec([
        ['Dikdörtgen', 4, [[0.08, 0.25], [0.92, 0.25], [0.92, 0.8], [0.08, 0.8]]],
        ['Kare', 4, [[0.2, 0.15], [0.85, 0.15], [0.85, 0.8], [0.2, 0.8]]],
        ['Dik üçgen', 1, [[0.15, 0.12], [0.15, 0.85], [0.88, 0.85]]],
        ['Dik yamuk', 2, [[0.12, 0.2], [0.6, 0.2], [0.9, 0.82], [0.12, 0.82]]],
        ['Paralelkenar', 0, [[0.3, 0.22], [0.95, 0.22], [0.7, 0.8], [0.05, 0.8]]],
      ]);
      return { metin: `${t[0]}\nkaç dik açıya\nsahiptir?`, cevap: t[1], secenek: karistir([...new Set([t[1], ...karistir([0, 1, 2, 4].filter(v => v !== t[1])).slice(0, 2)])]),
        sekil: { tur: 'cokgen', pts: t[2] }, ipucu: 'Dikdörtgen ve karenin <b>4 açısı da dik</b> açıdır. Dik üçgende 1, dik yamukta 2 dik açı vardır.' };
    },
    karsilikli() {
      const a = rnd(5, 12), b = rnd(2, a - 2), sag = Math.random() < 0.5, yh = Math.max(0.24, 0.58 * b / a) / 2;
      return { metin: 'Dikdörtgende\n? kaç cm?', cevap: sag ? b : a, secenek: karistir([a, b, a + b]),
        sekil: { tur: 'cokgen', pts: [[0.22, 0.5 - yh], [0.8, 0.5 - yh], [0.8, 0.5 + yh], [0.22, 0.5 + yh]], dik: true, yh, etiket: [`${a} cm`, sag ? '?' : '', sag ? '' : '?', `${b} cm`] },
        ipucu: 'Dikdörtgende <b>karşılıklı kenarların uzunlukları eşittir</b>.' };
    },
    // MAT.5.3.7: kesişen iki çemberin merkezleri ve bir kesişim noktası ile üçgen
    cemberTur() {
      const t = sec(['Eşkenar', 'İkizkenar', 'İkizkenar', 'Çeşitkenar']);
      let r1, r2, d;
      if (t === 'Eşkenar') { r1 = r2 = d = rnd(3, 7); }
      else if (t === 'İkizkenar') { if (Math.random() < 0.5) { r1 = r2 = rnd(4, 8); do { d = rnd(3, 2 * r1 - 1); } while (d === r1); } else { r1 = d = rnd(4, 8); do { r2 = rnd(3, 2 * r1 - 1); } while (r2 === r1); } }
      else { do { r1 = rnd(3, 8); r2 = rnd(3, 8); d = rnd(3, 9); } while (r1 === r2 || r1 === d || r2 === d || d >= r1 + r2 || d <= Math.abs(r1 - r2)); }
      return { metin: 'ABC üçgeni\nkenarlarına göre\nhangi üçgendir?', cevap: t, secenek: ['Eşkenar', 'İkizkenar', 'Çeşitkenar'],
        sekil: { tur: 'cember', r1, r2, d, etiket: true }, ipucu: '|AC| = A merkezli çemberin yarıçapı, |BC| = B merkezli çemberin yarıçapı. <b>Eşit kenarları say:</b> 3 eşit → eşkenar, 2 eşit → ikizkenar, hiç eşit yok → çeşitkenar.' };
    },
    cemberKenar() {
      let r1, r2, d; do { r1 = rnd(3, 8); r2 = rnd(3, 8); d = rnd(3, 9); } while (r1 === r2 || r1 === d || r2 === d || d >= r1 + r2 || d <= Math.abs(r1 - r2));
      const AC = Math.random() < 0.5;
      return { metin: `Yarıçaplar:\nA merkezli → ${r1} cm\nB merkezli → ${r2} cm\n${AC ? '|AC|' : '|BC|'} kaç cm?`, cevap: AC ? r1 : r2, secenek: karistir([r1, r2, d]),
        sekil: { tur: 'cember', r1, r2, d, ab: true }, ipucu: 'C noktası <b>iki çemberin de üzerinde</b>. Bu yüzden |AC| A merkezli çemberin, |BC| B merkezli çemberin <b>yarıçapına</b> eşittir.' };
    },
  };
  const SIRA = [['cokgenMi', 'cokgenMi', 'enAz'], ['kacDogru', 'cokgenMi'], ['eleman', 'ad'], ['dikAci', 'karsilikli', 'eleman'], ['cemberTur'], ['cemberKenar', 'cemberTur']];
  const soruUret = i => SORU[sec(SIRA[i])]();

  // ---- Tabeladaki şekil ----
  function sekilCiz(f, x0, y0, b) { // b×b kutu (piksel)
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const P = ([x, y]) => [x0 + x * b, y0 + y * b], lw = Math.max(2, b * 0.035);
    ctx.lineWidth = lw; ctx.strokeStyle = '#2D2440';
    if (f.tur === 'daire') { ctx.fillStyle = '#C9B8F0'; ctx.beginPath(); ctx.arc(x0 + b / 2, y0 + b / 2, b * 0.4, 0, 7); ctx.fill(); ctx.stroke(); }
    else if (f.tur === 'iki') { ctx.strokeStyle = '#7B4FA8'; [[[0.05, 0.2], [0.95, 0.8]], [[0.05, 0.85], [0.95, 0.15]]].forEach(([a, c]) => { ctx.beginPath(); ctx.moveTo(...P(a)); ctx.lineTo(...P(c)); ctx.stroke(); }); }
    else if (f.tur === 'cokgen') {
      const p = f.pts.map(P), n = p.length;
      if (f.uzat) { ctx.save(); ctx.strokeStyle = '#7B4FA8'; ctx.lineWidth = lw * 0.6; ctx.beginPath(); ctx.rect(x0 - b * 0.08, y0 - b * 0.08, b * 1.16, b * 1.16); ctx.clip();
        for (let i = 0; i < n; i++) { const a = p[i], c = p[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1]; ctx.beginPath(); ctx.moveTo(a[0] - dx * 3, a[1] - dy * 3); ctx.lineTo(c[0] + dx * 3, c[1] + dy * 3); ctx.stroke(); } ctx.restore(); }
      ctx.beginPath(); ctx.moveTo(...p[0]);
      for (let i = 1; i < n; i++) ctx.lineTo(...p[i]);
      if (f.yay) { const a = p[n - 1], c = p[0], mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2, ox = mx - (x0 + b / 2), oy = my - (y0 + b / 2), L = Math.hypot(ox, oy) || 1; ctx.quadraticCurveTo(mx + ox / L * b * 0.35, my + oy / L * b * 0.35, ...c); }
      else if (!f.acik) ctx.closePath();
      if (!f.acik) { ctx.fillStyle = f.uzat ? 'rgba(201,184,240,.75)' : '#C9B8F0'; ctx.fill(); }
      ctx.stroke();
      if (f.kose || f.acik) { ctx.fillStyle = '#E5484D'; (f.acik ? [p[0], p[n - 1]] : p).forEach(q => { ctx.beginPath(); ctx.arc(q[0], q[1], lw * 1.3, 0, 7); ctx.fill(); }); }
      if (f.dik) { const s = b * 0.08; ctx.lineWidth = lw * 0.6; [[0, 1, 1], [1, -1, 1], [2, -1, -1], [3, 1, -1]].forEach(([i, sx, sy]) => ctx.strokeRect(p[i][0], p[i][1], sx * s, sy * s)); }
      if (f.etiket) { ctx.fillStyle = '#2D2440'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `800 ${b * 0.13}px "Baloo 2", sans-serif`;
        const yh = f.yh || 0.27, kon = [[0.51, 0.5 - yh - 0.09], [0.9, 0.5], [0.51, 0.5 + yh + 0.09], [0.1, 0.5]];
        f.etiket.forEach((t, i) => { if (!t) return; ctx.fillStyle = t === '?' ? '#E5484D' : '#2D2440'; ctx.fillText(t, x0 + kon[i][0] * b, y0 + kon[i][1] * b); }); }
    } else if (f.tur === 'cember') {
      const { r1, r2, d } = f, cx = (d * d + r1 * r1 - r2 * r2) / (2 * d), cy = -Math.sqrt(Math.max(0, r1 * r1 - cx * cx));
      const minX = Math.min(-r1, d - r2), maxX = Math.max(r1, d + r2), H = 2 * Math.max(r1, r2), k = b * 0.98 / Math.max(maxX - minX, H);
      const ox = x0 + (b - (maxX - minX) * k) / 2 - minX * k, oy = y0 + b / 2;
      const A = [ox, oy], B = [ox + d * k, oy], C = [ox + cx * k, oy + cy * k];
      ctx.lineWidth = lw * 0.7; ctx.strokeStyle = '#7B4FA8'; ctx.beginPath(); ctx.arc(A[0], A[1], r1 * k, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#2E9E78'; ctx.beginPath(); ctx.arc(B[0], B[1], r2 * k, 0, 7); ctx.stroke();
      ctx.lineWidth = lw; ctx.strokeStyle = '#2D2440'; ctx.fillStyle = 'rgba(255,216,77,.55)'; ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.lineTo(...C); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const fs = b * 0.14;
      if (f.ab) { ctx.font = `800 ${fs}px "Baloo 2", sans-serif`; ctx.fillStyle = '#2D2440'; ctx.fillText(`${d} cm`, (A[0] + B[0]) / 2, A[1] + fs * 0.8); }
      if (f.etiket) { ctx.font = `800 ${fs}px "Baloo 2", sans-serif`;
        const ort = (u, v, s) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2 + s];
        ctx.fillStyle = '#7B4FA8'; ctx.fillText(`${r1}`, ...ort(A, C, 0).map((v, i) => v + (i ? 0 : -fs * 0.7)));
        ctx.fillStyle = '#2E9E78'; ctx.fillText(`${r2}`, ...ort(B, C, 0).map((v, i) => v + (i ? 0 : fs * 0.7)));
        ctx.fillStyle = '#2D2440'; ctx.fillText(`${d}`, ...ort(A, B, fs * 0.75)); }
      ctx.font = `800 ${fs * 1.05}px "Baloo 2", sans-serif`; ctx.fillStyle = '#2D2440';
      ctx.fillText('A', A[0] - fs * 0.55, A[1] - fs * 0.5); ctx.fillText('B', B[0] + fs * 0.55, B[1] - fs * 0.5); ctx.fillText('C', C[0], C[1] - fs * 0.6);
      [A, B, C].forEach(q => { ctx.beginPath(); ctx.arc(q[0], q[1], lw * 1.1, 0, 7); ctx.fill(); });
    }
    ctx.restore();
  }

  // ---- Dünya (birim: blok) ----
  const ZEMIN = 10, LAV = 11.2, KAPI = 6;
  let dunya;
  function dunyaKur() {
    const kat = [], hareketli = [], kontrol = [], kapilar = [];
    let x = 0;
    const zemin = (w, y = ZEMIN, tur = 'cim') => { kat.push({ x, y, w, h: 14 - y, tur }); x += w; };
    const bosluk = w => { x += w; };
    zemin(9);
    for (let i = 0; i < KAPI; i++) {
      // parkur bölümü (her kapıda biraz zorlaşır)
      const desen = [0, 1, 2][i % 3];
      if (desen === 0) { for (let k = 0; k < 3; k++) { bosluk(2 + (i > 2 ? 1 : 0)); zemin(3); } }
      else if (desen === 1) { bosluk(2); zemin(2, 9, 'tas'); bosluk(2); zemin(2, 8, 'tas'); bosluk(2); zemin(2, 7, 'tas'); bosluk(2); zemin(4, 9); }
      else { bosluk(1); hareketli.push({ x0: x, x1: x + 4, y: 9, w: 2.5, h: 0.6, x, hiz: 2.2 + i * 0.25, yon: 1 }); bosluk(7); zemin(4); }
      // kontrol noktası + kapı
      const bas = x;
      kontrol.push({ x: bas + 1, y: ZEMIN });
      const s = soruUret(i), yazi = typeof s.cevap === 'string', bw = yazi ? 2.4 : 1.5, ara = yazi ? 0.7 : 1.1, k = s.secenek.length;
      const x0 = bas + 5.7 - (k * bw + (k - 1) * ara) / 2;
      kapilar.push({
        soru: s, acik: false, duvar: { x: bas + 10, y: 0, w: 1, h: ZEMIN },
        bloklar: s.secenek.map((v, j) => ({ x: x0 + j * (bw + ara), y: 5.9, w: bw, h: 1.5, deger: v, durum: '' })),
      });
      zemin(13);
    }
    bosluk(2); zemin(3, 9, 'tas'); bosluk(2);
    const bitis = x + 3; zemin(10);
    dunya = { kat, hareketli, kontrol, kapilar, bitis, son: x };
  }

  // ---- Oyuncu ve durum ----
  const O = { x: 2, y: ZEMIN - 1.7, w: 0.8, h: 1.7, vx: 0, vy: 0, yerde: false, yon: 1, adim: 0, havaZ: 0 };
  let tus = { sol: false, sag: false, zipla: false }, ziplaBasti = false, durum = 'giris', sure = 0, ceza = 0, dusme = 0, kapiNo = 0, sonKontrol = { x: 2, y: ZEMIN };
  let parcacik = [], sallan = 0, mesaj = null;

  stage.innerHTML = `<div class="pk-alan">
      <canvas class="pk-tuval" aria-label="Matematik parkuru oyun alanı"></canvas>
      <div class="pk-kaplama" id="pkKaplama"></div>
    </div>
    <div class="pk-kontrol" aria-label="Kontroller">
      <div><button class="pk-tus" data-t="sol" aria-label="Sola git">◀</button><button class="pk-tus" data-t="sag" aria-label="Sağa git">▶</button></div>
      <button class="pk-tus pk-zipla" data-t="zipla" aria-label="Zıpla">⤒ Zıpla</button>
    </div>
    <p class="pk-bilgi" aria-live="polite" hidden></p>
    <p class="pk-ipucu">⌨️ Bilgisayarda: <b>← →</b> yürü, <b>boşluk</b> ya da <b>↑</b> zıpla. Doğru cevap bloğuna <b>alttan kafa at</b>!</p>`;
  const tuval = stage.querySelector('.pk-tuval'), ctx = tuval.getContext('2d'), kaplama = stage.querySelector('#pkKaplama'), bilgi = stage.querySelector('.pk-bilgi');

  // ---- Girdi ----
  const KEY = { ArrowLeft: 'sol', a: 'sol', A: 'sol', ArrowRight: 'sag', d: 'sag', D: 'sag', ArrowUp: 'zipla', w: 'zipla', W: 'zipla', ' ': 'zipla' };
  addEventListener('keydown', e => { const t = KEY[e.key]; if (!t || durum !== 'oyun') return; tus[t] = true; e.preventDefault(); });
  addEventListener('keyup', e => { const t = KEY[e.key]; if (t) tus[t] = false; });
  stage.querySelectorAll('.pk-tus').forEach(b => {
    const t = b.dataset.t, bas = e => { e.preventDefault(); tus[t] = true; b.classList.add('on'); }, birak = () => { tus[t] = false; b.classList.remove('on'); };
    b.addEventListener('pointerdown', bas); b.addEventListener('pointerup', birak); b.addEventListener('pointerleave', birak); b.addEventListener('pointercancel', birak);
  });

  // ---- Çarpışma ----
  const kesisir = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  function katilar() {
    const k = dunya.kat.slice();
    dunya.hareketli.forEach(m => k.push(m));
    dunya.kapilar.forEach(g => { if (!g.acik) k.push(g.duvar); g.bloklar.forEach(b => k.push(b)); });
    return k;
  }
  function blokVur(b) {
    const g = dunya.kapilar.find(g => g.bloklar.includes(b));
    if (!g || g.acik || b.durum) return;
    if (b.deger === g.soru.cevap) {
      b.durum = 'dogru'; g.acik = true; kapiNo++;
      for (let i = 0; i < 40; i++) parcacik.push({ x: g.duvar.x + 0.5, y: Math.random() * ZEMIN, vx: (Math.random() - 0.3) * 8, vy: -Math.random() * 6, o: 1, r: '#7B4FA8' });
      mesaj = { yazi: '✓ Doğru! Kapı açıldı', renk: '#2E9E78', t: 1.4 }; bilgi.hidden = true;
      ses('parilti');
    } else {
      b.durum = 'yanlis'; ceza += 5; sallan = 0.35;
      mesaj = { yazi: '✗ Yanlış! +5 sn', renk: '#C0392B', t: 1.2 };
      bilgi.innerHTML = '💡 ' + g.soru.ipucu; bilgi.hidden = false;
      ses('yanlis');
    }
  }

  function guncelle(dt) {
    sure += dt;
    dunya.hareketli.forEach(m => { const eski = m.x; m.x += m.hiz * m.yon * dt; if (m.x > m.x1) { m.x = m.x1; m.yon = -1; } if (m.x < m.x0) { m.x = m.x0; m.yon = 1; } m.dx = m.x - eski; });
    const HIZ = 6.4, YERC = 38, ZIP = 15.6;
    const hedef = (tus.sag ? 1 : 0) - (tus.sol ? 1 : 0);
    O.vx += (hedef * HIZ - O.vx) * Math.min(1, dt * (O.yerde ? 14 : 7));
    if (hedef) O.yon = hedef;
    O.havaZ = O.yerde ? 0.1 : O.havaZ - dt;
    if (tus.zipla && !ziplaBasti && O.havaZ > 0) { O.vy = -ZIP; O.havaZ = 0; ses('ziplama'); }
    ziplaBasti = tus.zipla;
    if (!tus.zipla && O.vy < -6) O.vy = -6; // kısa basınca alçak zıplama
    O.vy = Math.min(O.vy + YERC * dt, 22);
    const K = katilar();
    // yatay
    O.x += O.vx * dt;
    K.forEach(k => { if (kesisir(O, k)) { if (O.vx > 0) O.x = k.x - O.w; else if (O.vx < 0) O.x = k.x + k.w; O.vx = 0; } });
    if (O.x < 0) O.x = 0;
    // dikey
    O.y += O.vy * dt; O.yerde = false;
    K.forEach(k => {
      if (!kesisir(O, k)) return;
      if (O.vy > 0) { O.y = k.y - O.h; O.vy = 0; O.yerde = true; if (k.dx) O.x += k.dx; }
      else if (O.vy < 0) { O.y = k.y + k.h; O.vy = 1; if (k.deger !== undefined) blokVur(k); }
    });
    if (O.yerde && Math.abs(O.vx) > 0.5) O.adim += dt * Math.abs(O.vx) * 2.2; else O.adim *= 0.8;
    // kontrol noktası
    dunya.kontrol.forEach((c, i) => { if (O.x > c.x && c.x > sonKontrol.x) { sonKontrol = c; if (i > 0) mesaj = { yazi: '🚩 Kontrol noktası', renk: '#7B4FA8', t: 1 }; } });
    // lav
    if (O.y > LAV) {
      dusme++; ses('yanlis');
      for (let i = 0; i < 20; i++) parcacik.push({ x: O.x + 0.4, y: LAV, vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 8, o: 1, r: '#FF8A1E' });
      O.x = sonKontrol.x; O.y = sonKontrol.y - O.h; O.vx = O.vy = 0;
      mesaj = { yazi: '🔥 Lava düştün! Kontrol noktasına döndün', renk: '#E8701E', t: 1.4 };
    }
    parcacik.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 20 * dt; p.o -= dt * 0.9; });
    parcacik = parcacik.filter(p => p.o > 0);
    if (mesaj) { mesaj.t -= dt; if (mesaj.t <= 0) mesaj = null; }
    sallan = Math.max(0, sallan - dt);
    if (O.x > dunya.bitis) bitir();
  }

  // ---- Çizim ----
  let S = 40, GW = 20, kamX = 0;
  function boyutla() {
    const r = tuval.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    tuval.width = Math.round(r.width * dpr); tuval.height = Math.round(r.height * dpr);
    S = tuval.height / 12; GW = tuval.width / S;
  }
  addEventListener('resize', boyutla);
  const hs = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }; // sabit "piksel" deseni

  function blokCiz(px, py, tur) {
    const X = (px - kamX) * S, Y = py * S, s = S + 0.6;
    if (tur === 'cim') {
      ctx.fillStyle = '#8B5A33'; ctx.fillRect(X, Y, s, s);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (hs(px * 4 + i, py * 4 + j) > 0.72) { ctx.fillStyle = hs(px + i, j) > 0.5 ? '#74462A' : '#9E6A40'; ctx.fillRect(X + i * S / 4, Y + j * S / 4, S / 4 + 0.5, S / 4 + 0.5); }
    } else if (tur === 'cimust') {
      ctx.fillStyle = '#8B5A33'; ctx.fillRect(X, Y, s, s);
      ctx.fillStyle = '#5BC24A'; ctx.fillRect(X, Y, s, S * 0.32);
      for (let i = 0; i < 4; i++) { if (hs(px * 3 + i, 9) > 0.45) { ctx.fillStyle = '#4AA83C'; ctx.fillRect(X + i * S / 4, Y + S * 0.3, S / 4 + 0.5, S * 0.14); } }
      ctx.fillStyle = '#7ED66B'; ctx.fillRect(X, Y, s, S * 0.08);
    } else if (tur === 'tas') {
      ctx.fillStyle = '#8E8E9A'; ctx.fillRect(X, Y, s, s);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (hs(px * 4 + i, py * 4 + j) > 0.6) { ctx.fillStyle = hs(i, px + j) > 0.5 ? '#7A7A86' : '#A3A3AE'; ctx.fillRect(X + i * S / 4, Y + j * S / 4, S / 4 + 0.5, S / 4 + 0.5); }
    }
    ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 1; ctx.strokeRect(X + 0.5, Y + 0.5, S - 1, S - 1);
  }

  function arkaPlan(t) {
    const g = ctx.createLinearGradient(0, 0, 0, tuval.height);
    g.addColorStop(0, '#8FD3FF'); g.addColorStop(1, '#D8F1FF');
    ctx.fillStyle = g; ctx.fillRect(0, 0, tuval.width, tuval.height);
    // güneş (kare)
    ctx.fillStyle = '#FFE36E'; ctx.fillRect(tuval.width - S * 3, S * 0.8, S * 1.4, S * 1.4);
    // bulutlar (bloklu)
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    for (let i = 0; i < 8; i++) {
      const bx = ((i * 9.3 - kamX * 0.2 + t * 0.15) % 70 + 70) % 70 - 6, by = 1 + (i % 3) * 1.1;
      [[0, 0, 3, 0.7], [0.6, -0.5, 1.6, 0.6]].forEach(([dx, dy, w, h]) => ctx.fillRect((bx + dx) * S, (by + dy) * S, w * S, h * S));
    }
    // uzak tepeler (parallaks)
    for (let k = 0; k < 2; k++) {
      ctx.fillStyle = k ? '#7CC98B' : '#A6DDB0';
      const oran = k ? 0.5 : 0.3;
      for (let i = -2; i < GW + 4; i++) {
        const wx = i + Math.floor(kamX * oran), h = 2 + Math.floor(hs(wx, k) * 3) + (k ? 0 : 1);
        ctx.fillRect((i - (kamX * oran) % 1) * S, (ZEMIN + (k ? 0.5 : -0.5) - h) * S, S + 1, h * S + S);
      }
    }
  }

  function oyuncuCiz() {
    const X = (O.x - kamX) * S, Y = O.y * S, w = O.w * S, h = O.h * S;
    const sal = Math.sin(O.adim * 3) * 0.35 * Math.min(1, Math.abs(O.vx) / 3);
    ctx.save(); ctx.translate(X + w / 2, Y); ctx.scale(O.yon, 1);
    const p = S / 10;
    // bacaklar
    [[-1, sal], [1, -sal]].forEach(([s, a]) => { ctx.save(); ctx.translate(s * w * 0.18, h * 0.66); ctx.rotate(a); ctx.fillStyle = '#3B4A9C'; ctx.fillRect(-w * 0.17, 0, w * 0.34, h * 0.34); ctx.fillStyle = '#2D2440'; ctx.fillRect(-w * 0.17, h * 0.28, w * 0.34, h * 0.06); ctx.restore(); });
    // gövde
    ctx.fillStyle = '#9B6FD0'; ctx.fillRect(-w * 0.38, h * 0.36, w * 0.76, h * 0.32);
    ctx.fillStyle = '#FFD84D'; ctx.fillRect(-w * 0.1, h * 0.42, w * 0.2, w * 0.2); // yaka rozeti
    // kollar
    ctx.save(); ctx.translate(-w * 0.38, h * 0.38); ctx.rotate(-sal); ctx.fillStyle = '#9B6FD0'; ctx.fillRect(-w * 0.18, 0, w * 0.18, h * 0.24); ctx.fillStyle = '#F2C29B'; ctx.fillRect(-w * 0.18, h * 0.2, w * 0.18, h * 0.07); ctx.restore();
    ctx.save(); ctx.translate(w * 0.38, h * 0.38); ctx.rotate(sal); ctx.fillStyle = '#9B6FD0'; ctx.fillRect(0, 0, w * 0.18, h * 0.24); ctx.fillStyle = '#F2C29B'; ctx.fillRect(0, h * 0.2, w * 0.18, h * 0.07); ctx.restore();
    // kafa
    ctx.fillStyle = '#F2C29B'; ctx.fillRect(-w * 0.42, 0, w * 0.84, h * 0.38);
    ctx.fillStyle = '#5A3A22'; ctx.fillRect(-w * 0.42, 0, w * 0.84, h * 0.1); ctx.fillRect(-w * 0.42, 0, w * 0.14, h * 0.22);
    ctx.fillStyle = '#fff'; ctx.fillRect(w * 0.06, h * 0.15, p * 1.6, p * 1.6); ctx.fillRect(w * 0.26, h * 0.15, p * 1.6, p * 1.6);
    ctx.fillStyle = '#2D2440'; ctx.fillRect(w * 0.1, h * 0.17, p, p * 1.2); ctx.fillRect(w * 0.3, h * 0.17, p, p * 1.2);
    ctx.fillStyle = '#C9785B'; ctx.fillRect(w * 0.12, h * 0.29, w * 0.22, p * 0.7);
    ctx.restore();
  }

  function ciz(t) {
    let hedef = O.x - GW * 0.35;
    const kp = dunya.kapilar.find(g => !g.acik && g.duvar.x > O.x); // kapı yakınsa tabela ve duvar ekrana sığsın
    if (kp && kp.duvar.x - O.x < GW + 2) hedef = Math.max(hedef, Math.min(kp.duvar.x + 1.4 - GW, O.x - 1.2));
    hedef = Math.max(0, Math.min(dunya.son - GW, hedef));
    kamX += (hedef - kamX) * (Math.abs(hedef - kamX) > GW ? 1 : 0.12);
    ctx.save();
    if (sallan) ctx.translate((Math.random() - 0.5) * 8, 0);
    arkaPlan(t);
    const g0 = Math.floor(kamX) - 1, g1 = Math.ceil(kamX + GW) + 1;
    // lav
    for (let x = g0; x <= g1; x++) {
      const X = (x - kamX) * S, dalga = Math.sin(t * 3 + x) * S * 0.06;
      ctx.fillStyle = '#FF7A1A'; ctx.fillRect(X, LAV * S + dalga, S + 1, tuval.height);
      ctx.fillStyle = '#FFB13B'; ctx.fillRect(X, LAV * S + dalga, S + 1, S * 0.18);
      if (hs(x, Math.floor(t * 2)) > 0.85) { ctx.fillStyle = '#FFE08A'; ctx.fillRect(X + S * 0.3, LAV * S + S * 0.35, S * 0.2, S * 0.2); }
    }
    // zemin blokları
    dunya.kat.forEach(k => {
      if (k.x + k.w < g0 || k.x > g1) return;
      for (let x = k.x; x < k.x + k.w; x++) for (let y = k.y; y < 12; y++) blokCiz(x, y, k.tur === 'tas' ? 'tas' : y === k.y ? 'cimust' : 'cim');
    });
    // hareketli platform
    dunya.hareketli.forEach(m => {
      const X = (m.x - kamX) * S, Y = m.y * S;
      ctx.fillStyle = '#C98A4B'; ctx.fillRect(X, Y, m.w * S, m.h * S);
      ctx.fillStyle = '#A66E36'; for (let i = 0; i < m.w; i += 0.5) ctx.fillRect(X + i * S, Y, 2, m.h * S);
      ctx.fillStyle = '#E3A968'; ctx.fillRect(X, Y, m.w * S, m.h * S * 0.2);
    });
    // kontrol bayrakları
    dunya.kontrol.forEach((c, i) => {
      if (i === 0) return;
      const X = (c.x - kamX) * S, Y = c.y * S, aktif = sonKontrol === c;
      ctx.fillStyle = '#6B6B76'; ctx.fillRect(X, Y - S * 2.2, S * 0.12, S * 2.2);
      ctx.fillStyle = aktif ? '#2E9E78' : '#B8B8C2'; ctx.fillRect(X + S * 0.12, Y - S * 2.2, S * 0.8, S * 0.5);
    });
    // kapılar ve cevap blokları
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    dunya.kapilar.forEach((g, gi) => {
      const d = g.duvar;
      if (!g.acik) for (let y = 0; y < ZEMIN; y++) {
        const X = (d.x - kamX) * S, Y = y * S;
        ctx.fillStyle = (y % 2) ? '#5E3D8F' : '#6E4BA3'; ctx.fillRect(X, Y, S, S);
        ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(X, Y + S - 3, S, 3); ctx.fillRect(X + ((y % 2) ? S / 2 : 0), Y, 3, S);
      }
      if (!g.acik) { ctx.font = `${S * 0.7}px sans-serif`; ctx.fillText('🔒', (d.x - kamX + 0.5) * S, (ZEMIN - 1.6) * S); }
      g.bloklar.forEach(b => {
        const X = (b.x - kamX) * S, Y = b.y * S, w = b.w * S, h = b.h * S;
        const renk = b.durum === 'dogru' ? ['#4CC38A', '#2E9E78'] : b.durum === 'yanlis' ? ['#F08A8A', '#C0392B'] : ['#FFD84D', '#D9A400'];
        ctx.fillStyle = renk[1]; ctx.fillRect(X, Y, w, h);
        ctx.fillStyle = renk[0]; ctx.fillRect(X + 3, Y + 3, w - 6, h - 9);
        ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(X + 3, Y + 3, w - 6, h * 0.12);
        const yz = b.durum === 'yanlis' ? '✕' : String(b.deger);
        let fs = S * 0.62; ctx.font = `800 ${fs}px "Baloo 2", sans-serif`; const mw = ctx.measureText(yz).width; if (mw > w - 10) fs *= (w - 10) / mw;
        ctx.fillStyle = '#2D2440'; ctx.font = `800 ${fs}px "Baloo 2", sans-serif`;
        ctx.fillText(yz, X + w / 2, Y + h / 2 + 2);
      });
      // soru tabelası: solda şekil, sağda soru
      if (!g.acik) {
        const bl = g.bloklar, orta = (bl[0].x + bl[bl.length - 1].x + bl[bl.length - 1].w) / 2;
        const satir = g.soru.metin.split('\n'), fs = S * 0.43;
        ctx.font = `800 ${fs}px "Baloo 2", sans-serif`;
        const yw = Math.max(...satir.map(t => ctx.measureText(t).width)), kb = S * 3.3, pw = kb + yw + S * 0.9, ph = S * 3.7;
        const px = Math.round(Math.min((orta - kamX) * S - pw / 2, (g.duvar.x - 0.25 - kamX) * S - pw)), py = Math.round(S * 1.25);
        ctx.fillStyle = '#7A4E2A'; ctx.fillRect((orta - kamX) * S - S * 0.08, py + ph, S * 0.16, 5.9 * S - py - ph);
        ctx.fillStyle = '#C98A4B'; ctx.fillRect(px, py, pw, ph);
        ctx.fillStyle = '#FFF6E6'; ctx.fillRect(px + 4, py + 4, pw - 8, ph - 8);
        sekilCiz(g.soru.sekil, px + S * 0.3, py + (ph - kb) / 2, kb);
        ctx.fillStyle = '#2D2440'; ctx.textAlign = 'left'; ctx.font = `800 ${fs}px "Baloo 2", sans-serif`;
        satir.forEach((t, i) => ctx.fillText(t, px + kb + S * 0.5, py + ph / 2 + (i - (satir.length - 1) / 2) * fs * 1.25));
        ctx.textAlign = 'center';
      }
    });
    // bitiş kapısı
    const BX = (dunya.bitis - kamX) * S;
    ctx.fillStyle = '#7B4FA8'; ctx.fillRect(BX - S * 0.2, (ZEMIN - 4) * S, S * 0.4, 4 * S); ctx.fillRect(BX + S * 2.2, (ZEMIN - 4) * S, S * 0.4, 4 * S); ctx.fillRect(BX - S * 0.2, (ZEMIN - 4.4) * S, S * 2.8, S * 0.5);
    ctx.fillStyle = `hsla(${(t * 80) % 360},90%,65%,.55)`; ctx.fillRect(BX + S * 0.2, (ZEMIN - 3.9) * S, S * 2, 3.9 * S);
    ctx.fillStyle = '#fff'; ctx.font = `800 ${S * 0.45}px "Baloo 2", sans-serif`; ctx.fillText('BİTİŞ', BX + S * 1.2, (ZEMIN - 4.15) * S);
    // parçacıklar ve oyuncu
    parcacik.forEach(p => { ctx.globalAlpha = Math.max(0, p.o); ctx.fillStyle = p.r; ctx.fillRect((p.x - kamX) * S, p.y * S, S * 0.22, S * 0.22); });
    ctx.globalAlpha = 1;
    oyuncuCiz();
    ctx.restore();
    // üst bilgi
    const pad = S * 0.3;
    ctx.fillStyle = 'rgba(45,36,64,.72)'; ctx.fillRect(pad, pad, S * 8.4, S * 0.9);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.font = `800 ${S * 0.46}px "Baloo 2", sans-serif`;
    ctx.fillText(`🔓 ${kapiNo}/${KAPI}   ⏱ ${Math.floor(sure + ceza)} sn   🔥 ${dusme}`, pad * 2, pad + S * 0.47);
    if (mesaj) {
      ctx.textAlign = 'center'; ctx.font = `800 ${S * 0.6}px "Baloo 2", sans-serif`;
      const mw = ctx.measureText(mesaj.yazi).width + S;
      ctx.globalAlpha = Math.min(1, mesaj.t * 2);
      ctx.fillStyle = '#fff'; ctx.fillRect(tuval.width / 2 - mw / 2, S * 10.5, mw, S * 1);
      ctx.fillStyle = mesaj.renk; ctx.fillText(mesaj.yazi, tuval.width / 2, S * 11.02);
      ctx.globalAlpha = 1;
    }
  }

  let son = 0;
  function dongu(ms) {
    const t = ms / 1000, dt = Math.min(0.033, son ? t - son : 0.016); son = t;
    if (durum === 'oyun') guncelle(dt);
    ciz(t);
    requestAnimationFrame(dongu);
  }

  // ---- Ekranlar ----
  function giris() {
    kaplama.hidden = false;
    kaplama.innerHTML = `<div class="pk-kart"><div class="pk-logo">🧱🏃‍♂️🔥</div><h2>Çokgen Parkuru</h2>
      <p>Lavın üstünden zıpla, <b>kontrol noktalarına</b> ulaş. Tabeladaki <b>çokgen sorusunu</b> çöz, kilitli duvarı açmak için <b>doğru cevap bloğuna alttan kafa at!</b></p>
      <ul><li>🔓 ${KAPI} kilitli kapı</li><li>✗ Yanlış blok: <b>+5 saniye</b></li><li>🔥 Lava düşersen: son kontrol noktası</li></ul>
      <button class="btn btn-yellow pk-basla">▶ Başla</button></div>`;
    kaplama.querySelector('.pk-basla').addEventListener('click', basla);
  }
  function basla() {
    dunyaKur(); Object.assign(O, { x: 2, y: ZEMIN - O.h, vx: 0, vy: 0, yon: 1 });
    sure = 0; ceza = 0; dusme = 0; kapiNo = 0; sonKontrol = { x: 2, y: ZEMIN }; parcacik = []; mesaj = { yazi: 'Hadi başla! ▶', renk: '#7B4FA8', t: 1.5 };
    kaplama.hidden = true; durum = 'oyun'; tuval.focus?.();
  }
  function bitir() {
    durum = 'bitti'; tus = { sol: false, sag: false, zipla: false };
    const toplam = Math.floor(sure + ceza), yildiz = toplam < 90 && dusme <= 2 ? 3 : toplam < 150 ? 2 : 1;
    ses('tebrik'); try { confetti(); } catch (e) {}
    kaplama.hidden = false;
    kaplama.innerHTML = `<div class="pk-kart"><div class="g-stars">${[1, 2, 3].map(k => `<span class="${k <= yildiz ? 'on' : ''}">★</span>`).join('')}</div>
      <h2>Parkur tamam! 🏁</h2><p>Süre: <b>${toplam} sn</b> (cezalar dahil) · Lava düşme: <b>${dusme}</b></p>
      <div class="btns"><button class="btn btn-yellow pk-basla">↻ Yeni parkur</button><a class="btn btn-lilac" href="oyun-adasi.html">🏝️ Oyun Adası</a></div></div>`;
    kaplama.querySelector('.pk-basla').addEventListener('click', basla);
  }

  dunyaKur(); boyutla(); giris(); requestAnimationFrame(dongu);
})();
