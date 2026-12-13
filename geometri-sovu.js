/* Geometri Yarışması (5. sınıf · Geometrik Şekiller): temel geometrik çizimler, doğruların durumu, açı ve açı ölçme.
   Sorular her yarışmada rastgele üretilir; şekiller SVG ile çizilir. */
(function () {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sec = a => a[Math.floor(Math.random() * a.length)];
  const HARFLER = 'ABCDEFKLMNOPRST'.split('');
  const harfler = n => shuffle(HARFLER).slice(0, n);
  const rad = d => d * Math.PI / 180;
  const f = n => Math.round(n * 10) / 10;
  // Matematik yönü: 0° sağ, açı saat yönünün tersine artar (SVG'de y aşağı)
  const P = (c, r, d) => [c[0] + r * Math.cos(rad(d)), c[1] - r * Math.sin(rad(d))];
  const MOR = '#4B3B8F', PEMBE = '#E85A71', YESIL = '#2E9E78';
  const DEFS = `<defs><marker id="svOk" viewBox="0 0 10 10" refX="7" refY="5" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${MOR}"/></marker></defs>`;
  const svg = (ic, h = 200) => `<svg viewBox="0 0 360 ${h}" class="sv-svg" role="img" aria-label="Soru şekli">${DEFS}${ic}</svg>`;
  const cizgi = (a, b, { bas = false, son = false, renk = MOR, k = 4 } = {}) =>
    `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${renk}" stroke-width="${k}" stroke-linecap="round"${bas ? ' marker-start="url(#svOk)"' : ''}${son ? ' marker-end="url(#svOk)"' : ''}/>`;
  const yazi = (p, t, { boy = 18, renk = MOR, cls = 'sv-et' } = {}) => `<text x="${f(p[0])}" y="${f(p[1])}" font-size="${boy}" fill="${renk}" class="${cls}" text-anchor="middle" dominant-baseline="central">${t}</text>`;
  const nokta = (p, ad, yon) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="5.5" fill="${PEMBE}"/>${ad ? yazi(P(p, 19, yon), ad) : ''}`;
  // Merkezden geçen doğrunun kutudan taşmadan gidebileceği en uzun mesafe
  const sinir = (c, d, pay = 16) => {
    const cx = Math.abs(Math.cos(rad(d))), sy = Math.abs(Math.sin(rad(d)));
    return Math.min(cx > 1e-6 ? (Math.min(c[0], 360 - c[0]) - pay) / cx : 1e9, sy > 1e-6 ? (Math.min(c[1], 200 - c[1]) - pay) / sy : 1e9);
  };
  const yay = (c, r, a, b, renk = YESIL) => {
    const s = P(c, r, a), e = P(c, r, b);
    return `<path d="M${f(s[0])},${f(s[1])} A${r},${r} 0 ${b - a > 180 ? 1 : 0} 0 ${f(e[0])},${f(e[1])}" fill="none" stroke="${renk}" stroke-width="3"/>`;
  };
  const dikIsaret = (c, a, b, s = 16) => {
    const p1 = P(c, s, a), p3 = P(c, s, b), p2 = [p1[0] + p3[0] - c[0], p1[1] + p3[1] - c[1]];
    return `<path d="M${f(p1[0])},${f(p1[1])} L${f(p2[0])},${f(p2[1])} L${f(p3[0])},${f(p3[1])}" fill="none" stroke="${YESIL}" stroke-width="3"/>`;
  };
  // Şıkları karıştırarak soru nesnesi kur (sabit: şık sırası korunur, örn. açı türleri)
  const soru = (q, gorsel, dogru, yanlislar, a, sabit) => {
    const o = sabit ? sabit.slice() : shuffle([dogru, ...yanlislar.filter((x, i, arr) => x !== dogru && arr.indexOf(x) === i).slice(0, 3)]);
    return { q, gorsel, o, d: o.indexOf(dogru), a };
  };
  const TURLER = ['Dar açı', 'Dik açı', 'Geniş açı', 'Doğru açı'];
  const turBul = x => (x < 90 ? 'Dar açı' : x === 90 ? 'Dik açı' : x < 180 ? 'Geniş açı' : 'Doğru açı');

  // 1) Doğru, ışın, doğru parçası
  function cizimTani(varyant) {
    const tur = sec(['dogru', 'isin', 'parca']);
    const d = sec([0, 12, -12, 25, -25]), c = [180, 100], t = Math.min(150, sinir(c, d));
    const u = k => P(c, k, d), [A, B] = harfler(2), ust = d + 90;
    let sekil;
    if (tur === 'dogru') sekil = cizgi(u(-t), u(t), { bas: true, son: true }) + nokta(u(-55), A, ust) + nokta(u(55), B, ust);
    else if (tur === 'isin') sekil = cizgi(u(-t + 30), u(t), { son: true }) + nokta(u(-t + 30), A, ust) + nokta(u(30), B, ust);
    else sekil = cizgi(u(-t + 25), u(t - 25)) + nokta(u(-t + 25), A, ust) + nokta(u(t - 25), B, ust);
    const AD = { dogru: 'Doğru', isin: 'Işın', parca: 'Doğru parçası' };
    const ACK = {
      dogru: 'Doğru iki yönde sınırsız uzar; uç noktası yoktur, uzunluğu ölçülemez.',
      isin: `Işın bir noktadan başlar, tek yönde sınırsız uzar. Başlangıç noktası önce yazılır: [${A}${B}.`,
      parca: 'Doğru parçasının iki uç noktası vardır; uzunluğu cetvelle ölçülebilir.',
    };
    const v = varyant || sec(['ad', 'gosterim', 'uc']);
    if (v === 'ad') return soru('Şekildeki geometrik çizimin adı nedir?', svg(sekil), AD[tur], ['Doğru', 'Işın', 'Doğru parçası', 'Nokta'], ACK[tur]);
    if (v === 'uc') return soru('Şekildeki çizimin kaç tane uç (sınır) noktası vardır?', svg(sekil), { dogru: '0', isin: '1', parca: '2' }[tur], ['0', '1', '2', 'Sonsuz'], ACK[tur], ['0', '1', '2', 'Sonsuz']);
    const G = { dogru: `${A}${B} doğrusu`, isin: `[${A}${B}`, parca: `[${A}${B}]` };
    return soru('Şekildeki çizim nasıl gösterilir?', svg(sekil), G[tur], [`[${A}${B}]`, `[${A}${B}`, `[${B}${A}`, `${A}${B} doğrusu`], ACK[tur]);
  }

  // 2) İki doğrunun birbirine göre durumu
  function dogrularDurum() {
    const tur = sec(['paralel', 'kesisen', 'dik']);
    const d1 = sec([0, 15, -15, 30, -30]);
    let sekil = '';
    const ciz = (c, d, ad) => { const t = sinir(c, d); return cizgi(P(c, -t, d), P(c, t, d), { bas: true, son: true }) + yazi(P(P(c, t - 18, d), 16, d + 90), ad, { cls: 'sv-et it' }); };
    if (tur === 'paralel') {
      const c1 = P([180, 100], 38, d1 + 90), c2 = P([180, 100], -38, d1 + 90);
      sekil = ciz(c1, d1, 'd') + ciz(c2, d1, 'k');
    } else {
      const d2 = d1 + (tur === 'dik' ? 90 : sec([45, 60, 120, 135]));
      sekil = ciz([180, 100], d1, 'd') + ciz([180, 100], d2, 'k') + (tur === 'dik' ? dikIsaret([180, 100], d1, d2) : '') + `<circle cx="180" cy="100" r="4" fill="${PEMBE}"/>`;
    }
    const DOGRU = { paralel: 'Paraleldir, hiç kesişmez', kesisen: 'Kesişir ama dik değildir', dik: 'Dik kesişir' }[tur];
    const ACK = {
      paralel: 'Aralarındaki uzaklık her yerde aynı; ne kadar uzatırsan uzat kesişmezler. d // k yazılır.',
      kesisen: 'Bir noktada kesişiyorlar ama oluşan açılar 90° değil.',
      dik: 'Kesiştikleri noktada 90° (dik açı) oluşuyor; köşedeki küçük kare bunu gösterir. d ⊥ k yazılır.',
    }[tur];
    return soru('d ve k doğruları için hangisi doğrudur?', svg(sekil), DOGRU, ['Paraleldir, hiç kesişmez', 'Kesişir ama dik değildir', 'Dik kesişir', 'Aynı noktadan başlayan iki ışındır'], ACK);
  }

  // Açı çizimi: köşe V, kollar sağa (0°) ve x° yönüne; ayna ile sola da bakabilir
  function aciCiz(x, { adlar, olcuYaz = false, ayna = Math.random() < 0.4 } = {}) {
    const V = [180, 168], L = 140;
    const y = d => (ayna ? 180 - d : d);
    const k1 = y(0), k2 = y(x);
    const [a, b] = [Math.min(k1, k2), Math.max(k1, k2)];
    let s = cizgi(V, P(V, L, k1), { son: true }) + cizgi(V, P(V, L, k2), { son: true });
    s += (x === 90 ? dikIsaret(V, a, b, 22) : yay(V, 34, a, b)) + `<circle cx="${V[0]}" cy="${V[1]}" r="4.5" fill="${PEMBE}"/>`;
    if (olcuYaz) s += yazi(P(V, 60, (a + b) / 2), `${x}°`, { boy: 17, renk: YESIL });
    if (adlar) {
      const [A, B, C] = adlar;
      s += nokta(P(V, 100, k2), A, k2 + (ayna ? -90 : 90)) + nokta(V, B, 270) + nokta(P(V, 100, k1), C, 270);
    }
    return svg(s);
  }

  // 3) Açı türü
  function aciTuru(varyant) {
    const x = sec([sec([25, 35, 40, 50, 60, 70]), 90, sec([110, 120, 130, 145, 160]), 180]);
    const ACK = x < 90 ? `${x}° < 90° olduğu için dar açıdır.` : x === 90 ? 'Ölçüsü tam 90° olan açı dik açıdır.' : x < 180 ? `90° < ${x}° < 180° olduğu için geniş açıdır.` : 'Kollar bir doğru oluşturuyor: 180°, doğru açı.';
    if ((varyant || sec(['sekil', 'sayi'])) === 'sayi' && x !== 180) {
      const y = x === 90 ? 90 : x + sec([-3, 2, 7]);
      return soru(`Ölçüsü <b>${y}°</b> olan bir açı hangi türdendir?`, '', turBul(y), [], y < 90 ? `${y}° < 90° → dar açı.` : y === 90 ? '90° → dik açı.' : `90° < ${y}° < 180° → geniş açı.`, TURLER);
    }
    return soru('Şekildeki açı hangi türdendir?', aciCiz(x), turBul(x), [], ACK, TURLER);
  }

  // 4) Açının köşesi, kolları ve adı
  function aciAdi(varyant) {
    const [A, B, C, X] = harfler(4), x = sec([40, 55, 70, 110, 125, 140]);
    const g = aciCiz(x, { adlar: [A, B, C] });
    const v = varyant || sec(['kose', 'ad', 'kol']);
    const ACK = `Köşe ${B} noktası, kollar [${B}${A} ve [${B}${C} ışınları. Açı adı yazılırken köşe ortaya yazılır: ${aciSapka(A + B + C)} ya da ${aciSapka(C + B + A)}.`;
    if (v === 'kose') return soru('Şekildeki açının köşesi hangi noktadır?', g, B, [A, C, X], ACK);
    if (v === 'kol') return soru('Şekildeki açının kolları hangileridir?', g, `[${B}${A} ve [${B}${C}`, [`[${A}${B} ve [${C}${B}`, `[${A}${C}] ve [${B}${C}]`, `[${A}${C} ve [${C}${B}`], ACK);
    return soru('Şekildeki açı nasıl isimlendirilir?', g, aciSapka(A + B + C), [aciSapka(B + A + C), aciSapka(A + C + B), aciSapka(B + C + A)], ACK);
  }

  // 5) Açıölçer okuma: iki ölçek var; kolun 0'da olduğu ölçekten okumak gerekir
  function aciolcer() {
    const x = sec([20, 30, 40, 50, 60, 70, 110, 120, 130, 140, 150, 160]);
    const sagdan = Math.random() < 0.6;
    const O = [180, 180], Rr = 160, [A, B, C] = harfler(3);
    let s = `<path d="M${O[0] - Rr},${O[1]} A${Rr},${Rr} 0 0 1 ${O[0] + Rr},${O[1]} Z" fill="#FFF4C7" stroke="#C99A12" stroke-width="2"/>`;
    for (let d = 0; d <= 180; d += 5) {
      const uz = d % 10 ? 6 : d % 30 ? 10 : 14;
      const p1 = P(O, Rr, d), p2 = P(O, Rr - uz, d);
      s += `<line x1="${f(p1[0])}" y1="${f(p1[1])}" x2="${f(p2[0])}" y2="${f(p2[1])}" stroke="#8A6A00" stroke-width="${d % 10 ? 1 : 1.6}"/>`;
    }
    for (let d = 0; d <= 180; d += 30) {
      const dd = d === 0 ? 5 : d === 180 ? 175 : d;
      s += yazi(P(O, Rr - 26, dd), d, { boy: 12, renk: '#5A4300', cls: 'sv-olcek' });
      s += yazi(P(O, Rr - 46, dd), 180 - d, { boy: 11, renk: '#8B5CC2', cls: 'sv-olcek' });
    }
    const k1 = sagdan ? 0 : 180, k2 = sagdan ? x : 180 - x;
    s += `<line x1="${O[0] - Rr}" y1="${O[1]}" x2="${O[0] + Rr}" y2="${O[1]}" stroke="#C99A12" stroke-width="2"/>`;
    s += cizgi(O, P(O, Rr + 2, k1), { renk: PEMBE, k: 4 }) + cizgi(O, P(O, Rr + 2, k2), { renk: PEMBE, k: 4 });
    s += yay(O, 26, Math.min(k1, k2), Math.max(k1, k2), PEMBE);
    s += nokta(O, B, 270) + nokta(P(O, 62, k2), A, k2 + 90);
    s += nokta(P(O, Rr - 4, k1), C, 270);
    const ACK = `Kollardan biri açıölçerin ${sagdan ? 'sağdaki' : 'soldaki'} 0 çizgisi üzerinde. O 0'dan başlayan ölçekten sayınca ${x}° bulunur. Öbür ölçekten okursan ${180 - x}° gibi yanlış bir sonuç çıkar.`;
    return soru(`Açıölçere göre <b>m(${aciSapka(A + B + C)})</b> kaç derecedir?`, svg(s, 215), `${x}°`, [`${180 - x}°`, `${x + 10}°`, `${x - 10}°`], ACK);
  }

  // 6) Kesişen iki doğrunun oluşturduğu açılar
  function kesisenAci() {
    const x = sec([35, 40, 50, 55, 65, 70, 75]);
    const d1 = sec([0, 10, -10]), d2 = d1 + x, O = [180, 100];
    const ciz = d => { const t = sinir(O, d); return cizgi(P(O, -t, d), P(O, t, d), { bas: true, son: true }); };
    const ters = Math.random() < 0.5;
    // Verilen açı: d1 ile d2 arası (x). Sorulan: ters açı (x) ya da komşu açı (180 - x)
    const [s1, s2] = ters ? [d1 + 180, d2 + 180] : [d2, d1 + 180];
    let s = ciz(d1) + ciz(d2) + `<circle cx="${O[0]}" cy="${O[1]}" r="4" fill="${PEMBE}"/>`;
    s += yay(O, 34, d1, d2) + yazi(P(O, 56, (d1 + d2) / 2), `${x}°`, { boy: 16, renk: YESIL });
    s += yay(O, 30, s1, s2, PEMBE) + yazi(P(O, 54, (s1 + s2) / 2), '?', { boy: 20, renk: PEMBE });
    const cevap = ters ? x : 180 - x;
    const ACK = ters
      ? `? ile ${x}° ters açılardır (kesişme noktasının iki yanında, karşı karşıya). Ters açıların ölçüleri eşittir: ${x}°.`
      : `? ile ${x}° komşu açılardır ve birlikte doğru açı oluştururlar: 180° − ${x}° = ${180 - x}°.`;
    return soru('Şekilde iki doğru kesişiyor. <b>?</b> ile gösterilen açı kaç derecedir?', svg(s), `${cevap}°`, [`${ters ? 180 - x : x}°`, `${90 - x > 0 ? 90 - x : x + 20}°`, `${360 - x}°`], ACK);
  }

  // 7) Saatteki açı
  function saat() {
    const h = sec([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    const aci = Math.min(30 * h, 360 - 30 * h), O = [180, 100];
    let s = `<circle cx="180" cy="100" r="84" fill="#fff" stroke="${MOR}" stroke-width="5"/>`;
    for (let k = 0; k < 12; k++) { const d = 90 - 30 * k, p1 = P(O, 76, d), p2 = P(O, k % 3 ? 70 : 64, d); s += `<line x1="${f(p1[0])}" y1="${f(p1[1])}" x2="${f(p2[0])}" y2="${f(p2[1])}" stroke="${MOR}" stroke-width="${k % 3 ? 2 : 4}"/>`; }
    [[12, 90], [3, 0], [6, 270], [9, 180]].forEach(([n, d]) => { s += yazi(P(O, 56, d), n, { boy: 15 }); });
    s += cizgi(O, P(O, 42, 90), { renk: MOR, k: 5 }) + cizgi(O, P(O, 30, 90 - 30 * h), { renk: PEMBE, k: 7 }) + `<circle cx="180" cy="100" r="6" fill="${MOR}"/>`;
    const k = Math.min(h, 12 - h);
    return soru(`Saat <b>${h}.00</b>'da akrep ile yelkovan arasındaki küçük açı hangi türdendir?`, svg(s), turBul(aci), [], `Saatte iki sayı arası 30°. Akrep ile yelkovan arasında ${k} aralık var: ${k} × 30° = ${aci}°.`, TURLER);
  }

  // 8) Kavram soruları
  const BANKA = [
    [1, 'İki farklı noktadan kaç farklı doğru geçer?', 'Yalnız bir', ['İki', 'Sonsuz sayıda', 'Hiç'], 'İki nokta bir doğruyu belirler; bu noktalardan tek bir doğru geçer.'],
    [1, 'Bir noktadan kaç farklı doğru geçer?', 'Sonsuz sayıda', ['Yalnız bir', 'İki', 'Dört'], 'Bir noktanın etrafında istediğin kadar farklı yönde doğru çizebilirsin.'],
    [1, 'Hangisinin uzunluğu cetvelle ölçülebilir?', 'Doğru parçası', ['Doğru', 'Işın', 'Düzlem'], 'İki uç noktası belli olduğu için yalnızca doğru parçası ölçülür.'],
    [1, 'Tren rayının iki demiri birbirine göre nasıldır?', 'Paralel', ['Dik kesişen', 'Kesişen', 'Aynı ışın'], 'Raylar arasındaki uzaklık hep aynıdır, kesişmezler.'],
    [1, 'Bir kapının yan kenarı ile üst kenarı birbirine göre nasıldır?', 'Dik', ['Paralel', 'Kesişmeyen', 'Aynı doğru'], 'Köşede 90° oluştururlar.'],
    [1, 'Açılmış bir makasın iki bıçağı hangi durumu modeller?', 'Kesişen doğrular', ['Paralel doğrular', 'Tek bir nokta', 'Doğru açı'], 'Bıçaklar vida noktasında kesişir.'],
    [1, 'El fenerinden çıkan ışık demeti hangi kavrama örnektir?', 'Işın', ['Doğru parçası', 'Doğru', 'Nokta'], 'Bir noktadan (fenerden) başlar ve tek yönde ilerler.'],
    [1, 'Bir kalemin iki ucu arası hangi kavrama örnektir?', 'Doğru parçası', ['Işın', 'Doğru', 'Açı'], 'Başı ve sonu belli: iki uç nokta.'],
    [1, 'Masanın düz yüzeyi hangi kavramı modeller?', 'Düzlem', ['Doğru', 'Işın', 'Nokta'], 'Düz ve her yöne uzayan yüzeyler düzlemi modeller.'],
    [1, 'Bir açının ölçüsünü bulmak için hangi araç kullanılır?', 'Açıölçer', ['Pergel', 'Cetvel', 'Termometre'], 'Açıölçer (iletki) dereceyi ölçer.'],
    [1, 'Doğru açının ölçüsü kaç derecedir?', '180°', ['90°', '360°', '100°'], 'Kollar bir doğru oluşturur: 180°.'],
    [1, 'Bir ışının kaç başlangıç noktası vardır?', '1', ['0', '2', 'Sonsuz'], 'Işın tek bir noktadan başlar.'],
    [2, 'Paralel iki doğru kaç noktada kesişir?', 'Hiçbir noktada', ['1', '2', 'Sonsuz'], 'Paralel doğrular hiç kesişmez.'],
    [2, 'Kesişen iki doğru kaç noktada kesişir?', '1', ['2', 'Hiç', 'Sonsuz'], 'Farklı iki doğru en fazla bir noktada kesişir.'],
    [2, 'Kesişen iki doğrunun oluşturduğu ters açılar için hangisi doğrudur?', 'Ölçüleri eşittir', ['Toplamları 90°’dir', 'Biri ötekinin iki katıdır', 'Toplamları 360°’dir'], 'Karşı karşıya duran ters açıların ölçüleri her zaman eşittir.'],
    [2, 'Kesişen iki doğrunun oluşturduğu komşu iki açının toplamı kaç derecedir?', '180°', ['90°', '360°', '100°'], 'Komşu iki açı birlikte doğru açı oluşturur.'],
    [2, 'Dik kesişen iki doğru kaç tane dik açı oluşturur?', '4', ['1', '2', '3'], 'Dört açının hepsi 90° olur.'],
  ];
  function bankaSor(seviye, kullanilan) {
    const aday = BANKA.filter((b, i) => b[0] === seviye && !kullanilan.has(i));
    const b = sec(aday.length ? aday : BANKA);
    kullanilan.add(BANKA.indexOf(b));
    return soru(b[1], '', b[2], b[3], b[4]);
  }

  let kullanilan = new Set(); // kavram soruları yarışma boyunca tekrar etmesin
  bilgiSovu({
    key: 'geometri-5',
    ikon: '📐',
    baslik: 'Doğru, Işın, Doğru Parçası ve Açılar',
    aciklama: 'Nokta, doğru, ışın, doğru parçası, paralel ve dik doğrular, açılar ve açıölçer. Bakalım geometri yarışmasının şampiyonu olabilecek misin?',
    unvan: 'Geometri şampiyonu!',
    ada: { href: 'oyun-adasi.html?ada=geometri', ad: '🏝️ Geometri Adası' },
    tur(i) {
      if (i === 0) kullanilan = new Set();
      const k = kullanilan;
      if (i === 0) return shuffle([cizimTani('ad'), saat(), bankaSor(1, k), aciTuru('sayi')]);
      if (i === 1) return shuffle([cizimTani(sec(['gosterim', 'uc'])), dogrularDurum(), aciTuru('sekil'), sec([() => aciAdi('kose'), () => bankaSor(1, k)])()]);
      return shuffle([aciolcer(), kesisenAci(), aciAdi(sec(['ad', 'kol'])), sec([aciolcer, () => bankaSor(2, k)])()]);
    },
  });
})();
