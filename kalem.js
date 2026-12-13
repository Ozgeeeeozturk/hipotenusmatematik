/* Hipotenüs · Kalem: soru kutusunun üstüne çizim yapma.
   Kullanım: Kalem.ekle(kutuElemani)
   Kutunun soluna dikey bir araç çubuğu eklenir: ✏️ kalem aç/kapat; kalem açıkken
   renkler (kırmızı, mavi, yeşil, siyah) ve 🧽 silgi görünür.
   Kalem kapalıyken çizimler görünür kalır, dokunuşlar alttaki şekle geçer. */
(function () {
  'use strict';
  const RENKLER = [['#E5484D', 'Kırmızı'], ['#2F6FDB', 'Mavi'], ['#2E9E78', 'Yeşil'], ['#2D2440', 'Siyah']];
  const CSS = '.kl-sar{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px;align-items:stretch;width:100%}.kl-arac{align-self:start}' +
    '.kl-tuval{position:absolute!important;left:0;top:0;width:100%!important;height:100%!important;border-radius:inherit;pointer-events:none;z-index:2;background:transparent;-webkit-user-select:none;user-select:none}' +
    '.kl-acik .kl-tuval{pointer-events:auto;touch-action:none;cursor:crosshair}' +
    '.kl-acik,.kl-acik *{-webkit-user-select:none;user-select:none}' +
    '.kl-acik{outline:3px dashed #FFD84D;outline-offset:-3px}' +
    '.kl-arac{position:sticky!important;top:84px;display:flex!important;flex-direction:column;align-items:center;gap:8px;padding:6px;border-radius:16px;background:#fff;border:2px solid #E9DDF7;-webkit-user-select:none;user-select:none}' +
    '.kl-btn{width:42px;height:42px;border-radius:12px;border:2px solid #C8A2E8;background:#fff;font-size:1.25rem;display:grid;place-items:center;cursor:pointer;box-shadow:0 3px 0 #E9DDF7;padding:0}' +
    '.kl-btn[aria-pressed="true"]{background:#FFD84D;border-color:#E5B800;box-shadow:0 3px 0 #E5B800}' +
    '.kl-renk{width:30px;height:30px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #E9DDF7;cursor:pointer;padding:0}' +
    '.kl-renk[aria-pressed="true"]{box-shadow:0 0 0 3px #2D2440;transform:scale(1.08)}' +
    '.kl-arac [hidden]{display:none!important}' +
    '@media (max-width:640px){.kl-sar{gap:6px}.kl-arac{padding:4px;gap:6px;border-radius:12px;top:72px}.kl-btn{width:34px;height:34px;font-size:1rem}.kl-renk{width:24px;height:24px}}';
  function stilEkle() {
    if (document.getElementById('kl-stil')) return;
    const st = document.createElement('style'); st.id = 'kl-stil'; st.textContent = CSS; document.head.appendChild(st);
  }
  let sonRenk = RENKLER[0][0]; // sorudan soruya seçili renk korunur

  function ekle(kutu) {
    if (!kutu || !kutu.parentNode || kutu.querySelector('.kl-tuval')) return;
    stilEkle();
    if (getComputedStyle(kutu).position === 'static') kutu.style.position = 'relative';
    // Kutuyu sarmala: solda araç çubuğu, sağda soru kutusu
    const sar = document.createElement('div');
    sar.className = 'kl-sar';
    kutu.parentNode.insertBefore(sar, kutu);
    const arac = document.createElement('div');
    arac.className = 'kl-arac';
    arac.setAttribute('role', 'toolbar');
    arac.setAttribute('aria-label', 'Kalem araçları');
    arac.innerHTML = '<button type="button" class="kl-btn kl-kalem" aria-pressed="false" title="Kalem" aria-label="Kalem">✏️</button>' +
      RENKLER.map(([r, ad]) => `<button type="button" class="kl-renk" data-renk="${r}" style="background:${r}" title="${ad}" aria-label="${ad} kalem" aria-pressed="${r === sonRenk}" hidden></button>`).join('') +
      '<button type="button" class="kl-btn kl-sil" title="Çizimleri sil" aria-label="Çizimleri sil" hidden>🧽</button>';
    sar.append(arac, kutu);
    const tuval = document.createElement('canvas');
    tuval.className = 'kl-tuval';
    kutu.append(tuval);
    const ctx = tuval.getContext('2d');
    const kalemBtn = arac.querySelector('.kl-kalem'), silBtn = arac.querySelector('.kl-sil'), renkBtn = [...arac.querySelectorAll('.kl-renk')];
    let acik = false, ciziyor = false, son = null;

    function boyutla() {
      const r = kutu.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (tuval.width === w && tuval.height === h) return;
      if (!w || !h || w * h > 12e6) return; // aşırı büyük tuval tarayıcıyı çökertmesin
      // Boyut değişince eski çizimi koru
      let kopya = null;
      if (tuval.width && tuval.height) { kopya = document.createElement('canvas'); kopya.width = tuval.width; kopya.height = tuval.height; kopya.getContext('2d').drawImage(tuval, 0, 0); }
      tuval.width = w; tuval.height = h;
      if (kopya) ctx.drawImage(kopya, 0, 0, w, h); // çizimi yeni boyuta orantılı taşı
    }
    boyutla();
    if (window.ResizeObserver) new ResizeObserver(boyutla).observe(kutu);

    const nokta = e => { const r = tuval.getBoundingClientRect(), dpr = tuval.width / r.width; return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr, dpr }; };
    function ayarla(dpr) { ctx.strokeStyle = sonRenk; ctx.fillStyle = sonRenk; ctx.lineWidth = 3.5 * dpr; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; }

    tuval.addEventListener('pointerdown', e => {
      if (!acik) return;
      e.preventDefault();
      ciziyor = true; son = nokta(e); ayarla(son.dpr);
      tuval.setPointerCapture(e.pointerId);
      ctx.beginPath(); ctx.arc(son.x, son.y, ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill();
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
      renkBtn.forEach(b => { b.hidden = !acik; });
    });
    renkBtn.forEach(b => b.addEventListener('click', () => {
      sonRenk = b.dataset.renk;
      renkBtn.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    }));
    silBtn.addEventListener('click', () => ctx.clearRect(0, 0, tuval.width, tuval.height));
  }
  window.Kalem = { ekle };

  // Otomatik: <script src="kalem.js" data-kalem=".secici, .secici2"> ile eklenen sayfalarda
  // seçiciye uyan her soru kutusuna (sonradan çizilenler dahil) kalem çubuğu eklenir.
  const betik = document.currentScript, SECICI = betik && betik.dataset.kalem;
  if (SECICI) {
    const tara = () => document.querySelectorAll(SECICI).forEach(k => { if (!k.closest('.kl-sar')) ekle(k); });
    const basla = () => { tara(); new MutationObserver(tara).observe(document.body, { childList: true, subtree: true }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
  }
})();
