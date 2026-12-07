/* ================= Oyun Adası giriş ekranı =================
   Uçuşan baloncuklar (koyu kırmızı, pembe, mavi; araya az miktarda sitenin lila/nane/sarı renkleri),
   dokununca patlayan baloncuklar, dönen merak cümleleri ve "Maceraya Başla" düğmesi.
   Müzik: Web Audio ile burada üretilen özgün, neşeli bir döngü (ses dosyası yok, telif yok).
   Tarayıcılar sesi ancak bir dokunuştan sonra başlatır: ilk dokunuşta müzik açılır.
   Oturumda bir kez gösterilir; oyundan adaya geri dönüşte (?ada=) gösterilmez. */
(() => {
  const ANAHTAR = 'hp-ada-giris';
  const q = new URLSearchParams(location.search);
  try { if (!q.has('giris') && (sessionStorage.getItem(ANAHTAR) || q.has('ada'))) return; sessionStorage.setItem(ANAHTAR, '1'); } catch (e) {}

  const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sesTercihi = (() => { try { return (typeof store !== 'undefined' && store.get('hip_ses', 'hepsi')) || 'hepsi'; } catch (e) { return 'hepsi'; } })();
  let muzikIstegi = sesTercihi === 'hepsi', efektIstegi = sesTercihi !== 'sessiz';

  // ---------- Renkler ----------
  const ANA_RENK = ['#9E1036', '#C2185B', '#7A0C2E', '#FF4F93', '#FF8DC0', '#FFB3D6', '#1E5BD8', '#2F86FF', '#5FB4FF', '#0F3D91'];
  const SERPISTIR = ['#6E58BD', '#8FDDC6', '#FFD453']; // sitenin renkleri: çok az
  const SEMBOL = ['+', '−', '×', '÷', '=', 'π', '√', '%', '½', '?', '∞', '△', '7', '3', '0', '−5', 'x', '²'];

  // ---------- Ekran ----------
  const kok = document.createElement('div');
  kok.className = 'ag'; kok.setAttribute('role', 'dialog'); kok.setAttribute('aria-modal', 'true'); kok.setAttribute('aria-label', 'Oyun Adası giriş ekranı');
  const harfler = [...'Oyun Adası'].map((h, i) => h === ' ' ? '<span class="ag-bosluk"> </span>' : `<span class="ag-harf${i === 5 ? ' sari' : ''}" style="--i:${i}">${h}</span>`).join('');
  kok.innerHTML = `
    <div class="ag-leke l1"></div><div class="ag-leke l2"></div><div class="ag-leke l3"></div>
    <canvas class="ag-tuval" aria-hidden="true"></canvas>
    <div class="ag-ust">
      <button type="button" class="ag-ses" aria-label="Müziği aç/kapat">${muzikIstegi ? '🔊' : '🔇'}</button>
      <span class="ag-sayac" aria-live="polite" hidden></span>
      <button type="button" class="ag-gec">Geç ›</button>
    </div>
    <div class="ag-orta">
      <div class="ag-ada" aria-hidden="true">🏝️</div>
      <h2 class="ag-baslik">${harfler}</h2>
      <p class="ag-merak"><span>Gizli adalar seni bekliyor…</span></p>
      <button type="button" class="ag-basla"><span>▶ Maceraya Başla!</span></button>
      <p class="ag-ipucu">👆 Baloncuklara dokun, patlat!</p>
    </div>`;
  document.body.appendChild(kok);
  document.documentElement.classList.add('ag-acik');

  const tuval = kok.querySelector('.ag-tuval'), c = tuval.getContext('2d');
  let G = 0, Y = 0, dpr = 1;
  function boyut() {
    dpr = Math.min(2, devicePixelRatio || 1); G = innerWidth; Y = innerHeight;
    tuval.width = G * dpr; tuval.height = Y * dpr; tuval.style.width = G + 'px'; tuval.style.height = Y + 'px';
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  boyut(); addEventListener('resize', boyut);

  // ---------- Baloncuklar ----------
  const rastgele = (a, b) => a + Math.random() * (b - a);
  const sec = d => d[Math.floor(Math.random() * d.length)];
  function baloncuk(ilk) {
    const r = rastgele(14, Math.min(54, G / 9));
    return {
      r, x: rastgele(r, G - r), y: ilk ? rastgele(0, Y) : Y + r + rastgele(0, 80),
      hiz: rastgele(18, 55) * (azHareket ? 0.3 : 1) * (40 / (r + 20)) * 1.4,
      faz: rastgele(0, 6.28), salinim: rastgele(8, 26), frek: rastgele(0.4, 1.1),
      renk: Math.random() < 0.13 ? sec(SERPISTIR) : sec(ANA_RENK),
      sembol: Math.random() < 0.45 ? sec(SEMBOL) : '', don: rastgele(-0.4, 0.4), aci: 0,
    };
  }
  const say = azHareket ? 14 : Math.round(Math.min(46, Math.max(18, (G * Y) / 22000)));
  const B = Array.from({ length: say }, () => baloncuk(true));
  const parca = [];
  let cikiyor = false, patlayan = 0;

  function ciz(b, t) {
    const x = b.x + Math.sin(t * b.frek + b.faz) * b.salinim, y = b.y, r = b.r;
    b.gx = x;
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,.85)');
    g.addColorStop(0.25, b.renk + 'CC');
    g.addColorStop(0.85, b.renk + 'B0');
    g.addColorStop(1, b.renk + '55');
    c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = g; c.fill();
    c.lineWidth = Math.max(1.5, r * 0.06); c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
    c.beginPath(); c.ellipse(x - r * 0.38, y - r * 0.42, r * 0.28, r * 0.15, -0.6, 0, 6.2832); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill();
    if (b.sembol) {
      c.save(); c.translate(x, y + r * 0.05); c.rotate(b.aci);
      c.font = `800 ${Math.round(r * (b.sembol.length > 1 ? 0.72 : 0.95))}px "Baloo 2", system-ui, sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = 'rgba(255,255,255,.95)'; c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 4;
      c.fillText(b.sembol, 0, 0); c.restore();
    }
  }
  function patlat(b) {
    const x = b.gx ?? b.x;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.2832 + rastgele(-0.2, 0.2), v = rastgele(90, 260);
      parca.push({ x: x + Math.cos(a) * b.r * 0.6, y: b.y + Math.sin(a) * b.r * 0.6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, o: 1, r: rastgele(2, 5), renk: i % 3 ? b.renk : '#ffffff' });
    }
    if (b.sembol) parca.push({ yazi: b.sembol, x, y: b.y, vx: 0, vy: -70, o: 1, r: b.r });
    Muzik.pat(b.r);
    patlayan++;
    const s = kok.querySelector('.ag-sayac'); s.hidden = false;
    s.textContent = `🫧 ${patlayan} baloncuk`;
    s.classList.remove('zipla'); void s.offsetWidth; s.classList.add('zipla');
    if (patlayan === 5) merakYaz('Harika! Adalarda daha çok sürpriz var 🎁');
    Object.assign(b, baloncuk(false));
  }

  let once = performance.now(), calisiyor = true;
  function kare(simdi) {
    if (!calisiyor) return;
    const dt = Math.min(0.05, (simdi - once) / 1000); once = simdi;
    const t = simdi / 1000;
    c.clearRect(0, 0, G, Y);
    for (const b of B) {
      b.y -= b.hiz * dt * (cikiyor ? 9 : 1); b.aci += b.don * dt;
      if (b.y < -b.r - 10) Object.assign(b, baloncuk(false));
      ciz(b, t);
    }
    for (let i = parca.length - 1; i >= 0; i--) {
      const p = parca[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.yazi ? 0 : 420) * dt; p.o -= dt * (p.yazi ? 1.1 : 1.8);
      if (p.o <= 0) { parca.splice(i, 1); continue; }
      c.globalAlpha = Math.max(0, p.o);
      if (p.yazi) { c.font = `800 ${Math.round(p.r)}px "Baloo 2", system-ui`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(p.yazi, p.x, p.y); }
      else { c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.2832); c.fillStyle = p.renk; c.fill(); }
      c.globalAlpha = 1;
    }
    requestAnimationFrame(kare);
  }
  requestAnimationFrame(kare);

  tuval.addEventListener('pointerdown', e => {
    Muzik.uyan();
    for (let i = B.length - 1; i >= 0; i--) {
      const b = B[i], dx = e.clientX - (b.gx ?? b.x), dy = e.clientY - b.y;
      if (dx * dx + dy * dy <= (b.r + 8) * (b.r + 8)) { patlat(b); break; }
    }
  });

  // ---------- Merak cümleleri ----------
  const CUMLELER = ['Gizli adalar seni bekliyor…', 'Her oyunda yeni bir sır var 🔍', 'Yıldızları topla, serini büyüt 🔥', 'Bugün hangi adayı keşfedeceksin?', 'Sayılar, kesirler, açılar… hepsi oyun! 🎲', 'Arkadaşını düelloya çağırmaya hazır mısın? ⚔️'];
  let ci = 0;
  function merakYaz(m) {
    const p = kok.querySelector('.ag-merak');
    p.innerHTML = `<span>${m}</span>`;
  }
  const merakZaman = setInterval(() => { ci = (ci + 1) % CUMLELER.length; merakYaz(CUMLELER[ci]); }, 2600);

  // ---------- Müzik (özgün döngü) ----------
  const Muzik = (() => {
    let ctx = null, ana = null, muzikK = null, efektK = null, zaman = null, adim = 0, sonraki = 0, tur = 0;
    const TEMPO = 116, ADIM = 60 / TEMPO / 2; // sekizlik nota
    const hz = n => 440 * Math.pow(2, (n - 69) / 12);
    // C – Am – F – G ; her ölçü 8 sekizlik
    const AKOR = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
    const BAS = [36, 33, 29, 31];
    const _ = null;
    const MELODI = [
      [76, _, 79, _, 84, _, 79, 76], [76, _, 72, _, 74, 76, _, _], [77, _, 81, _, 84, _, 81, 77], [79, _, 74, _, 71, 74, 79, _],
      [76, 79, 84, _, 83, _, 79, _], [76, _, 72, 74, 76, _, 72, _], [77, 81, 84, _, 86, _, 84, 81], [79, 81, 83, _, 84, _, _, _],
    ];
    function kur() {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ctx = new AC();
      ana = ctx.createGain(); ana.gain.value = 0.8; ana.connect(ctx.destination);
      muzikK = ctx.createGain(); muzikK.gain.value = 0; muzikK.connect(ana);
      efektK = ctx.createGain(); efektK.gain.value = 0.9; efektK.connect(ana);
      return true;
    }
    function nota(f, bas, sure, tip, ses, hedef, suzgec, kayma) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tip; o.frequency.setValueAtTime(f, bas);
      if (kayma) o.frequency.exponentialRampToValueAtTime(f * kayma, bas + sure);
      g.gain.setValueAtTime(0.0001, bas); g.gain.exponentialRampToValueAtTime(ses, bas + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, bas + sure);
      let son = g;
      if (suzgec) { const s = ctx.createBiquadFilter(); s.type = 'lowpass'; s.frequency.value = suzgec; g.connect(s); son = s; }
      o.connect(g); son.connect(hedef); o.start(bas); o.stop(bas + sure + 0.05);
    }
    function gurultu(bas, sure, ses, yuksek) {
      const n = Math.floor(ctx.sampleRate * sure), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = buf; f.type = 'highpass'; f.frequency.value = yuksek; g.gain.value = ses;
      s.connect(f); f.connect(g); g.connect(muzikK); s.start(bas);
    }
    function vurus(i, t) {
      const olcu = Math.floor(i / 8) % 4, a = i % 8, cumle = Math.floor(i / 32) % 2;
      // davul: kalın vuruş 1 ve 3'te, el çırpma 2 ve 4'te, zil her ara sekizlikte
      if (a === 0 || a === 4) nota(150, t, 0.22, 'sine', 0.55, muzikK, 0, 0.3);
      if (a === 2 || a === 6) gurultu(t, 0.12, 0.18, 1400);
      if (a % 2 === 1) gurultu(t, 0.04, 0.07, 7000);
      // zıplayan bas
      const b = BAS[olcu];
      if (a === 0 || a === 3 || a === 4 || a === 6) nota(hz(b + (a === 3 ? 12 : 0)), t, ADIM * 1.6, 'triangle', 0.32, muzikK, 900);
      // baloncuk arpeji: akor seslerinden yukarıda
      if (a % 2 === 1) nota(hz(AKOR[olcu][(a >> 1) % 3] + 24), t, 0.16, 'sine', 0.06, muzikK, 0, 1.06);
      // melodi (marimba benzeri tını)
      const m = MELODI[cumle * 4 + olcu][a];
      if (m) { nota(hz(m), t, 0.32, 'triangle', 0.16, muzikK, 3200); nota(hz(m + 12), t, 0.12, 'sine', 0.05, muzikK); }
      // ara ara "blup"
      if (a === 7 && olcu === 3) nota(hz(72), t, 0.18, 'sine', 0.08, muzikK, 0, 2);
    }
    function dongu() {
      while (sonraki < ctx.currentTime + 0.15) { vurus(adim, sonraki); adim++; sonraki += ADIM; }
    }
    function muzikBaslat() {
      if (!ctx || zaman) return;
      sonraki = ctx.currentTime + 0.08; adim = 0;
      muzikK.gain.cancelScheduledValues(ctx.currentTime);
      muzikK.gain.setValueAtTime(0.0001, ctx.currentTime); muzikK.gain.exponentialRampToValueAtTime(0.55, ctx.currentTime + 1.2);
      zaman = setInterval(dongu, 40); dongu();
    }
    function muzikDurdur(sure = 0.4) {
      if (!ctx || !zaman) return;
      const z = zaman; zaman = null;
      muzikK.gain.cancelScheduledValues(ctx.currentTime);
      muzikK.gain.setValueAtTime(Math.max(0.0001, muzikK.gain.value), ctx.currentTime);
      muzikK.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + sure);
      setTimeout(() => clearInterval(z), sure * 1000 + 100);
    }
    return {
      uyan() {
        if (!kur()) return;
        if (ctx.state === 'suspended') ctx.resume();
        if (muzikIstegi) muzikBaslat();
        kok.querySelector('.ag-ipucu').textContent = '👆 Baloncuklara dokun, patlat!';
      },
      pat(r) { if (!ctx || !efektIstegi) return; const t = ctx.currentTime; nota(hz(84 - Math.min(14, r / 4)), t, 0.14, 'sine', 0.3, efektK, 0, 0.45); nota(hz(96), t + 0.02, 0.06, 'triangle', 0.08, efektK); },
      hazir() { if (kur() && ctx.state === 'suspended') ctx.resume(); },
      ac() { muzikIstegi = true; this.uyan(); },
      kapat() { muzikIstegi = false; muzikDurdur(); },
      final() {
        if (!ctx) return;
        const t = ctx.currentTime;
        if (efektIstegi) [72, 76, 79, 84, 88].forEach((n, i) => nota(hz(n), t + i * 0.07, 0.5, 'triangle', 0.14, efektK, 4000));
        muzikDurdur(1.4);
      },
    };
  })();

  // ---------- Düğmeler ----------
  const sesD = kok.querySelector('.ag-ses');
  sesD.addEventListener('click', () => {
    if (muzikIstegi) { Muzik.kapat(); sesD.textContent = '🔇'; } else { efektIstegi = true; Muzik.ac(); sesD.textContent = '🔊'; }
  });
  kok.querySelector('.ag-orta').addEventListener('pointerdown', e => { if (!e.target.closest('.ag-basla')) Muzik.uyan(); });
  if (muzikIstegi) kok.querySelector('.ag-ipucu').textContent = '👆 Dokun: müzik başlasın, baloncukları patlat!';

  function bitir(hizli) {
    if (cikiyor) return; cikiyor = true;
    clearInterval(merakZaman);
    Muzik.final();
    kok.classList.add('cikis');
    document.documentElement.classList.remove('ag-acik');
    setTimeout(() => { calisiyor = false; kok.remove(); removeEventListener('resize', boyut); removeEventListener('keydown', tus); }, hizli ? 350 : 900);
  }
  const tus = e => { if (e.key === 'Escape') bitir(true); else if (e.key === 'Enter' && document.activeElement === document.body) bitir(); };
  addEventListener('keydown', tus);
  kok.querySelector('.ag-basla').addEventListener('click', () => { Muzik.hazir(); bitir(); });
  kok.querySelector('.ag-gec').addEventListener('click', () => bitir(true));
  setTimeout(() => { try { kok.querySelector('.ag-basla').focus({ preventScroll: true }); } catch (e) {} }, 400);
})();
