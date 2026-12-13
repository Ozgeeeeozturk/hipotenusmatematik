/* Ondalık Çarkı: çarkı çevir, gelen toplama/çıkarma işlemini virgülleri kaydırıp alt alta yap (6. sınıf) */
(function () {
  const { rnd, sec } = R_;
  const ADET = 8, DILIM = 10, N = 9; // N = virgül tahtasındaki sütun sayısı
  const RENK = ['#FFD84D', '#9EE6C9', '#C9B6F2', '#FFB4A2', '#A7D8F5', '#FFE07A', '#B8EBD6', '#E3D5FF', '#FFC9BA', '#CBE8FA'];

  // Sayılar yüzde bir cinsinden tam sayıyla tutulur (kayan nokta hatası olmaz); b = gösterilen ondalık basamak sayısı
  const say = (t, b) => { // tam kısmı t, b basamaklı, sonu 0 olmayan ondalık
    if (b === 0) return { v: t * 100, b };
    const o = b === 1 ? rnd(1, 9) * 10 : rnd(1, 9) * 10 + rnd(1, 9);
    return { v: t * 100 + o, b };
  };
  const yaz = x => { const t = Math.floor(x.v / 100), o = x.v % 100; return x.b === 0 ? String(t) : x.b === 1 ? `${t},${o / 10}` : `${t},${String(o).padStart(2, '0')}`; };
  const parca = x => { const [t, o = ''] = yaz(x).split(','); return { t, o }; };
  const duz = v => { const t = Math.floor(v / 100), o = v % 100; return o === 0 ? String(t) : o % 10 === 0 ? `${t},${o / 10}` : `${t},${String(o).padStart(2, '0')}`; };

  // İşlem üret: farklı ondalık basamak sayıları, eldeli/onluk bozmalı, tam sayıdan ondalık çıkarma
  const islem = tur => {
    for (let i = 0; i < 50; i++) {
      let a, b, op;
      if (tur === 0) { a = say(rnd(1, 9), 2); b = say(rnd(1, 5), 2); op = '+'; }                       // 2,75 + 1,12
      else if (tur === 1) { a = say(rnd(2, 30), 1); b = say(rnd(1, 9), 2); op = sec(['+', '+', '−']); }  // 7,2 + 2,11
      else if (tur === 2) { a = say(rnd(5, 20), 0); b = say(rnd(1, 4), sec([1, 2])); op = '−'; }        // 10 − 4,35
      else if (tur === 3) { a = say(rnd(2, 9), 1); b = say(rnd(1, 9), 1); op = '+'; }                    // 8,7 + 2,8 (eldeli)
      else if (tur === 4) { a = say(rnd(3, 20), sec([1, 2])); b = say(rnd(0, 2), sec([1, 2])); op = '−'; } // 5,2 − 0,46
      else { a = say(rnd(0, 9), 2); b = say(rnd(1, 9), 1); op = '+'; }                                  // 0,49 + 3,4
      if (sec([0, 1]) && op === '+') [a, b] = [b, a];
      const s = op === '+' ? a.v + b.v : a.v - b.v;
      if (s <= 0 || s >= 10000 || a.v === b.v) continue;
      if (tur === 3 && (a.v % 100) + (b.v % 100) < 100) continue; // ondalıkta elde olsun
      return { a, b, op, s };
    }
    return { a: { v: 275, b: 2 }, b: { v: 112, b: 2 }, op: '+', s: 387 };
  };

  let havuz = [];
  const uret = () => {
    const turler = shuffle([0, 1, 2, 3, 4, 5, 1, 4, 2, 5]);
    const ops = [];
    for (const t of turler) { const o = islem(t); if (!ops.some(p => yaz(p.a) === yaz(o.a) && yaz(p.b) === yaz(o.b))) ops.push(o); }
    while (ops.length < DILIM) ops.push(islem(rnd(0, 5)));
    havuz = ops.map((o, i) => ({ ...o, id: i, metin: `${yaz(o.a)} ${o.op} ${yaz(o.b)}`, cikti: false }));
    const sira = shuffle(havuz.slice()).slice(0, ADET); // çarkın getireceği işlemler baştan bellidir (düelloda herkese aynı)
    return sira.map(o => ({ tip: 'ozel', soru: '🎡 <b>Çarkı çevir</b>, gelen işlemde sayıları kaydırıp <mark>virgülleri alt alta</mark> getir, sonra işlemi yap!', kur: kur(o) }));
  };

  // ---- Çark (SVG) ----
  const dilimYol = (i, n) => {
    if (n === 1) return '<circle r="96" cx="0" cy="0"/>';
    const a0 = (i / n) * 2 * Math.PI, a1 = ((i + 1) / n) * 2 * Math.PI, r = 96;
    const p = a => `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`;
    return `<path d="M0,0 L${p(a0)} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)} Z"/>`;
  };
  const carkSvg = liste => {
    const n = liste.length, fs = n > 7 ? 10.5 : 12;
    return `<svg viewBox="-100 -100 200 200" class="oc-cark-svg" aria-hidden="true"><g class="oc-don">
      ${liste.map((o, i) => { const orta = ((i + 0.5) / n) * 360;
        return `<g class="oc-dilim" data-id="${o.id}" fill="${RENK[o.id % RENK.length]}">${dilimYol(i, n)}
          <text transform="rotate(${orta.toFixed(2)}) translate(58 0)" font-size="${fs}" text-anchor="middle" dominant-baseline="central">${o.metin}</text></g>`; }).join('')}
      </g><circle r="96" fill="none" stroke="#fff" stroke-width="4"/><circle r="18" fill="#7B4FA8" stroke="#fff" stroke-width="4"/></svg>`;
  };

  const kur = hedef => (kutu, bitir) => {
    const liste = havuz.filter(o => !o.cikti);
    kutu.innerHTML = `<div class="oc-duzen">
      <div class="oc-cark-alan">
        <div class="oc-cark">${carkSvg(liste)}<span class="oc-ibre" aria-hidden="true"></span>
          <button class="oc-cevir" type="button" aria-label="Çarkı çevir">ÇEVİR</button></div>
        <p class="oc-kalan">Çarkta <b>${liste.length}</b> işlem var</p>
      </div>
      <div class="oc-panel"><div class="oc-bos"><span aria-hidden="true">🎡</span><b>Çarkı çevir!</b><small>Ortadaki düğmeye dokun.</small></div></div>
    </div>`;
    const don = kutu.querySelector('.oc-cark-svg'), btn = kutu.querySelector('.oc-cevir');
    let doniyor = false;
    btn.addEventListener('click', () => {
      if (doniyor) return; doniyor = true; btn.disabled = true;
      const i = liste.indexOf(liste.find(o => o.id === hedef.id)), n = liste.length, dil = 360 / n;
      const kay = (Math.random() - 0.5) * dil * 0.6;
      const aci = 360 * 5 - ((i + 0.5) * dil) + kay; // dilimin ortası sağdaki ibreye (0°) gelsin
      don.style.transition = 'transform 3.2s cubic-bezier(.17,.67,.2,1)';
      requestAnimationFrame(() => { don.style.transform = `rotate(${aci}deg)`; });
      let tamam = false;
      const bitti = () => {
        if (tamam) return; tamam = true;
        hedef.cikti = true;
        const d = kutu.querySelector(`.oc-dilim[data-id="${hedef.id}"]`); if (d) d.classList.add('secildi');
        kutu.querySelector('.oc-kalan').innerHTML = `Gelen işlem: <b>${hedef.metin}</b>`;
        try { Ses.cal('dogru'); } catch (e) {}
        panel(kutu.querySelector('.oc-panel'), hedef, bitir);
        kutu.querySelector('.oc-duzen').classList.add('cevrildi');
        // Telefonda çark küçülür; işlem paneli ekrana gelsin
        setTimeout(() => { const p = kutu.querySelector('.oc-cark-alan'), y = p.getBoundingClientRect().top + scrollY - 70; if (innerWidth <= 760 && Math.abs(scrollY - y) > 20) scrollTo({ top: y, behavior: 'smooth' }); }, 350);
      };
      don.addEventListener('transitionend', bitti, { once: true });
      setTimeout(bitti, 3500);
    });
  };

  const panel = ondalikPanel; // ortak panel (games.js): virgülleri hizala, sonucu basamak basamak yaz

  temaOyunu({
    siniflar: [6],
    unvan: 'Çark ustası! 🎡',
    uret: () => uret(),
  });
})();
