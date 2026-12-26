/* Bahçe Mimarı: dikdörtgende çevre (çit) ve alan (çim). İki bölüm: sınıfça keşif + sipariş oyunu */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const VW = 640, VH = 420;
  const ras = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sec = d => d[Math.floor(Math.random() * d.length)];
  const f = n => Math.round(n * 10) / 10;
  const tl = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  let saatler = [];
  const sonra = (fn, ms) => saatler.push(setTimeout(fn, ms));
  const temizle = () => { saatler.forEach(clearTimeout); saatler = []; document.onkeydown = null; };

  // ---- Bahçe çizimi ----
  // o: { w, h, kol, sat (zemin kareleri), izgara, cit (kaç birim çit çekildi), cim (kaç kare serildi), etiket:{alt,sag,ust,sol}, tutamac, havuz:[a,b], kapi, cicek }
  function olcek(o) { const u = Math.min(VW / o.kol, VH / o.sat); const m = u < 30 ? 3 : u < 60 ? 2 : 1; return { u, m, x0: (VW - o.kol * u) / 2 + m * u, y0: VH - (VH - o.sat * u) / 2 - u }; }
  function bahce(o) {
    const { u, m, x0, y0 } = olcek(o), { w, h } = o, P = 2 * (w + h), cit = o.cit ?? P, cim = o.cim ?? w * h;
    const X = i => f(x0 + i * u), Y = j => f(y0 - j * u);
    let s = `<rect width="${VW}" height="${VH}" rx="20" fill="#F3EBDD"/>`;
    if (o.izgara) {
      let g = '';
      for (let i = -m; i <= o.kol - m; i++) g += `M${X(i)} ${Y(-1)}V${Y(o.sat - 1)}`;
      for (let j = -1; j <= o.sat - 1; j++) g += `M${X(-m)} ${Y(j)}H${X(o.kol - m)}`;
      s += `<path d="${g}" stroke="#D9CBB2" stroke-width="1.2" fill="none"/>`;
    }
    s += `<rect x="${X(0)}" y="${Y(h)}" width="${f(w * u)}" height="${f(h * u)}" fill="#E7D8B9"/>`;
    // çim: alttan başlayarak satır satır
    if (cim >= w * h) s += `<rect x="${X(0)}" y="${Y(h)}" width="${f(w * u)}" height="${f(h * u)}" fill="#A8DC8C"/>`;
    else for (let k = 0; k < cim; k++) s += `<rect x="${X(k % w)}" y="${Y(Math.floor(k / w) + 1)}" width="${f(u)}" height="${f(u)}" fill="${Math.floor(k / w) % 2 ? '#B9E5A0' : '#A8DC8C'}"/>`;
    if (o.izgara) { let g = ''; for (let i = 1; i < w; i++) g += `M${X(i)} ${Y(0)}V${Y(h)}`; for (let j = 1; j < h; j++) g += `M${X(0)} ${Y(j)}H${X(w)}`; s += `<path d="${g}" stroke="#7FBE62" stroke-width="1.4" fill="none"/>`; }
    if (o.havuz) { const [a, b] = o.havuz, hx = (w - a) / 2, hy = (h - b) / 2; s += `<rect x="${X(hx)}" y="${Y(hy + b)}" width="${f(a * u)}" height="${f(b * u)}" rx="5" fill="#8FD0F0" stroke="#3E8FC0" stroke-width="3"/><text x="${X(w / 2)}" y="${f(+Y(hy + b) + 22)}" class="bm-ol" fill="#1F5F86">${a} m</text><text x="${f(+X(hx) + 8)}" y="${f(+Y(h / 2) + 10)}" class="bm-ol" style="text-anchor:start" fill="#1F5F86">${b} m</text>`; }
    if (o.cicek) { for (let k = 0; k < Math.min(26, w * h); k++) { const cx = +X(0) + 14 + ((k * 0.7549 + .1) % 1) * (w * u - 28), cy = +Y(h) + 14 + ((k * 0.5698 + .17) % 1) * (h * u - 28); if (o.havuz && Math.abs(cx - X(w / 2)) < o.havuz[0] * u / 2 + 11 && Math.abs(cy - Y(h / 2)) < o.havuz[1] * u / 2 + 11) continue; s += `<g class="bm-cicek" style="animation-delay:${k * 25}ms"><circle cx="${f(cx)}" cy="${f(cy)}" r="7" fill="${['#FF9EBB', '#FFD84D', '#C8A2E8', '#fff'][Math.floor(k * 2.6) % 4]}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="2.6" fill="#E08A1E"/></g>`; } }
    // çit: alt → sağ → üst → sol
    const kose = k => k <= w ? [k, 0] : k <= w + h ? [w, k - w] : k <= 2 * w + h ? [2 * w + h - k, h] : [0, P - k];
    const kapi = o.kapi ? [Math.floor((w - o.kapi) / 2), Math.floor((w - o.kapi) / 2) + o.kapi] : null;
    s += `<rect x="${X(0)}" y="${Y(h)}" width="${f(w * u)}" height="${f(h * u)}" fill="none" stroke="#B7A27C" stroke-width="2" stroke-dasharray="6 6"/>`;
    let ray = '', dir = '';
    for (let k = 0; k < cit; k++) {
      if (kapi && k >= kapi[0] && k < kapi[1]) continue;
      const [a, b] = kose(k), [c, d] = kose(k + 1);
      ray += `M${X(a)} ${Y(b)}L${X(c)} ${Y(d)}`; dir += `<circle cx="${X(a)}" cy="${Y(b)}" r="5"/><circle cx="${X(c)}" cy="${Y(d)}" r="5"/>`;
    }
    s += `<path d="${ray}" stroke="#8A5A2B" stroke-width="7" stroke-linecap="round" fill="none"/><path d="${ray}" stroke="#C98D4E" stroke-width="2.4" stroke-linecap="round" fill="none"/><g fill="#6B421B">${dir}</g>`;
    if (kapi) s += `<text x="${X((kapi[0] + kapi[1]) / 2)}" y="${f(+Y(0) - 8)}" class="bm-ol" fill="#8A5A2B">kapı ${o.kapi} m</text>`;
    const e = o.etiket || {};
    if (e.alt) s += `<text x="${X(w / 2)}" y="${f(+Y(0) + 31)}" class="bm-ol" fill="#2D2440">${e.alt}</text>`;
    if (e.ust) s += `<text x="${X(w / 2)}" y="${f(+Y(h) - 14)}" class="bm-ol" fill="#2D2440">${e.ust}</text>`;
    if (e.sol) s += `<text x="${f(+X(0) - 13)}" y="${f(+Y(h / 2) + 8)}" class="bm-ol" fill="#2D2440" style="text-anchor:end">${e.sol}</text>`;
    if (e.sag) s += `<text x="${f(+X(w) + 13)}" y="${f(+Y(h / 2) + 8)}" class="bm-ol" fill="#2D2440" style="text-anchor:start">${e.sag}</text>`;
    if (o.tutamac) s += `<g class="bm-tut"><circle cx="${X(w)}" cy="${Y(h)}" r="17" fill="#7B4FA8" stroke="#fff" stroke-width="4"/><path d="M${f(+X(w) - 6)} ${f(+Y(h) + 6)}L${f(+X(w) + 6)} ${f(+Y(h) - 6)}m-7 0h7v7M${f(+X(w) - 6)} ${f(+Y(h) - 1)}v7h7" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    return s;
  }
  // Köşeden sürükleme: degis(w, h) çağrılır, sınırlamayı çağıran yapar
  function surukle(svg, ayar, degis) {
    let tut = false;
    const oku = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), { u, x0, y0 } = olcek(ayar()); degis((p.x - x0) / u, (y0 - p.y) / u); };
    svg.addEventListener('pointerdown', e => { if (ayar().kapali) return; e.preventDefault(); tut = true; try { svg.setPointerCapture(e.pointerId); } catch {} oku(e); });
    svg.addEventListener('pointermove', e => { if (tut) oku(e); });
    ['pointerup', 'pointercancel'].forEach(t => svg.addEventListener(t, () => { tut = false; }));
  }
  const sinir = (n, a, b) => Math.max(a, Math.min(b, Math.round(n)));
  const cerceve = (ust, sag, ad) => `${ust}<div class="bm-duzen"><svg viewBox="0 0 ${VW} ${VH}" class="bm-alan" id="bmAlan" role="img" aria-label="${ad}"></svg><div class="bm-sag">${sag}</div></div>`;

  // ---- Giriş ----
  function giris() {
    temizle();
    stage.innerHTML = `<div class="bm-giris">
      <svg viewBox="0 0 ${VW} ${VH}" aria-hidden="true">${bahce({ w: 8, h: 5, kol: 10, sat: 7, cicek: true })}</svg>
      <div><p class="bm-soru">Bahçenin <b class="k-cit">kenarına çit</b> çekilir: bu <b class="k-cit">çevre</b>dir.<br><b class="k-cim">İçine çim</b> serilir: bu <b class="k-cim">alan</b>dır.</p>
        <button class="bm-buyuk c1" id="bmKesif"><b>🔎 Birlikte Keşfet</b><span>Akıllı tahtada, sınıfça</span></button>
        <button class="bm-buyuk c2" data-takim="1"><b>🎮 Oyna</b><span>10 soru, işlemleri adım adım yap</span></button>
        <button class="bm-buyuk c3" data-takim="2"><b>👥 İki Takım Oyna</b><span>Sırayla, takım başına 5 soru</span></button></div></div>`;
    stage.querySelector('#bmKesif').addEventListener('click', () => kesif(0));
    stage.querySelectorAll('[data-takim]').forEach(b => b.addEventListener('click', () => oyun(+b.dataset.takim)));
  }

  // ================= Birlikte Keşfet =================
  const SEKME = ['Çiti çek', 'Çimi ser', 'Çit aynı', 'Çim aynı', 'Serbest'];
  function kesif(n) {
    temizle();
    const ust = `<div class="bm-sekme" role="tablist">${SEKME.map((t, i) => `<button role="tab" aria-selected="${i === n}" data-i="${i}">${i + 1}. ${t}</button>`).join('')}<button class="bm-cik" id="bmCik">✕ Bitir</button></div>`;
    stage.innerHTML = cerceve(ust, '<div id="bmPanel"></div>', 'Kareli zeminde bahçe');
    stage.querySelector('.bm-sekme').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) kesif(+b.dataset.i); });
    stage.querySelector('#bmCik').addEventListener('click', giris);
    [citCek, cimSer, citAyni, cimAyni, serbest][n](stage.querySelector('#bmAlan'), stage.querySelector('#bmPanel'));
  }
  const ayarHTML = d => `<div class="bm-ayar"><span>Uzunluk</span><button data-k="w" data-d="-1" aria-label="Uzunluğu azalt">−</button><b>${d.w} m</b><button data-k="w" data-d="1" aria-label="Uzunluğu artır">+</button><span>Genişlik</span><button data-k="h" data-d="-1" aria-label="Genişliği azalt">−</button><b>${d.h} m</b><button data-k="h" data-d="1" aria-label="Genişliği artır">+</button></div>`;
  const tahta = d => ({ kol: 16, sat: 10, izgara: true, tutamac: true, w: d.w, h: d.h, etiket: { alt: `${d.w} m`, sol: `${d.h} m` } });

  // Serbest boyutlu sekmelerin ortak iskeleti
  function boyutlu(svg, panel, d, ciz) {
    const kur = (w, h) => { w = sinir(w, 1, 13); h = sinir(h, 1, 8); if (w === d.w && h === d.h) return; d.w = w; d.h = h; d.sifirla(); ciz(); };
    surukle(svg, () => tahta(d), kur);
    panel.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) kur(d.w + (b.dataset.k === 'w' ? +b.dataset.d : 0), d.h + (b.dataset.k === 'h' ? +b.dataset.d : 0)); });
    ciz();
  }
  function citCek(svg, panel) {
    const d = { w: 6, h: 4, cit: 0, sifirla() { temizle(); d.cit = 0; } };
    const ciz = () => {
      const P = 2 * (d.w + d.h), bitti = d.cit === P;
      svg.innerHTML = bahce({ ...tahta(d), cit: d.cit, cim: 0 });
      panel.innerHTML = `<p class="bm-soru">Bu bahçenin çevresine kaç metre <b class="k-cit">çit</b> gerekir?</p>${ayarHTML(d)}
        <div class="bm-sayi k-cit"><b>${d.cit || '?'}</b> m çit</div>
        <p class="bm-kural">${bitti ? `${d.w} + ${d.h} + ${d.w} + ${d.h} = <b>${P} m</b><br>Karşılıklı kenarlar eşit: 2 × (${d.w} + ${d.h}) = <b>${P} m</b>` : 'Önce tahmin edin. Köşedeki mor düğmeyi sürükleyerek bahçeyi değiştirebilirsiniz.'}</p>
        <button class="btn btn-yellow" id="bmOynat">${bitti ? '↻ Yeniden çek' : '🪵 Çiti çek'}</button>`;
      panel.querySelector('#bmOynat').addEventListener('click', () => { d.sifirla(); const N = 2 * (d.w + d.h), ms = Math.min(300, 5200 / N); for (let k = 1; k <= N; k++) sonra(() => { d.cit = k; ciz(); }, k * ms); });
    };
    boyutlu(svg, panel, d, ciz);
  }
  function cimSer(svg, panel) {
    const d = { w: 6, h: 4, sat: 0, sifirla() { temizle(); d.sat = 0; } };
    const ciz = () => {
      const bitti = d.sat === d.h;
      svg.innerHTML = bahce({ ...tahta(d), cim: d.sat * d.w });
      panel.innerHTML = `<p class="bm-soru">Bu bahçenin içine kaç metrekare <b class="k-cim">çim</b> gerekir?</p>${ayarHTML(d)}
        <div class="bm-sayi k-cim"><b>${d.sat ? d.sat * d.w : '?'}</b> m² çim</div>
        <p class="bm-kural">${bitti ? `${d.h} satır var, her satırda ${d.w} kare:<br>${d.h} × ${d.w} = <b>${d.h * d.w} m²</b>` : d.sat ? `${d.sat} satır × ${d.w} kare = ${d.sat * d.w}` : 'Her kare <b>1 m²</b>. Kaç kare sığar? Önce tahmin edin.'}</p>
        <button class="btn btn-yellow" id="bmOynat">${bitti ? '↻ Yeniden ser' : '🌱 Çimi satır satır ser'}</button>`;
      panel.querySelector('#bmOynat').addEventListener('click', () => { d.sifirla(); for (let k = 1; k <= d.h; k++) sonra(() => { d.sat = k; ciz(); }, k * 750); });
    };
    boyutlu(svg, panel, d, ciz);
  }
  // Çit ya da çim sabit: bulunan bahçeler tabloya yazılır
  function sabit(svg, panel, o) {
    let T = o.ilk, cift, i, bulunan;
    const kur = t => { T = t; cift = o.ciftler(T); i = o.basla(cift); bulunan = new Set([i]); ciz(); };
    const plan = () => { const [w, h] = cift[i]; return { w, h, kol: o.kol(cift), sat: o.sat(cift), izgara: true, tutamac: true, etiket: { alt: `${w} m`, sol: `${h} m` } }; };
    function git(j) { j = Math.max(0, Math.min(cift.length - 1, j)); if (j === i) return; i = j; bulunan.add(i); ciz(); }
    function ciz() {
      svg.innerHTML = bahce(plan());
      const hepsi = bulunan.size === cift.length, deger = cift.map(o.degisen), uc = o.enIyi(deger);
      panel.innerHTML = `<p class="bm-soru">${o.soru(T)}</p>
        <div class="bm-secim">${o.secenek.map(t => `<button data-t="${t}" class="${t === T ? 'on' : ''}">${o.birim(t)}</button>`).join('')}</div>
        <table class="bm-tablo"><thead><tr><th>Kenarlar</th><th>Çit</th><th>Çim</th></tr></thead><tbody>${cift.map(([w, h], k) => bulunan.has(k) ? `<tr class="${k === i ? 'simdi' : ''} ${hepsi && deger[k] === uc ? 'uc' : ''}"><td>${w} × ${h}</td><td>${2 * (w + h)} m</td><td>${w * h} m²</td></tr>` : '<tr class="bos"><td>?</td><td></td><td></td></tr>').join('')}</tbody></table>
        <div class="bm-gez"><button data-g="-1" ${i === 0 ? 'disabled' : ''}>◀</button><span>Bahçeyi değiştir</span><button data-g="1" ${i === cift.length - 1 ? 'disabled' : ''}>▶</button></div>
        <p class="bm-kural">${hepsi ? o.sonuc(T, cift, uc) : `${bulunan.size} bahçe buldunuz. Başka var mı?`}</p>`;
    }
    surukle(svg, plan, w => { let en = 0; cift.forEach((c, k) => { if (Math.abs(c[0] - w) < Math.abs(cift[en][0] - w)) en = k; }); git(en); });
    panel.addEventListener('click', e => { const t = e.target.closest('[data-t]'), g = e.target.closest('[data-g]'); if (t) kur(+t.dataset.t); else if (g) git(i + +g.dataset.g); });
    kur(T);
  }
  const citAyni = (svg, panel) => sabit(svg, panel, {
    ilk: 20, secenek: [16, 20, 24], birim: t => `${t} m çit`, soru: T => `Elimizde <b class="k-cit">${T} m çit</b> var. Hangi bahçeler kurulabilir? <b class="k-cim">Çim</b> hep aynı mı kalır?`,
    ciftler: T => Array.from({ length: T / 4 }, (_, k) => [T / 2 - 1 - k, k + 1]), basla: () => 0,
    kol: c => c[0][0] + 3, sat: c => c[c.length - 1][1] + 2, degisen: ([w, h]) => w * h, enIyi: d => Math.max(...d),
    sonuc: (T, c, u) => `Çit hep <b>${T} m</b>, ama çim değişti! En çok çim <b>karede</b>: <b>${u} m²</b>.`,
  });
  const cimAyni = (svg, panel) => sabit(svg, panel, {
    ilk: 24, secenek: [12, 18, 24], birim: t => `${t} m² çim`, soru: T => `Elimizde <b class="k-cim">${T} m² çim</b> var. En az <b class="k-cit">çit</b> isteyen bahçe hangisi?`,
    ciftler: T => { const c = []; for (let h = 1; h * h <= T; h++) if (T % h === 0) c.push([T / h, h]); return c; }, basla: () => 0,
    kol: c => c[0][0] + 4, sat: c => c[c.length - 1][1] + 3, degisen: ([w, h]) => 2 * (w + h), enIyi: d => Math.min(...d),
    sonuc: (T, c, u) => `Çim hep <b>${T} m²</b>, ama çit değişti! Kenarlar birbirine yaklaştıkça çit azalır: en az <b>${u} m</b>.`,
  });
  function serbest(svg, panel) {
    const d = { w: 7, h: 5, gCit: false, gCim: false, sifirla() {} };
    const ciz = () => {
      svg.innerHTML = bahce({ ...tahta(d) });
      const satir = (k, ad, sinif, deger, islem) => `<div class="bm-goster ${sinif}"><span>${ad}</span><b>${d[k] ? deger : '?'}</b><button data-goz="${k}">${d[k] ? 'Gizle' : 'Göster'}</button>${d[k] ? `<i>${islem}</i>` : ''}</div>`;
      panel.innerHTML = `<p class="bm-soru">Kendi bahçenizi kurun, soruyu sınıfa sorun.</p>${ayarHTML(d)}
        ${satir('gCit', 'Çevre (çit)', 'k-cit', `${2 * (d.w + d.h)} m`, `2 × (${d.w} + ${d.h})`)}${satir('gCim', 'Alan (çim)', 'k-cim', `${d.w * d.h} m²`, `${d.w} × ${d.h}`)}`;
    };
    panel.addEventListener('click', e => { const b = e.target.closest('[data-goz]'); if (b) { d[b.dataset.goz] = !d[b.dataset.goz]; ciz(); } });
    boyutlu(svg, panel, d, ciz);
  }

  // ================= Sipariş oyunu =================
  const MUSTERI = [['🦊', 'Tilki'], ['🐰', 'Tavşan'], ['🐻', 'Ayı'], ['🦔', 'Kirpi'], ['🦉', 'Baykuş'], ['🐢', 'Kaplumbağa'], ['🐿️', 'Sincap'], ['🐼', 'Panda'], ['🐨', 'Koala'], ['🦆', 'Ördek']];
  const olcu = (a = 5, b = 12, c = 3, e = 7) => { let w, h; do { w = ras(a, b); h = ras(c, e); } while (w <= h || w * h === 2 * (w + h)); return [w, h]; };
  const iki = (w, h) => ({ alt: `${w} m`, sol: `${h} m` });
  // Her sipariş: metin, tur ('cit'|'cim'|null), cevap, birim, cozum, çizim bilgisi; tasarla: {ok, ornek}
  const URET = {
    cit1() { const [w, h] = olcu(); return { bolum: 'Isınma', w, h, etiket: iki(w, h), tur: 'cit', cevap: 2 * (w + h), birim: 'm', metin: `kenarları <b>${w} m</b> ve <b>${h} m</b> olan bahçesinin ${sec(['etrafına tel çekecek. Kaç metre tel gerekir?', 'kenarları boyunca ışık zinciri asacak. Zincir kaç metre olmalı?', 'kenarından bir tam tur koşuyor. Kaç metre koşar?'])}`, cozum: `2 × (${w} + ${h}) = ${2 * (w + h)} m` }; },
    cim1() { const [w, h] = olcu(); return { bolum: 'Isınma', w, h, etiket: iki(w, h), tur: 'cim', cevap: w * h, birim: 'm²', metin: `kenarları <b>${w} m</b> ve <b>${h} m</b> olan bahçesinin ${sec(['her yerine çim serecek. Kaç metrekare çim gerekir?', 'zeminini taşla kaplayacak. Kaç metrekare taş gerekir?', 'üzerini örtüyle tamamen kapatacak. Örtü kaç metrekare olmalı?'])}`, cozum: `${w} × ${h} = ${w * h} m²` }; },
    eksikCim() { const [w, h] = olcu(6, 12, 3, 7); return { bolum: 'Eksik kenar', w, h, etiket: { alt: '? m', sol: `${h} m` }, tur: 'cim', verilen: true, cevap: w, birim: 'm', metin: `bahçesine <b>${w * h} m² çim</b> sermiş. Bahçenin bir kenarı <b>${h} m</b>. Diğer kenarı kaç metredir?`, cozum: `${w * h} ÷ ${h} = ${w} m` }; },
    eksikCit() { const [w, h] = olcu(6, 12, 3, 7), P = 2 * (w + h); return { bolum: 'Eksik kenar', w, h, etiket: { alt: `${w} m`, sol: '? m' }, tur: 'cit', verilen: true, cevap: h, birim: 'm', metin: `bahçesinin etrafına toplam <b>${P} m çit</b> çekmiş. Uzun kenar <b>${w} m</b>. Kısa kenar kaç metredir?`, cozum: `${P} ÷ 2 = ${P / 2}, ${P / 2} − ${w} = ${h} m` }; },
    tasarla1() { const [w, h] = sec([[6, 3], [8, 3], [5, 4], [6, 4], [9, 2], [7, 4], [6, 5]]), A = w * h; return { bolum: 'Tasarla', w, h, metin: `tam <b class="k-cim">${A} m² çim</b> alan bir bahçe istiyor. Kareli zeminde kur.`, tasarla: { ok: (a, b) => a * b === A, soyle: (a, b) => `Bu bahçe ${a} × ${b} = ${a * b} m². ${A} m² olmalı.` }, cozum: `Örneğin ${w} × ${h} = ${A} m²` }; },
    tasarla2() { const [w, h] = sec([[5, 3], [7, 3], [6, 4], [8, 3], [7, 5], [8, 4], [9, 4]]), A = w * h, P = 2 * (w + h); return { bolum: 'Tasarla', w, h, metin: `<b class="k-cit">çiti ${P} m</b>, <b class="k-cim">çimi ${A} m²</b> olan bir bahçe istiyor. Kareli zeminde kur.`, tasarla: { ok: (a, b) => a * b === A && 2 * (a + b) === P, soyle: (a, b) => `Bu bahçenin çiti ${2 * (a + b)} m, çimi ${a * b} m². İkisi birden tutmalı.` }, cozum: `${w} m ve ${h} m: çit 2 × ${w + h} = ${P} m, çim ${w} × ${h} = ${A} m²` }; },
    paraCim() { const [w, h] = olcu(5, 10, 3, 6), t = sec([10, 20, 30, 50]), A = w * h; return { bolum: 'Bütçe', w, h, etiket: iki(w, h), tur: 'cim', cevap: A * t, birim: 'TL', metin: `kenarları <b>${w} m</b> ve <b>${h} m</b> olan bahçesini çimle kaplayacak. Çimin <b>metrekaresi ${t} TL</b>. Toplam kaç lira öder?`, cozum: `${w} × ${h} = ${A} m², ${A} × ${t} = ${tl(A * t)} TL` }; },
    paraCit() { const [w, h] = olcu(5, 10, 3, 6), t = sec([10, 20, 30, 50]), P = 2 * (w + h); return { bolum: 'Bütçe', w, h, etiket: iki(w, h), tur: 'cit', cevap: P * t, birim: 'TL', metin: `kenarları <b>${w} m</b> ve <b>${h} m</b> olan bahçesini çitle çevirecek. Çitin <b>metresi ${t} TL</b>. Toplam kaç lira öder?`, cozum: `2 × (${w} + ${h}) = ${P} m, ${P} × ${t} = ${tl(P * t)} TL` }; },
    havuz() { const w = ras(8, 12), h = ras(6, 7), a = ras(3, 5), b = ras(2, 3), A = w * h, B = a * b; return { bolum: 'Usta', w, h, havuz: [a, b], etiket: iki(w, h), tur: 'cim', cevap: A - B, birim: 'm²', metin: `kenarları <b>${w} m</b> ve <b>${h} m</b> olan bahçesinin ortasına <b>${a} m</b>’ye <b>${b} m</b> havuz yaptırmış. Kalan yere kaç metrekare çim serilir?`, cozum: `${w} × ${h} = ${A}, ${a} × ${b} = ${B}, ${A} − ${B} = ${A - B} m²` }; },
    kapi() { const [w, h] = olcu(7, 12, 4, 7), k = ras(1, 3), P = 2 * (w + h); return { bolum: 'Usta', w, h, kapi: k, etiket: iki(w, h), tur: 'cit', cevap: P - k, birim: 'm', metin: `kenarları <b>${w} m</b> ve <b>${h} m</b> olan bahçesini çitle çevirecek ama <b>${k} m</b> genişliğinde kapı boşluğu bırakacak. Kaç metre çit gerekir?`, cozum: `2 × (${w} + ${h}) = ${P}, ${P} − ${k} = ${P - k} m` }; },
  };
  // İşlem adımları: [a] işlem [b] = [c]. sabit: önceden yazılı gelen çarpan/bölen (2)
  const IKI = 'Bir önceki adımda bulduğun sayı ile 2’yi çarp.', KENAR = 'Bahçenin kenar uzunluklarına bak.', ONCE = 'Bir önceki adımda bulduğun sayıyı yaz.', SORU = 'Soruda verilen sayıyı bul.';
  const satir = (ad, a, op, b, c, ia = KENAR, ib = KENAR, sabit = '') => ({ ad, op, sabit, v: [a, b, c], ip: [ia, ib] });
  const topla = q => satir('Bir uzun ve bir kısa kenarı topla', q.w, '+', q.h, q.w + q.h);
  const katla = q => satir('Bunlardan iki tane var: 2 ile çarp', 2, '×', q.w + q.h, 2 * (q.w + q.h), IKI, IKI);
  const carp = (q, ad = 'Uzunluk ile genişliği çarp') => satir(ad, q.w, '×', q.h, q.w * q.h);
  const ADIM = {
    cit1: q => [topla(q), katla(q)],
    cim1: q => [carp(q)],
    eksikCim: q => [satir('Alanı bilinen kenara böl', q.w * q.h, '÷', q.h, q.w, 'Önce alanı (çimi) yaz.', 'Bilinen kenarı yaz.')],
    eksikCit: q => [satir('Çitin yarısı: bir uzun + bir kısa kenar', 2 * (q.w + q.h), '÷', 2, q.w + q.h, 'Önce çitin tamamını yaz.', '', 1), satir('Uzun kenarı çıkar', q.w + q.h, '−', q.w, q.h, ONCE, 'Bilinen kenarı yaz.')],
    tasarla1: q => [carp(q, 'Bahçenin alanını göster')],
    tasarla2: q => [topla(q), katla(q), carp(q, 'Şimdi alanını göster: uzunluk × genişlik')],
    paraCim: q => [carp(q, 'Kaç metrekare çim gerekir?'), satir('Metrekare fiyatıyla çarp', q.w * q.h, '×', q.cevap / (q.w * q.h), q.cevap, ONCE, SORU)],
    paraCit: q => [topla(q), katla(q), satir('Metre fiyatıyla çarp', 2 * (q.w + q.h), '×', q.cevap / (2 * (q.w + q.h)), q.cevap, ONCE, SORU)],
    havuz: q => { const [a, b] = q.havuz; return [carp(q, 'Bütün bahçenin alanı'), satir('Havuzun alanı', a, '×', b, a * b, 'Havuzun kenarlarına bak.', 'Havuzun kenarlarına bak.'), satir('Bahçeden havuzu çıkar', q.w * q.h, '−', a * b, q.cevap, 'Önce bütün bahçenin alanını yaz.', 'Havuzun alanını yaz.')]; },
    kapi: q => [topla(q), katla(q), satir('Kapı boşluğunu çıkar', 2 * (q.w + q.h), '−', q.kapi, q.cevap, ONCE, 'Kapının genişliğini yaz.')],
  };
  const BOLUM = [['cit1', 'cim1'], ['eksikCim', 'eksikCit'], ['tasarla1', 'tasarla2'], ['paraCim', 'paraCit'], ['havuz', 'kapi']];

  function oyun(takim) {
    const M = shuffle(MUSTERI);
    // iki takımda ilk soruyu her bölümde öteki takım alır
    const sorular = BOLUM.flatMap((b, i) => (takim === 2 ? (i % 2 ? [b[1], b[0]] : b) : shuffle(b))).map((k, i) => { const q = URET[k](); return { ...q, kim: M[i], anahtar: k, adimlar: ADIM[k](q) }; });
    const puan = [0, 0]; let no = 0;

    function goster() {
      temizle();
      const q = sorular[no], t = takim === 2 ? no % 2 : 0;
      let hata = 0, bitti = false;
      const ust = `${progressBar(no, sorular.length)}${takim === 2 ? `<div class="bm-takim">${[0, 1].map(i => `<span class="t${i} ${i === t ? 'sira' : ''}">${i + 1}. Takım <b>${puan[i]}</b></span>`).join('')}</div>` : ''}`;
      stage.innerHTML = cerceve(ust, `<div class="bm-siparis"><span class="bm-kim" aria-hidden="true">${q.kim[0]}</span><div><i>${no + 1}. soru · ${q.bolum}</i><p>${q.kim[1]}, ${q.metin.replace(/(\d(?:<\/b>)?) (?=(?:m²?|TL)(?![a-zçğıöşü]))/g, '$1\u00a0')}</p></div></div><div id="bmAdim"></div><p class="pg-fb bm-fb" id="bmFb" aria-live="polite"></p>`, 'Müşterinin bahçesi');
      if (innerWidth <= 820) stage.scrollIntoView({ block: 'start' });
      const svg = stage.querySelector('#bmAlan'), adim = stage.querySelector('#bmAdim');
            const ciz = (ek = {}) => { svg.innerHTML = bahce({ w: q.w, h: q.h, kol: Math.max(q.w + 3, 10), sat: Math.max(q.h + 2.4, 6.5), havuz: q.havuz, kapi: q.kapi, etiket: q.etiket, ...ek }); };
      const bilgi = (tur, h) => { const e = stage.querySelector('#bmFb'); e.className = 'pg-fb bm-fb ' + tur; e.innerHTML = h; };

      function kapat(dogru) {
        bitti = true; document.onkeydown = null;
        const temiz = dogru && hata === 0; if (temiz) puan[t]++;
        bilgi(dogru ? 'ok' : 'no', `${dogru ? (temiz ? '✓ Harika, bahçe çiçek açtı!' : '✓ Doğru!') : 'Çözüme birlikte bakalım:'}<br><span>${q.cozum}</span>`);
        adim.innerHTML = `<button class="btn btn-yellow" id="bmSonra">${no + 1 < sorular.length ? 'Sonraki soru →' : 'Bitir 🏁'}</button>`;
        const b = adim.querySelector('#bmSonra'); b.focus({ preventScroll: true });
        b.addEventListener('click', () => { no++; no < sorular.length ? goster() : bitir(); });
      }

      if (q.tasarla) {
        const d = { w: 4, h: 2 }; let kuruldu = false;
        const plan = () => ({ ...tahta(d), kapali: kuruldu });
        const yenile = () => { svg.innerHTML = bahce(plan()); const b = adim.querySelectorAll('.bm-ayar b'); if (b.length) { b[0].textContent = `${d.w} m`; b[1].textContent = `${d.h} m`; } };
        const kur = (w, h) => { if (kuruldu) return; d.w = sinir(w, 1, 13); d.h = sinir(h, 1, 8); yenile(); };
        adim.innerHTML = `<p class="bm-kural">Köşedeki mor düğmeyi sürükle ya da − + kullan.</p>${ayarHTML(d)}<button class="btn btn-yellow" id="bmTamam">Bahçeyi teslim et ✓</button>`;
        surukle(svg, plan, kur);
        adim.querySelector('.bm-ayar').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) kur(d.w + (b.dataset.k === 'w' ? +b.dataset.d : 0), d.h + (b.dataset.k === 'h' ? +b.dataset.d : 0)); });
        adim.querySelector('#bmTamam').addEventListener('click', () => {
          const tamam = q.tasarla.ok(d.w, d.h);
          if (!tamam) hata++;
          if (tamam || hata >= 3) {
            // bahçe kuruldu (ya da gösterildi): şimdi işlemi yazılır
            kuruldu = true;
            if (tamam) { q.w = Math.max(d.w, d.h); q.h = Math.min(d.w, d.h); }
            const cit = q.anahtar === 'tasarla2';
            Object.assign(q, { etiket: iki(q.w, q.h), tur: cit ? 'cit' : 'cim', birim: 'm²', cozum: `${cit ? `2 × (${q.w} + ${q.h}) = ${2 * (q.w + q.h)} m, ` : ''}${q.w} × ${q.h} = ${q.w * q.h} m²` });
            q.adimlar = ADIM[q.anahtar](q);
            hesap(tamam ? '✓ Bahçe tamam!' : `Şu bahçe olur: ${q.w} m ve ${q.h} m.`);
            return;
          }
          bilgi('no', q.tasarla.soyle(d.w, d.h));
        });
        yenile(); return;
      }

      // 1. adım: çit mi, çim mi?
      ciz({ cit: 0, cim: 0 });
      adim.innerHTML = `<p class="bm-ara">${q.verilen ? 'Sana hangi bilgi verilmiş?' : 'Önce karar ver: ne bulacaksın?'}</p><div class="bm-karar"><button data-t="cit" class="k-cit">🪵 Çevre<small>kenar boyu</small></button><button data-t="cim" class="k-cim">🌱 Alan<small>içini kaplayan yer</small></button></div>`;
      adim.querySelector('.bm-karar').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        if (b.dataset.t !== q.tur) { hata++; b.disabled = true; return bilgi('no', 'Bir daha düşün: iş bahçenin <b>kenarında</b> mı, <b>içinde</b> mi?'); }
        hesap();
      });

      // 2. adım: işlemi satır satır kur; her kutu ayrı denetlenir
      function hesap(baslik) {
        const L = q.adimlar; let n = 0, k = 0, yazi = '', yanlis = 0;
        const dolu = L.map(a => a.v.map((v, i) => i === a.sabit ? v : null));
        const birimi = i => i === L.length - 1 ? q.birim : q.tur === 'cim' ? 'm²' : 'm';
        bilgi('', '');
        ciz(q.tasarla ? { izgara: true } : q.tur === 'cit' ? { cim: 0 } : { cit: 0 });
        adim.innerHTML = `<p class="bm-ara">${baslik || (q.tur === 'cit' ? '🪵 Evet, çevre.' : '🌱 Evet, alan.')}<small> İşlemi adım adım yap:</small></p><div class="bm-islem" id="bmIslem"></div><div class="bm-tus">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].map(t => `<button data-n="${t}" ${t === '✓' ? 'class="tamam" aria-label="Onayla"' : t === '⌫' ? 'aria-label="Sil"' : ''}>${t}</button>`).join('')}</div>`;
        const serbest = a => '+×'.includes(a.op) && a.sabit === '';
        const kutular = adim.querySelector('#bmIslem');
        const kutu = (r, i) => i === L[r].sabit ? `<b>${L[r].v[i]}</b>` : r === n && i === k ? `<b class="kutu sira">${yazi}</b>` : dolu[r][i] !== null ? `<b class="kutu tamam">${tl(dolu[r][i])}</b>` : `<b class="kutu" data-kutu="${r}.${i}"></b>`;
        const goruntu = () => { kutular.innerHTML = L.slice(0, n + 1).map((a, r) => `<div class="bm-satir ${r < n ? 'bitti' : ''}"><i>${L.length > 1 ? `${r + 1}. ` : ''}${a.ad}${r === n && serbest(a) ? ' <small>(sıra fark etmez)</small>' : ''}</i><div>${kutu(r, 0)}<u>${a.op}</u>${kutu(r, 1)}<u>=</u>${kutu(r, 2)}<small>${birimi(r)}</small></div></div>`).join(''); if (innerWidth <= 820) adim.querySelector('.bm-tus').scrollIntoView({ block: 'nearest', behavior: 'instant' }); };
        const sonrakiKutu = () => { k = dolu[n].indexOf(null); if (k < 0) { n++; k = 0; yanlis = 0; if (n < L.length) sonrakiKutu(); } };
        function ilerle() {
          yazi = ''; sonrakiKutu();
          if (n < L.length) return goruntu();
          temizle(); kapat(true); ciz({ cicek: hata === 0, etiket: iki(q.w, q.h) });
        }
        // toplama ve çarpmada sayıların sırası serbest
        function uygun(y) {
          const a = L[n];
          if (k === 2 || !serbest(a)) return y === a.v[k];
          const oteki = dolu[n][1 - k];
          return oteki === null ? y === a.v[0] || y === a.v[1] : y === (oteki === a.v[0] ? a.v[1] : a.v[0]);
        }
        function dene() {
          if (!yazi) return;
          const a = L[n], y = +yazi;
          if (uygun(y)) { dolu[n][k] = y; bilgi('', ''); return ilerle(); }
          hata++; yanlis++; yazi = '';
          if (yanlis >= 3) { a.v.forEach((v, i) => { dolu[n][i] = v; }); bilgi('no', `Bu adımı birlikte yapalım: ${a.v[0]} ${a.op} ${a.v[1]} = ${tl(a.v[2])}`); return ilerle(); }
          goruntu();
          bilgi('no', k < 2 ? a.ip[k] : `${dolu[n][0]} ${a.op} ${dolu[n][1]} işlemini bir daha yap.`);
          if (k === 2 && !q.verilen && a.v[2] === (q.tur === 'cit' ? 2 * (q.w + q.h) : q.w * q.h)) say();
        }
        const bas = t => { if (bitti) return; if (t === '✓') return dene(); if (t === '⌫') yazi = yazi.slice(0, -1); else if (yazi.length < 5) yazi = (yazi + t).replace(/^0+(?=\d)/, ''); else return;
          // işlemin sayıları doğru yazılınca kendiliğinden sonraki kutuya geçer; sonuç ✓ ister
          const uzar = L[n].v.slice(0, 2).some(v => String(v) !== yazi && String(v).startsWith(yazi) && uygun(v));
          if (yazi && k < 2 && uygun(+yazi) && !uzar) return dene();
          goruntu(); };
        // boş kutuya dokununca oraya geçilir (sonuç kutusu için önce iki sayı dolmalı)
        kutular.addEventListener('click', e => {
          const b = e.target.closest('[data-kutu]'); if (!b || bitti) return;
          const [r, i] = b.dataset.kutu.split('.').map(Number); if (r !== n || i === k) return;
          if (yazi) return dene();
          if (dolu[n][i] === null && (i < 2 || !dolu[n].slice(0, 2).includes(null))) { k = i; goruntu(); }
        });
        // yanlışta çit birim birim, çim satır satır sayılır
        function say() {
          temizle(); document.onkeydown = klavye;
          const N = q.tur === 'cit' ? 2 * (q.w + q.h) : q.h, ms = q.tur === 'cit' ? 130 : 480;
          for (let i = 1; i <= N; i++) sonra(() => { if (!bitti) ciz({ izgara: true, ...(q.tur === 'cit' ? { cit: i, cim: 0 } : { cim: i * q.w, cit: 0 }) }); }, i * ms);
        }
        const klavye = e => { if (/^\d$/.test(e.key)) bas(e.key); else if (e.key === 'Backspace') bas('⌫'); else if (e.key === 'Enter') { e.preventDefault(); bas('✓'); } };
        document.onkeydown = klavye;
        adim.querySelector('.bm-tus').addEventListener('click', e => { const b = e.target.closest('button'); if (b) bas(b.dataset.n); });
        sonrakiKutu(); goruntu();
      }
    }

    function bitir() {
      temizle();
      const top = puan[0] + puan[1], yildiz = top >= 9 ? 3 : top >= 6 ? 2 : top >= 3 ? 1 : 0;
      stage.innerHTML = `<div class="g-result">
        <div class="g-stars" aria-label="${yildiz} yıldız">${[1, 2, 3].map(n => `<span class="${n <= yildiz ? 'on' : ''}">★</span>`).join('')}</div>
        <h2>${takim === 2 ? (puan[0] === puan[1] ? 'Berabere! İki takım da harikaydı.' : `${puan[0] > puan[1] ? 1 : 2}. Takım kazandı!`) : 'Bütün bahçeler tamamlandı!'}</h2>
        <div class="g-score"><b>${top}</b><span>/ ${sorular.length}</span></div>
        <p class="bm-sonuc">${takim === 2 ? `1. Takım <b>${puan[0]}</b> · 2. Takım <b>${puan[1]}</b> soru hatasız çözüldü<br>` : 'soru hatasız çözüldü<br>'}<b class="k-cit">Çevre</b> = 2 × (uzunluk + genişlik) &nbsp; <b class="k-cim">Alan</b> = uzunluk × genişlik</p>
        <div class="btns g-result-btns"><button class="btn btn-yellow" id="bmYine">↻ Yeniden Oyna</button><button class="btn btn-lilac" id="bmBas">🔎 Başa Dön</button></div></div>`;
      stage.querySelector('#bmYine').addEventListener('click', () => oyun(takim));
      stage.querySelector('#bmBas').addEventListener('click', giris);
      if (yildiz >= 2) confetti();
    }
    goster();
  }

  // Ders Modu ve doğrudan bağlantı: ?sekme=1..5 ilgili keşif sekmesini açar
  const ilkSekme = +new URLSearchParams(location.search).get('sekme');
  if (ilkSekme >= 1 && ilkSekme <= SEKME.length) kesif(ilkSekme - 1); else giris();
})();
