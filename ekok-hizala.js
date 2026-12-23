/* EKOK ile Hizalama Problemleri (8. sınıf): "nesne + boşluk" tekrarları iki sırada aynı uzunlukta biter → uzunluk ortak kattır.
   Sorular, sayılar ve çizimler Hipotenüs’e aittir. */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const gcd = (a, b) => (b ? gcd(b, a % b) : a), lcm = (a, b) => a / gcd(a, b) * b;
  const INK = '#2D2440';

  // sira: w nesne uzunluğu, bos aralık (cm) · uzunluk koşulu: lo < L < hi · ist: 'az' | 'fazla' | 'tek' · M: tahtanın sonu
  const ROUNDS = [
    { tur: 'cizgi', lo: 100, ist: 'az', M: 200, sor: 'uzunluk',
      sira: [{ ad: 'Alt basamak', tip: 'saksi', w: 9, bos: 6, r: '#FFB27A' }, { ad: 'Üst basamak', tip: 'ciceklik', w: 12, bos: 8, r: '#C8A2E8' }],
      story: 'Nehir, balkonundaki <b>eşit uzunluktaki</b> iki basamağı süslüyor. Alt basamağa ağız genişliği <b>9 cm</b> olan saksıları <b>6 cm</b> aralıkla, üst basamağa <b>12 cm</b> uzunluğundaki çiçeklikleri <b>8 cm</b> aralıkla diziyor. İki basamakta da ilk nesne en başta duruyor, son nesneden sonra da aynı aralık kalıyor.',
      q: 'Basamaklar 1 metreden uzun olduğuna göre bir basamağın uzunluğu <b>en az</b> kaç cm’dir?', siklar: [60, 120, 180, 300], cevap: 120, birim: ' cm' },
    { tur: 'cizgi', lo: 150, hi: 200, ist: 'tek', M: 220, sor: 'uzunluk',
      sira: [{ ad: '1. kumaş', tip: 'kare', w: 6, bos: 6, r: '#9EE6C9', alan: 36 }, { ad: '2. kumaş', tip: 'kare', w: 7, bos: 2, r: '#FFB3C4', alan: 49 }],
      story: 'Zehra Usta, aynı uzunlukta iki kumaş şeride kare motifler işliyor. Birinci şeritte her motifin alanı <b>36 cm²</b>, motiflerin arası <b>6 cm</b>; ikinci şeritte her motifin alanı <b>49 cm²</b>, motiflerin arası <b>2 cm</b>. Motifler şeridin başından başlıyor, her şerit bir aralıkla bitiyor.',
      q: 'Şeritlerin uzunluğu <b>150 cm ile 200 cm arasında</b> olduğuna göre bir şerit kaç cm’dir?', siklar: [162, 168, 180, 198], cevap: 180, birim: ' cm' },
    { tur: 'cember', hi: 300, ist: 'fazla', M: 320, sor: 'yaricap',
      sira: [{ ad: '1. çark', w: 18, bos: 0, r: '#FFD84D' }, { ad: '2. çark', w: 24, bos: 0, r: '#9EE6C9' }],
      story: 'Okul şenliği için <b>yarıçapları eşit</b> iki çark hazırlanıyor. Birinci çark, yay uzunluğu <b>18 cm</b> olan eş dilimlerle; ikinci çark, yay uzunluğu <b>24 cm</b> olan eş dilimlerle hiç boşluk kalmadan tamamen kaplanıyor. <span class="eh-bilgi">Çemberin çevresi = 2 · π · r (π yerine 3 al)</span>',
      q: 'Çarkların çevresi 300 cm’den kısa olduğuna göre yarıçapları <b>en fazla</b> kaç cm’dir?', siklar: [36, 48, 50, 96], cevap: 48, birim: ' cm' },
    { tur: 'cizgi', hi: 400, ist: 'fazla', M: 430, sor: 'uzunluk',
      sira: [{ ad: 'Sarı tren', tip: 'vagon', w: 11, bos: 4, r: '#FFD84D' }, { ad: 'Pembe tren', tip: 'vagon', w: 15, bos: 3, r: '#FFB3C4' }],
      story: 'Oyuncak müzesinde yan yana iki tren aynı uzunlukta. Sarı trenin vagonları <b>11 cm</b>, vagon arkasındaki bağlantı parçaları <b>4 cm</b>; pembe trenin vagonları <b>15 cm</b>, bağlantı parçaları <b>3 cm</b>. Son vagonların arkasında da birer bağlantı parçası var.',
      q: 'Trenler 4 metreden kısa olduğuna göre bir trenin uzunluğu <b>en fazla</b> kaç cm’dir?', siklar: [90, 270, 360, 390], cevap: 360, birim: ' cm' },
    { tur: 'cizgi', lo: 350, hi: 450, ist: 'tek', M: 480, sor: 'adet',
      sira: [{ ad: '1. sıra', tip: 'tas', w: 16, bos: 4, r: '#8FC7F2' }, { ad: '2. sıra', tip: 'tas', w: 21, bos: 4, r: '#FFB27A' }],
      story: 'Bir bahçe yolunun iki kenarına taş diziliyor. Bir kenarda <b>16 cm</b> uzunluğundaki mavi taşlar, diğer kenarda <b>21 cm</b> uzunluğundaki turuncu taşlar kullanılıyor. Her taştan sonra <b>4 cm</b> çim bırakılıyor ve iki kenar da aynı noktada bitiyor.',
      q: 'Yolun uzunluğu <b>350 cm ile 450 cm arasında</b> olduğuna göre iki kenarda <b>toplam kaç taş</b> kullanılmıştır?', siklar: [9, 20, 36, 45], cevap: 36, birim: ' taş' },
    { tur: 'cember', lo: 200, ist: 'az', M: 320, sor: 'yaricap',
      sira: [{ ad: '1. örtü', w: 8, bos: 4, r: '#C8A2E8' }, { ad: '2. örtü', w: 14, bos: 4, r: '#8FC7F2' }],
      story: 'Daire biçimli, <b>eş büyüklükte</b> iki masa örtüsünün kenarına çepeçevre dantel dikiliyor. Birinci örtüde <b>8 cm</b> dantelden sonra <b>4 cm</b>, ikinci örtüde <b>14 cm</b> dantelden sonra <b>4 cm</b> boşluk bırakılıyor. Bu düzen çember boyunca hiç bozulmadan tamamlanıyor. <span class="eh-bilgi">Çemberin çevresi = 2 · π · r (π yerine 3 al)</span>',
      q: 'Örtülerin çevresi 2 metreden uzun olduğuna göre yarıçapları <b>en az</b> kaç cm’dir?', siklar: [6, 30, 36, 72], cevap: 36, birim: ' cm' },
  ];
  const AD_ = { saksi: 'saksı', ciceklik: 'çiçeklik', kare: 'motif', vagon: 'vagon', tas: 'taş' };
  // “15”, “15 cm” ve “9+6” aynı kabul edilir
  const oku = t => (String(t).match(/\d+/g) || []).reduce((a, b) => a + +b, 0);
  ROUNDS.forEach(R => { R.u = R.sira.map(s => s.w + s.bos); R.ekok = lcm(R.u[0], R.u[1]); });
  const uygun = (R, L) => (!R.lo || L > R.lo) && (!R.hi || L < R.hi);
  const katlar = R => { const l = []; for (let k = R.ekok; k <= R.M; k += R.ekok) l.push(k); return l; };
  const dogruL = R => { const l = katlar(R).filter(k => uygun(R, k)); return R.ist === 'fazla' ? l[l.length - 1] : l[0]; };
  const sart = R => (R.lo && R.hi ? `${R.lo} ile ${R.hi} cm arasında` : R.lo ? `${R.lo} cm’den uzun` : `${R.hi} cm’den kısa`);

  // ---------- Özgün çizimler ---------- (dar ekranda 400 birimlik tuval: yazılar okunur kalsın)
  const dar = () => matchMedia('(max-width:600px)').matches;
  const yuz = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="-5" cy="0" r="1.8" fill="${INK}"/><circle cx="5" cy="0" r="1.8" fill="${INK}"/><path d="M-3 3.5 Q0 7 3 3.5" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/><circle cx="-9" cy="3.5" r="2" fill="#F48FB1" opacity=".6"/><circle cx="9" cy="3.5" r="2" fill="#F48FB1" opacity=".6"/></g>`;
  const cz = `stroke="${INK}" stroke-width="2" stroke-linejoin="round"`;
  function nesne(s, x, w, y) { // y: taban çizgisi
    const o = x + w / 2;
    if (s.tip === 'saksi') return `<path d="M${o} ${y - 34} q-15 -4 -13 -18 q13 0 13 16 q1 -18 14 -17 q1 14 -14 19Z" fill="#7FD3AE" ${cz}/><path d="M${x + 5} ${y - 26} L${x + 10} ${y} H${x + w - 10} L${x + w - 5} ${y - 26}Z" fill="${s.r}" ${cz}/><rect x="${x}" y="${y - 34}" width="${w}" height="9" rx="3" fill="${s.r}" ${cz}/>${yuz(o, y - 15, .85)}`;
    if (s.tip === 'ciceklik') return [.2, .5, .8].map((t, i) => { const c = x + w * t, h = y - 40 - (i % 2) * 6; return `<line x1="${c}" y1="${h}" x2="${c}" y2="${y - 24}" stroke="#2E9E78" stroke-width="2.5"/><circle cx="${c}" cy="${h}" r="6.5" fill="${['#FFD84D', '#FFB3C4', '#FFD84D'][i]}" ${cz}/><circle cx="${c}" cy="${h}" r="2" fill="${INK}"/>`; }).join('') + `<rect x="${x}" y="${y - 26}" width="${w}" height="26" rx="5" fill="${s.r}" ${cz}/>${yuz(o, y - 15, .95)}`;
    if (s.tip === 'kare') { const c = y - w / 2; return `<rect x="${x}" y="${y - w}" width="${w}" height="${w}" rx="2" fill="${s.r}" ${cz}/><rect x="${x + 4}" y="${y - w + 4}" width="${w - 8}" height="${w - 8}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/><text x="${o}" y="${c + 5}" text-anchor="middle" class="eh-ic">${s.alan} cm²</text>`; }
    if (s.tip === 'vagon') return `<rect x="${x}" y="${y - 38}" width="${w}" height="30" rx="7" fill="${s.r}" ${cz}/><rect x="${x + 6}" y="${y - 45}" width="${w - 12}" height="8" rx="4" fill="#fff" ${cz}/>${yuz(o, y - 25)}<circle cx="${x + w * .25}" cy="${y - 6}" r="6" fill="#fff" ${cz}/><circle cx="${x + w * .75}" cy="${y - 6}" r="6" fill="#fff" ${cz}/>`;
    return `<rect x="${x}" y="${y - 26}" width="${w}" height="26" rx="10" fill="${s.r}" ${cz}/><path d="M${x + 9} ${y - 19} q6 -3 12 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>${yuz(o, y - 13, .9)}`;
  }
  const olcu = (a, b, y, t) => `<path d="M${a + 1} ${y} H${b - 1} M${a + 6} ${y - 4} L${a + 1} ${y} L${a + 6} ${y + 4} M${b - 6} ${y - 4} L${b - 1} ${y} L${b - 6} ${y + 4}" fill="none" stroke="#C2415B" stroke-width="1.8"/><text x="${(a + b) / 2}" y="${y + 17}" text-anchor="middle" class="eh-olcu">${t}</text>`;

  function cizgiSekil(R) {
    const D = dar(), X0 = D ? 8 : 96, X1 = D ? 370 : 690, k = (X1 - X0) / ((D ? 3.75 : 4.75) * Math.max(...R.u)), H = D ? 126 : 112, Y0 = D ? 84 : 66;
    let g = '';
    R.sira.forEach((s, i) => {
      const y = Y0 + i * H, u = R.u[i], n = Math.floor(((X1 - X0) / k - u * 1.5) / u);
      g += `<rect x="${X0}" y="${y}" width="${X1 - X0}" height="7" rx="2" fill="#E9DFF5" stroke="${INK}" stroke-width="1.5"/><text x="${D ? X0 : X0 - 10}" y="${D ? y - 62 : y - 10}" text-anchor="${D ? 'start' : 'end'}" class="eh-ad">${s.ad}</text>`;
      const koy = (x, ilk) => nesne(s, x, s.w * k, y) + (s.tip === 'vagon' ? `<line x1="${x + s.w * k}" y1="${y - 14}" x2="${x + u * k}" y2="${y - 14}" stroke="${INK}" stroke-width="4"/>` : '')
        + (ilk && s.tip !== 'kare' ? olcu(x, x + s.w * k, y + 17, `${s.w} cm`) : '') + (ilk && D && s.tip !== 'kare' ? '' : olcu(x + s.w * k, x + u * k, y + 17, `${s.bos} cm`));
      for (let j = 0; j < n; j++) g += koy(X0 + j * u * k, j === 0);
      const a = X0 + n * u * k, b = X1 - u * k;
      g += [-9, 0, 9].map(d => `<circle cx="${(a + b) / 2 + d}" cy="${y - 14}" r="2.6" fill="${INK}"/>`).join('') + koy(b);
    });
    return `<svg viewBox="0 0 ${D ? 400 : 700} ${Y0 + H + 40}" class="eh-sekil" role="img" aria-label="Her sırada nesne ve aralık düzenli tekrarlanıyor; iki sıra aynı uzunlukta bitiyor">${g}</svg>`;
  }

  // Çember: L verilirse o uzunluğa kadar dilimlenir (tam = kapanmış çember); verilmezse soru şekli
  function cemberSekil(R, n, tam) {
    const D = dar(), r = D ? 72 : 84;
    const P = (cx, a) => [cx + r * Math.sin(a), 100 - r * Math.cos(a)].map(v => v.toFixed(1)).join(' ');
    const dilim = (cx, a, b, renk, op) => `<path d="M${cx} 100 L${P(cx, a)} A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${P(cx, b)}Z" fill="${renk}" stroke="${INK}" stroke-width="1.6" ${op || ''}/>`;
    const yay = (cx, a, b, renk) => `<path d="M${P(cx, a)} A${r} ${r} 0 0 1 ${P(cx, b)}" fill="none" stroke="${renk}" stroke-width="11"/>`;
    let g = '';
    R.sira.forEach((s, i) => {
      const cx = D ? 90 + i * 195 : 175 + i * 350, cevre = tam ? n[i] * R.u[i] : dogruL(R), ta = 2 * Math.PI / cevre, say = tam ? n[i] : 3;
      g += `<circle cx="${cx}" cy="100" r="${r}" fill="${s.bos ? '#FBF8FE' : '#fff'}" stroke="${INK}" stroke-width="2"/>`;
      for (let j = 0; j < say; j++) { const a = j * R.u[i] * ta; g += s.bos ? yay(cx, a, a + s.w * ta, s.r) : dilim(cx, a, a + s.w * ta, s.r); }
      if (!tam) {
        g += [2.9, 3.14, 3.38].map(a => `<circle cx="${cx + 62 * Math.sin(a)}" cy="${100 - 62 * Math.cos(a)}" r="2.8" fill="${INK}"/>`).join('');
        const et = (a, t) => `<text x="${cx + (r + 12) * Math.sin(a)}" y="${100 - (r + 12) * Math.cos(a) + 4}" class="eh-olcu">${t}</text>`;
        g += et(s.w * ta / 2, `${s.w} cm`); if (s.bos) g += et((R.u[i] + s.w + s.bos / 2) * ta, `${s.bos} cm`);
      }
      g += `<circle cx="${cx}" cy="100" r="3.5" fill="${INK}"/>${tam ? '' : `<line x1="${cx}" y1="100" x2="${cx - r}" y2="100" stroke="${INK}" stroke-width="1.6" stroke-dasharray="4 3"/><text x="${cx - r / 2}" y="94" text-anchor="middle" class="eh-ad">r</text>`}
        <text x="${cx}" y="208" text-anchor="middle" class="eh-ad">${s.ad}${tam ? `: ${n[i]} tekrar` : ''}</text>`;
    });
    return `<svg viewBox="0 -8 ${D ? 400 : 700} 222" class="eh-sekil" role="img" aria-label="Yarıçapları eşit iki çember; kenarları düzenli tekrarla kaplanıyor">${g}</svg>`;
  }

  // Tahta: tekrarlar uç uca eklenir, hedef bölge sarı
  function tahta(R, n) {
    const D = dar(), X0 = 12, W = D ? 376 : 676, k = W / R.M, L = n.map((c, i) => c * R.u[i]), es = L[0] === L[1];
    const a = X0 + (R.lo || 0) * k, b = X0 + (R.hi || R.M) * k;
    let g = `<rect x="${a}" y="24" width="${b - a}" height="112" fill="#FFF4C2"/><text x="${D ? Math.min(285, Math.max(115, (a + b) / 2)) : (a + b) / 2}" y="16" text-anchor="middle" class="eh-hedef">🎯 ${sart(R)}</text>
      <path d="${R.lo ? `M${a} 24 V136` : ''}${R.hi ? `M${b} 24 V136` : ''}" stroke="#D9A900" stroke-width="2" stroke-dasharray="5 4"/>`;
    R.sira.forEach((s, i) => {
      const y = 36 + i * 50;
      g += `<rect x="${X0}" y="${y}" width="${W}" height="34" rx="4" fill="#fff" fill-opacity=".55" stroke="#DCD0EC" stroke-width="1.5"/>`;
      for (let j = 0; j < n[i]; j++) { const x = X0 + j * R.u[i] * k; g += (s.bos ? `<rect x="${x + s.w * k}" y="${y + 13}" width="${s.bos * k}" height="8" fill="#CFC4DF"/>` : '') + `<rect x="${x}" y="${y + 3}" width="${s.w * k}" height="28" rx="3" fill="${s.r}" stroke="${INK}" stroke-width="1.4"/>`; }
      const x = X0 + L[i] * k; g += `<line x1="${x}" y1="${y - 4}" x2="${x}" y2="${y + 38}" stroke="${es ? '#2E9E78' : '#C2415B'}" stroke-width="3.5"/>`;
    });
    if (es) { const x = X0 + L[0] * k; g += `<line x1="${x}" y1="26" x2="${x}" y2="138" stroke="#2E9E78" stroke-width="3.5"/><text x="${Math.min(W - 16, Math.max(36, x))}" y="156" text-anchor="middle" class="eh-es">${L[0]} cm</text>`; }
    return `<svg viewBox="0 0 ${D ? 400 : 700} 162" class="eh-tahta" role="img" aria-label="1. sıra ${L[0]} cm, 2. sıra ${L[1]} cm">${g}</svg>`;
  }

  function acikla(R) {
    const L = dogruL(R), [a, b] = R.u, liste = katlar(R).slice(0, 5).join(', ');
    const son = R.sor === 'uzunluk' ? '' : R.sor === 'yaricap' ? ` Çevre 2 · 3 · r = ${L} → <b>r = ${L / 6} cm</b>.` : ` ${L} ÷ ${a} = ${L / a} ve ${L} ÷ ${b} = ${L / b} → toplam <b>${L / a + L / b}</b> taş.`;
    return `Tekrarlar ${a} cm ve ${b} cm → ${R.tur === 'cember' ? 'çevre' : 'uzunluk'} ikisinin de katı. EKOK(${a}, ${b}) = <b>${R.ekok}</b>; katları ${liste}… ${sart(R)}${R.ist === 'tek' ? '' : R.ist === 'az' ? ' en küçüğü' : ' en büyüğü'}: <b>${L} cm</b>.${son}`;
  }

  let idx = 0, score = 0;
  function round() {
    const R = ROUNDS[idx], cemb = R.tur === 'cember', n = [1, 1];
    let bulundu = false, basla = false;
    stage.innerHTML = `
      ${progressBar(idx, ROUNDS.length)}
      <div class="fy-duzen eh-duzen"><div class="fy-sol">
        <div class="fy-qbox"><span class="fy-qno">${idx + 1}. Soru</span><p>${R.story}</p><div id="ehSekil">${cemb ? cemberSekil(R) : cizgiSekil(R)}</div><p class="fy-qask">${R.q}</p></div>
        <div class="pg-quiz"><p class="pg-q">Cevabını seç</p>
          <div class="g-options pg-opts">${R.siklar.map((v, i) => `<button class="g-opt c${i}" data-v="${v}"><b>${'ABCD'[i]}</b>${v}${R.birim}</button>`).join('')}</div>
          <p class="pg-fb" id="ehFb" aria-live="polite"></p></div>
        <div class="aci-actions" id="ehActions"></div>
        <div class="eh-adim" id="ehIki" hidden></div>
      </div><div class="fy-sag">
        <div class="eh-adim" id="ehBir"></div>
        <div class="fy-alg" id="ehAlg" aria-label="Çarpan algoritması"><h3>🧮 Çarpan algoritması</h3><p class="fy-al-yon">Önce bir tekrarın uzunluğunu bul; sayılar buraya gelecek.</p></div>
      </div></div>`;
    const $ = s => stage.querySelector(s);

    // 1. adım: bir tekrar = nesne + aralık
    function birinci() {
      $('#ehBir').innerHTML = `<h3><i>1</i> Bir tekrar kaç cm?</h3><p>Tüm uzunluğu değil, yalnız <b>1 ${AD_[R.sira[0].tip] || 'dantel'} + 1 boşluk</b> uzunluğunu yaz.</p>
        <div class="eh-gir">${R.sira.map((s, i) => `<label style="--c:${s.r}"><span>${s.ad}<small>1 ${AD_[s.tip] || 'dantel'} + 1 boşluk</small></span><input type="text" inputmode="numeric" autocomplete="off" data-i="${i}" placeholder="?"><span>cm</span></label>`).join('')}<button class="btn btn-yellow" id="ehKon">Kontrol Et</button></div>
        <p class="eh-msg" id="ehMsg1" aria-live="polite"></p>`;
      const gir = [...stage.querySelectorAll('.eh-gir input')];
      const bak = () => {
        const msg = $('#ehMsg1'), y = gir.findIndex((g, i) => oku(g.value) !== R.u[i]);
        gir.forEach((g, i) => { g.className = !g.value ? '' : oku(g.value) === R.u[i] ? 'tam' : 'yok'; });
        if (y < 0) { if (document.activeElement) document.activeElement.blur(); tamamBir(); return; }
        const s = R.sira[y], v = oku(gir[y].value);
        msg.className = 'eh-msg yok';
        msg.innerHTML = !v ? `${s.ad} kutusunu da doldur.` : s.alan && (v === s.alan || v === s.alan + s.bos) ? `${s.ad}: ${s.alan} cm² karenin <b>alanı</b>. Önce kenar uzunluğunu bul.`
          : v === s.w ? `${s.ad}: Nesneden sonraki <b>${s.bos} cm</b> boşluğu da ekle.` : v > R.u[y] && v % R.u[y] === 0 ? `${s.ad}: ${v} cm birden çok tekrarın uzunluğu. Burada yalnız <b>1 nesne + 1 boşluk</b> isteniyor.` : v === s.bos ? `${s.ad}: Yalnız boşluğu yazdın, nesneyi de ekle.` : `${s.ad}: nesne + boşluk kaç cm? Tekrar bak.`;
        gir[y].focus();
      };
      $('#ehKon').addEventListener('click', bak);
      gir.forEach((g, i) => {
        // Enter / ekran klavyesinde Tamam: önce boş kalan kutuya geç, ikisi doluysa kontrol et
        g.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); const bos = gir.find(x => !x.value); if (bos && g.value) bos.focus(); else bak(); });
        // ekran klavyesi açılınca kutular, düğme ve uyarı üstünde kalsın
        g.addEventListener('focus', () => setTimeout(() => {
          const k = document.querySelector('.sayi-klavye'), m = $('#ehMsg1'); if (!k || k.hidden || !m) return;
          const kr = k.getBoundingClientRect(), mr = m.getBoundingClientRect();
          if (mr.right > kr.left && mr.left < kr.right && mr.bottom > kr.top - 8) scrollBy({ top: mr.bottom - kr.top + 8, behavior: 'smooth' });
        }, 350));
      });
    }
    function tamamBir() {
      if (basla) return; basla = true;
      $('#ehBir').innerHTML = `<h3 class="ok"><i>✓</i> Bir tekrar: ${R.sira.map((s, i) => `${s.bos ? `${s.alan ? "kenar " : ""}${s.w} + ${s.bos} = ` : ''}<b>${R.u[i]} cm</b>`).join(' &nbsp;ve&nbsp; ')}</h3>`;
      $('#ehIki').hidden = false;
      $('#ehIki').innerHTML = `<h3><i>2</i> ${cemb ? 'Çevreyi düz bir şerit gibi aç, iki şeridi' : 'İki sırayı'} aynı yerde bitir</h3>
        <div id="ehTahta"></div>
        <div class="eh-kon">${R.sira.map((s, i) => `<div class="eh-satir" style="--c:${s.r}"><span>${s.ad}</span><button class="ea-b" data-i="${i}" data-d="-1" aria-label="${s.ad}: bir tekrar azalt">−</button><b id="ehL${i}"></b><button class="ea-b" data-i="${i}" data-d="1" aria-label="${s.ad}: bir tekrar ekle">+</button></div>`).join('')}</div>
        <div class="eh-ekle"><button class="btn btn-lilac" id="ehBlok" hidden>⧉ İki sıraya da ${R.ekok} cm ekle</button></div>
        <p class="eh-msg" id="ehMsg2" aria-live="polite"></p>`;
      stage.querySelectorAll('.eh-satir .ea-b').forEach(b => b.addEventListener('click', () => { n[+b.dataset.i] += +b.dataset.d; ciz(); }));
      $('#ehBlok').addEventListener('click', () => { R.u.forEach((u, i) => { n[i] += R.ekok / u; }); ciz(); });
      carpanAlgoritmasi($('#ehAlg'), R.u, 'ekok', kutu => kutu.insertAdjacentHTML('beforeend',
        `<div class="fy-type fy-type-alt ekok" role="status">📏 ${cemb ? 'Çevre' : 'Uzunluk'}, <b>EKOK’un katı</b> olmalı: ${[1, 2, 3].map(k => k * R.ekok).join(', ')}…</div>`));
      ciz();
    }
    function ciz() {
      const L = n.map((c, i) => c * R.u[i]), es = L[0] === L[1], msg = $('#ehMsg2');
      $('#ehTahta').innerHTML = tahta(R, n);
      R.sira.forEach((s, i) => { $(`#ehL${i}`).textContent = `${n[i]} × ${R.u[i]} = ${L[i]} cm`; });
      stage.querySelectorAll('.eh-satir .ea-b').forEach(b => { const i = +b.dataset.i, y = n[i] + +b.dataset.d; b.disabled = y < 1 || y * R.u[i] > R.M; });
      if (es) bulundu = true;
      const blok = $('#ehBlok'); blok.hidden = !bulundu; blok.disabled = Math.max(...L) + R.ekok > R.M;
      const oldu = es && uygun(R, L[0]);
      if (cemb) $('#ehSekil').innerHTML = oldu ? cemberSekil(R, n, true) : cemberSekil(R);
      msg.className = 'eh-msg' + (oldu ? ' tam' : es ? ' es' : '');
      msg.innerHTML = !es ? `${R.sira[L[0] < L[1] ? 0 : 1].ad} daha kısa. Ona bir tekrar ekle.`
        : !oldu ? `<b>${L[0]} cm</b>’de aynı hizaya geldiler, ${L[0]} ortak kat! ${R.lo && L[0] <= R.lo ? `Ama istenen ${sart(R)}; eklemeye devam et.` : `Ama istenen ${sart(R)}; bu fazla uzun.`}`
        : R.ist === 'tek' ? `🎯 <b>${L[0]} cm</b>: hem aynı hizada hem hedef bölgede!`
        : R.ist === 'fazla' ? `🎯 <b>${L[0]} cm</b> şartı sağlıyor. Hedef bölgede daha <b>büyük</b> bir ortak kat var mı?`
        : `🎯 <b>${L[0]} cm</b> şartı sağlıyor. Hedef bölgedeki <b>en küçük</b> ortak kat bu mu?`;
      if (oldu && R.sor !== 'uzunluk') msg.innerHTML += R.sor === 'yaricap' ? '<br>Soru çevreyi değil, <b>yarıçapı</b> istiyor.' : '<br>Soru uzunluğu değil, <b>toplam taş sayısını</b> istiyor.';
    }
    if (R.sira.every(s => !s.bos)) tamamBir(); else birinci();

    let done = false;
    stage.querySelectorAll('.pg-opts .g-opt').forEach(b => b.addEventListener('click', () => {
      if (done) return; done = true;
      const ok = +b.dataset.v === R.cevap; if (ok) score++;
      stage.querySelectorAll('.pg-opts .g-opt').forEach(o => { o.disabled = true; if (+o.dataset.v === R.cevap) o.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      tamamBir(); R.u.forEach((u, i) => { n[i] = dogruL(R) / u; }); ciz();
      $('#ehMsg2').innerHTML = `🎯 <b>${dogruL(R)} cm</b>: iki sıra burada aynı hizada bitiyor.`;
      const fb = $('#ehFb'); fb.className = 'pg-fb ' + (ok ? 'ok' : 'no');
      fb.innerHTML = `${ok ? '✓ Doğru!' : `✗ Doğru cevap ${R.cevap}.`} ${acikla(R)}`;
      const last = idx + 1 >= ROUNDS.length;
      $('#ehActions').innerHTML = `<button class="btn btn-yellow" id="ehNext">${last ? 'Bitir 🏁' : 'Sonraki Soru →'}</button>`;
      const s = $('#ehNext'); s.focus({ preventScroll: true });
      s.addEventListener('click', () => { idx++; last ? summary() : round(); basa(); });
    }));
  }
  const basa = () => { const h = document.querySelector('.site-header'); scrollTo({ top: Math.max(0, stage.getBoundingClientRect().top + scrollY - (h ? h.offsetHeight : 0) - 4) }); };

  function summary() {
    const pct = score / ROUNDS.length, stars = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : pct > 0 ? 1 : 0;
    stage.innerHTML = `
      <div class="g-result">
        <div class="g-stars" aria-label="${stars} yıldız">${[1, 2, 3].map(k => `<span class="${k <= stars ? 'on' : ''}">★</span>`).join('')}</div>
        <h2>Hepsi aynı hizada!</h2>
        <div class="g-score"><b>${score}</b><span>/ ${ROUNDS.length}</span></div>
        <p class="g-time">Doğru cevap</p>
        <p class="pg-rule">1) Bir tekrar = <b>nesne + boşluk</b> · 2) Uzunluk, tekrarların <b>ortak katı</b> (EKOK’un katı) · 3) Verilen <b>aralığa uyan</b> katı seç · 4) Soru ne istiyor: uzunluk mu, yarıçap mı, sayı mı?</p>
        <div class="btns g-result-btns">
          <button class="btn btn-yellow" id="ehAgain">↻ Baştan Başla</button>
          <a class="btn btn-lilac" href="oyunlar.html">🎲 Diğer Oyunlar</a>
        </div>
      </div>`;
    $again();
    if (stars >= 2) confetti();
  }
  const $again = () => stage.querySelector('#ehAgain').addEventListener('click', () => { idx = 0; score = 0; round(); });

  // Tutarlılık denetimi (yalnız ?test): cevap, koşula uyan ortak kattan gerçekten çıkıyor mu?
  if (new URLSearchParams(location.search).has('test')) window.__eh = ROUNDS.map(R => { const L = dogruL(R), h = R.sor === 'uzunluk' ? L : R.sor === 'yaricap' ? L / 6 : L / R.u[0] + L / R.u[1]; return { u: R.u, ekok: R.ekok, uygun: katlar(R).filter(k => uygun(R, k)), h, ok: h === R.cevap && R.siklar.includes(h) }; });
  round();
})();
