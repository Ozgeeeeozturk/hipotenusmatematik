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

  const alkisla = () => { try { Ses.cal('alkis'); } catch (e) {} };

  // ---- Sağ panel: iki sayıyı kaydırıp virgülleri hizala, sonucu basamak basamak yaz ----
  const panel = (yer, o, bitir, ilkMesaj) => {
    const A = parca(o.a), B = parca(o.b);
    const D = Math.max(A.o.length, B.o.length), S = parca({ v: o.s, b: D });
    // Başlangıç: iki sayı da sağa yaslı (sık yapılan hata); virgüller zaten hizalıysa alttakini biraz kaydır
    const sag = N - 3; // sayılar tahtanın ortasına yakın başlasın (sağa taşmasın)
    const vk = p => sag - p.o.length; // sağa yaslıyken virgülün sütunu
    let ka = vk(A), kb = vk(B);
    if (ka === kb) kb += sec([-2, -1, 1]);
    const sinir = (p, k) => Math.max(p.t.length, Math.min(N - 1 - p.o.length, k));
    ka = sinir(A, ka); kb = sinir(B, kb);
    let hizali = false, bitti = false;

    yer.innerHTML = `
      <div class="oc-tahta" style="--n:${N}">
        <div class="oc-izgara">${Array.from({ length: N }, (_, i) => `<span data-c="${i}"></span>`).join('')}</div>
        <div class="oc-satir" data-r="a"></div>
        <div class="oc-satir" data-r="b"><span class="oc-isaret">${o.op}</span></div>
        <div class="oc-cizgi"></div>
        <div class="oc-sonuc" hidden></div>
      </div>
      <div class="oc-kaydir">
        <div><small>Üstteki</small><button type="button" class="btn-ghost-dark" data-r="a" data-k="-1" aria-label="Üstteki sayıyı sola kaydır">◀</button><button type="button" class="btn-ghost-dark" data-r="a" data-k="1" aria-label="Üstteki sayıyı sağa kaydır">▶</button></div>
        <div><small>Alttaki</small><button type="button" class="btn-ghost-dark" data-r="b" data-k="-1" aria-label="Alttaki sayıyı sola kaydır">◀</button><button type="button" class="btn-ghost-dark" data-r="b" data-k="1" aria-label="Alttaki sayıyı sağa kaydır">▶</button></div>
      </div>
      <p class="oc-durum" aria-live="polite"></p>
      <div class="aci-actions oc-kontrol" hidden><button type="button" class="btn btn-yellow">✓ Kontrol Et</button></div>`;

    const satirA = yer.querySelector('[data-r="a"].oc-satir'), satirB = yer.querySelector('[data-r="b"].oc-satir');
    const hucreler = (p, k, sifir) => {
      const h = [];
      [...p.t].forEach((d, i) => h.push({ c: k - p.t.length + i, d }));
      if (p.o || sifir) h.push({ c: k, d: ',', vir: 1, hayalet: !p.o });
      [...p.o].forEach((d, i) => h.push({ c: k + 1 + i, d }));
      if (sifir) for (let i = p.o.length; i < D; i++) h.push({ c: k + 1 + i, d: '0', hayalet: 1 });
      return h;
    };
    const ciz = () => {
      [[satirA, A, ka], [satirB, B, kb]].forEach(([s, p, k]) => {
        s.querySelectorAll('.oc-r').forEach(x => x.remove());
        s.classList.toggle('hz', hizali);
        s.insertAdjacentHTML('beforeend', hucreler(p, k, hizali).map((x, i, h) => `<span class="oc-r${i === 0 ? ' ilk' : ''}${i === h.length - 1 ? ' son' : ''}${x.vir ? ' vir' : ''}${x.hayalet ? ' hayalet' : ''}" style="--c:${x.c}">${x.d}</span>`).join(''));
        s.style.setProperty('--k', k);
      });
      yer.querySelector('.oc-tahta').classList.toggle('hizali', hizali);
      yer.querySelector('.oc-durum').innerHTML = hizali
        ? '✅ Virgüller alt alta! Boş basamaklara <b>0</b> yazılmış gibi düşün. Şimdi sonucu <b>sağdan sola</b> kutulara yaz.'
        : (ilkMesaj || '👆 Sayıları <b>sürükle</b> ya da oklarla kaydır: <b>virgül virgülün altına</b> gelsin.');
    };
    const kontrolEt = () => {
      if (hizali || bitti) return;
      if (ka === kb) { hizali = true; ciz(); sonucKur(); alkisla(); }
    };
    const kaydir = (r, k) => {
      if (hizali || bitti) return;
      if (r === 'a') ka = sinir(A, k); else kb = sinir(B, k);
      ciz(); kontrolEt();
    };
    yer.querySelectorAll('.oc-kaydir [data-k]').forEach(b => b.addEventListener('click', () => kaydir(b.dataset.r, (b.dataset.r === 'a' ? ka : kb) + +b.dataset.k)));

    // Sürükleme: satırı tut, sütun genişliği kadar kaydırınca yerine oturur
    [[satirA, 'a'], [satirB, 'b']].forEach(([s, r]) => {
      let x0 = null, k0 = 0, gen = 1;
      s.addEventListener('pointerdown', e => {
        if (hizali || bitti) return;
        x0 = e.clientX; k0 = r === 'a' ? ka : kb;
        gen = yer.querySelector('.oc-izgara span').getBoundingClientRect().width || 30;
        s.classList.add('tutuldu'); try { s.setPointerCapture(e.pointerId); } catch (er) {}
        e.preventDefault();
      });
      s.addEventListener('pointermove', e => {
        if (x0 === null) return;
        const dx = e.clientX - x0, k = sinir(r === 'a' ? A : B, k0 + Math.round(dx / gen));
        s.style.setProperty('--surukle', `${dx - (k - k0) * gen}px`);
        if (k !== (r === 'a' ? ka : kb)) { if (r === 'a') ka = k; else kb = k; ciz(); }
      });
      const birak = () => { if (x0 === null) return; x0 = null; s.classList.remove('tutuldu'); s.style.setProperty('--surukle', '0px'); kontrolEt(); };
      s.addEventListener('pointerup', birak); s.addEventListener('pointercancel', birak);
    });

    // Sonuç kutuları: virgül aynı sütunda sabit, rakamlar kutulara
    const sonucKur = () => {
      yer.querySelector('.oc-kaydir').hidden = true;
      const k = ka, enSol = Math.min(k - A.t.length, k - B.t.length, k - S.t.length);
      const so = yer.querySelector('.oc-sonuc'); so.hidden = false;
      let h = '';
      for (let c = Math.max(0, enSol - (o.op === '+' ? 1 : 0)); c < k; c++) h += `<input class="oc-k" style="--c:${c}" data-c="${c}" inputmode="numeric" autocomplete="off" aria-label="Sonucun ${k - c}. tam basamağı">`;
      if (D) h += `<span class="oc-r vir" style="--c:${k}">,</span>`;
      for (let i = 0; i < D; i++) h += `<input class="oc-k" style="--c:${k + 1 + i}" data-c="${k + 1 + i}" inputmode="numeric" autocomplete="off" aria-label="Sonucun virgülden sonraki ${i + 1}. basamağı">`;
      so.innerHTML = h;
      const kutular = [...so.querySelectorAll('.oc-k')];
      const odak = i => { const x = kutular[i]; if (x) try { x.focus({ preventScroll: true }); x.select(); } catch (e) {} };
      kutular.forEach((x, i) => {
        x.addEventListener('input', () => {
          x.value = x.value.replace(/\D/g, '').slice(-1);
          if (x.value) odak(i - 1); // işlem sağdan sola yapılır
        });
        x.addEventListener('keydown', e => {
          if (e.key === 'Backspace' && !x.value) { e.preventDefault(); odak(i + 1); }
          else if (e.key === 'ArrowLeft') { e.preventDefault(); odak(i - 1); }
          else if (e.key === 'ArrowRight') { e.preventDefault(); odak(i + 1); }
          else if (e.key === 'Enter') { e.preventDefault(); denetle(); }
        });
      });
      yer.querySelector('.oc-kontrol').hidden = false;
      yer.querySelector('.oc-kontrol button').addEventListener('click', denetle);
      setTimeout(() => odak(kutular.length - 1), 60);

      function denetle() {
        if (bitti) return;
        const tam = kutular.slice(0, kutular.length - D), ond = kutular.slice(kutular.length - D);
        const tamYazi = tam.map(x => x.value).join('');
        const eksik = ond.some(x => !x.value) || !tam[tam.length - 1].value || tam.some((x, i) => !x.value && tam.slice(0, i).some(y => y.value));
        if (eksik) {
          yer.querySelector('.oc-durum').innerHTML = '✏️ Önce tüm kutuları doldur: virgülün iki yanındaki her basamağa bir rakam yaz.';
          so.classList.add('shake'); setTimeout(() => so.classList.remove('shake'), 400); return;
        }
        const deger0 = Number(tamYazi || '0') * 100 + (D ? Number(ond.map(x => x.value).join('').padEnd(2, '0')) : 0);
        if (deger0 !== o.s) { // yanlışsa soru başa döner; doğru yapılana kadar sonraki soruya geçilmez
          try { Ses.cal('yanlis'); } catch (e) {}
          kutular.forEach(x => { x.disabled = true; }); so.classList.add('bad');
          yer.querySelector('.oc-kontrol').hidden = true;
          yer.querySelector('.oc-durum').innerHTML = '❌ Sonuç doğru değil. Soru baştan başlıyor, tekrar dene!';
          setTimeout(() => { if (yer.isConnected) panel(yer, o, bitir, '🔁 Tekrar dene: önce <b>virgülleri alt alta</b> getir, sonra işlemi dikkatle yap.'); }, 1800);
          return;
        }
        bitti = true;
        const deger = Number(tamYazi || '0') * 100 + (D ? Number(ond.map(x => x.value).join('').padEnd(2, '0')) : 0);
        const ok = deger === o.s;
        kutular.forEach(x => { x.disabled = true; });
        so.classList.add(ok ? 'ok' : 'bad');
        yer.querySelector('.oc-kontrol').hidden = true;
        yer.querySelector('.oc-durum').innerHTML = '';
        const tamYaz = v => { const t = Math.floor(v / 100), r = v % 100; return D === 0 ? String(t) : D === 1 ? `${t},${r / 10}` : `${t},${String(r).padStart(2, '0')}`; };
        if (ok) alkisla();
        bitir(ok, `${ok ? '' : `Doğru sonuç <b>${duz(o.s)}</b>. `}<span class="to-aciklama">${tamYaz(o.a.v)} ${o.op} ${tamYaz(o.b.v)} = ${tamYaz(o.s)}</span>`);
      }
    };
    ciz();
  };

  temaOyunu({
    siniflar: [6],
    unvan: 'Çark ustası! 🎡',
    uret: () => uret(),
  });
})();
