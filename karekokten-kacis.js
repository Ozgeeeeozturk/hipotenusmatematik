/* Karekökten Kaçış (8. sınıf): sayıyı algoritmada asal çarpanlarına ayır, aynı iki çarpanı eşleştir;
   her çift kökün dışına TEK sayı olarak çıkar, eşi olmayan içeride kalır. */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const SAYILAR = [72, 48, 32, 105, 50, 180, 120, 196], ASAL = [2, 3, 5, 7, 11];
  const YE = { 2: 'ye', 3: 'e', 5: 'e', 7: 'ye', 11: 'e' };
  const carp = l => l.reduce((a, b) => a * b, 1);
  const kok = ic => `<span class="kk-kok"><svg viewBox="0 0 24 40" preserveAspectRatio="none" aria-hidden="true"><path d="M1 24 L6 21 L13 38 L23 1.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><span>${ic}</span></span>`;
  const nokta = l => l.map(x => `<b>${x}</b>`).join('<i>·</i>');

  let idx = 0, puan = 0;
  const basa = () => { const h = document.querySelector('.site-header'); scrollTo({ top: Math.max(0, stage.getBoundingClientRect().top + scrollY - (h ? h.offsetHeight : 0) - 4), behavior: 'instant' }); };

  function tur() {
    const N = SAYILAR[idx];
    let kalan = N, hatasiz = true, secili = null, mesgul = false;
    const satir = [N], bolen = [], dis = [];
    let ic = []; // {p, id}
    stage.innerHTML = `
      ${progressBar(idx, SAYILAR.length)}
      <div class="kk-duzen">
        <div class="kk-alg"><h3>🧮 Çarpan algoritması</h3><table class="fy-al-tablo" id="kkTablo"></table><div id="kkAsal"></div></div>
        <div class="kk-ana"><span class="fy-qno">${idx + 1}. Sayı: √${N}</span>
          <div class="kk-ev" id="kkEv"></div>
          <p class="kk-yon" id="kkYon"></p><div id="kkIs"></div>
          <p class="kk-not" id="kkNot" aria-live="polite"></p>
          <div class="aci-actions" id="kkIleri"></div></div>
      </div>`;
    const $ = s => stage.querySelector(s);
    const not = (t, ok) => { if (!ok) hatasiz = false; const m = $('#kkNot'); m.className = 'kk-not ' + (ok ? 'tam' : 'yok'); m.innerHTML = t; };

    function tablo() {
      $('#kkTablo').innerHTML = `<tbody>${satir.map((n, i) => `<tr><td>${n}</td><td class="fy-al-bol">${i < bolen.length ? `<span class="fy-al-p">${bolen[i]}</span>` : n > 1 ? '<span class="fy-al-h aktif">?</span>' : ''}</td></tr>`).join('')}</tbody>`;
    }
    const tas = (o, c = '') => `<button class="kk-tas p${o.p} ${c}" data-id="${o.id}" aria-label="${o.p} çarpanı">${o.p}</button>`;
    const sabit = (n, c = '') => `<span class="kk-tas ${c}">${n}</span>`;
    const ara = '<i class="kk-n">·</i>';
    function ev(dokun) {
      const icerik = ic.map(o => (dokun ? tas(o, o === secili ? 'secili' : '') : sabit(o.p, 'p' + o.p)));
      if (kalan > 1) icerik.push(sabit(kalan, 'kalan'));
      $('#kkEv').innerHTML = `<div class="kk-sira">${dis.map(p => sabit(p, `disari p${p}`)).join(ara)}${icerik.length ? kok(icerik.join(ara)) : ''}</div>`;
      if (dokun) stage.querySelectorAll('button.kk-tas').forEach(b => b.addEventListener('click', () => sec(+b.dataset.id)));
    }

    // 1) Algoritma: bölen asal sayıyı seç
    function ayir() {
      tablo(); ev();
      $('#kkYon').innerHTML = `<b>${kalan}</b> hangi asal sayıya bölünür? Algoritmadan seç.`;
      $('#kkAsal').innerHTML = `<div class="kk-asal">${ASAL.map(p => `<button data-p="${p}">${p}</button>`).join('')}</div>`;
      stage.querySelectorAll('.kk-asal button').forEach(b => b.addEventListener('click', () => {
        const p = +b.dataset.p;
        if (kalan % p) { b.disabled = true; not(`${kalan}, ${p}’${YE[p]} tam bölünmez.`); return; }
        bolen.push(p); ic.push({ p, id: ic.length }); not(`✓ ${kalan} ÷ ${p} = ${kalan / p}`, 1);
        kalan /= p; satir.push(kalan);
        if (kalan > 1) ayir(); else { $('#kkAsal').innerHTML = `<p class="kk-esit">${N} = ${bolen.join(' · ')}</p>`; tablo(); kacis(); }
      }));
    }

    // 2) Aynı iki çarpan birlikte çıkar
    function kacis() {
      ev(true);
      $('#kkYon').innerHTML = idx < 2 ? 'Kökün içinden <b>aynı iki sayıya</b> dokun. İkisi birlikte dışarı <b>tek sayı</b> olarak çıkar.' : '<b>Aynı iki sayıyı</b> bul ve dışarı çıkar.';
      $('#kkIs').innerHTML = '<button class="btn btn-lilac" id="kkBitti">Çıkacak çift kalmadı</button>';
      $('#kkBitti').addEventListener('click', () => {
        if (mesgul) return;
        const cift = ic.find((o, i) => ic.some((q, j) => j > i && q.p === o.p));
        if (cift) { not(`İçeride hâlâ aynı iki sayı var: <b>${cift.p}</b> ve <b>${cift.p}</b>.`); return; }
        secili = null; sonucAdim();
      });
    }
    function sec(id) {
      if (mesgul) return;
      const o = ic.find(x => x.id === id);
      if (secili === o) { secili = null; ev(true); return; }
      if (!secili) { secili = o; ev(true); return; }
      if (secili.p !== o.p) { not(`<b>${secili.p}</b> ile <b>${o.p}</b> aynı değil. Kökten çıkmak için <b>iki tane aynı</b> sayı gerekir.`); secili = null; ev(true); return; }
      mesgul = true;
      const cift = [secili.id, o.id];
      cift.forEach(x => { const b = stage.querySelector(`.kk-tas[data-id="${x}"]`); if (b) b.classList.add('kacan'); });
      setTimeout(() => {
        ic = ic.filter(x => !cift.includes(x.id)); dis.push(o.p); secili = null; mesgul = false; ev(true);
        not(`🎉 √(${o.p} · ${o.p}) = √${o.p * o.p} = ${o.p} → dışarı <b>bir tane ${o.p}</b> çıktı.`, 1);
        if (!ic.length) sonucAdim();
      }, 550);
    }

    // 3) Dışarıdakileri çarp, içeridekileri çarp
    function sonucAdim() {
      ev(); $('#kkIs').innerHTML = '';
      const kutu = [];
      if (dis.length > 1) kutu.push({ ad: 'Dışarıdakileri çarp', l: dis });
      if (dis.length && ic.length > 1) kutu.push({ ad: 'İçeridekileri çarp', l: ic.map(o => o.p) });
      const sor = () => {
        const K = kutu.shift(); if (!K) { bitti(); return; }
        const d = carp(K.l); let yaz = '';
        $('#kkYon').innerHTML = `<b>${K.ad}</b>: ${K.l.join(' · ')} = ?`;
        $('#kkIs').innerHTML = `<div class="kk-yazim"><span>${K.l.join(' · ')} =</span><output id="kkYaz">?</output></div><div class="fy-al-kl kk-kl">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(x => `<button data-k="${x}">${x}</button>`).join('')}<button data-k="sil" aria-label="Sil">⌫</button><button data-k="ok" class="tamam" aria-label="Tamam">✓</button></div>`;
        const bas = k => {
          if (k === 'sil') yaz = yaz.slice(0, -1); else if (k !== 'ok') { if (yaz.length < 4) yaz += k; }
          else if (yaz) {
            if (+yaz === d) { not(`✓ ${K.l.join(' · ')} = ${d}`, 1); klavye = null; sor(); return; }
            not(+yaz === K.l.reduce((a, b) => a + b, 0) ? 'Topladın! Bu sayılar <b>çarpılır</b>.' : `Tekrar çarp: ${K.l.join(' · ')}`); yaz = '';
          }
          $('#kkYaz').textContent = yaz || '?';
        };
        klavye = bas;
        stage.querySelectorAll('.kk-kl button').forEach(b => b.addEventListener('click', () => bas(b.dataset.k)));
      };
      sor();
    }

    function bitti() {
      if (hatasiz) puan++;
      const a = carp(dis), b = carp(ic.map(o => o.p)), es = '<em>=</em>';
      const son = `<strong>${dis.length ? a : ''}${ic.length ? kok(b) : ''}</strong>`;
      const p = [kok(N), kok(nokta(bolen))];
      if (dis.length > 1 || (dis.length && ic.length > 1)) p.push(nokta(dis) + (ic.length ? (dis.length ? '<i>·</i>' : '') + kok(nokta(ic.map(o => o.p))) : ''));
      const yazdir = l => { $('#kkEv').innerHTML = `<div class="kk-zincir">${l.join(es)}${es}${son}</div>`; return sigdir(); };
      if (yazdir(p) < 17 && p.length > 2) yazdir([p[0], p[2]]); // telefonda yazı okunur kalsın
      $('#kkYon').innerHTML = ''; $('#kkIs').innerHTML = '';
      const m = !dis.length ? `Hiçbir çarpanın eşi yok, kimse çıkamadı. <b>√${N}</b> olduğu gibi kalır.`
        : !ic.length ? `Herkes eşini buldu, içeride kimse kalmadı: <b>${N} tam kare sayı</b>.`
          : `Eşi olan çıktı, eşi olmayan <b>${ic.map(o => o.p).join(', ').replace(/, (?=[^,]*$)/, ' ve ')}</b> içeride kaldı.`;
      $('#kkNot').className = 'kk-not tam'; $('#kkNot').innerHTML = `${hatasiz ? '⭐ Hatasız!' : '✓ Tamamladın.'} ${m}`;
      const son_ = idx + 1 >= SAYILAR.length;
      $('#kkIleri').innerHTML = `<button class="btn btn-yellow" id="kkSon">${son_ ? 'Bitir 🏁' : 'Sonraki Sayı →'}</button>`;
      const s = $('#kkSon'); s.focus({ preventScroll: true });
      s.addEventListener('click', () => { idx++; son_ ? bitis() : tur(); basa(); });
    }
    klavye = null;
    ayir();
  }

  // Bilgisayar klavyesiyle de yazılabilsin
  let klavye = null;
  document.addEventListener('keydown', e => {
    if (!klavye || (e.target.matches && e.target.matches('input,textarea'))) return;
    const k = /^\d$/.test(e.key) ? e.key : e.key === 'Backspace' ? 'sil' : e.key === 'Enter' ? 'ok' : null;
    if (k) { e.preventDefault(); klavye(k); }
  });
  // İşlem zinciri tek satıra sığana kadar küçülür
  function sigdir() {
    const x = stage.querySelector('.kk-zincir'); if (!x) return 99;
    x.style.fontSize = '';
    const k = x.parentElement, c = getComputedStyle(k), yer = k.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), p = parseFloat(getComputedStyle(x).fontSize);
    const y = Math.min(p, Math.floor(p * yer / x.offsetWidth * 97) / 100);
    x.style.fontSize = y + 'px';
    return y;
  }
  addEventListener('resize', sigdir);

  function bitis() {
    klavye = null;
    const p = puan / SAYILAR.length, y = p >= 0.9 ? 3 : p >= 0.6 ? 2 : p > 0 ? 1 : 0;
    const S = { 72: [6, 2], 48: [4, 3], 32: [4, 2], 105: [1, 105], 50: [5, 2], 180: [6, 5], 120: [2, 30], 196: [14, 1] };
    stage.innerHTML = `
      <div class="g-result">
        <div class="g-stars" aria-label="${y} yıldız">${[1, 2, 3].map(k => `<span class="${k <= y ? 'on' : ''}">★</span>`).join('')}</div>
        <h2>Kaçış tamamlandı!</h2>
        <div class="g-score"><b>${puan}</b><span>/ ${SAYILAR.length}</span></div>
        <p class="g-time">Hatasız çözülen sayı</p>
        <div class="kk-ozet">${SAYILAR.map(n => `<span>${kok(n)} = ${S[n][0] > 1 ? S[n][0] : ''}${S[n][1] > 1 ? kok(S[n][1]) : ''}</span>`).join('')}</div>
        <div class="btns g-result-btns">
          <button class="btn btn-yellow" id="kkBas">↻ Baştan Başla</button>
          <a class="btn btn-lilac" href="oyunlar.html">🎲 Diğer Oyunlar</a>
        </div>
      </div>`;
    stage.querySelector('#kkBas').addEventListener('click', () => { idx = 0; puan = 0; tur(); });
    if (y >= 2) confetti();
  }
  tur();
})();
