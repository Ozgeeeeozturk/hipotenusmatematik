/* Alan Kapmaca: 10, 100, 1000 ile kısa yoldan çarpma ve bölme (5. sınıf, iki oyuncu)
   Herkes kendi panelinde soru çözer. Doğru cevap, 10/100/1000'deki sıfır sayısı kadar kare kazandırır (1, 2, 3).
   Oyuncu kareleri kendi panelindeki küçük haritadan seçer: kendi alanına bitişik boş kare ya da rakip karesi. Kaleler alınamaz.
   3 tur: çarpma, bölme, karışık. Süre bitince alanı büyük olan turu, 2 tur kazanan maçı alır. */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const SUT = 6, SAT = 5, SURE = 75, BEKLE = 2600;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), sec = a => a[rnd(0, a.length - 1)];
  const karistir = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const yaz = n => n >= 10000 ? String(n).replace(/\B(?=(\d{3})+$)/g, '\u202F') : String(n);
  const ses = ad => { try { Ses.cal(ad); } catch (e) {} };
  const AD = ['Mor Takım', 'Sarı Takım'], IK = ['🟣', '🟡'], TUS = [['a', 's', 'd'], ['j', 'k', 'l']];
  const TURLAR = [
    { ad: 'Çarpma', kural: 'Sağına <b>sıfır yaz</b>', ornek: ['45 × 100', '45<i>00</i>'] },
    { ad: 'Bölme', kural: 'Sağından <b>sıfır sil</b>', ornek: ['4500 ÷ 100', '45<s>00</s>'] },
    { ad: 'Karışık', kural: 'Yaz mı, sil mi? <b>Sen karar ver</b>', ornek: ['45 × ? = 4500', '7000 ÷ 10'] },
  ];
  let zaman = null, tusla = null;

  // ---------- Sorular ----------
  const sifir = p => String(p).length - 1;
  const temel = zor => { // sorunun kök sayısı; sıra ilerledikçe büyür
    const t = zor < 3 ? 0 : zor < 7 ? rnd(0, 1) : rnd(0, 2);
    if (t === 0) { let v; do { v = rnd(2, 99); } while (v === 10); return v; }
    if (t === 1) { let v; do { v = rnd(101, 999); } while (v % 100 === 0); return v; }
    return rnd(2, 98) * 10;
  };
  const uc = (dogru, adaylar) => { const s = new Set([dogru]); karistir(adaylar.filter(v => Number.isInteger(v) && v > 0 && v !== dogru)).forEach(v => { if (s.size < 3) s.add(v); }); return karistir([...s]); };
  const yazNot = (a, p) => `${yaz(p)} → <b>${sifir(p)} sıfır</b>. ${yaz(a)} sayısının sağına ${sifir(p)} sıfır yaz: <b>${yaz(a * p)}</b>`;
  const silNot = (b, p) => `${yaz(p)} → <b>${sifir(p)} sıfır</b>. ${yaz(b)} sayısının sağından ${sifir(p)} sıfır sil: <b>${yaz(b / p)}</b>`;
  const SORU = {
    carp(z, p) { const a = temel(z), c = a * p; return { m: `${yaz(a)} × ${yaz(p)} = <em>?</em>`, c, s: uc(c, [c * 10, c / 10, c * 100, c / 100].filter(v => v >= a)), n: yazNot(a, p) }; },
    bol(z, p) { const c = temel(z), b = c * p; return { m: `${yaz(b)} ÷ ${yaz(p)} = <em>?</em>`, c, s: uc(c, [c * 10, Math.floor(c / 10), c * 100]), n: silNot(b, p) }; },
    carpan(z, p) { const a = temel(z); return { m: `${yaz(a)} × <em>?</em> = ${yaz(a * p)}`, c: p, s: [10, 100, 1000], n: `${yaz(a)} sayısının sağına <b>${sifir(p)} sıfır</b> gelmiş: çarpan <b>${yaz(p)}</b>` }; },
    bolen(z, p) { const c = temel(z); return { m: `${yaz(c * p)} ÷ <em>?</em> = ${yaz(c)}`, c: p, s: [10, 100, 1000], n: `Sağdan <b>${sifir(p)} sıfır</b> silinmiş: bölen <b>${yaz(p)}</b>` }; },
    kutu(z, p) { const a = temel(Math.min(z, 2)), c = a * p; return { m: `<small>${yaz(a)} kutunun her birinde ${yaz(p)} boncuk var. Toplam kaç boncuk?</small>`, c, s: uc(c, [c * 10, c / 10, c / 100, c * 100].filter(v => v >= a)), n: yazNot(a, p) }; },
    paket(z, p) { const c = temel(Math.min(z, 2)), b = c * p; return { m: `<small>${yaz(b)} boncuk ${yaz(p)} tane konan paketlere ayrılacak. Kaç paket olur?</small>`, c, s: uc(c, [c * 10, Math.floor(c / 10), c * 100]), n: silNot(b, p) }; },
  };
  const SIRA = [['carp'], ['bol'], ['carp', 'bol', 'carpan', 'bolen', 'kutu', 'paket']];
  // İki oyuncu da aynı sırayla aynı tür soruyu ve aynı çarpanı görür: kazanılabilecek kare sayısı eşittir
  const turSirasi = t => { const d = [], c = []; while (d.length < 60) d.push(...karistir(SIRA[t].slice())); while (c.length < 60) c.push(...karistir([10, 100, 1000])); return d.slice(0, 60).map((ad, k) => ({ ad, p: c[k] })); };

  // ---------- Harita ----------
  const KALE = [(SAT - 1) * SUT, SUT - 1]; // mor sol altta, sarı sağ üstte
  const komsu = k => { const x = k % SUT, y = Math.floor(k / SUT); return [x > 0 && k - 1, x < SUT - 1 && k + 1, y > 0 && k - SUT, y < SAT - 1 && k + SUT].filter(v => v !== false); };
  const yeniHarita = () => { const h = Array(SUT * SAT).fill(-1); KALE.forEach((k, i) => { h[k] = i; }); return h; };
  const alinir = (h, i) => h.map((_, k) => k).filter(k => h[k] !== i && !KALE.includes(k) && komsu(k).some(n => h[n] === i));
  const say = (h, i) => h.filter(v => v === i).length;
  const hucre = (h, k) => `class="hy-h${h[k] < 0 ? '' : ' s' + h[k]}"`;
  const haritaHtml = h => `<div class="hy-harita">${h.map((_, k) => `<i ${hucre(h, k)}>${KALE.includes(k) ? '🏰' : ''}</i>`).join('')}</div>`;

  // ---------- Ekranlar ----------
  const dur = () => { clearInterval(zaman); zaman = null; tusla = null; };
  function giris() {
    dur();
    stage.innerHTML = `<div class="hy-kart"><div class="hy-tanitim">${haritaHtml([-1, -1, -1, 1, 1, 1, -1, -1, 0, 1, 1, 1, 0, 0, 0, -1, 1, 1, 0, 0, 0, 0, -1, 1, 0, 0, 0, -1, -1, -1])}</div>
      <h2>Alan Kapmaca</h2>
      <p>Soruyu bil, haritadan kare kap! Kendi alanına bitişik <b>boş kareyi</b> ya da <b>rakibin karesini</b> alabilirsin. Süre bitince alanı büyük olan turu kazanır.</p>
      <div class="hy-kural"><span>10 → <b>1 kare</b></span><span>100 → <b>2 kare</b></span><span>1000 → <b>3 kare</b></span></div>
      <div class="hy-takimlar"><span class="o0">${IK[0]} ${AD[0]}<small>Tuşlar: A · S · D</small></span><b>⚔️</b><span class="o1">${IK[1]} ${AD[1]}<small>Tuşlar: J · K · L</small></span></div>
      <button class="btn btn-yellow" id="hyBasla">▶ Başla</button></div>`;
    stage.querySelector('#hyBasla').addEventListener('click', yeniMac);
  }
  const yeniMac = () => turTanit({ tur: 0, skor: [0, 0], dogru: [0, 0], yanlis: [0, 0] });
  function turTanit(mac, kazanan) {
    dur();
    const T = TURLAR[mac.tur];
    stage.innerHTML = `<div class="hy-kart">${kazanan === undefined ? '' : `<p class="hy-turson o${kazanan}">${IK[kazanan]} ${mac.tur}. turu <b>${AD[kazanan]}</b> kazandı! <span>${mac.skor[0]} – ${mac.skor[1]}</span></p>`}
      <h2>${mac.tur + 1}. Tur: ${T.ad}</h2>
      <p>${T.kural}</p><div class="hy-ornek">${T.ornek.map(o => `<span>${o}</span>`).join(mac.tur < 2 ? '<b>→</b>' : '<b>·</b>')}</div>
      <button class="btn btn-yellow" id="hyTur">▶ ${mac.tur + 1}. turu başlat</button></div>`;
    stage.querySelector('#hyTur').addEventListener('click', () => tur(mac));
  }

  // ---------- Tur ----------
  function tur(mac) {
    const P = [0, 1].map(() => ({ no: 0, kilit: false, soru: null, hak: 0, imlec: 0 })), sira = turSirasi(mac.tur);
    const h = yeniHarita();
    let kalan = SURE, bitti = false;
    stage.innerHTML = `<div class="hy-oyun">
      <div class="hy-ust"><span class="hy-skor o0">${IK[0]} <b>${mac.skor[0]}</b></span><span class="hy-orta">${mac.tur + 1}. Tur · ${TURLAR[mac.tur].ad} · ⏱ <b id="hySure">${SURE}</b></span><span class="hy-skor o1"><b>${mac.skor[1]}</b> ${IK[1]}</span></div>
      <div class="hy-orta-harita">${haritaHtml(h)}<div class="hy-oran" aria-hidden="true"><i class="s0"></i><i></i><i class="s1"></i></div></div>
      ${[0, 1].map(i => `<div class="hy-panel o${i}" id="hyP${i}" role="group" aria-label="${AD[i]}"><div class="hy-p-ad">${IK[i]} ${AD[i]} · <b class="hy-say">1</b> kare</div><div class="hy-soru" aria-live="polite"></div><div class="hy-sec"></div><p class="hy-not" aria-live="polite"></p><div class="hy-mini" hidden></div></div>`).join('')}
    </div>`;
    const el = i => stage.querySelector('#hyP' + i), sureEl = stage.querySelector('#hySure');
    const buyuk = stage.querySelector('.hy-orta-harita .hy-harita'), oran = stage.querySelectorAll('.hy-oran i');
    function haritaYaz(yeni) {
      h.forEach((v, k) => { const c = buyuk.children[k]; c.className = 'hy-h' + (v < 0 ? '' : ' s' + v) + (k === yeni ? ' yeni' : ''); });
      const n = [say(h, 0), say(h, 1)];
      [0, 1].forEach(i => { el(i).querySelector('.hy-say').textContent = n[i]; });
      [n[0], h.length - n[0] - n[1], n[1]].forEach((v, j) => { oran[j].style.flexGrow = v; });
      [0, 1].forEach(i => { if (P[i].hak) miniYaz(i); });
    }
    // Küçük harita: oyuncu karesini kendi panelinde seçer, iki oyuncunun eli karışmaz
    function miniYaz(i) {
      const p = P[i], m = el(i).querySelector('.hy-mini'), al = alinir(h, i);
      p.imlec = Math.min(p.imlec, al.length - 1);
      m.hidden = false;
      m.innerHTML = `<p><b>${p.hak} kare</b> seç!</p><div class="hy-harita">${h.map((v, k) => `<button type="button" ${hucre(h, k)} data-k="${k}"${al.includes(k) ? ` data-al${al[p.imlec] === k ? ' data-imlec' : ''}` : ' disabled'} aria-label="${Math.floor(k / SUT) + 1}. satır, ${k % SUT + 1}. sütun">${KALE.includes(k) ? '🏰' : v === 1 - i && al.includes(k) ? '⚔️' : ''}</button>`).join('')}</div><small class="hy-tus">${TUS[i][0].toUpperCase()} ◀ · ${TUS[i][1].toUpperCase()} seç · ${TUS[i][2].toUpperCase()} ▶</small>`;
    }
    function kap(i, k) {
      const p = P[i]; if (bitti || !p.hak || !alinir(h, i).includes(k)) return;
      const caldi = h[k] >= 0; h[k] = i; p.hak--; ses(caldi ? 'parilti' : 'ziplama');
      haritaYaz(k);
      if (kalan <= 0 || !alinir(h, i).length) return bitir(i);
      if (!p.hak) { el(i).querySelector('.hy-mini').hidden = true; soruYaz(i); }
    }
    function soruYaz(i) {
      const p = P[i], e = el(i); p.soru = (q => Object.assign(SORU[q.ad](p.no, q.p), { p: q.p }))(sira[p.no % sira.length]); p.no++; p.kilit = false;
      e.classList.remove('bekle');
      e.querySelector('.hy-soru').innerHTML = `<span>${p.soru.m}</span>`; e.querySelector('.hy-not').innerHTML = '';
      e.querySelector('.hy-sec').innerHTML = p.soru.s.map((v, j) => `<button type="button" data-j="${j}">${yaz(v)}<kbd>${TUS[i][j].toUpperCase()}</kbd></button>`).join('');
    }
    function cevap(i, j) {
      const p = P[i]; if (bitti || p.kilit) return;
      const e = el(i), b = e.querySelectorAll('.hy-sec button')[j], v = p.soru.s[j]; if (!b) return;
      p.kilit = true;
      if (v === p.soru.c) {
        mac.dogru[i]++; b.classList.add('iyi'); ses('dogru');
        const n = sifir(p.soru.p); e.querySelector('.hy-not').innerHTML = `${yaz(p.soru.p)} → <b>${n} sıfır = ${n} kare!</b>`;
        setTimeout(() => { if (bitti) return; p.hak = n; p.imlec = 0; miniYaz(i); }, 600);
      } else {
        mac.yanlis[i]++; b.classList.add('kotu'); ses('yanlis'); e.classList.add('bekle');
        e.querySelectorAll('.hy-sec button')[p.soru.s.indexOf(p.soru.c)].classList.add('iyi');
        e.querySelector('.hy-not').innerHTML = p.soru.n;
        setTimeout(() => { if (!bitti) soruYaz(i); }, BEKLE);
      }
    }
    // pointerdown: iki oyuncu aynı anda dokunabilsin (click ikinci parmakta tetiklenmez)
    [0, 1].forEach(i => {
      const s = el(i).querySelector('.hy-sec');
      s.addEventListener('pointerdown', ev => { const b = ev.target.closest('button'); if (b) { ev.preventDefault(); cevap(i, +b.dataset.j); } });
      s.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b && ev.detail === 0) cevap(i, +b.dataset.j); }); // Enter / ekran okuyucu
    });
    [0, 1].forEach(i => {
      const m = el(i).querySelector('.hy-mini');
      m.addEventListener('pointerdown', ev => { const b = ev.target.closest('[data-al]'); if (b) { ev.preventDefault(); kap(i, +b.dataset.k); } });
      m.addEventListener('click', ev => { const b = ev.target.closest('[data-al]'); if (b && ev.detail === 0) kap(i, +b.dataset.k); });
    });
    tusla = t => TUS.forEach((d, i) => { const j = d.indexOf(t); if (j < 0) return; const p = P[i];
      if (!p.hak) return cevap(i, j);
      const al = alinir(h, i);
      if (j === 1) return kap(i, al[p.imlec]);
      p.imlec = (p.imlec + j - 1 + al.length) % al.length; miniYaz(i);
    });
    zaman = setInterval(() => {
      kalan--;
      if (kalan <= 0) {
        clearInterval(zaman);
        const a = say(h, 0), b = say(h, 1); if (a !== b) return bitir(a > b ? 0 : 1);
        const o = stage.querySelector('.hy-orta'); o.classList.add('altin'); o.innerHTML = '⚡ Berabere! İlk kareyi kapan kazanır'; return;
      }
      sureEl.textContent = kalan; if (kalan <= 10) sureEl.classList.add('az');
    }, 1000);
    function bitir(w) {
      if (bitti) return; bitti = true; clearInterval(zaman); tusla = null; P.forEach((p, i) => { p.hak = 0; el(i).querySelector('.hy-mini').hidden = true; });
      stage.querySelector('.hy-oyun').classList.add('son', 'kazanan' + w);
      mac.skor[w]++; mac.tur++;
      setTimeout(() => { if (!stage.querySelector('.hy-oyun.son')) return; mac.skor[w] === 2 ? sonuc(mac, w) : turTanit(mac, w); }, 2000);
    }
    haritaYaz(); soruYaz(0); soruYaz(1);
    // küçük ekranda iki panel de görünsün: oyunu üst menünün hemen altına kaydır
    const oy = stage.querySelector('.hy-oyun').getBoundingClientRect(), ust = document.querySelector('.site-header');
    if (oy.bottom > innerHeight) scrollBy({ top: oy.top - (ust && /sticky|fixed/.test(getComputedStyle(ust).position) ? ust.offsetHeight : 0) - 8, behavior: 'instant' });
  }

  function sonuc(mac, w) {
    dur(); ses('tebrik');
    stage.innerHTML = `<div class="hy-kart"><div class="hy-kupa">🏆</div><h2>${IK[w]} ${AD[w]} şampiyon!</h2>
      <div class="hy-tablo">${[w, 1 - w].map((i, s) => `<div class="o${i}"><b>${s ? '🥈' : '🥇'} ${AD[i]}</b><strong>${mac.skor[i]} tur</strong><small>✓ ${mac.dogru[i]} doğru · ✗ ${mac.yanlis[i]} yanlış</small></div>`).join('')}</div>
      <p>10, 100, 1000 ile <b>çarparken</b> sağa sıfır <b>yaz</b>, <b>bölerken</b> sağdan sıfır <b>sil</b>.</p>
      <div class="btns g-result-btns"><button class="btn btn-yellow" id="hyRovans">⚔️ Rövanş</button><a class="btn btn-lilac" href="oyun-adasi.html">🏝️ Oyun Adası</a></div></div>`;
    stage.querySelector('#hyRovans').addEventListener('click', yeniMac);
    try { confetti(); } catch (e) {}
  }

  addEventListener('keydown', e => { if (!tusla || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; tusla(e.key.toLocaleLowerCase('tr')); });
  if (/[?&]test\b/.test(location.search)) window.__hy = { SORU, SIRA, alinir, yeniHarita, turSirasi };
  giris();
})();
