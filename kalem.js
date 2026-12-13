/* Hipotenüs · Kalem: soru kutusunun üstüne çizim yapma.
   Kullanım: Kalem.ekle(kutuElemani)  (kutu position:relative olmalı)
   ✏️ düğmesi kalemi açar/kapatır; açıkken 🧽 ile çizimler silinir.
   Kalem kapalıyken çizimler görünür kalır, dokunuşlar alttaki şekle geçer. */
(function () {
  'use strict';
  function ekle(kutu) {
    if (!kutu || kutu.querySelector('.kl-tuval')) return;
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
