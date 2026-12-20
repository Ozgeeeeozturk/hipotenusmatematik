/* Doğal Sayılarda Yuvarlama: tepe modeli
   Her tur: 1) yuvarlanacak basamağa dokun  2) hemen sağındaki rakamı tepede bul → top vadilere yuvarlanır
   (0–4 geri, 5–9 ileri)  3) sonucu yaz (sağdaki basamaklar sıfır). Araya "Hata Dedektifi" turları girer.
   Sayılar rastgele üretilir; 5 rakamı, 9’la taşma (2999 → 3000) gibi kritik durumlar mutlaka gelir. */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sec = a => a[Math.floor(Math.random() * a.length)];
  const karistir = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const BAS = { 10: { ad: 'onluk', e: 'onluğa', bas: 'onlar' }, 100: { ad: 'yüzlük', e: 'yüzlüğe', bas: 'yüzler' }, 1000: { ad: 'binlik', e: 'binliğe', bas: 'binler' } };
  const SAG = { 10: 'birler', 100: 'onlar', 1000: 'yüzler' };
  const yuvarla = (n, p) => Math.floor(n / p) * p + (Math.floor(n / (p / 10)) % 10 >= 5 ? p : 0);

  // ---------- Soru üretimi ----------
  // tip: 'normal' | 'bes' (sağdaki rakam 5) | 'tasma' (9’lar taşar) | 'asagi'
  function soruUret(p, tip) {
    for (let d = 0; d < 500; d++) {
      const bas = p === 1000 ? r(4, 5) : r(3, 4);
      let n = r(10 ** (bas - 1), 10 ** bas - 1);
      const digits = String(n).split('').map(Number), L = digits.length;
      const iSag = L - String(p).length + 1; // sağdaki rakamın indeksi
      const iBas = iSag - 1;
      if (iBas < 0 || (iBas === 0 && digits[0] === 9 && tip !== 'tasma')) continue;
      if (tip === 'bes') digits[iSag] = 5;
      if (tip === 'tasma') { digits[iBas] = 9; digits[iSag] = r(5, 9); if (iBas > 0 && Math.random() < .5) digits[iBas - 1] = 9; }
      if (tip === 'asagi') digits[iSag] = r(0, 4);
      if (tip === 'normal' && digits[iSag] === 5) continue;
      n = +digits.join('');
      if (String(n).length !== L || n % p === 0) continue;
      return { n, p, sonuc: yuvarla(n, p), alt: Math.floor(n / p) * p, ust: Math.floor(n / p) * p + p, sagRakam: digits[iSag], iBas, iSag };
    }
    return soruUret(10, 'normal');
  }

  // Hata Dedektifi: bir kavram yanılgısıyla yanlış yuvarlanmış cevap
  const YANILGILAR = [
    { id: 'besAsagi', uygun: s => s.sagRakam === 5, cevap: s => s.alt, neden: s => `Sağdaki rakam <b>5</b>. 5 ve 5’ten büyükse yuvarlanacak basamak <b>1 artırılır</b>.` },
    { id: 'artirmadi', uygun: s => s.sagRakam > 5, cevap: s => s.alt, neden: s => `Sağdaki rakam <b>${s.sagRakam}</b> ≥ 5, bu yüzden ${BAS[s.p].bas} basamağı <b>1 artırılmalıydı</b>.` },
    { id: 'gereksizArtis', uygun: s => s.sagRakam < 5, cevap: s => s.ust, neden: s => `Sağdaki rakam <b>${s.sagRakam}</b> < 5, bu yüzden ${BAS[s.p].bas} basamağı <b>aynen kalmalıydı</b>.` },
    { id: 'sifirYok', uygun: s => String(s.p).length < String(s.n).length, cevap: s => { const ds = String(s.n).split(''); ds[s.iBas] = String(Math.floor(s.sonuc / s.p) % 10); return +ds.join(''); }, neden: s => `Yuvarlanan basamağın <b>sağındaki bütün rakamlar sıfır</b> yapılır.` },
    { id: 'tasmadi', uygun: s => String(s.n)[s.iBas] === '9' && s.sagRakam >= 5, cevap: s => s.alt, neden: s => `9’u 1 artırınca <b>10</b> olur: 0 yazılır, <b>bir üst basamak da 1 artar</b>.` },
  ];
  function hataUret() {
    for (let d = 0; d < 200; d++) {
      const p = sec([10, 100, 1000]), s = soruUret(p, sec(['normal', 'bes', 'tasma', 'asagi']));
      const y = YANILGILAR.filter(x => x.uygun(s));
      if (!y.length) continue;
      const yy = sec(y), c = yy.cevap(s);
      if (c === s.sonuc) continue;
      return { ...s, yanlis: c, yanilgi: yy };
    }
  }

  const TUR = 8;
  let liste, idx, puan;
  function yeniOyun() {
    liste = [
      { tip: 'normal', s: soruUret(10, 'normal') },
      { tip: 'normal', s: soruUret(100, 'asagi') },
      { tip: 'normal', s: soruUret(100, 'bes') },
      { tip: 'hata', s: hataUret() },
      { tip: 'normal', s: soruUret(1000, 'normal') },
      { tip: 'normal', s: soruUret(sec([10, 100]), 'tasma') },
      { tip: 'hata', s: hataUret() },
      { tip: 'normal', s: soruUret(sec([100, 1000]), sec(['normal', 'bes'])) },
    ];
    idx = 0; puan = 0;
    tur();
  }

  const geri = (el, ok, m) => { el.className = 'pg-fb ' + (ok ? 'ok' : 'no'); el.innerHTML = m; };
  function tur() {
    const T = liste[idx];
    stage.innerHTML = `${progressBar(idx, TUR)}<div class="yv-oyun" id="yvOyun"></div>`;
    (T.tip === 'hata' ? hataTuru : normalTur)(T.s, stage.querySelector('#yvOyun'));
  }

  // ---------- Tepe (SVG) ----------
  const TX = d => (d < 5 ? 86 + d * 55 : 374 + (d - 5) * 55);   // 0–4 sol yamaç, 5–9 sağ yamaç (tepe x=340)
  const TY = x => 226 - 186 * (Math.abs(x - 340) >= 300 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * (x - 340) / 300));
  function tepeHTML(s, aktif) {
    const yol = 'M20 244 ' + Array.from({ length: 61 }, (_, i) => { const x = 40 + i * 10; return `L${x} ${TY(x).toFixed(1)}`; }).join(' ') + ' L660 244 Z';
    return `<svg class="yv-tepe" viewBox="0 -26 680 326" role="img" aria-label="Yuvarlama tepesi">
      <path d="${yol}" fill="#9EE6C9" stroke="#2E9E78" stroke-width="4"/>
      ${Array.from({ length: 10 }, (_, d) => { const x = TX(d), y = TY(x) - 4; return `<g class="yv-rk${aktif ? ' aktif' : ''}" data-d="${d}" tabindex="${aktif ? 0 : -1}"><circle cx="${x}" cy="${y}" r="21" fill="${d < 5 ? '#FFF1C2' : '#FFE3EF'}" stroke="${d < 5 ? '#F2C230' : '#E58BAE'}" stroke-width="3"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-size="24" font-weight="800" font-family="Nunito,sans-serif" fill="#2D2440">${d}</text></g>`; }).join('')}
      <text x="215" y="222" text-anchor="middle" class="yv-yon">← geri (0–4)</text>
      <text x="465" y="222" text-anchor="middle" class="yv-yon">ileri (5–9) →</text>
      <g class="yv-vadi sol" id="yvVadiSol"><rect x="8" y="246" width="190" height="48" rx="14"/><text x="103" y="279" text-anchor="middle">${fmt(s.alt)}</text></g>
      <g class="yv-vadi sag" id="yvVadiSag"><rect x="482" y="246" width="190" height="48" rx="14"/><text x="577" y="279" text-anchor="middle">${fmt(s.ust)}</text></g>
      <circle id="yvTop" r="17" cx="340" cy="${TY(340) - 30}" fill="#7B4FA8" stroke="#fff" stroke-width="4"/>
    </svg>`;
  }
  function topuYuvarla(svg, d, bitti) {
    // top tepenin zirvesinde durur; rakama göre geri (sola) ya da ileri (sağa) yuvarlanır
    const top = svg.querySelector('#yvTop'), x0 = 340, hedef = d >= 5 ? 600 : 80;
    let t0 = null; const sure = 1100;
    const kare = ts => {
      if (!t0) t0 = ts; const k = Math.min(1, (ts - t0) / sure), e = k * k * k;
      const x = x0 + (hedef - x0) * e; top.setAttribute('cx', x); top.setAttribute('cy', TY(x) - 30);
      if (k < 1) requestAnimationFrame(kare); else bitti();
    };
    top.setAttribute('cx', x0); top.setAttribute('cy', TY(x0) - 30);
    top.classList.add('sallan'); setTimeout(() => { top.classList.remove('sallan'); requestAnimationFrame(kare); }, 450);
  }

  // Sayıyı basamak kartlarıyla çiz
  function sayiKartlari(s, opt = {}) {
    const ds = String(s.n).split(''), L = ds.length;
    return `<div class="yv-sayi">${ds.map((c, i) => { const ad = ['birler', 'onlar', 'yüzler', 'binler', 'on binler'][L - 1 - i]; const bosluk = (L - 1 - i) % 3 === 2 && i > 0 ? ' bosluk' : ''; return `<button type="button" class="yv-rak${bosluk}${opt.bas === i ? ' bas' : ''}${opt.sag === i ? ' sag' : ''}" data-i="${i}" ${opt.kilit ? 'disabled' : ''}><b>${c}</b><small${opt.etiket ? '' : ' hidden'}>${ad}</small></button>`; }).join('')}</div>`;
  }

  // Yuvarlanan basamaktan hemen sağdakine eğri ok ("sağına bak")
  function okCiz(kap) {
    const kutu = kap.querySelector('.yv-sayi'), b = kutu && kutu.querySelector('.yv-rak.bas');
    if (!b) return; const sg = b.nextElementSibling; if (!sg) return;
    kutu.querySelector('.yv-ok')?.remove();
    const k = kutu.getBoundingClientRect(), r1 = b.getBoundingClientRect(), r2 = sg.getBoundingClientRect();
    const x1 = r1.left + r1.width / 2 - k.left, x2 = r2.left + r2.width / 2 - k.left, w = x2 - x1;
    const ok = document.createElement('div'); ok.className = 'yv-ok'; ok.style.left = x1 + 'px'; ok.style.width = w + 'px';
    ok.innerHTML = `<svg viewBox="0 0 ${w} 44" width="${w}" height="44"><path d="M4 40 Q${w / 2} -6 ${w - 6} 36" fill="none" stroke="#E5333B" stroke-width="4" stroke-linecap="round" pathLength="1"/><path d="M${w - 16} 30 L${w - 6} 38 L${w - 3} 25" fill="none" stroke="#E5333B" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>sağına bak</span>`;
    kutu.appendChild(ok); sg.classList.add('bak');
  }

  // ---------- Normal tur ----------
  function normalTur(s, kok) {
    let adim = 1, hata = false, deger = '';
    const yaz = () => {
      kok.innerHTML = `<div class="yv-soru"><span class="yv-soru-s">${fmt(s.n)}</span> sayısını <b class="yv-hedef">en yakın ${BAS[s.p].e}</b> yuvarla</div>
        <div id="yvKart">${sayiKartlari(s, { bas: adim > 1 ? s.iBas : -1, sag: adim > 2 ? s.iSag : -1, kilit: adim !== 1, etiket: adim > 1 || hata })}</div>
        <p class="yv-gorev" id="yvGorev"></p>
        <div id="yvAlan"></div>
        <p class="pg-fb" id="yvFb" aria-live="polite"></p><div class="aci-actions" id="yvAct"></div>`;
      const g = kok.querySelector('#yvGorev'), alan = kok.querySelector('#yvAlan'), fb = kok.querySelector('#yvFb');
      if (adim > 1) requestAnimationFrame(() => okCiz(kok.querySelector('#yvKart')));
      if (adim === 1) {
        g.innerHTML = `<b>${BAS[s.p].bas}</b> basamağındaki rakama dokun.`;
        kok.querySelectorAll('.yv-rak').forEach(b => b.addEventListener('click', () => {
          if (+b.dataset.i === s.iBas) { adim = 2; yaz(); geri(kok.querySelector('#yvFb'), true, `✓ Evet, ${BAS[s.p].bas} basamağı <b>${String(s.n)[s.iBas]}</b>.`); }
          else { hata = true; b.classList.add('yanlis'); kok.querySelectorAll('.yv-rak small').forEach(x => { x.hidden = false; }); geri(fb, false, `✗ Bu <b>${b.querySelector('small').textContent}</b> basamağı. ${BAS[s.p].bas[0].toUpperCase() + BAS[s.p].bas.slice(1)} basamağını bul.`); }
        }));
      } else if (adim === 2) {
        g.hidden = true;
        alan.innerHTML = tepeHTML(s, true);
        const svg = alan.querySelector('svg');
        svg.querySelectorAll('.yv-rk').forEach(el => el.addEventListener('click', () => {
          const d = +el.dataset.d;
          if (d !== s.sagRakam) {
            hata = true; el.classList.add('yanlis'); setTimeout(() => el.classList.remove('yanlis'), 500);
            geri(fb, false, d === +String(s.n)[s.iBas] ? '✗ Bu, yuvarladığın basamağın kendisi. Hemen <b>sağındaki</b> rakama bak.' : `✗ ${SAG[s.p][0].toUpperCase() + SAG[s.p].slice(1)} basamağındaki rakama bak.`);
            return;
          }
          svg.querySelectorAll('.yv-rk').forEach(x => x.classList.remove('aktif'));
          el.classList.add('secildi');
          kok.querySelector('#yvKart').innerHTML = sayiKartlari(s, { bas: s.iBas, sag: s.iSag, kilit: true, etiket: true }); okCiz(kok.querySelector('#yvKart'));
          geri(fb, true, d >= 5 ? `${d} ≥ 5 → top <b>ileri</b> yuvarlanıyor!` : `${d} < 5 → top <b>geri</b> yuvarlanıyor!`);
          topuYuvarla(svg, d, () => {
            svg.querySelector(d >= 5 ? '#yvVadiSag' : '#yvVadiSol').classList.add('parla');
            setTimeout(() => { adim = 3; yaz(); }, 700);
          });
        }));
      } else {
        g.innerHTML = `Top <b>${fmt(s.sonuc)}</b> vadisine yuvarlandı. Yuvarlanmış sayıyı yaz.`;
        alan.innerHTML = `${tepeHTML(s, false)}<div class="yv-cevap" id="yvCevap">?</div>
          <div class="zh-tus yv-tus">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'].map(t => `<button type="button" data-t="${t}" class="${t === '✓' ? 'tamam' : t === '⌫' ? 'sil' : ''}">${t}</button>`).join('')}</div>`;
        const svg = alan.querySelector('svg'), d = s.sagRakam;
        svg.querySelector('#yvTop').setAttribute('cx', d >= 5 ? 600 : 80); svg.querySelector('#yvTop').setAttribute('cy', 200);
        svg.querySelector(d >= 5 ? '#yvVadiSag' : '#yvVadiSol').classList.add('parla');
        const cevap = alan.querySelector('#yvCevap');
        const bas = t => {
          if (t === '⌫') deger = deger.slice(0, -1);
          else if (t === '✓') {
            if (!deger) return;
            if (+deger === s.sonuc) { cevap.classList.add('dogru'); alan.querySelectorAll('.yv-tus button').forEach(x => { x.disabled = true; }); document.removeEventListener('keydown', klavye); bitir(!hata, `✓ ${fmt(s.n)} ≈ <b>${fmt(s.sonuc)}</b>`); return; }
            hata = true; deger = '';
            geri(fb, false, `✗ Olmadı. Yuvarlanan basamağın sağındaki bütün rakamlar <b>0</b> olur.`);
          } else if (deger.length < 6) deger = (deger + t).replace(/^0+(?=\d)/, '');
          cevap.textContent = deger ? fmt(deger) : '?';
        };
        alan.querySelectorAll('.yv-tus button').forEach(b => b.addEventListener('click', () => bas(b.dataset.t)));
        const klavye = e => { if (!kok.isConnected) return document.removeEventListener('keydown', klavye); if (/^[0-9]$/.test(e.key)) bas(e.key); else if (e.key === 'Backspace') bas('⌫'); else if (e.key === 'Enter') bas('✓'); };
        document.addEventListener('keydown', klavye);
      }
    };
    const bitir = (ok, m) => { if (ok) puan++; geri(kok.querySelector('#yvFb'), true, m); sonraki(kok); };
    yaz();
  }

  // ---------- Hata Dedektifi ----------
  function hataTuru(s, kok) {
    const ad = sec(['Ece', 'Kerem', 'Zeynep', 'Mert', 'Elif', 'Can', 'Defne', 'Emir']);
    kok.innerHTML = `<div class="yv-dedektif"><span class="yv-etiket">🕵️ Hata Dedektifi</span>
      <div class="yv-defter"><p>${ad}, <b>${fmt(s.n)}</b> sayısını en yakın ${BAS[s.p].e} yuvarladı:</p><p class="yv-iddia">${fmt(s.n)} ≈ <b>${fmt(s.yanlis)}</b></p></div>
      <p class="yv-gorev">Bu yuvarlama doğru mu?</p>
      <div class="yv-dy"><button class="g-opt c0" data-c="d">✓ Doğru</button><button class="g-opt c3" data-c="y">✗ Yanlış</button></div>
      <div id="yvAlan"></div></div>
      <p class="pg-fb" id="yvFb" aria-live="polite"></p><div class="aci-actions" id="yvAct"></div>`;
    const fb = kok.querySelector('#yvFb');
    let hata = false;
    kok.querySelectorAll('.yv-dy .g-opt').forEach(b => b.addEventListener('click', () => {
      kok.querySelectorAll('.yv-dy .g-opt').forEach(x => { x.disabled = true; });
      if (b.dataset.c === 'y') b.classList.add('right'); else { b.classList.add('wrong'); kok.querySelector('[data-c="y"]').classList.add('right'); hata = true; }
      geri(fb, b.dataset.c === 'y', `${b.dataset.c === 'y' ? '✓ Doğru yakaladın!' : '✗ Bu yuvarlama yanlış.'} ${s.yanilgi.neden(s)}<br>Doğru cevabı sen bul: tepeye bak.`);
      const alan = kok.querySelector('#yvAlan');
      alan.innerHTML = `${sayiKartlari(s, { bas: s.iBas, sag: s.iSag, kilit: true, etiket: true })}${tepeHTML(s, false)}
        <div class="g-options yv-secenek">${karistir([s.alt, s.ust]).map((v, i) => `<button class="g-opt c${i + 1}" data-v="${v}">${fmt(v)}</button>`).join('')}</div>`;
      okCiz(alan); const svg = alan.querySelector('svg'); const d = s.sagRakam;
      svg.querySelector(`.yv-rk[data-d="${d}"]`).classList.add('secildi');
      alan.querySelectorAll('.yv-secenek .g-opt').forEach(o => o.addEventListener('click', () => {
        const ok = +o.dataset.v === s.sonuc;
        alan.querySelectorAll('.yv-secenek .g-opt').forEach(x => { x.disabled = true; if (+x.dataset.v === s.sonuc) x.classList.add('right'); });
        if (!ok) { o.classList.add('wrong'); hata = true; }
        topuYuvarla(svg, d, () => svg.querySelector(d >= 5 ? '#yvVadiSag' : '#yvVadiSol').classList.add('parla'));
        geri(fb, ok, `${ok ? '✓' : '✗'} Sağdaki rakam ${d} ${d >= 5 ? '≥' : '<'} 5 → ${fmt(s.n)} ≈ <b>${fmt(s.sonuc)}</b>`);
        if (!hata) puan++;
        sonraki(kok);
      }));
    }));
  }

  function sonraki(kok) {
    const son = idx + 1 >= TUR, a = kok.querySelector('#yvAct') || stage.querySelector('#yvAct');
    a.innerHTML = `<button class="btn btn-yellow" id="yvNext">${son ? 'Bitir 🏁' : 'Sonraki →'}</button>`;
    const b = a.querySelector('#yvNext'); b.focus({ preventScroll: true });
    b.addEventListener('click', () => { idx++; son ? ozet() : tur(); });
  }
  function ozet() {
    const oran = puan / TUR, yildiz = oran >= 0.85 ? 3 : oran >= 0.6 ? 2 : oran > 0 ? 1 : 0;
    stage.innerHTML = `<div class="g-result">
      <div class="g-stars" aria-label="${yildiz} yıldız">${[1, 2, 3].map(k => `<span class="${k <= yildiz ? 'on' : ''}">★</span>`).join('')}</div>
      <h2>${yildiz >= 3 ? 'Yuvarlama ustası!' : yildiz >= 2 ? 'Çok iyi!' : 'Biraz daha pratik!'}</h2>
      <div class="g-score"><b>${puan}</b><span>/ ${TUR}</span></div>
      <p class="g-time">Hatasız tamamlanan tur</p>
      <div class="yv-kural"><b>Kural:</b> Yuvarlanacak basamağın hemen sağına bak. <span class="k1">0–4 → aynen kalır</span> <span class="k2">5–9 → 1 artar</span> Sağdaki bütün rakamlar <b>0</b> olur.</div>
      <div class="btns g-result-btns"><button class="btn btn-yellow" id="yvTekrar">↻ Yeniden Oyna</button></div>
    </div>`;
    stage.querySelector('#yvTekrar').addEventListener('click', yeniOyun);
    if (yildiz >= 2) confetti();
  }

  if (/[?&]test\b/.test(location.search)) window.__yv = { soruUret, hataUret, yuvarla, liste: () => liste };
  yeniOyun();
})();
