/* ================= Oyun Adası haritası: uçuşan baloncuklar =================
   Giriş ekranıyla aynı dünya: koyu kırmızıdan pembeye, pembeden maviye geçen gökyüzü ve aşağıdan yükselen baloncuklar.
   Renk dağılımı (adalar öne çıksın diye baloncuklar biraz şeffaf ve küçük):
     pembe tonları ~%40 · mavi tonları ~%32 · koyu kırmızı ~%18 · sitenin lila/nane/sarısı ~%10
   Boş yere dokununca baloncuk patlar; adaya dokununca ada açılır (ada düğmeleri baloncukların üstündedir).
   Harita ekranda değilken çizilmez, sekme arka plandayken döngü durur (pil dostu). */
(() => {
  const kap = document.querySelector('.oa-deniz');
  if (!kap) return;
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TONLAR = [
    [0.40, ['#FF4F93', '#FF8DC0', '#FFB3D6', '#E0347A']],
    [0.32, ['#2F86FF', '#5FB4FF', '#1E5BD8', '#8EC9FF']],
    [0.18, ['#9E1036', '#7A0C2E', '#C2185B']],
    [0.10, ['#6E58BD', '#8FDDC6', '#FFD453']],
  ];
  const SEMBOL = ['+', '−', '×', '÷', '=', 'π', '√', '½', '?', '%'];
  const rastgele = (a, b) => a + Math.random() * (b - a);
  const sec = d => d[Math.floor(Math.random() * d.length)];
  function renk() { let k = Math.random(); for (const [p, d] of TONLAR) { if ((k -= p) < 0) return sec(d); } return sec(TONLAR[0][1]); }

  const tuval = document.createElement('canvas');
  tuval.className = 'oa-baloncuk'; tuval.setAttribute('aria-hidden', 'true');
  const yol = kap.querySelector('.oa-yol');
  if (yol) yol.after(tuval); else kap.prepend(tuval);
  const c = tuval.getContext('2d');
  let G = 0, Y = 0;
  // Adaların süzülme animasyonu yüksekliği birkaç piksel oynatabilir; tuvali her seferinde sıfırlamamak için
  // yüksekliği 120 px'lik adımlara yuvarla ve yalnızca gerçekten değişince yeniden boyutlandır.
  function boyut() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const yG = kap.clientWidth, yY = Math.ceil(kap.clientHeight / 120) * 120;
    if (yG === G && yY === Y) return false;
    G = yG; Y = yY;
    tuval.width = G * dpr; tuval.height = Y * dpr; tuval.style.width = G + 'px'; tuval.style.height = Y + 'px';
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return true;
  }

  function baloncuk(ilk) {
    const r = rastgele(11, Math.min(36, Math.max(24, G / 24)));
    return {
      r, x: rastgele(r, Math.max(r + 1, G - r)), y: ilk ? rastgele(0, Y) : Y + r + rastgele(0, 60),
      hiz: rastgele(14, 38) * (azHareket ? 0.3 : 1) * (30 / (r + 14)) * 1.3,
      faz: rastgele(0, 6.28), salinim: rastgele(6, 20), frek: rastgele(0.3, 0.9),
      renk: renk(), sembol: Math.random() < 0.25 ? sec(SEMBOL) : '', don: rastgele(-0.3, 0.3), aci: 0,
    };
  }
  let B = [];
  const parca = [];
  function doldur() {
    const say = azHareket ? 8 : Math.round(Math.min(40, Math.max(12, (G * Y) / 15000)));
    while (B.length < say) B.push(baloncuk(true));
    B.length = say;
  }

  function ciz(b, t) {
    const x = b.x + Math.sin(t * b.frek + b.faz) * b.salinim, y = b.y, r = b.r;
    b.gx = x;
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,.8)');
    g.addColorStop(0.3, b.renk + 'B0');
    g.addColorStop(0.85, b.renk + '90');
    g.addColorStop(1, b.renk + '40');
    c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = g; c.fill();
    c.lineWidth = Math.max(1.2, r * 0.06); c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke();
    c.beginPath(); c.ellipse(x - r * 0.38, y - r * 0.42, r * 0.27, r * 0.14, -0.6, 0, 6.2832); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill();
    if (b.sembol && r > 14) {
      c.save(); c.translate(x, y + r * 0.05); c.rotate(b.aci);
      c.font = `800 ${Math.round(r * 0.9)}px "Baloo 2", system-ui, sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,255,255,.92)';
      c.fillText(b.sembol, 0, 0); c.restore();
    }
  }

  // Patlama sesi: sitenin ses ayarına uyar (sessizde çalmaz)
  let ses = null;
  function pat(r) {
    try {
      if ((typeof store !== 'undefined' && store.get('hip_ses', 'hepsi')) === 'sessiz') return;
      if (!ses) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ses = new AC(); }
      if (ses.state === 'suspended') ses.resume();
      const t = ses.currentTime, o = ses.createOscillator(), g = ses.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(440 * Math.pow(2, (86 - Math.min(14, r / 3) - 69) / 12), t);
      o.frequency.exponentialRampToValueAtTime(220, t + 0.12);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      o.connect(g); g.connect(ses.destination); o.start(t); o.stop(t + 0.2);
    } catch (e) {}
  }
  function patlat(b) {
    const x = b.gx ?? b.x;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832 + rastgele(-0.2, 0.2), v = rastgele(70, 200);
      parca.push({ x: x + Math.cos(a) * b.r * 0.6, y: b.y + Math.sin(a) * b.r * 0.6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, o: 1, r: rastgele(1.5, 4), renk: i % 3 ? b.renk : '#fff' });
    }
    pat(b.r);
    Object.assign(b, baloncuk(false));
  }
  kap.addEventListener('pointerdown', e => {
    if (e.target.closest('.oa-ada, button, a')) return;
    const k = kap.getBoundingClientRect(), px = e.clientX - k.left, py = e.clientY - k.top;
    for (let i = B.length - 1; i >= 0; i--) {
      const b = B[i], dx = px - (b.gx ?? b.x), dy = py - b.y;
      if (dx * dx + dy * dy <= (b.r + 10) * (b.r + 10)) { patlat(b); break; }
    }
  });

  let once = performance.now(), dongude = false;
  function kare(simdi) {
    if (document.hidden) { dongude = false; return; }
    const dt = Math.min(0.05, (simdi - once) / 1000); once = simdi;
    const k = kap.getBoundingClientRect();
    if (k.bottom < 0 || k.top > innerHeight) { requestAnimationFrame(kare); return; } // harita ekranda değil: çizme
    const t = simdi / 1000;
    c.clearRect(0, 0, G, Y);
    for (const b of B) {
      b.y -= b.hiz * dt; b.aci += b.don * dt;
      if (b.y < -b.r - 10) Object.assign(b, baloncuk(false));
      ciz(b, t);
    }
    for (let i = parca.length - 1; i >= 0; i--) {
      const p = parca[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 380 * dt; p.o -= dt * 1.9;
      if (p.o <= 0) { parca.splice(i, 1); continue; }
      c.globalAlpha = p.o; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.2832); c.fillStyle = p.renk; c.fill(); c.globalAlpha = 1;
    }
    requestAnimationFrame(kare);
  }
  function basla() { if (dongude || document.hidden) return; dongude = true; once = performance.now(); requestAnimationFrame(kare); }

  boyut(); doldur();
  new ResizeObserver(() => { if (!boyut()) return; doldur(); for (const b of B) { b.x = rastgele(b.r, Math.max(b.r + 1, G - b.r)); b.y = rastgele(0, Y); } }).observe(kap);
  document.addEventListener('visibilitychange', basla);
  basla();
})();
