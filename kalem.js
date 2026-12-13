/* Hipotenüs · Kalem: soru kutusunun üstüne çizim yapma.
   Kullanım: Kalem.ekle(kutuElemani)  (kutu position:relative olmalı)
   ✏️ düğmesi kalemi açar/kapatır; açıkken 🧽 ile çizimler silinir.
   Kalem kapalıyken çizimler görünür kalır, dokunuşlar alttaki şekle geçer. */
(function () {
  'use strict';
  const CSS = '.kl-tuval{position:absolute!important;left:0;top:0;width:100%!important;height:100%!important;border-radius:inherit;pointer-events:none;z-index:2;background:transparent;-webkit-user-select:none;user-select:none}' +
    '.kl-acik .kl-tuval{pointer-events:auto;touch-action:none;cursor:crosshair}' +
    '.kl-acik,.kl-acik *{-webkit-user-select:none;user-select:none}' +
    '.kl-arac{position:absolute;top:8px;right:8px;z-index:3;display:flex;gap:6px}' +
    '.kl-btn{width:42px;height:42px;border-radius:12px;border:2px solid #C8A2E8;background:#fff;font-size:1.25rem;display:grid;place-items:center;cursor:pointer;box-shadow:0 3px 0 #E9DDF7;padding:0;-webkit-user-select:none;user-select:none}' +
    '.kl-btn[aria-pressed="true"]{background:#FFD84D;border-color:#E5B800;box-shadow:0 3px 0 #E5B800}' +
    '.kl-acik{outline:3px dashed #FFD84D;outline-offset:-3px}' +
    '@media (max-width:640px){.kl-btn{width:36px;height:36px;font-size:1.05rem}.kl-arac{top:6px;right:6px}}';
  function stilEkle() {
    if (document.getElementById('kl-stil')) return;
    const st = document.createElement('style'); st.id = 'kl-stil'; st.textContent = CSS; document.head.appendChild(st);
  }
  function ekle(kutu) {
    if (!kutu || kutu.querySelector('.kl-tuval')) return;
    stilEkle();
    if (getComputedStyle(kutu).position === 'static') kutu.style.position = 'relative';
    const tuval = document.createElement('canvas');
    tuval.className = 'kl-tuval';
    const arac = document.createElement('div');
    arac.className = 'kl-arac';
    arac.innerHTML = '<button type="button" class="kl-btn kl-kalem" aria-pressed="false" title="Kalem" aria-label="Kalem">✏️</button>' +
      '<button type="button" class="kl-btn kl-sil" title="Çizimleri sil" aria-label="Çizimleri sil" hidden>🧽</button>';
    kutu.append(tuval, arac);
    const ctx = tuval.getContext('2d');
    const kalemBtn = arac.querySelector('.kl-kalem'), silBtn = arac.querySelector('.kl-sil');
    let acik = false, ciziyor = false, son = null;

    function boyutla() {
      const r = kutu.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (tuval.width === w && tuval.height === h) return;
      if (!w || !h || w * h > 12e6) return; // aşırı büyük tuval tarayıcıyı çökertmesin
      // Boyut değişince eski çizimi koru
      const eski = tuval.width && tuval.height ? ctx.getImageData(0, 0, tuval.width, tuval.height) : null;
      tuval.width = w; tuval.height = h;
      if (eski) ctx.putImageData(eski, 0, 0);
    }
    boyutla();
    if (window.ResizeObserver) new ResizeObserver(boyutla).observe(kutu);

    const nokta = e => { const r = tuval.getBoundingClientRect(), dpr = tuval.width / r.width; return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr, dpr }; };
    function ayarla(dpr) { ctx.strokeStyle = '#E5484D'; ctx.lineWidth = 3.5 * dpr; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; }

    tuval.addEventListener('pointerdown', e => {
      if (!acik) return;
      e.preventDefault();
      ciziyor = true; son = nokta(e); ayarla(son.dpr);
      tuval.setPointerCapture(e.pointerId);
      ctx.beginPath(); ctx.arc(son.x, son.y, ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fillStyle = ctx.strokeStyle; ctx.fill();
    });
    tuval.addEventListener('pointermove', e => {
      if (!ciziyor) return;
      const p = nokta(e);
      ctx.beginPath(); ctx.moveTo(son.x, son.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      son = p;
    });
    const bitir = () => { ciziyor = false; son = null; };
    tuval.addEventListener('pointerup', bitir);
    tuval.addEventListener('pointercancel', bitir);

    kalemBtn.addEventListener('click', () => {
      acik = !acik;
      kalemBtn.setAttribute('aria-pressed', String(acik));
      kutu.classList.toggle('kl-acik', acik);
      silBtn.hidden = !acik;
    });
    silBtn.addEventListener('click', () => ctx.clearRect(0, 0, tuval.width, tuval.height));
  }
  window.Kalem = { ekle };
})();
