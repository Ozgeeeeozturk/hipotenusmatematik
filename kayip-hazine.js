/* Kayıp Hazine: "merkeze eşit uzaklıktaki noktalar" fikrini öğrenci kendisi bulur, noktalar birleşip çembere dönüşür */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const W = 640, H = 460, CX = 320, CY = 230;
  const DAR = matchMedia('(max-width:820px) and (orientation:portrait)').matches; // telefonda harita yakından gösterilir
  const X0 = DAR ? 100 : 0, GW = W - 2 * X0, B = DAR ? 1.35 : 1;
  const HEDEF = 5, ADET = 8;
  const f = n => Math.round(n * 10) / 10;
  const yaz = n => String(f(n)).replace('.', ',');
  const ADIMLAR = ['Noktaları bul', 'Tahmin et', 'İzle', 'Tanımla', 'Dene'];

  let puan = 0, zamanlar = [];
  const sonra = (fn, ms) => zamanlar.push(setTimeout(fn, ms));
  const temizle = () => { zamanlar.forEach(clearTimeout); zamanlar = []; };

  // ---- Çizim parçaları ----
  const nokta = (r, aci, u) => [f(CX + r * u * Math.cos(aci)), f(CY - r * u * Math.sin(aci))];
  const KEDI = `<g transform="translate(${CX - 25} ${CY + 9})" class="kh-kedi" aria-hidden="true" stroke="#5B3A8C" stroke-width="2" stroke-linejoin="round">
      <path d="M8 16 L9 1 L19 9 Q25 7 31 9 L41 1 L42 16 Q46 36 25 37 Q4 36 8 16Z" fill="#FFF3DF"/>
      <circle cx="17.5" cy="20" r="2.6" fill="#2D2440" stroke="none"/><circle cx="32.5" cy="20" r="2.6" fill="#2D2440" stroke="none"/>
      <path d="M23 25.5 h4 l-2 2.6Z" fill="#F48FA8" stroke="none"/><path d="M25 28 q-3 4 -6 1 M25 28 q3 4 6 1" fill="none" stroke-width="1.6" stroke-linecap="round"/>
    </g>`;
  const agac = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-3" y="8" width="6" height="12" rx="2" fill="#A9773F"/><path d="M0 -16 L14 10 H-14Z" fill="#8CC79A"/></g>`;
  const dalga = (x, y) => `<path d="M${x} ${y} q7 -7 14 0 t14 0 t14 0" fill="none" stroke="#8FC7E8" stroke-width="3.5" stroke-linecap="round"/>`;
  const ZEMIN = `<rect x="${X0}" width="${GW}" height="${H}" rx="22" fill="#FBEFD0"/><rect x="${X0 + 9}" y="9" width="${GW - 18}" height="${H - 18}" rx="16" fill="none" stroke="#DDBF85" stroke-width="2.5" stroke-dasharray="10 8"/>
    ${DAR ? agac(134, 48) + agac(506, 406) + dalga(472, 40) + dalga(122, 426) : agac(48, 60) + agac(78, 78) + agac(585, 380) + agac(48, 372) + dalga(556, 52) + dalga(574, 72) + dalga(34, 424)}`;
  const MERKEZ = `<circle cx="${CX}" cy="${CY}" r="6.5" fill="#E5484D" stroke="#fff" stroke-width="2"/>`;
  const altin = (x, y, ek = '') => `<g class="kh-altin ${ek}"><circle cx="${x}" cy="${y}" r="10" fill="#FFD84D" stroke="#B98900" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="3.2" fill="#B98900"/></g>`;
  const ip = (x, y, renk, kalin = 4) => `<line x1="${CX}" y1="${CY}" x2="${x}" y2="${y}" stroke="${renk}" stroke-width="${kalin}" stroke-linecap="round"/>`;
  // İpin üstünde duran uzaklık etiketi
  function etiket(x, y, metin, renk) {
    const en = (metin.length * 9.6 + 20) * B, yuk = 30 * B, kisa = Math.hypot(x - CX, y - CY) < 125 * B;
    // kısa ipte etiket kediyi ve noktayı örtmesin: noktanın dış yanına yazılır
    const mx = kisa ? Math.max(X0 + en / 2 + 12, Math.min(X0 + GW - en / 2 - 12, x)) : (CX + x) / 2, my = kisa ? y + (y > CY ? 1 : -1) * (yuk / 2 + 16) : (CY + y) / 2;
    return `<g><rect x="${f(mx - en / 2)}" y="${f(my - yuk / 2)}" width="${f(en)}" height="${yuk}" rx="${yuk / 2}" fill="#fff" stroke="${renk}" stroke-width="2.5"/><text x="${f(mx)}" y="${f(my + 6 * B)}" text-anchor="middle" class="kh-yazi" fill="${renk}">${metin}</text></g>`;
  }
  const harita = ad => `<svg viewBox="${X0} 0 ${GW} ${H}" class="kh-harita" id="khHarita" role="img" aria-label="${ad}"></svg>`;

  function sahne(adim, sag, ad) {
    temizle();
    stage.innerHTML = `<ol class="kh-adimlar">${ADIMLAR.map((a, i) => `<li class="${i < adim ? 'bitti' : i === adim ? 'simdi' : ''}"><i>${i < adim ? '✓' : i + 1}</i><span>${a}</span></li>`).join('')}</ol>
      <div class="kh-duzen"><div class="kh-sol">${harita(ad)}</div><div class="kh-sag">${sag}</div></div>`;
    return stage.querySelector('#khHarita');
  }
  const bilgi = (tur, html) => { const e = stage.querySelector('#khFb'); if (e) { e.className = 'pg-fb kh-fb ' + tur; e.innerHTML = html; } };

  // ---- 1) Noktaları bul ----
  function bul() {
    const u = 32, bulunan = [], deneme = [];
    let ucu = null, tutuyor = false;
    const svg = sahne(0, `
      <p class="kh-soru">Kedi diyor ki: “Hazine benden <b>tam ${HEDEF} adım</b> uzakta. Nerede olabilir?”</p>
      <p class="kh-ipucu">Parmağını haritada gezdir, ipin uzunluğunu izle. Doğru uzaklıkta <b>bırak</b>.</p>
      <div class="kh-sayac" id="khSayac"></div>
      <p class="pg-fb kh-fb" id="khFb" aria-live="polite"></p>`, `Hazine haritası. Ortada kedi var, hazine ondan ${HEDEF} adım uzakta.`);
    const sayac = () => { stage.querySelector('#khSayac').innerHTML = Array.from({ length: ADET }, (_, i) => `<i class="${i < bulunan.length ? 'dolu' : ''}"></i>`).join('') + `<b>${bulunan.length} / ${ADET} yer</b>`; };
    const durum = d => Math.abs(d - HEDEF) <= 0.3 ? 'tam' : d < HEDEF ? 'yakin' : 'uzak';
    const RENK = { tam: '#B27C00', yakin: '#2F6FB0', uzak: '#C2415B' };

    function ciz() {
      let s = ZEMIN + deneme.map(([x, y, d]) => `<circle cx="${x}" cy="${y}" r="5" fill="${RENK[d]}" opacity=".35"/>`).join('');
      s += bulunan.map(a => { const [x, y] = nokta(HEDEF, a, u); return ip(x, y, '#E9C46A', 2) + altin(x, y); }).join('');
      if (ucu) {
        const d = durum(ucu.d), [x, y] = d === 'tam' ? nokta(HEDEF, ucu.a, u) : [ucu.x, ucu.y];
        s += ip(x, y, RENK[d]) + (d === 'tam' ? altin(x, y, 'yeni') : `<circle cx="${x}" cy="${y}" r="9" fill="${RENK[d]}" stroke="#fff" stroke-width="2.5"/>`) + KEDI + MERKEZ
          + etiket(x, y, `${d === 'tam' ? HEDEF : yaz(ucu.d)} adım`, RENK[d]);
      } else s += KEDI + MERKEZ;
      svg.innerHTML = s;
    }
    const farkAci = (a, b) => { const d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; };
    // Bulunan noktalar arasındaki en geniş boş açı
    function bosluk() {
      const s = bulunan.map(a => (a + 2 * Math.PI) % (2 * Math.PI)).sort((a, b) => a - b);
      return Math.max(...s.map((a, i) => (i + 1 < s.length ? s[i + 1] : s[0] + 2 * Math.PI) - a));
    }
    function birak() {
      const { d, a, x, y } = ucu, dr = durum(d);
      stage.querySelector('.kh-ipucu').classList.add('denendi');
      if (dr !== 'tam') {
        deneme.push([x, y, dr]); if (deneme.length > 14) deneme.shift();
        return bilgi('no', dr === 'yakin' ? `${yaz(d)} adım: hazineden <b>yakın</b>. İpi biraz uzat.` : `${yaz(d)} adım: hazineden <b>uzak</b>. İpi biraz kısalt.`);
      }
      if (bulunan.some(b => farkAci(a, b) < 0.33)) return bilgi('bekle', 'Burayı zaten buldun. Biraz ötede, başka bir yönde ara.');
      if (bulunan.length >= 4) {
        const gen = bosluk();
        if (gen > 2.4 && bulunan.some(b => farkAci(a, b) < 0.7)) return bilgi('bekle', '🐱 Burası da olur ama hep aynı tarafa bakıyorsun. <b>Arkama da baktın mı?</b>');
      }
      bulunan.push(a); sayac();
      if (bulunan.length < ADET) return bilgi('ok', bulunan.length === 1 ? '✓ Tam 5 adım! Hazine burada olabilir. <b>Başka nerede</b> olabilir?' : ['✓ Burası da 5 adım!', '✓ Bir yer daha buldun.', '✓ Evet, burası da olur!'][bulunan.length % 3]);
      bilgi('ok', '✓ 8 yer buldun. Hepsi kediye <b>5 adım</b> uzakta!');
      ucu = null; ciz(); svg.classList.add('bitti');
      stage.querySelector('.kh-sag').insertAdjacentHTML('beforeend', '<button class="btn btn-yellow kh-devam" id="khDevam">Devam →</button>');
      stage.querySelector('#khDevam').addEventListener('click', () => tahmin(bulunan));
    }
    const oku = e => {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const x = Math.max(X0 + 16, Math.min(X0 + GW - 16, p.x)), y = Math.max(16, Math.min(H - 16, p.y));
      ucu = { x: f(x), y: f(y), d: Math.hypot(x - CX, y - CY) / u, a: Math.atan2(CY - y, x - CX) }; ciz();
    };
    svg.addEventListener('pointerdown', e => { if (bulunan.length >= ADET) return; e.preventDefault(); tutuyor = true; try { svg.setPointerCapture(e.pointerId); } catch {} oku(e); });
    svg.addEventListener('pointermove', e => { if (tutuyor) oku(e); });
    svg.addEventListener('pointerup', () => { if (!tutuyor) return; tutuyor = false; birak(); });
    svg.addEventListener('pointercancel', () => { tutuyor = false; ucu = null; ciz(); });
    sayac(); ciz();
  }

  // ---- 2) Tahmin et ----
  const SEKIL = {
    kare: ['Kare', '<rect x="8" y="8" width="44" height="44"/>'], cember: ['Çember', '<circle cx="30" cy="30" r="23"/>'],
    ucgen: ['Üçgen', '<path d="M30 7 L54 51 H6Z"/>'], dogru: ['Doğru', '<path d="M4 46 L56 14"/>'],
  };
  function tahmin(acilar) {
    const svg = sahne(1, `<p class="kh-soru">Kediye <b>5 adım</b> uzaktaki <b>bütün noktaları</b> işaretleseydik hangi şekil oluşurdu?</p>
      <div class="g-options kh-sekiller">${shuffle(Object.keys(SEKIL)).map((k, i) => `<button class="g-opt c${i}" data-k="${k}"><svg viewBox="0 0 60 60" aria-hidden="true">${SEKIL[k][1]}</svg>${SEKIL[k][0]}</button>`).join('')}</div>
      <p class="pg-fb kh-fb" id="khFb" aria-live="polite"></p>`, 'Bulduğun 8 nokta');
    svg.innerHTML = ZEMIN + acilar.map(a => { const [x, y] = nokta(HEDEF, a, 32); return ip(x, y, '#E9C46A', 2) + altin(x, y); }).join('') + KEDI + MERKEZ;
    const dug = [...stage.querySelectorAll('.kh-sekiller .g-opt')];
    dug.forEach(b => b.addEventListener('click', () => {
      const ok = b.dataset.k === 'cember';
      if (ok) puan++;
      dug.forEach(x => { x.disabled = true; });
      b.classList.add(ok ? 'right' : 'secili');
      bilgi(ok ? 'ok' : 'bekle', ok ? '✓ Güzel tahmin! Birlikte görelim.' : 'Tahminini aldık. Bakalım noktalar ne oluşturacak?');
      stage.querySelector('.kh-sag').insertAdjacentHTML('beforeend', '<button class="btn btn-yellow kh-devam" id="khDevam">▶ Noktaları çoğalt</button>');
      stage.querySelector('#khDevam').addEventListener('click', () => izle(acilar));
    }));
  }

  // ---- 3) İzle: noktalar çoğalır, birleşip çember olur ----
  function izle(acilar) {
    const u = 32, KARE = [[8, '8 nokta buldun.'], [16, 'Aralarına yenilerini koyalım: 16 nokta.'], [36, '36 nokta… Hepsi kediye 5 adım uzakta.'], [72, '72 nokta… Şekli görüyor musun?'], [160, 'Aralarında boşluk kalmıyor…']];
    const svg = sahne(2, `<p class="kh-soru" id="khMetin" aria-live="polite"></p><div class="kh-tanim" id="khTarif" aria-live="polite" hidden></div><div class="kh-dugmeler" id="khAlt"></div>`, 'Noktalar çoğalıp çember oluşturuyor');
    const metin = stage.querySelector('#khMetin'), alt = stage.querySelector('#khAlt'), tarif = stage.querySelector('#khTarif');
    function oynat() {
      temizle(); alt.innerHTML = ''; tarif.hidden = true; tarif.innerHTML = '';
      KARE.forEach(([n, yazi], i) => sonra(() => {
        const liste = n === 8 ? acilar : Array.from({ length: n }, (_, k) => k * 2 * Math.PI / n);
        const r = n <= 16 ? 9 : n <= 36 ? 7 : 5;
        svg.innerHTML = ZEMIN + liste.map((a, k) => { const [x, y] = nokta(HEDEF, a, u); return (n <= 36 ? ip(x, y, '#EBCF86', 1.4) : '') + `<circle class="kh-dogan" style="animation-delay:${Math.round(k / n * 700)}ms" cx="${x}" cy="${y}" r="${r}" fill="#FFC933" stroke="#B98900" stroke-width="${n > 72 ? 0 : 1.6}"/>`; }).join('') + KEDI + MERKEZ;
        metin.innerHTML = yazi;
      }, i * 1900));
      sonra(() => {
        const [x, y] = nokta(HEDEF, 0.6, u);
        svg.innerHTML = ZEMIN + `<circle cx="${CX}" cy="${CY}" r="${HEDEF * u}" fill="none" stroke="#FFD84D" stroke-width="18" class="kh-isik"/><circle cx="${CX}" cy="${CY}" r="${HEDEF * u}" fill="none" stroke="#7B4FA8" stroke-width="6"/>` + ip(x, y, '#B27C00') + altin(x, y) + KEDI + MERKEZ + etiket(x, y, '5 adım', '#B27C00');
        metin.innerHTML = '🎉 Noktalar birleşti ve bir <b>çember</b> oldu!';
        tarif.hidden = false;
        tarif.innerHTML = '<p>Bir noktaya <b>eşit uzaklıkta</b> olan bütün noktaların oluşturduğu şekle <b>çember</b> denir.</p>';
        confetti();
        alt.innerHTML = '<button class="btn btn-yellow" id="khDevam">Devam →</button><button class="btn btn-ghost-dark" id="khTekrar">↻ Tekrar izle</button>';
        alt.querySelector('#khDevam').addEventListener('click', tanim);
        alt.querySelector('#khTekrar').addEventListener('click', oynat);
      }, KARE.length * 1900);
    }
    oynat();
  }

  // Merkez, yarıçap ve çemberi adlarıyla gösteren çizim
  function cemberCiz(svg, r, u, ac = {}) {
    const [x, y] = nokta(r, 0.6, u);
    svg.innerHTML = ZEMIN + `<circle cx="${CX}" cy="${CY}" r="${r * u}" fill="none" stroke="#7B4FA8" stroke-width="6"/>` + ip(x, y, '#B27C00') + altin(x, y) + KEDI + MERKEZ
      + (ac.yaricap ? etiket(x, y, ac.yaricap, '#B27C00') : '')
      + (ac.merkez ? `<text x="${CX - 14}" y="${CY - 10}" text-anchor="end" class="kh-ad" fill="#C2323A">merkez</text>` : '')
      + (ac.cember ? `<text x="${CX}" y="${CY - r * u + (r * u > 180 ? 28 : -14)}" text-anchor="middle" class="kh-ad" fill="#7B4FA8">çember</text>` : '');
  }

  // ---- 4) Tanımı tamamla ----
  function tanim() {
    const DOGRU = ['eşit', 'çember', 'merkez', 'yarıçap'];
    let sira = 0, hata = 0;
    const svg = sahne(3, `<p class="kh-soru">Tanımı sen tamamla. Sıradaki boşluğa gelecek kelimeye dokun.</p>
      <div class="kh-tanim" id="khTanim"></div>
      <div class="kh-kelimeler">${shuffle([...DOGRU, 'farklı', 'kare']).map(k => `<button data-k="${k}">${k}</button>`).join('')}</div>
      <p class="pg-fb kh-fb" id="khFb" aria-live="polite"></p>`, 'Merkezi ve yarıçapı gösterilen çember');
    const bosluk = i => `<span class="kh-bos ${i < sira ? 'dolu' : i === sira ? 'simdi' : ''}">${i < sira ? DOGRU[i] : '?'}</span>`;
    function ciz() {
      stage.querySelector('#khTanim').innerHTML = `<p>Bir noktaya ${bosluk(0)} uzaklıkta olan bütün noktaların oluşturduğu şekle ${bosluk(1)} denir.</p><p>Ortadaki noktaya ${bosluk(2)}, bu noktanın çembere uzaklığına ${bosluk(3)} denir.</p>`;
      cemberCiz(svg, HEDEF, 32, { cember: sira > 1, merkez: sira > 2, yaricap: sira > 3 ? 'yarıçap' : '5 adım' });
    }
    stage.querySelector('.kh-kelimeler').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.disabled || sira >= DOGRU.length) return;
      if (b.dataset.k !== DOGRU[sira]) {
        hata++; b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad');
        return bilgi('no', ['Bulduğun 8 noktanın kediye uzaklığını düşün.', 'Noktalar birleşince hangi şekil oluştu?', 'Kedinin durduğu yere ne ad verilir?', 'Kediden çembere uzanan ipin adı ne?'][sira]);
      }
      b.disabled = true; sira++; ciz();
      if (sira < DOGRU.length) return bilgi('ok', '✓ Doğru!');
      if (hata === 0) puan++;
      bilgi('ok', '✓ Çemberin tanımını sen yazdın!');
      stage.querySelector('.kh-sag').insertAdjacentHTML('beforeend', '<button class="btn btn-yellow kh-devam" id="khDevam">Devam →</button>');
      stage.querySelector('#khDevam').addEventListener('click', dene);
    });
    ciz();
  }

  // ---- 5) Dene: yarıçapı değiştir ----
  function dene() {
    let r = 5; const gorulen = new Set([5]);
    const svg = sahne(4, `<p class="kh-soru">Hazine başka uzaklıkta olsaydı? <b>Yarıçapı değiştir</b>, çemberi izle.</p>
      <div class="kh-ayar"><button data-d="-1" aria-label="Yarıçapı azalt">−</button><b id="khR"></b><button data-d="1" aria-label="Yarıçapı artır">+</button></div>
      <p class="pg-fb kh-fb" id="khFb" aria-live="polite"></p><button class="btn btn-yellow kh-devam" id="khDevam" disabled>Sorulara geç →</button>`, 'Yarıçapı değişen çember');
    const ciz = () => { cemberCiz(svg, r, 28, { merkez: true, cember: true, yaricap: `${r} adım` }); stage.querySelector('#khR').textContent = `${r} adım`; };
    stage.querySelector('.kh-ayar').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const y = Math.max(2, Math.min(7, r + Number(b.dataset.d))); if (y === r) return;
      const buyudu = y > r; r = y; gorulen.add(r); ciz();
      bilgi('bekle', `Yarıçap ${buyudu ? 'uzadı, çember <b>büyüdü</b>' : 'kısaldı, çember <b>küçüldü</b>'}. Bütün noktalar yine merkeze eşit uzaklıkta: <b>${r} adım</b>.`);
      if (gorulen.size >= 3) stage.querySelector('#khDevam').disabled = false;
    });
    stage.querySelector('#khDevam').addEventListener('click', () => sorular(0));
    ciz();
  }

  // ---- Kısa sorular: nokta nerede? ----
  const SORU = [{ r: 5, d: 7, a: 2.7 }, { r: 6, d: 6, a: 0.5 }, { r: 6, d: 4, a: 2.4 }];
  const YER = [['ic', 'Çemberin içinde'], ['ust', 'Çemberin üzerinde'], ['dis', 'Çemberin dışında']];
  function sorular(i) {
    const { r, d, a } = SORU[i], dogru = d < r ? 'ic' : d === r ? 'ust' : 'dis', u = 28;
    const svg = sahne(4, `<p class="kh-no">Soru ${i + 1} / ${SORU.length}</p><p class="kh-soru">Çemberin yarıçapı <b>${r} adım</b>. K noktası merkeze <b>${d} adım</b> uzakta. K noktası nerede?</p>
      <div class="g-options kh-yerler">${YER.map(([k, t], n) => `<button class="g-opt c${n}" data-k="${k}">${t}</button>`).join('')}</div>
      <p class="pg-fb kh-fb" id="khFb" aria-live="polite"></p>`, 'Merkez ve K noktası; çember cevaptan sonra görünür');
    const [x, y] = nokta(d, a, u);
    const ciz = ac => {
      svg.innerHTML = ZEMIN + (ac ? `<circle cx="${CX}" cy="${CY}" r="${r * u}" fill="none" stroke="#7B4FA8" stroke-width="6" class="kh-belir"/>` : '') + ip(x, y, '#2F6FB0')
        + `<circle cx="${x}" cy="${y}" r="9" fill="#2F6FB0" stroke="#fff" stroke-width="2.5"/><text x="${x}" y="${y - 16}" text-anchor="middle" class="kh-ad" fill="#2F6FB0">K</text>` + KEDI + MERKEZ + etiket(x, y, `${d} adım`, '#2F6FB0');
    };
    ciz(false);
    const dug = [...stage.querySelectorAll('.kh-yerler .g-opt')];
    dug.forEach(b => b.addEventListener('click', () => {
      const ok = b.dataset.k === dogru; if (ok) puan++;
      dug.forEach(q => { q.disabled = true; if (q.dataset.k === dogru) q.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      ciz(true);
      bilgi(ok ? 'ok' : 'no', `${ok ? '✓ Doğru!' : '✗ Çizime bak.'} ${d === r ? `Uzaklık yarıçapa <b>eşit</b>: K çemberin üzerinde.` : `${d}, ${r}’${['', '', 'den', 'ten', 'ten', 'ten', 'dan', 'den'][r]} <b>${d < r ? 'küçük: K çemberin içinde' : 'büyük: K çemberin dışında'}</b>.`}`);
      stage.querySelector('.kh-sag').insertAdjacentHTML('beforeend', `<button class="btn btn-yellow kh-devam" id="khDevam">${i + 1 < SORU.length ? 'Sonraki soru →' : 'Bitir 🏁'}</button>`);
      stage.querySelector('#khDevam').addEventListener('click', () => (i + 1 < SORU.length ? sorular(i + 1) : bitir()));
    }));
  }

  function bitir() {
    temizle();
    const TOPLAM = 5, yildiz = puan >= 5 ? 3 : puan >= 3 ? 2 : 1;
    stage.innerHTML = `<div class="g-result">
        <div class="g-stars" aria-label="${yildiz} yıldız">${[1, 2, 3].map(n => `<span class="${n <= yildiz ? 'on' : ''}">★</span>`).join('')}</div>
        <h2>Hazineyi buldun: çemberin tanımı!</h2>
        <div class="g-score"><b>${puan}</b><span>/ ${TOPLAM}</span></div>
        <p class="kh-sonuc">Bir noktaya <b>eşit uzaklıkta</b> olan bütün noktaların oluşturduğu şekle <b>çember</b> denir. O noktaya <b>merkez</b>, uzaklığa <b>yarıçap</b> denir.</p>
        <div class="btns g-result-btns"><button class="btn btn-yellow" id="khBastan">↻ Baştan Başla</button><a class="btn btn-lilac" href="pergel.html">⭕ Şimdi pergelle çiz</a></div>
      </div>`;
    stage.querySelector('#khBastan').addEventListener('click', () => { puan = 0; bul(); });
    if (yildiz >= 2) confetti();
  }

  bul();
})();
