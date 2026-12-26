/* Çokgen Parkuru (5. sınıf, Çokgenler ve Çember): blok dünyada engelli parkur. Lavın üstünden zıpla, kontrol noktalarında
   cevap bloklarına kafa atarak kilitli duvarı aç. Özgün çizimler, Web Audio sesleri (games.js / ses.js). */
(function () {
  const KONU_ADI = (document.currentScript && document.currentScript.dataset.konu) || 'cokgen';
  initPage();
  const stage = document.getElementById('stage');
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const karistir = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ses = ad => { try { Ses.cal(ad); } catch (e) {} };

  // ---- Sorular: 5. sınıf Çokgenler ve Çember (2026-2027 Maarif, MAT.5.3.5 – 5.3.7) ----
  const sec = a => a[rnd(0, a.length - 1)];
  const ADLAR = { 3: 'Üçgen', 4: 'Dörtgen', 5: 'Beşgen', 6: 'Altıgen', 7: 'Yedigen', 8: 'Sekizgen' };
  const cokgenNokta = (n, duzgun) => { // birim kare içinde (0..1) dışbükey çokgen
    const b = -Math.PI / 2 + (n % 2 ? 0 : Math.PI / n), p = [];
    for (let k = 0; k < n; k++) {
      const a = b + 2 * Math.PI * k / n + (duzgun ? 0 : (Math.random() - 0.5) * (1.6 / n)), r = duzgun ? 0.46 : 0.36 + Math.random() * 0.12;
      p.push([0.5 + r * Math.cos(a), 0.52 + r * Math.sin(a)]);
    }
    return p;
  };
  const HARF = 'ABCDEFGHKLMNPRSTVYZ';
  const harfler = n => { const b = rnd(0, HARF.length - n); return HARF.slice(b, b + n).split(''); };
  const yakin = (n, alt = 2) => { const s = new Set([n]); for (const d of karistir([-1, 1, 2, -2])) { if (s.size < 3 && n + d >= alt) s.add(n + d); } return karistir([...s]); };
  const SORU_COKGEN = {
    // MAT.5.3.5: çokgen = ardışık kesişen doğruların oluşturduğu kapalı şekil
    cokgenMi() {
      const n = rnd(3, 6), t = sec(['kapali', 'kapali', 'acik', 'yay', 'daire']);
      return { metin: 'Bu şekil\nçokgen mi?', cevap: t === 'kapali' ? 'Çokgen' : 'Değil', secenek: ['Çokgen', 'Değil'],
        sekil: t === 'daire' ? { tur: 'daire' } : { tur: 'cokgen', pts: cokgenNokta(n), acik: t === 'acik', yay: t === 'yay' },
        ipucu: 'Çokgen, <b>doğru parçalarıyla</b> çevrili <b>kapalı</b> bir şekildir. Açık uç ya da eğri kenar varsa çokgen değildir.' };
    },
    kacDogru() {
      const n = rnd(3, 6);
      return { metin: 'Bu çokgen kaç\ndoğrunun kesişmesiyle\noluşmuş?', cevap: n, secenek: yakin(n), sekil: { tur: 'cokgen', pts: cokgenNokta(n), uzat: true },
        ipucu: 'Çokgenin her kenarı bir doğrudan gelir: <b>doğru sayısı = kenar sayısı</b>.' };
    },
    enAz() {
      return { metin: 'Çokgen oluşturmak için\nen az kaç doğru\ngerekir?', cevap: 3, secenek: karistir([2, 3, 4]), sekil: { tur: 'iki' },
        ipucu: 'İki doğru kapalı bir bölge oluşturamaz. Son doğru ilk doğruyla kesişecek biçimde <b>en az 3 doğru</b> gerekir.' };
    },
    // MAT.5.3.6: kenar ve açı özellikleri
    eleman() {
      const n = rnd(3, 8), ne = sec(['kenarı', 'köşesi', 'iç açısı']);
      return { metin: `Bu çokgenin\nkaç ${ne} var?`, cevap: n, secenek: yakin(n, 3), sekil: { tur: 'cokgen', pts: cokgenNokta(n), kose: true },
        ipucu: 'Bir çokgende <b>kenar, köşe ve iç açı sayıları eşittir</b>. Köşeleri tek tek say!' };
    },
    ad() {
      const n = rnd(3, 6), s = new Set([ADLAR[n]]); while (s.size < 3) s.add(ADLAR[rnd(3, 6)]);
      return { metin: 'Bu çokgenin\nadı nedir?', cevap: ADLAR[n], secenek: karistir([...s]), sekil: { tur: 'cokgen', pts: cokgenNokta(n) },
        ipucu: 'Çokgenler kenar sayısına göre adlandırılır: 3 → üçgen, 4 → dörtgen, 5 → beşgen, 6 → altıgen.' };
    },
    dikAci() {
      const t = sec([
        ['Dikdörtgen', 4, [[0.08, 0.25], [0.92, 0.25], [0.92, 0.8], [0.08, 0.8]]],
        ['Kare', 4, [[0.2, 0.15], [0.85, 0.15], [0.85, 0.8], [0.2, 0.8]]],
        ['Dik üçgen', 1, [[0.15, 0.12], [0.15, 0.85], [0.88, 0.85]]],
        ['Dik yamuk', 2, [[0.12, 0.2], [0.6, 0.2], [0.9, 0.82], [0.12, 0.82]]],
        ['Paralelkenar', 0, [[0.3, 0.22], [0.95, 0.22], [0.7, 0.8], [0.05, 0.8]]],
      ]);
      return { metin: `${t[0]}\nkaç dik açıya\nsahiptir?`, cevap: t[1], secenek: karistir([...new Set([t[1], ...karistir([0, 1, 2, 4].filter(v => v !== t[1])).slice(0, 2)])]),
        sekil: { tur: 'cokgen', pts: t[2] }, ipucu: 'Dikdörtgen ve karenin <b>4 açısı da dik</b> açıdır. Dik üçgende 1, dik yamukta 2 dik açı vardır.' };
    },
    karsilikli() {
      const a = rnd(5, 12), b = rnd(2, a - 2), sag = Math.random() < 0.5, yh = Math.max(0.24, 0.58 * b / a) / 2;
      return { metin: 'Dikdörtgende\n? kaç cm?', cevap: sag ? b : a, secenek: karistir([a, b, a + b]),
        sekil: { tur: 'cokgen', pts: [[0.22, 0.5 - yh], [0.8, 0.5 - yh], [0.8, 0.5 + yh], [0.22, 0.5 + yh]], dik: true, yh, etiket: [`${a} cm`, sag ? '?' : '', sag ? '' : '?', `${b} cm`] },
        ipucu: 'Dikdörtgende <b>karşılıklı kenarların uzunlukları eşittir</b>.' };
    },
    // MAT.5.3.7: kesişen iki çemberin merkezleri ve bir kesişim noktası ile üçgen
    cemberTur() {
      const t = sec(['Eşkenar', 'İkizkenar', 'İkizkenar', 'Çeşitkenar']);
      let r1, r2, d;
      if (t === 'Eşkenar') { r1 = r2 = d = rnd(3, 7); }
      else if (t === 'İkizkenar') { if (Math.random() < 0.5) { r1 = r2 = rnd(4, 8); do { d = rnd(3, 2 * r1 - 1); } while (d === r1); } else { r1 = d = rnd(4, 8); do { r2 = rnd(3, 2 * r1 - 1); } while (r2 === r1); } }
      else { do { r1 = rnd(3, 8); r2 = rnd(3, 8); d = rnd(3, 9); } while (r1 === r2 || r1 === d || r2 === d || d >= r1 + r2 || d <= Math.abs(r1 - r2)); }
      return { metin: 'ABC üçgeni\nkenarlarına göre\nhangi üçgendir?', cevap: t, secenek: ['Eşkenar', 'İkizkenar', 'Çeşitkenar'],
        sekil: { tur: 'cember', r1, r2, d, etiket: true }, ipucu: '|AC| = A merkezli çemberin yarıçapı, |BC| = B merkezli çemberin yarıçapı. <b>Eşit kenarları say:</b> 3 eşit → eşkenar, 2 eşit → ikizkenar, hiç eşit yok → çeşitkenar.' };
    },
    ucgenCevre() { // eşkenar / ikizkenar üçgenin çevresi
      const eskenar = Math.random() < 0.5, a = rnd(3, 9);
      if (eskenar) {
        const s = new Set([3 * a, 2 * a, a + 3, 4 * a]); s.delete(3 * a);
        return { metin: `Eşkenar üçgenin\nbir kenarı ${a} cm.\nÇevresi kaç cm?`, cevap: 3 * a, secenek: karistir([3 * a, ...[...s].slice(0, 2)]),
          sekil: { tur: 'cokgen', pts: [[0.5, 0.12], [0.92, 0.85], [0.08, 0.85]], kenarYazi: ['', `${a} cm`, ''], esit: [0, 1, 2], kucuk: 0.82 },
          ipucu: 'Eşkenar üçgenin <b>üç kenarı da eşittir</b>. Çevre = kenar + kenar + kenar.' };
      }
      let b; do { b = rnd(2, 10); } while (b === a || b >= 2 * a);
      const yan = [a + 2 * b, a + b].filter(v => v !== 2 * a + b);
      return { metin: `İkizkenar üçgende\neşit kenarlardan biri ${a} cm,\ntaban ${b} cm.\nÇevresi kaç cm?`, cevap: 2 * a + b, secenek: karistir([2 * a + b, ...yan.slice(0, 2)]),
        sekil: { tur: 'cokgen', pts: [[0.5, 0.1], [0.8, 0.86], [0.2, 0.86]], kenarYazi: [`${a} cm`, `${b} cm`, '?'], esit: [0, 2], kucuk: 0.82 },
        ipucu: 'İkizkenar üçgenin <b>iki kenarı eşittir</b>. Çevre = eşit kenar + eşit kenar + taban.' };
    },
    cemberKenar() {
      let r1, r2, d; do { r1 = rnd(3, 8); r2 = rnd(3, 8); d = rnd(3, 9); } while (r1 === r2 || r1 === d || r2 === d || d >= r1 + r2 || d <= Math.abs(r1 - r2));
      const AC = Math.random() < 0.5;
      return { metin: `Yarıçaplar:\nA merkezli → ${r1} cm\nB merkezli → ${r2} cm\n${AC ? '|AC|' : '|BC|'} kaç cm?`, cevap: AC ? r1 : r2, secenek: karistir([r1, r2, d]),
        sekil: { tur: 'cember', r1, r2, d, ab: true }, ipucu: 'C noktası <b>iki çemberin de üzerinde</b>. Bu yüzden |AC| A merkezli çemberin, |BC| B merkezli çemberin <b>yarıçapına</b> eşittir.' };
    },
    // ---- Kitap tarzı yeni soru türleri (harfler, sayılar, şekiller her seferinde rastgele) ----
    hangisiCokgen() { // üç şekilden hangisi çokgendir / değildir
      const degilMi = Math.random() < 0.5, NON = ['acik', 'yay', 'daire', 'acik2'];
      const tek = degilMi ? sec(NON) : 'kapali', diger = degilMi ? ['kapali', 'kapali'] : karistir(NON.slice()).slice(0, 2);
      const tipler = karistir([tek, ...diger]), cevap = String(tipler.indexOf(tek) + 1);
      const sekil = t => t === 'daire' ? { tur: 'daire' } : { tur: 'cokgen', pts: cokgenNokta(rnd(3, 6)), acik: t === 'acik' || t === 'acik2', yay: t === 'yay' };
      return { metin: degilMi ? 'Hangisi\nçokgen\ndeğildir?' : 'Hangisi\nçokgendir?', cevap, secenek: ['1', '2', '3'], cevapYazi: true,
        sekil: { tur: 'uclu', oran: 2.1, alt: tipler.map(sekil) },
        ipucu: 'Çokgen: <b>doğru parçalarıyla</b> çevrili, <b>kapalı</b> şekildir. Ucu açık olan ya da eğri çizgi içeren şekiller çokgen değildir.' };
    },
    icindeki() { // köşegenle bölünmüş çokgende hangi çokgen yoktur?
      const n = rnd(5, 6), k = rnd(2, n - 2), pts = cokgenNokta(n), var_ = new Set([n, k + 1, n - k + 1]);
      const yok = sec([3, 4, 5, 6, 7].filter(v => !var_.has(v))), vars = karistir([...var_]).slice(0, 2);
      return { metin: 'Şekilde hangi\nçokgen bulunmaz?', cevap: ADLAR[yok], secenek: karistir([ADLAR[yok], ...vars.map(v => ADLAR[v])]),
        sekil: { tur: 'cokgen', pts, cizgi: [[pts[0], pts[k]]] },
        ipucu: 'Bütün şekli ve köşegenin ayırdığı <b>iki parçayı</b> ayrı ayrı düşün. Her birinin kenarlarını say.' };
    },
    kosegenDegil() { // altıgen içinde çizilen parçalardan hangisi köşegen değildir?
      const pts = cokgenNokta(6, true), L = harfler(7), s = rnd(0, 5), t = 0.4 + Math.random() * 0.2;
      const ek = [pts[s][0] + (pts[(s + 1) % 6][0] - pts[s][0]) * t, pts[s][1] + (pts[(s + 1) % 6][1] - pts[s][1]) * t];
      const v = (s + rnd(3, 4)) % 6, kos = karistir([[0, 2], [0, 3], [1, 3], [1, 4], [2, 4], [2, 5], [3, 5], [0, 4], [1, 5]]).slice(0, 2);
      const ad = (a, b) => `[${a}${b}]`, yanlis = ad(L[v], L[6]);
      return { metin: 'Hangisi bir\nköşegen\ndeğildir?', cevap: yanlis, secenek: karistir([yanlis, ...kos.map(([a, b]) => ad(L[a], L[b]))]),
        sekil: { tur: 'cokgen', pts, harf: L.slice(0, 6), ekNokta: [{ p: ek, h: L[6] }], cizgi: [[pts[v], ek], ...kos.map(([a, b]) => [pts[a], pts[b]])] },
        ipucu: 'Köşegen, <b>komşu olmayan iki köşeyi</b> birleştiren doğru parçasıdır. Uçlarından biri kenarın üstündeki bir noktaysa köşegen değildir.' };
    },
    adlandir() { // dörtgen hangi adla gösterilemez?
      const L = harfler(4), pts = cokgenNokta(4), ters = Math.random() < 0.5;
      const dogru = [0, 1, 2, 3].map(i => (ters ? [0, 3, 2, 1] : [0, 1, 2, 3]).map(j => L[(j + i) % 4]).join(''));
      const yan = [L[0], L[2], L[1], L[3]].join(''), iki = karistir(dogru).slice(0, 2);
      return { metin: 'Hangisi bu\ndörtgenin adı\nolamaz?', cevap: yan, secenek: karistir([yan, ...iki]), sekil: { tur: 'cokgen', pts, harf: L, kose: true },
        ipucu: 'Çokgen adlandırılırken köşeler <b>sırayla</b> (saat yönünde ya da tersine) okunur. Köşe atlanamaz.' };
    },
    koseKosegen() { // bir köşeden kaç köşegen çizilir? (n − 3)
      const n = rnd(4, 8), L = harfler(n), i = rnd(0, n - 1);
      return { metin: `${ADLAR[n]} ${L.join('')}\n${L[i]} köşesinden kaç\nköşegen çizilebilir?`, cevap: n - 3, secenek: yakin(n - 3, 0),
        sekil: { tur: 'cokgen', pts: cokgenNokta(n), harf: L, kose: true, vurgu: i },
        ipucu: `Bir köşeden <b>kendisine</b> ve <b>iki komşu köşesine</b> köşegen çizilemez. ${n} köşeli çokgende: ${n} − 3 = ? ` };
    },
    kosegenYok() { // köşegen sayısından çokgeni bul
      const k = rnd(0, 3), n = k + 3, s = new Set([ADLAR[n]]); while (s.size < 3) s.add(ADLAR[rnd(3, 7)]);
      return { metin: k ? `Bir köşesinden\n${k} köşegen çizilebilen\nçokgen hangisidir?` : 'Hiç köşegeni\nolmayan çokgen\nhangisidir?', cevap: ADLAR[n], secenek: karistir([...s]), sekil: null,
        ipucu: 'n köşeli bir çokgende bir köşeden <b>n − 3</b> köşegen çizilir. Üçgende 3 − 3 = 0, yani köşegen yoktur.' };
    },
    duzgunOzellik() { // I, II, III öncülleri
      const D = ['Tüm kenarları eşittir.', 'Tüm iç açıları eşittir.', 'En az 3 kenarı vardır.', 'Kenar ve köşe sayısı eşittir.'];
      const Y = ['Tüm açıları diktir.', 'Köşegeni yoktur.', 'Kenar sayısı çifttir.', 'En az 4 kenarı vardır.'];
      const dogruSay = rnd(1, 3), list = karistir([...karistir(D.slice()).slice(0, dogruSay).map(t => [t, 1]), ...karistir(Y.slice()).slice(0, 3 - dogruSay).map(t => [t, 0])]);
      const R = ['I', 'II', 'III'], ad = ix => ix.length === 1 ? `Yalnız ${R[ix[0]]}` : ix.length === 2 ? `${R[ix[0]]} ve ${R[ix[1]]}` : 'I, II ve III';
      const hep = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]].map(ad), cevap = ad(list.map((x, i) => x[1] ? i : -1).filter(i => i >= 0));
      return { metin: `${list.map((x, i) => `${R[i]}. ${x[0]}`).join('\n')}\nHangileri düzgün çokgenin\nözelliğidir?`, cevap, secenek: karistir([cevap, ...karistir(hep.filter(h => h !== cevap)).slice(0, 2)]), sekil: null,
        ipucu: 'Düzgün çokgende <b>tüm kenarlar eşit</b> ve <b>tüm iç açılar eşittir</b>. Her çokgen gibi en az 3 kenarı vardır ve kenar sayısı köşe sayısına eşittir.' };
    },
    kesim() { // altıgen kâğıt köşegen boyunca kesiliyor
      const L = harfler(6), uzun = karistir([[0, 3], [1, 4], [2, 5]]), kisa = karistir([[0, 2], [1, 3], [2, 4], [3, 5], [4, 0], [5, 1]]);
      const ad = ([a, b]) => `[${L[a]}${L[b]}]`, olamaz = Math.random() < 0.5;
      const cevap = olamaz ? ad(kisa[0]) : ad(uzun[0]), diger = (olamaz ? uzun : kisa).slice(0, 2).map(ad);
      return { metin: `Altıgen kâğıt bir\nköşegeni boyunca kesilince\niki dörtgen oluşuyor.\nKesilen köşegen\nhangisi ${olamaz ? 'olamaz' : 'olabilir'}?`, cevap, secenek: karistir([cevap, ...diger]),
        sekil: { tur: 'cokgen', pts: cokgenNokta(6, true), harf: L },
        ipucu: 'Köşegenin iki yanında kaç köşe kaldığını say. <b>Karşılıklı</b> köşeleri birleştiren köşegen altıgeni iki dörtgene ayırır; diğerleri bir üçgen ve bir beşgen oluşturur.' };
    },
    duzgunMu() { // kenar uzunlukları ve aynı renkli açılarla düzgün mü?
      const a = rnd(3, 12); let b = rnd(3, 12); if (b === a) b = a + rnd(1, 4);
      const R1 = '#4C9BE8', R2 = '#E5484D', RS = ['#2E9E78', '#E8701E', '#7B4FA8'][rnd(0, 2)];
      const t = sec([
        ['Düzgün', cokgenNokta(3, true), [a, a, a], [R1, R1, R1]],
        ['Düzgün değil', [[0.5, 0.1], [0.82, 0.86], [0.18, 0.86]], [b, a, b], [RS, R1, R1]],
        ['Düzgün', [[0.22, 0.22], [0.78, 0.22], [0.78, 0.78], [0.22, 0.78]], [a, a, a, a], [R2, R2, R2, R2]],
        ['Düzgün değil', [[0.1, 0.28], [0.9, 0.28], [0.9, 0.72], [0.1, 0.72]], [Math.max(a, b), Math.min(a, b), Math.max(a, b), Math.min(a, b)], [R2, R2, R2, R2]],
        ['Düzgün değil', [[0.5, 0.16], [0.9, 0.5], [0.5, 0.84], [0.1, 0.5]], [a, a, a, a], [R1, RS, R1, RS]],
        ['Düzgün', cokgenNokta(5, true), [a, a, a, a, a], Array(5).fill(RS)],
        ['Düzgün', cokgenNokta(6, true), Array(6).fill(a), Array(6).fill(R1)],
      ]);
      return { metin: 'Aynı renkli açılar\nbirbirine eşittir.\nBu çokgen düzgün\nçokgen midir?', cevap: t[0], secenek: ['Düzgün', 'Düzgün değil'],
        sekil: { tur: 'cokgen', pts: t[1], kenarYazi: t[2].map(v => `${v}`), aciRenk: t[3], kucuk: 0.82 },
        ipucu: 'Düzgün çokgen için <b>iki şart</b> birlikte gerekir: tüm kenarlar eşit <b>ve</b> tüm iç açılar eşit. Biri eksikse düzgün değildir.' };
    },
  };
  const SIRA_COKGEN = [['hangisiCokgen', 'cokgenMi', 'hangisiCokgen'], ['kacDogru', 'enAz', 'hangisiCokgen', 'icindeki'], ['eleman', 'ad', 'icindeki', 'adlandir'], ['kosegenDegil', 'koseKosegen', 'kosegenYok', 'kesim'], ['duzgunMu', 'duzgunOzellik', 'dikAci', 'karsilikli'], ['cemberTur', 'ucgenCevre']];
  // ---- 6. sınıf Çarpanlar ve Katlar (2026-2027 Maarif, MAT.6.1.1 – 6.1.4) ----
  const bolenler = n => { const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; };
  const asalMi = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const ASALLAR = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
  const SINSI = [1, 9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 57, 63, 65, 69, 77, 81, 85, 87, 91, 93, 95]; // asal sanılabilen tek sayılar
  const bol = (n, k) => n % k === 0;
  const KURAL = {
    2: 'Birler basamağı <b>çift</b> (0, 2, 4, 6, 8) olan sayılar 2 ile tam bölünür.',
    3: '<b>Rakamları toplamı</b> 3’ün katı olan sayılar 3 ile tam bölünür.',
    4: '<b>Son iki basamağı</b> 00 ya da 4’ün katı olan sayılar 4 ile tam bölünür.',
    5: 'Birler basamağı <b>0 ya da 5</b> olan sayılar 5 ile tam bölünür.',
    6: 'Hem <b>2 ile</b> hem <b>3 ile</b> tam bölünen sayılar 6 ile tam bölünür.',
    9: '<b>Rakamları toplamı</b> 9’un katı olan sayılar 9 ile tam bölünür.',
    10: 'Birler basamağı <b>0</b> olan sayılar 10 ile tam bölünür.',
  };
  const buyuk = y => ({ tur: 'buyuk', yazi: String(y) });
  const SORU_CARPAN = {
    // MAT.6.1.1 çarpan ve kat
    carpanMi(L) {
      const n = sec(L === 1 ? [12, 16, 18, 20, 24, 28, 30] : L === 3 ? [84, 90, 96, 108, 120, 126, 132, 144] : [12, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 56, 60, 63, 64, 72, 75, 80, 84, 90, 96]), d = bolenler(n).filter(v => v > 1 && v < n);
      const deg = []; for (let v = 2; v < n; v++) if (!bol(n, v)) deg.push(v);
      const degil = Math.random() < 0.5;
      const cevap = degil ? sec(deg.filter(v => v <= Math.max(...d) + 3)) : sec(d), digerleri = karistir((degil ? d : deg.filter(v => v <= Math.max(...d) + 3)).slice()).slice(0, 2);
      return { metin: `Hangisi ${n} sayısının\nçarpanı ${degil ? 'değildir' : 'dır'}?`.replace(' dır?', 'dır?'), cevap, secenek: karistir([cevap, ...digerleri]), sekil: buyuk(n),
        ipucu: `Bir sayı ${n}’yi <b>kalansız bölüyorsa</b> ${n}’nin çarpanıdır. Her seçeneği dene: ${n} ÷ ? = tam sayı mı?` };
    },
    katMi(L) {
      const k = L === 1 ? rnd(3, 6) : rnd(3, 12), degil = Math.random() < 0.5, kat = () => k * rnd(3, 12), olmayan = () => { let v; do { v = k * rnd(3, 12) + rnd(1, k - 1); } while (bol(v, k)); return v; };
      const cevap = degil ? olmayan() : kat(), s = new Set([cevap]); while (s.size < 3) s.add(degil ? kat() : olmayan());
      return { metin: `Hangisi ${k} sayısının\nkatı ${degil ? 'değildir' : 'dır'}?`.replace(' dır?', 'dır?'), cevap, secenek: karistir([...s]), sekil: buyuk(k),
        ipucu: `${k}’nin katları ${k} ile çarpılarak bulunur: ${k}, ${2 * k}, ${3 * k}, ${4 * k}, … Bir sayı ${k}’ye <b>kalansız bölünüyorsa</b> ${k}’nin katıdır.` };
    },
    carpanSay(L) {
      const n = sec(L === 1 ? [6, 8, 10, 12, 14, 15] : L === 3 ? [36, 40, 42, 48, 54, 56, 60, 64, 72, 80, 90, 96, 100] : [6, 8, 10, 12, 14, 15, 16, 18, 20, 21, 24, 28, 30, 36]), c = bolenler(n).length;
      return { metin: `${n} sayısının kaç\ntane çarpanı vardır?`, cevap: c, secenek: yakin(c, 2), sekil: buyuk(n),
        ipucu: `Çarpanları çiftler hâlinde bul: 1 × ${n}, 2 × ${n / 2 === Math.floor(n / 2) ? n / 2 : '?'}, … 1’i ve sayının kendisini de saymayı unutma!` };
    },
    // MAT.6.1.2 bölünebilme
    bolunur(L) {
      const k = sec(L === 1 ? [2, 5, 10] : L === 2 ? [3, 4, 6, 9] : [2, 3, 4, 5, 6, 9, 10]), ust = L === 1 ? 999 : 9999, degil = Math.random() < 0.5;
      const uret = ok => { let v; do { v = rnd(100, ust); } while (bol(v, k) !== ok); return v; };
      const cevap = uret(!degil), s = new Set([cevap]); while (s.size < 3) s.add(uret(degil));
      return { metin: `Hangisi ${k} ile tam\nbölün${degil ? 'emez' : 'ür'}?`, cevap, secenek: karistir([...s]), sekil: buyuk('÷' + k), ipucu: KURAL[k] };
    },
    hangisineBolunur() {
      let n, ok;
      do { n = rnd(100, 9999); ok = [2, 3, 4, 5, 9, 10].filter(k => bol(n, k)); } while (ok.length !== 1);
      const k = ok[0], diger = karistir([2, 3, 4, 5, 9, 10].filter(v => v !== k)).slice(0, 2);
      return { metin: `${n} sayısı hangi\nsayıya tam bölünür?`, cevap: k, secenek: karistir([k, ...diger]), sekil: buyuk(n), ipucu: 'Kuralları tek tek dene: 2 ve 10 için birler basamağına, 4 için son iki basamağa, 3 ve 9 için rakamlar toplamına bak. ' + KURAL[k] };
    },
    rakam(L) {
      const k = sec([3, 9, 4, 6, 5]);
      for (;;) {
        const bas = String(L === 3 ? rnd(100, 987) : rnd(10, 98)), son = Math.random() < 0.5; // kutu sonda mı ortada mı
        const yer = son ? bas.length : rnd(1, bas.length - 1), koy = d => bas.slice(0, yer) + d + bas.slice(yer), sayi = d => Number(koy(d));
        const iyi = [], kotu = []; for (let d = 0; d <= 9; d++) (bol(sayi(d), k) ? iyi : kotu).push(d);
        if (!iyi.length || kotu.length < 2) continue;
        const cevap = sec(iyi), gorunum = koy('☐');
        return { metin: `${gorunum} sayısı ${k} ile tam\nbölünüyor. ☐ yerine\nhangisi gelebilir?`, cevap, secenek: karistir([cevap, ...karistir(kotu).slice(0, 2)]), sekil: buyuk(gorunum), ipucu: KURAL[k] };
      }
    },
    // MAT.6.1.3 asal sayılar ve asal çarpanlar
    asalSec(L) {
      const degil = Math.random() < 0.6, as = ASALLAR.filter(v => L === 3 ? v > 40 : v > 10 || Math.random() < 0.4), SINSI_ = L === 3 ? [51, 57, 63, 69, 77, 81, 87, 91, 93] : SINSI;
      const cevap = degil ? sec(SINSI_) : sec(as), s = new Set([cevap]); while (s.size < 3) s.add(degil ? sec(as) : sec(SINSI_));
      return { metin: `Hangisi asal sayı\n${degil ? 'değildir' : 'dır'}?`.replace('\ndır?', 'dır?'), cevap, secenek: karistir([...s]), sekil: null,
        ipucu: 'Asal sayının yalnızca <b>2 çarpanı</b> vardır: 1 ve kendisi. 3, 7, 11, 13 ile bölünüp bölünmediğini dene. <b>1 asal değildir.</b>' };
    },
    asalTek(L) {
      const n = L === 1 ? sec(Math.random() < 0.5 ? [5, 7, 11, 13, 17, 19, 23, 29] : [9, 12, 15, 20, 21, 25, 27]) : Math.random() < 0.5 ? sec(ASALLAR.filter(v => v > 10)) : sec(SINSI);
      return { metin: `${n} asal sayı\nmıdır?`, cevap: asalMi(n) ? 'Asal' : 'Asal değil', secenek: ['Asal', 'Asal değil'], sekil: buyuk(n),
        ipucu: asalMi(n) ? `${n}’nin 1’den ve kendisinden başka çarpanı var mı? 2, 3, 5, 7 ile bölmeyi dene.` : `${n}’yi 3, 5, 7 gibi küçük asal sayılarla bölmeyi dene. Asal sayının yalnızca <b>1 ve kendisi</b> olmak üzere 2 çarpanı vardır.` };
    },
    algoritma(L) { // çarpan algoritmasında ? yerine gelecek asal çarpan
      let f, n; do { f = Array.from({ length: L === 2 ? rnd(3, 4) : L === 3 ? rnd(4, 5) : rnd(3, 5) }, () => sec([2, 2, 3, 3, 5, 7])).sort((a, b) => a - b); n = f.reduce((a, b) => a * b, 1); } while (n > (L === 2 ? 150 : 400) || n < (L === 3 ? 120 : 24));
      const satir = []; let v = n; f.forEach(p => { satir.push([v, p]); v /= p; }); satir.push([1, '']);
      const i = rnd(0, f.length - 1), cevap = f[i], kalan = satir[i][0];
      const diger = karistir([2, 3, 5, 7, 11].filter(p => p !== cevap && !bol(kalan, p))).slice(0, 2);
      while (diger.length < 2) diger.push(sec([4, 6, 9].filter(x => !diger.includes(x))));
      return { metin: `Çarpan algoritmasında\n? yerine hangi asal\nsayı gelmelidir?`, cevap, secenek: karistir([cevap, ...diger]), sekil: { tur: 'algoritma', satir, gizli: i },
        ipucu: `? satırındaki ${kalan} sayısını tam bölen <b>en küçük asal sayıyı</b> bul. Altındaki sayı ${kalan} ÷ ? olmalı.` };
    },
    asalCarpanlar(L) {
      let f, n; do { f = Array.from({ length: rnd(2, 4) }, () => sec([2, 3, 5, 7])); n = f.reduce((a, b) => a * b, 1); } while (n > (L === 2 ? 150 : 300) || n < (L === 3 ? 90 : 12) || new Set(f).size < 2);
      const as = [...new Set(f)].sort((a, b) => a - b), degil = sec([2, 3, 5, 7, 11].filter(p => !as.includes(p)));
      if (Math.random() < 0.5) {
        const sahte = [...as.slice(0, -1), degil].sort((a, b) => a - b), eksik = as.length > 1 ? as.slice(0, -1) : [...as, degil];
        const ad = a => a.join(', '), s = new Set([ad(as), ad(sahte), ad(eksik)]); if (s.size < 3) s.add(ad([...as, 9].sort((a, b) => a - b)));
        return { metin: `${n} sayısının asal\nçarpanları hangileridir?`, cevap: ad(as), secenek: karistir([...s].slice(0, 3)), sekil: buyuk(n), ipucu: `${n}’yi çarpan algoritmasıyla en küçük asal sayılardan başlayarak böl. Sağ sütunda kalan <b>farklı</b> asal sayılar asal çarpanlardır.` };
      }
      const s = new Set([degil]); karistir(as.slice()).forEach(p => { if (s.size < 3) s.add(p); }); if (s.size < 3) s.add(sec([4, 6, 9].filter(v => !bol(n, v) || true)));
      return { metin: `Hangisi ${n} sayısının\nasal çarpanı değildir?`, cevap: degil, secenek: karistir([...s]), sekil: buyuk(n), ipucu: `Asal çarpan hem <b>asal</b> olmalı hem de ${n}’yi <b>kalansız bölmeli</b>.` };
    },
    // MAT.6.1.4 ortak kat ve ortak bölen
    ortakBolen(L) {
      const g = sec(L === 1 ? [2, 3, 5] : [2, 3, 4, 5, 6]), a = g * rnd(2, L === 1 ? 4 : 6); let b; do { b = g * rnd(2, L === 1 ? 5 : 7); } while (b === a);
      const ortak = bolenler(a).filter(v => bol(b, v) && v > 1), tek = [...bolenler(a), ...bolenler(b)].filter(v => !(bol(a, v) && bol(b, v)));
      const cevap = sec(ortak), s = new Set([cevap]); karistir(tek).forEach(v => { if (s.size < 3) s.add(v); });
      while (s.size < 3) { const v = rnd(2, 12); if (!(bol(a, v) && bol(b, v))) s.add(v); }
      return { metin: `Hangisi ${a} ile ${b}\nsayılarının ortak\nbölenidir?`, cevap, secenek: karistir([...s]), sekil: null, ipucu: `Ortak bölen <b>iki sayıyı da</b> kalansız böler. ${a}’nın ve ${b}’nin bölenlerini ayrı ayrı yaz, ikisinde de olanı bul.` };
    },
    ortakKat(L) {
      const a = rnd(2, L === 1 ? 5 : 9); let b; do { b = rnd(2, L === 1 ? 6 : 12); } while (b === a);
      const ek = (x, y) => { let k = Math.max(x, y); while (!(bol(k, x) && bol(k, y))) k++; return k; }, e = ek(a, b);
      const cevap = e * rnd(1, 3), s = new Set([cevap]); while (s.size < 3) { const v = sec([a * rnd(2, 9), b * rnd(2, 9)]); if (!(bol(v, a) && bol(v, b))) s.add(v); }
      return { metin: `Hangisi ${a} ile ${b}\nsayılarının ortak\nkatıdır?`, cevap, secenek: karistir([...s]), sekil: null, ipucu: `Ortak kat hem ${a}’nın hem ${b}’nin katıdır. Seçeneği <b>ikisine de</b> bölmeyi dene.` };
    },
    // Günlük hayat problemleri
    gruplar() {
      const n = sec([24, 30, 36, 40, 42, 48, 60]), olmaz = sec([7, 9, 11, 14, 16, 25].filter(v => !bol(n, v)));
      const s = new Set([olmaz]); karistir(bolenler(n).filter(v => v > 2 && v < n)).forEach(v => { if (s.size < 3) s.add(v); });
      return { metin: `${n} kalem, hiç artmadan\neşit gruplara ayrılacak.\nGrup sayısı hangisi\nolamaz?`, cevap: olmaz, secenek: karistir([...s]), sekil: null, ipucu: `Hiç artmıyorsa grup sayısı ${n}’nin <b>çarpanı</b> olmalıdır.` };
    },
    otobus() {
      const a = sec([4, 6, 8, 10, 12, 15]); let b; do { b = sec([6, 8, 9, 10, 12, 15, 20]); } while (b === a || bol(b, a) || bol(a, b));
      let e = Math.max(a, b); while (!(bol(e, a) && bol(e, b))) e++;
      const s = new Set([e]); [a * b, e / 2, e + Math.min(a, b), Math.max(a, b) * 2].forEach(v => { if (s.size < 3 && Number.isInteger(v) && v !== e) s.add(v); });
      return { metin: `İki otobüs ${a} ve ${b}\ndakikada bir kalkıyor.\nBirlikte kalktıktan en az kaç\ndakika sonra yine birlikte kalkar?`, cevap: e, secenek: karistir([...s]), sekil: null,
        ipucu: `Aranan sayı hem ${a}’nın hem ${b}’nin katı olmalı: <b>en küçük ortak kat</b>. ${a}’nın katlarını yaz, ${b}’ye de bölüneni bul.` };
    },
    // ---- Yalnız 3. seviye ----
    ikiKural() { // iki sayıya birden bölünebilme
      const [p, q] = sec([[2, 3], [2, 9], [3, 4], [3, 5], [4, 5], [4, 9], [5, 9]]);
      const uret = (x, y) => { let v; do { v = rnd(100, 2999); } while (bol(v, p) !== x || bol(v, q) !== y); return v; };
      const cevap = uret(true, true);
      return { metin: `Hangisi hem ${p} ile\nhem ${q} ile tam\nbölünür?`, cevap, secenek: karistir([cevap, uret(true, false), uret(false, true)]), sekil: buyuk(`÷${p}  ÷${q}`), ipucu: 'Sayı <b>iki kurala da</b> uymalı. ' + KURAL[p] + ' ' + KURAL[q] };
    },
    algoritmaBas() { // çarpan algoritmasında en üstteki sayı
      let f, n; do { f = Array.from({ length: rnd(3, 4) }, () => sec([2, 2, 3, 3, 5, 7])).sort((a, b) => a - b); n = f.reduce((a, b) => a * b, 1); } while (n > 300 || n < 40);
      const satir = []; let v = n; f.forEach(p => { satir.push([v, p]); v /= p; }); satir.push([1, '']);
      const alt = satir[1][0], s = new Set([n]); karistir([alt + f[0], alt * (f[0] + 1), n + f[0], n - f[0]]).forEach(x => { if (s.size < 3) s.add(x); });
      return { metin: 'Çarpan algoritmasında\n? yerine hangi sayı\ngelmelidir?', cevap: n, secenek: karistir([...s]), sekil: { tur: 'algoritma', satir, gizliSol: 0 },
        ipucu: `? sayısı ${f[0]} ile bölününce ${alt} kalmış. <b>Tersten git:</b> ${alt} × ${f[0]} = ?` };
    },
    enBuyukPaket() { // en büyük ortak bölen problemi
      const g = sec([4, 6, 8, 9, 10, 12]), [m, n] = karistir(sec([[2, 3], [3, 4], [3, 5], [2, 5], [4, 5]]).slice()), a = g * m, b = g * n;
      const kucuk = sec(bolenler(g).filter(v => v > 1 && v < g)), tekli = [...new Set([...bolenler(a), ...bolenler(b)])].filter(v => v > g && !(bol(a, v) && bol(b, v))).sort((x, y) => x - y)[0];
      return { metin: `${a} elma ve ${b} armut\nkarıştırılmadan, hiç artmadan\neşit paketlere konacak.\nBir pakette en çok kaç\nmeyve olur?`, cevap: g, secenek: karistir([g, kucuk, tekli]), sekil: null,
        ipucu: `Paketteki meyve sayısı ${a} ve ${b} sayılarının <b>ortak böleni</b> olmalı. “En çok” dediği için ortak bölenlerin <b>en büyüğünü</b> bul.` };
    },
  };
  // Her satır bir seviye, her seviyede 6 kapı; sorular seviye seviye zorlaşır
  const SIRA_CARPAN = [
    [['carpanMi'], ['katMi'], ['bolunur'], ['carpanSay'], ['asalTek'], ['ortakBolen', 'ortakKat']],
    [['carpanSay', 'hangisineBolunur'], ['bolunur'], ['rakam'], ['asalSec'], ['algoritma', 'asalCarpanlar'], ['ortakBolen', 'ortakKat', 'gruplar']],
    [['carpanSay', 'carpanMi'], ['ikiKural'], ['rakam'], ['asalCarpanlar', 'asalSec'], ['algoritma', 'algoritmaBas'], ['otobus', 'enBuyukPaket']],
  ];

  const KONULAR = {
    cokgen: { SORU: SORU_COKGEN, SIRA: [SIRA_COKGEN], ad: 'Çokgen Parkuru', soru: 'çokgen sorusu', soruyu: 'çokgen sorusunu' },
    carpan: { SORU: SORU_CARPAN, SIRA: SIRA_CARPAN, ad: 'Çarpan Parkuru', soru: 'çarpan ve kat sorusu', soruyu: 'çarpan ve kat sorusunu' },
  };
  const K = KONULAR[KONU_ADI] || KONULAR.cokgen, SORU = K.SORU, SIRA = K.SIRA;
  // Seviye: açılan en yüksek seviye bu cihazda saklanır
  const SEVIYE_SAY = SIRA.length, SV_KEY = 'hp-parkur-' + KONU_ADI, SV_AD = ['Kolay', 'Orta', 'Zor'];
  const acikSeviye = () => { const v = +store.get(SV_KEY, 1); return Math.max(1, Math.min(SEVIYE_SAY, v || 1)); };
  let seviye = acikSeviye();
  const soruUret = i => SORU[sec(SIRA[seviye - 1][i])](SEVIYE_SAY > 1 ? seviye : undefined);

  // ---- Tabeladaki şekil ----
  function sekilCiz(f, x0, y0, b) { // b×b kutu (piksel)
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const P = ([x, y]) => [x0 + x * b, y0 + y * b], lw = Math.max(2, b * 0.035);
    ctx.lineWidth = lw; ctx.strokeStyle = '#2D2440';
    if (f.tur === 'daire') { ctx.fillStyle = '#C9B8F0'; ctx.beginPath(); ctx.arc(x0 + b / 2, y0 + b / 2, b * 0.4, 0, 7); ctx.fill(); ctx.stroke(); }
    else if (f.tur === 'iki') { ctx.strokeStyle = '#7B4FA8'; [[[0.05, 0.2], [0.95, 0.8]], [[0.05, 0.85], [0.95, 0.15]]].forEach(([a, c]) => { ctx.beginPath(); ctx.moveTo(...P(a)); ctx.lineTo(...P(c)); ctx.stroke(); }); }
    else if (f.tur === 'buyuk') {
      ctx.fillStyle = '#C9B8F0'; ctx.fillRect(x0 + b * 0.04, y0 + b * 0.2, b * 0.92, b * 0.6); ctx.fillStyle = '#E9DDF7'; ctx.fillRect(x0 + b * 0.04, y0 + b * 0.2, b * 0.92, b * 0.08);
      ctx.strokeStyle = '#7B4FA8'; ctx.lineWidth = lw; ctx.strokeRect(x0 + b * 0.04, y0 + b * 0.2, b * 0.92, b * 0.6);
      let fs = b * 0.36; ctx.font = `800 ${fs}px "Baloo 2", sans-serif`; const mw = ctx.measureText(f.yazi).width; if (mw > b * 0.82) fs *= b * 0.82 / mw;
      ctx.font = `800 ${fs}px "Baloo 2", sans-serif`; ctx.fillStyle = '#2D2440'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(f.yazi, x0 + b / 2, y0 + b / 2 + fs * 0.06);
    }
    else if (f.tur === 'algoritma') {
      const n = f.satir.length, sh = Math.min(b * 0.17, b * 0.94 / n), xc = x0 + b * 0.62, ust = y0 + (b - sh * n) / 2;
      ctx.strokeStyle = '#2D2440'; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(xc, ust); ctx.lineTo(xc, ust + sh * (n - 0.15)); ctx.stroke();
      ctx.textBaseline = 'middle'; ctx.font = `800 ${sh * 0.72}px "Baloo 2", sans-serif`;
      f.satir.forEach(([v, p], i) => { const y = ust + sh * (i + 0.5);
        ctx.textAlign = 'right';
        if (i === f.gizliSol) { ctx.fillStyle = '#FFD84D'; ctx.fillRect(xc - b * 0.3, y - sh * 0.42, b * 0.25, sh * 0.84); ctx.fillStyle = '#E5484D'; ctx.fillText('?', xc - b * 0.14, y); }
        else { ctx.fillStyle = '#2D2440'; ctx.fillText(String(v), xc - b * 0.06, y); }
        if (p === '') return; ctx.textAlign = 'left';
        if (i === f.gizli) { ctx.fillStyle = '#FFD84D'; ctx.fillRect(xc + b * 0.05, y - sh * 0.42, b * 0.2, sh * 0.84); ctx.fillStyle = '#E5484D'; ctx.fillText('?', xc + b * 0.11, y); }
        else { ctx.fillStyle = '#7B4FA8'; ctx.fillText(String(p), xc + b * 0.07, y); } });
    }
    else if (f.tur === 'uclu') { const w = b / 3; f.alt.forEach((g, i) => { sekilCiz(g, x0 + i * w + w * 0.08, y0 + w * 0.05, w * 0.84); ctx.fillStyle = '#7B4FA8'; ctx.font = `800 ${w * 0.3}px "Baloo 2", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), x0 + i * w + w / 2, y0 + w * 1.12); }); }
    else if (f.tur === 'cokgen') {
      const kc = f.kucuk || (f.harf ? 0.82 : 1), PK = ([x, y]) => P([0.5 + (x - 0.5) * kc, 0.5 + (y - 0.5) * kc]), p = f.pts.map(PK), n = p.length; // çizgiler ve ek noktalar da aynı ölçekle
      if (f.uzat) { ctx.save(); ctx.strokeStyle = '#7B4FA8'; ctx.lineWidth = lw * 0.6; ctx.beginPath(); ctx.rect(x0 - b * 0.08, y0 - b * 0.08, b * 1.16, b * 1.16); ctx.clip();
        for (let i = 0; i < n; i++) { const a = p[i], c = p[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1]; ctx.beginPath(); ctx.moveTo(a[0] - dx * 3, a[1] - dy * 3); ctx.lineTo(c[0] + dx * 3, c[1] + dy * 3); ctx.stroke(); } ctx.restore(); }
      ctx.beginPath(); ctx.moveTo(...p[0]);
      for (let i = 1; i < n; i++) ctx.lineTo(...p[i]);
      if (f.yay) { const a = p[n - 1], c = p[0], mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2, ox = mx - (x0 + b / 2), oy = my - (y0 + b / 2), L = Math.hypot(ox, oy) || 1; ctx.quadraticCurveTo(mx + ox / L * b * 0.35, my + oy / L * b * 0.35, ...c); }
      else if (!f.acik) ctx.closePath();
      if (!f.acik) { ctx.fillStyle = f.uzat ? 'rgba(201,184,240,.75)' : '#C9B8F0'; ctx.fill(); }
      ctx.stroke();
      if (f.kose || f.acik) { ctx.fillStyle = '#E5484D'; (f.acik ? [p[0], p[n - 1]] : p).forEach(q => { ctx.beginPath(); ctx.arc(q[0], q[1], lw * 1.3, 0, 7); ctx.fill(); }); }
      if (f.dik) { const s = b * 0.08; ctx.lineWidth = lw * 0.6; [[0, 1, 1], [1, -1, 1], [2, -1, -1], [3, 1, -1]].forEach(([i, sx, sy]) => ctx.strokeRect(p[i][0], p[i][1], sx * s, sy * s)); }
      if (f.etiket) { ctx.fillStyle = '#2D2440'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `800 ${b * 0.13}px "Baloo 2", sans-serif`;
        const yh = f.yh || 0.27, kon = [[0.51, 0.5 - yh - 0.09], [0.9, 0.5], [0.51, 0.5 + yh + 0.09], [0.1, 0.5]];
        f.etiket.forEach((t, i) => { if (!t) return; ctx.fillStyle = t === '?' ? '#E5484D' : '#2D2440'; ctx.fillText(t, x0 + kon[i][0] * b, y0 + kon[i][1] * b); }); }
      const mx = p.reduce((s, q) => s + q[0], 0) / n, my = p.reduce((s, q) => s + q[1], 0) / n, dis = (q, u) => { const dx = q[0] - mx, dy = q[1] - my, L = Math.hypot(dx, dy) || 1; return [q[0] + dx / L * u, q[1] + dy / L * u]; };
      if (f.aciRenk) f.aciRenk.forEach((r, i) => { const v = p[i], u = p[(i + n - 1) % n], w = p[(i + 1) % n]; const a1 = Math.atan2(u[1] - v[1], u[0] - v[0]); let d = Math.atan2(w[1] - v[1], w[0] - v[0]) - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; ctx.fillStyle = r; ctx.beginPath(); ctx.moveTo(...v); ctx.arc(v[0], v[1], b * 0.09, a1, a1 + d, d < 0); ctx.closePath(); ctx.fill(); });
      if (f.cizgi) { ctx.strokeStyle = '#2D2440'; ctx.lineWidth = lw * 0.75; f.cizgi.forEach(([a, c]) => { ctx.beginPath(); ctx.moveTo(...PK(a)); ctx.lineTo(...PK(c)); ctx.stroke(); }); }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (f.kenarYazi) { ctx.font = `800 ${b * 0.12}px "Baloo 2", sans-serif`; ctx.fillStyle = '#2D2440'; f.kenarYazi.forEach((t, i) => { const m = [(p[i][0] + p[(i + 1) % n][0]) / 2, (p[i][1] + p[(i + 1) % n][1]) / 2], u0 = f.esit && f.esit.includes(i) ? 0.17 : 0.09, q = dis(m, b * u0), ux = (q[0] - m[0]) / (b * u0); ctx.textAlign = ux > 0.35 ? 'left' : ux < -0.35 ? 'right' : 'center'; ctx.fillText(t, ...q); }); ctx.textAlign = 'center'; }
      if (f.esit) { ctx.strokeStyle = '#E5484D'; ctx.lineWidth = lw; f.esit.forEach(i => { const a = p[i], c = p[(i + 1) % n], m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / L * b * 0.035, ny = (c[0] - a[0]) / L * b * 0.035; ctx.beginPath(); ctx.moveTo(m[0] - nx, m[1] - ny); ctx.lineTo(m[0] + nx, m[1] + ny); ctx.stroke(); }); }
      if (f.harf) { ctx.font = `800 ${b * 0.13}px "Baloo 2", sans-serif`; f.harf.forEach((h, i) => { ctx.fillStyle = i === f.vurgu ? '#E5484D' : '#2D2440'; ctx.fillText(h, ...dis(p[i], b * 0.085)); }); }
      if (f.ekNokta) f.ekNokta.forEach(e => { const q = PK(e.p); ctx.fillStyle = '#E5484D'; ctx.beginPath(); ctx.arc(q[0], q[1], lw * 1.2, 0, 7); ctx.fill(); ctx.fillStyle = '#2D2440'; ctx.font = `800 ${b * 0.13}px "Baloo 2", sans-serif`; ctx.fillText(e.h, ...dis(q, b * 0.085)); });
    } else if (f.tur === 'cember') {
      const { r1, r2, d } = f, cx = (d * d + r1 * r1 - r2 * r2) / (2 * d), cy = -Math.sqrt(Math.max(0, r1 * r1 - cx * cx));
      const minX = Math.min(-r1, d - r2), maxX = Math.max(r1, d + r2), H = 2 * Math.max(r1, r2), k = b * 0.98 / Math.max(maxX - minX, H);
      const ox = x0 + (b - (maxX - minX) * k) / 2 - minX * k, oy = y0 + b / 2;
      const A = [ox, oy], B = [ox + d * k, oy], C = [ox + cx * k, oy + cy * k];
      ctx.lineWidth = lw * 0.7; ctx.strokeStyle = '#7B4FA8'; ctx.beginPath(); ctx.arc(A[0], A[1], r1 * k, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#2E9E78'; ctx.beginPath(); ctx.arc(B[0], B[1], r2 * k, 0, 7); ctx.stroke();
      ctx.lineWidth = lw; ctx.strokeStyle = '#2D2440'; ctx.fillStyle = 'rgba(255,216,77,.55)'; ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.lineTo(...C); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const fs = b * 0.14;
      if (f.ab) { ctx.font = `800 ${fs}px "Baloo 2", sans-serif`; ctx.fillStyle = '#2D2440'; ctx.fillText(`${d} cm`, (A[0] + B[0]) / 2, A[1] + fs * 0.8); }
      if (f.etiket) { ctx.font = `800 ${fs}px "Baloo 2", sans-serif`;
        const ort = (u, v, s) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2 + s];
        ctx.fillStyle = '#7B4FA8'; ctx.fillText(`${r1}`, ...ort(A, C, 0).map((v, i) => v + (i ? 0 : -fs * 0.7)));
        ctx.fillStyle = '#2E9E78'; ctx.fillText(`${r2}`, ...ort(B, C, 0).map((v, i) => v + (i ? 0 : fs * 0.7)));
        ctx.fillStyle = '#2D2440'; ctx.fillText(`${d}`, ...ort(A, B, fs * 0.75)); }
      ctx.font = `800 ${fs * 1.05}px "Baloo 2", sans-serif`; ctx.fillStyle = '#2D2440';
      ctx.fillText('A', A[0] - fs * 0.55, A[1] - fs * 0.5); ctx.fillText('B', B[0] + fs * 0.55, B[1] - fs * 0.5); ctx.fillText('C', C[0], C[1] - fs * 0.6);
      [A, B, C].forEach(q => { ctx.beginPath(); ctx.arc(q[0], q[1], lw * 1.1, 0, 7); ctx.fill(); });
    }
    ctx.restore();
  }

  // ---- Dünya (birim: blok) ----
  const ZEMIN = 10, LAV = 11.2, KAPI = 6;
  let dunya;
  function dunyaKur() {
    const kat = [], hareketli = [], kontrol = [], kapilar = [];
    let x = 0;
    const zemin = (w, y = ZEMIN, tur = 'cim') => { kat.push({ x, y, w, h: 14 - y, tur }); x += w; };
    const bosluk = w => { x += w; };
    zemin(9);
    for (let i = 0; i < KAPI; i++) {
      // parkur bölümü (her kapıda biraz zorlaşır)
      const desen = [0, 1, 2][i % 3];
      if (desen === 0) { for (let k = 0; k < 3; k++) { bosluk(2 + (i > 2 ? 1 : 0)); zemin(3); } }
      else if (desen === 1) { bosluk(2); zemin(2, 9, 'tas'); bosluk(2); zemin(2, 8, 'tas'); bosluk(2); zemin(2, 7, 'tas'); bosluk(2); zemin(4, 9); }
      else { bosluk(1); hareketli.push({ x0: x, x1: x + 4, y: 9, w: 2.5, h: 0.6, x, hiz: 2.2 + i * 0.25, yon: 1 }); bosluk(7); zemin(4); }
      // kontrol noktası + kapı
      const bas = x;
      kontrol.push({ x: bas + 1, y: ZEMIN });
      const s = soruUret(i), uclu = s.sekil && s.sekil.tur === 'uclu', yazi = typeof s.cevap === 'string' && !s.cevapYazi, bw = yazi ? 2.4 : 1.5, ara = uclu ? 0.6 : yazi ? 0.7 : 1.1, k = s.secenek.length;
      // üç şekilli sorularda bloklar tabeladaki 1-2-3 numaralarının tam altında durur (aralık = tabeladaki şekil aralığı)
      const x0 = uclu ? bas + 0.65 : bas + 5.7 - (k * bw + (k - 1) * ara) / 2;
      kapilar.push({
        soru: s, acik: false, duvar: { x: bas + 10, y: 0, w: 1, h: ZEMIN },
        bloklar: s.secenek.map((v, j) => ({ x: x0 + j * (bw + ara), y: 5.9, w: bw, h: 1.5, deger: v, durum: '' })),
      });
      zemin(13);
    }
    bosluk(2); zemin(3, 9, 'tas'); bosluk(2);
    const bitis = x + 3; zemin(10);
    dunya = { kat, hareketli, kontrol, kapilar, bitis, son: x };
  }

  // ---- Oyuncu ve durum ----
  const O = { x: 2, y: ZEMIN - 1.7, w: 0.8, h: 1.7, vx: 0, vy: 0, yerde: false, yon: 1, adim: 0, havaZ: 0 };
  let tus = { sol: false, sag: false, zipla: false }, ziplaBasti = false, durum = 'giris', sure = 0, ceza = 0, dusme = 0, kapiNo = 0, sonKontrol = { x: 2, y: ZEMIN };
  let parcacik = [], sallan = 0, mesaj = null;

  stage.innerHTML = `<div class="pk-alan">
      <canvas class="pk-tuval" aria-label="Matematik parkuru oyun alanı"></canvas>
      <div class="pk-kaplama" id="pkKaplama"></div>
    </div>
    <div class="pk-kontrol" aria-label="Kontroller">
      <div><button class="pk-tus" data-t="sol" aria-label="Sola git">◀</button><button class="pk-tus" data-t="sag" aria-label="Sağa git">▶</button></div>
      <button class="pk-tus pk-zipla" data-t="zipla" aria-label="Zıpla">⤒ Zıpla</button>
    </div>
    <span class="pk-sayac" hidden>Soru 1</span>
    <p class="pk-bilgi" aria-live="polite" hidden></p>
    <p class="pk-ipucu">⌨️ Bilgisayarda: <b>← →</b> yürü, <b>boşluk</b> ya da <b>↑</b> zıpla. Doğru cevap bloğuna <b>alttan kafa at</b>! ✏️ Kalemle tabelanın üstüne çizebilirsin; yürümek için kalemi kapat.</p>`;
  const tuval = stage.querySelector('.pk-tuval'), ctx = tuval.getContext('2d'), kaplama = stage.querySelector('#pkKaplama'), bilgi = stage.querySelector('.pk-bilgi');

  // ---- Girdi ----
  const KEY = { ArrowLeft: 'sol', a: 'sol', A: 'sol', ArrowRight: 'sag', d: 'sag', D: 'sag', ArrowUp: 'zipla', w: 'zipla', W: 'zipla', ' ': 'zipla' };
  addEventListener('keydown', e => { const t = KEY[e.key]; if (!t || durum !== 'oyun') return; tus[t] = true; e.preventDefault(); });
  addEventListener('keyup', e => { const t = KEY[e.key]; if (t) tus[t] = false; });
  stage.querySelectorAll('.pk-tus').forEach(b => {
    const t = b.dataset.t, bas = e => { e.preventDefault(); tus[t] = true; b.classList.add('on'); }, birak = () => { tus[t] = false; b.classList.remove('on'); };
    b.addEventListener('pointerdown', bas); b.addEventListener('pointerup', birak); b.addEventListener('pointerleave', birak); b.addEventListener('pointercancel', birak);
  });

  // ---- Çarpışma ----
  const kesisir = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  function katilar() {
    const k = dunya.kat.slice();
    dunya.hareketli.forEach(m => k.push(m));
    dunya.kapilar.forEach(g => { if (!g.acik) k.push(g.duvar); g.bloklar.forEach(b => k.push(b)); });
    return k;
  }
  function blokVur(b) {
    const g = dunya.kapilar.find(g => g.bloklar.includes(b));
    if (!g || g.acik || b.durum) return;
    if (b.deger === g.soru.cevap) {
      b.durum = 'dogru'; g.acik = true; kapiNo++;
      stage.querySelector('.pk-sayac').textContent = 'Soru ' + (kapiNo + 1); // kapı açılınca kalem çizimleri silinir
      for (let i = 0; i < 40; i++) parcacik.push({ x: g.duvar.x + 0.5, y: Math.random() * ZEMIN, vx: (Math.random() - 0.3) * 8, vy: -Math.random() * 6, o: 1, r: '#7B4FA8' });
      mesaj = { yazi: sec(['✓ Harika! Kapı açıldı', '✓ Doğru! Devam et', '✓ Süpersin! Kapı açıldı']), renk: '#2E9E78', t: 1.4 }; bilgi.hidden = true;
      ses('parilti');
    } else {
      b.durum = 'yanlis'; ceza++; sallan = 0.25;
      mesaj = { yazi: '🤔 Bir daha düşün! İpucuna bak', renk: '#C0392B', t: 1.6 };
      bilgi.innerHTML = '💡 ' + g.soru.ipucu; bilgi.hidden = false;
      ses('yanlis');
    }
  }

  function guncelle(dt) {
    sure += dt;
    dunya.hareketli.forEach(m => { const eski = m.x; m.x += m.hiz * m.yon * dt; if (m.x > m.x1) { m.x = m.x1; m.yon = -1; } if (m.x < m.x0) { m.x = m.x0; m.yon = 1; } m.dx = m.x - eski; });
    const HIZ = 6.4, YERC = 38, ZIP = 15.6;
    const hedef = (tus.sag ? 1 : 0) - (tus.sol ? 1 : 0);
    O.vx += (hedef * HIZ - O.vx) * Math.min(1, dt * (O.yerde ? 14 : 7));
    if (hedef) O.yon = hedef;
    O.havaZ = O.yerde ? 0.1 : O.havaZ - dt;
    if (tus.zipla && !ziplaBasti && O.havaZ > 0) { O.vy = -ZIP; O.havaZ = 0; ses('ziplama'); }
    ziplaBasti = tus.zipla;
    if (!tus.zipla && O.vy < -6) O.vy = -6; // kısa basınca alçak zıplama
    O.vy = Math.min(O.vy + YERC * dt, 22);
    const K = katilar();
    // yatay
    O.x += O.vx * dt;
    K.forEach(k => { if (kesisir(O, k)) { if (O.vx > 0) O.x = k.x - O.w; else if (O.vx < 0) O.x = k.x + k.w; O.vx = 0; } });
    if (O.x < 0) O.x = 0;
    // dikey
    O.y += O.vy * dt; O.yerde = false;
    K.forEach(k => {
      if (!kesisir(O, k)) return;
      if (O.vy > 0) { O.y = k.y - O.h; O.vy = 0; O.yerde = true; if (k.dx) O.x += k.dx; }
      else if (O.vy < 0) { O.y = k.y + k.h; O.vy = 1; if (k.deger !== undefined) blokVur(k); }
    });
    if (O.yerde && Math.abs(O.vx) > 0.5) O.adim += dt * Math.abs(O.vx) * 2.2; else O.adim *= 0.8;
    // kontrol noktası
    dunya.kontrol.forEach((c, i) => { if (O.x > c.x && c.x > sonKontrol.x) { sonKontrol = c; if (i > 0) mesaj = { yazi: '🚩 Kontrol noktası', renk: '#7B4FA8', t: 1 }; } });
    // lav
    if (O.y > LAV) {
      dusme++;
      for (let i = 0; i < 20; i++) parcacik.push({ x: O.x + 0.4, y: LAV, vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 8, o: 1, r: '#FF8A1E' });
      O.x = sonKontrol.x; O.y = sonKontrol.y - O.h; O.vx = O.vy = 0;
      mesaj = { yazi: '💪 Kontrol noktasından devam!', renk: '#7B4FA8', t: 1.4 };
    }
    parcacik.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 20 * dt; p.o -= dt * 0.9; });
    parcacik = parcacik.filter(p => p.o > 0);
    if (mesaj) { mesaj.t -= dt; if (mesaj.t <= 0) mesaj = null; }
    sallan = Math.max(0, sallan - dt);
    if (O.x > dunya.bitis) bitir();
  }

  // ---- Öğrencinin avatarı (Avatarım sayfasında yaptığı karakter) ----
  let AV = null;
  function avatarYukle() {
    let a = null;
    try { a = avatarOf(typeof Auth !== 'undefined' && Auth.current ? Auth.current() : null); } catch (e) { try { a = avatarOf(null); } catch (e2) {} }
    let t; try { t = avatarTemiz(a) || AVATAR.varsayilan; } catch (e) { return; }
    const svg = avatarSvg(t).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" ').replace(/ clip-path="url\(#[^)]+\)"/, '')
      .replace(/<rect width="100" height="100" fill="[^"]+"\/>/, '').replace(/<path d="M12,102[^>]*\/>/, '');
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    AV = { t, img, kendi: !!a, ten: AVATAR.ten[t.ten] || '#F2C29B', kiy: AVATAR.kiyafet[t.kiyafet] || '#9B6FD0' };
  }
  avatarYukle();

  // ---- Çizim ----
  let S = 40, GW = 20, kamX = 0;
  function boyutla() {
    const r = tuval.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    tuval.width = Math.round(r.width * dpr); tuval.height = Math.round(r.height * dpr);
    S = tuval.height / 12; GW = tuval.width / S;
  }
  addEventListener('resize', boyutla);
  const hs = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }; // sabit "piksel" deseni

  function blokCiz(px, py, tur) {
    const X = (px - kamX) * S, Y = py * S, s = S + 0.6;
    if (tur === 'cim') {
      ctx.fillStyle = '#8B5A33'; ctx.fillRect(X, Y, s, s);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (hs(px * 4 + i, py * 4 + j) > 0.72) { ctx.fillStyle = hs(px + i, j) > 0.5 ? '#74462A' : '#9E6A40'; ctx.fillRect(X + i * S / 4, Y + j * S / 4, S / 4 + 0.5, S / 4 + 0.5); }
    } else if (tur === 'cimust') {
      ctx.fillStyle = '#8B5A33'; ctx.fillRect(X, Y, s, s);
      ctx.fillStyle = '#5BC24A'; ctx.fillRect(X, Y, s, S * 0.32);
      for (let i = 0; i < 4; i++) { if (hs(px * 3 + i, 9) > 0.45) { ctx.fillStyle = '#4AA83C'; ctx.fillRect(X + i * S / 4, Y + S * 0.3, S / 4 + 0.5, S * 0.14); } }
      ctx.fillStyle = '#7ED66B'; ctx.fillRect(X, Y, s, S * 0.08);
    } else if (tur === 'tas') {
      ctx.fillStyle = '#8E8E9A'; ctx.fillRect(X, Y, s, s);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (hs(px * 4 + i, py * 4 + j) > 0.6) { ctx.fillStyle = hs(i, px + j) > 0.5 ? '#7A7A86' : '#A3A3AE'; ctx.fillRect(X + i * S / 4, Y + j * S / 4, S / 4 + 0.5, S / 4 + 0.5); }
    }
    ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 1; ctx.strokeRect(X + 0.5, Y + 0.5, S - 1, S - 1);
  }

  function arkaPlan(t) {
    const g = ctx.createLinearGradient(0, 0, 0, tuval.height);
    g.addColorStop(0, '#8FD3FF'); g.addColorStop(1, '#D8F1FF');
    ctx.fillStyle = g; ctx.fillRect(0, 0, tuval.width, tuval.height);
    // güneş (kare)
    ctx.fillStyle = '#FFE36E'; ctx.fillRect(tuval.width - S * 3, S * 0.8, S * 1.4, S * 1.4);
    // bulutlar (bloklu)
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    for (let i = 0; i < 8; i++) {
      const bx = ((i * 9.3 - kamX * 0.2 + t * 0.15) % 70 + 70) % 70 - 6, by = 1 + (i % 3) * 1.1;
      [[0, 0, 3, 0.7], [0.6, -0.5, 1.6, 0.6]].forEach(([dx, dy, w, h]) => ctx.fillRect((bx + dx) * S, (by + dy) * S, w * S, h * S));
    }
    // uzak tepeler (parallaks)
    for (let k = 0; k < 2; k++) {
      ctx.fillStyle = k ? '#7CC98B' : '#A6DDB0';
      const oran = k ? 0.5 : 0.3;
      for (let i = -2; i < GW + 4; i++) {
        const wx = i + Math.floor(kamX * oran), h = 2 + Math.floor(hs(wx, k) * 3) + (k ? 0 : 1);
        ctx.fillRect((i - (kamX * oran) % 1) * S, (ZEMIN + (k ? 0.5 : -0.5) - h) * S, S + 1, h * S + S);
      }
    }
  }

  function oyuncuCiz() {
    const X = (O.x - kamX) * S, Y = O.y * S, w = O.w * S, h = O.h * S;
    const sal = Math.sin(O.adim * 3) * 0.35 * Math.min(1, Math.abs(O.vx) / 3);
    const ten = AV ? AV.ten : '#F2C29B', kiy = AV ? AV.kiy : '#9B6FD0';
    ctx.save(); ctx.translate(X + w / 2, Y); ctx.scale(O.yon, 1);
    // bacaklar
    [[-1, sal], [1, -sal]].forEach(([s, a]) => { ctx.save(); ctx.translate(s * w * 0.18, h * 0.68); ctx.rotate(a); ctx.fillStyle = '#3B4A9C'; ctx.fillRect(-w * 0.17, 0, w * 0.34, h * 0.32); ctx.fillStyle = '#2D2440'; ctx.fillRect(-w * 0.17, h * 0.26, w * 0.34, h * 0.06); ctx.restore(); });
    // kollar ve gövde (avatarın kıyafet ve ten rengi)
    [[-1, -sal], [1, sal]].forEach(([s, a]) => { ctx.save(); ctx.translate(s * w * 0.38, h * 0.47); ctx.rotate(a); ctx.fillStyle = kiy; ctx.fillRect(s < 0 ? -w * 0.18 : 0, 0, w * 0.18, h * 0.2); ctx.fillStyle = ten; ctx.fillRect(s < 0 ? -w * 0.18 : 0, h * 0.17, w * 0.18, h * 0.07); ctx.restore(); });
    ctx.fillStyle = kiy; ctx.fillRect(-w * 0.38, h * 0.45, w * 0.76, h * 0.25);
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-w * 0.38, h * 0.45, w * 0.76, h * 0.04);
    // kafa: avatar
    const hb = S * 1.3;
    if (AV && AV.img.complete && AV.img.naturalWidth) ctx.drawImage(AV.img, -hb / 2, h * 0.47 - hb * 0.74, hb, hb);
    else { ctx.fillStyle = ten; ctx.fillRect(-w * 0.42, 0, w * 0.84, h * 0.42); }
    ctx.restore();
  }

  function ciz(t) {
    let hedef = O.x - GW * 0.35;
    const kp = dunya.kapilar.find(g => !g.acik && g.duvar.x > O.x); // kapı yakınsa tabela ve duvar ekrana sığsın
    if (kp && kp.duvar.x - O.x < GW + 2) hedef = Math.max(hedef, Math.min(kp.duvar.x + 1.4 - GW, O.x - 1.2));
    hedef = Math.max(0, Math.min(dunya.son - GW, hedef));
    kamX += (hedef - kamX) * (Math.abs(hedef - kamX) > GW ? 1 : 0.12);
    ctx.save();
    if (sallan) ctx.translate((Math.random() - 0.5) * 8, 0);
    arkaPlan(t);
    const g0 = Math.floor(kamX) - 1, g1 = Math.ceil(kamX + GW) + 1;
    // lav
    for (let x = g0; x <= g1; x++) {
      const X = (x - kamX) * S, dalga = Math.sin(t * 3 + x) * S * 0.06;
      ctx.fillStyle = '#FF7A1A'; ctx.fillRect(X, LAV * S + dalga, S + 1, tuval.height);
      ctx.fillStyle = '#FFB13B'; ctx.fillRect(X, LAV * S + dalga, S + 1, S * 0.18);
      if (hs(x, Math.floor(t * 2)) > 0.85) { ctx.fillStyle = '#FFE08A'; ctx.fillRect(X + S * 0.3, LAV * S + S * 0.35, S * 0.2, S * 0.2); }
    }
    // zemin blokları
    dunya.kat.forEach(k => {
      if (k.x + k.w < g0 || k.x > g1) return;
      for (let x = k.x; x < k.x + k.w; x++) for (let y = k.y; y < 12; y++) blokCiz(x, y, k.tur === 'tas' ? 'tas' : y === k.y ? 'cimust' : 'cim');
    });
    // hareketli platform
    dunya.hareketli.forEach(m => {
      const X = (m.x - kamX) * S, Y = m.y * S;
      ctx.fillStyle = '#C98A4B'; ctx.fillRect(X, Y, m.w * S, m.h * S);
      ctx.fillStyle = '#A66E36'; for (let i = 0; i < m.w; i += 0.5) ctx.fillRect(X + i * S, Y, 2, m.h * S);
      ctx.fillStyle = '#E3A968'; ctx.fillRect(X, Y, m.w * S, m.h * S * 0.2);
    });
    // kontrol bayrakları
    dunya.kontrol.forEach((c, i) => {
      if (i === 0) return;
      const X = (c.x - kamX) * S, Y = c.y * S, aktif = sonKontrol === c;
      ctx.fillStyle = '#6B6B76'; ctx.fillRect(X, Y - S * 2.2, S * 0.12, S * 2.2);
      ctx.fillStyle = aktif ? '#2E9E78' : '#B8B8C2'; ctx.fillRect(X + S * 0.12, Y - S * 2.2, S * 0.8, S * 0.5);
    });
    // kapılar ve cevap blokları
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    dunya.kapilar.forEach((g, gi) => {
      const d = g.duvar;
      if (!g.acik) for (let y = 0; y < ZEMIN; y++) {
        const X = (d.x - kamX) * S, Y = y * S;
        ctx.fillStyle = (y % 2) ? '#5E3D8F' : '#6E4BA3'; ctx.fillRect(X, Y, S, S);
        ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(X, Y + S - 3, S, 3); ctx.fillRect(X + ((y % 2) ? S / 2 : 0), Y, 3, S);
      }
      if (!g.acik) { ctx.font = `${S * 0.7}px sans-serif`; ctx.fillText('🔒', (d.x - kamX + 0.5) * S, (ZEMIN - 1.6) * S); }
      ctx.font = `800 ${S * 0.62}px "Baloo 2", sans-serif`;
      const fsG = Math.min(...g.bloklar.map(b => { const mw = ctx.measureText(String(b.deger)).width, w = b.w * S; return mw > w - 12 ? S * 0.62 * (w - 12) / mw : S * 0.62; }));
      g.bloklar.forEach(b => {
        const X = (b.x - kamX) * S, Y = b.y * S, w = b.w * S, h = b.h * S;
        const renk = b.durum === 'dogru' ? ['#4CC38A', '#2E9E78'] : b.durum === 'yanlis' ? ['#F08A8A', '#C0392B'] : ['#FFD84D', '#D9A400'];
        ctx.fillStyle = renk[1]; ctx.fillRect(X, Y, w, h);
        ctx.fillStyle = renk[0]; ctx.fillRect(X + 3, Y + 3, w - 6, h - 9);
        ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(X + 3, Y + 3, w - 6, h * 0.12);
        const yz = b.durum === 'yanlis' ? '✕' : String(b.deger);
        const fs = fsG;
        ctx.fillStyle = '#2D2440'; ctx.font = `800 ${fs}px "Baloo 2", sans-serif`;
        ctx.fillText(yz, X + w / 2, Y + h / 2 + 2);
      });
      // soru tabelası: solda şekil, sağda soru
      if (!g.acik) {
        const bl = g.bloklar, orta = (bl[0].x + bl[bl.length - 1].x + bl[bl.length - 1].w) / 2;
        const satir = g.soru.metin.split('\n'), fs = S * 0.43;
        ctx.font = `800 ${fs}px "Baloo 2", sans-serif`;
        const yw = Math.max(...satir.map(t => ctx.measureText(t).width)), sk = g.soru.sekil, kh = sk ? (sk.tur === 'uclu' ? S * 3.0 : S * 3.3) : 0, kb = sk ? kh * (sk.oran || 1) : 0, pw = kb + yw + S * (sk ? 0.9 : 0.8), ph = S * 3.7;
        const px = sk && sk.tur === 'uclu' ? Math.round((bl[0].x + bl[0].w / 2 - kamX) * S - S * 0.3 - kb / 6) : Math.round(Math.min((orta - kamX) * S - pw / 2, (g.duvar.x - 0.25 - kamX) * S - pw)), py = Math.round(S * 1.25);
        ctx.fillStyle = '#7A4E2A'; ctx.fillRect((orta - kamX) * S - S * 0.08, py + ph, S * 0.16, 5.9 * S - py - ph);
        ctx.fillStyle = '#C98A4B'; ctx.fillRect(px, py, pw, ph);
        ctx.fillStyle = '#FFF6E6'; ctx.fillRect(px + 4, py + 4, pw - 8, ph - 8);
        if (sk) sekilCiz(sk, px + S * 0.3, py + (ph - kh) / 2 - (sk.tur === 'uclu' ? S * 0.25 : 0), kb);
        ctx.fillStyle = '#2D2440'; ctx.textAlign = 'left'; ctx.font = `800 ${fs}px "Baloo 2", sans-serif`;
        satir.forEach((t, i) => ctx.fillText(t, px + kb + S * (sk ? 0.5 : 0.4), py + ph / 2 + (i - (satir.length - 1) / 2) * fs * 1.25));
        ctx.textAlign = 'center';
      }
    });
    // bitiş kapısı
    const BX = (dunya.bitis - kamX) * S;
    ctx.fillStyle = '#7B4FA8'; ctx.fillRect(BX - S * 0.2, (ZEMIN - 4) * S, S * 0.4, 4 * S); ctx.fillRect(BX + S * 2.2, (ZEMIN - 4) * S, S * 0.4, 4 * S); ctx.fillRect(BX - S * 0.2, (ZEMIN - 4.4) * S, S * 2.8, S * 0.5);
    ctx.fillStyle = `hsla(${(t * 80) % 360},90%,65%,.55)`; ctx.fillRect(BX + S * 0.2, (ZEMIN - 3.9) * S, S * 2, 3.9 * S);
    ctx.fillStyle = '#fff'; ctx.font = `800 ${S * 0.45}px "Baloo 2", sans-serif`; ctx.fillText('BİTİŞ', BX + S * 1.2, (ZEMIN - 4.15) * S);
    // parçacıklar ve oyuncu
    parcacik.forEach(p => { ctx.globalAlpha = Math.max(0, p.o); ctx.fillStyle = p.r; ctx.fillRect((p.x - kamX) * S, p.y * S, S * 0.22, S * 0.22); });
    ctx.globalAlpha = 1;
    oyuncuCiz();
    ctx.restore();
    // üst bilgi
    const pad = S * 0.3;
    ctx.textAlign = 'left'; ctx.font = `800 ${S * 0.46}px "Baloo 2", sans-serif`;
    const ust = `${SEVIYE_SAY > 1 ? `Seviye ${seviye}   ` : ''}🔓 ${kapiNo}/${KAPI}   ⏱ ${Math.floor(sure)} sn`;
    ctx.fillStyle = 'rgba(45,36,64,.72)'; ctx.fillRect(pad, pad, Math.max(S * 5.6, ctx.measureText(ust).width + pad * 2), S * 0.9);
    ctx.fillStyle = '#fff'; ctx.fillText(ust, pad * 2, pad + S * 0.47);
    if (mesaj) {
      ctx.textAlign = 'center'; ctx.font = `800 ${S * 0.6}px "Baloo 2", sans-serif`;
      const mw = ctx.measureText(mesaj.yazi).width + S;
      ctx.globalAlpha = Math.min(1, mesaj.t * 2);
      ctx.fillStyle = '#fff'; ctx.fillRect(tuval.width / 2 - mw / 2, S * 10.5, mw, S * 1);
      ctx.fillStyle = mesaj.renk; ctx.fillText(mesaj.yazi, tuval.width / 2, S * 11.02);
      ctx.globalAlpha = 1;
    }
  }

  let son = 0;
  function dongu(ms) {
    const t = ms / 1000, dt = Math.min(0.033, son ? t - son : 0.016); son = t;
    if (durum === 'oyun') guncelle(dt);
    ciz(t);
    requestAnimationFrame(dongu);
  }

  // ---- Ekranlar ----
  function giris() {
    kaplama.hidden = false;
    kaplama.innerHTML = `<div class="pk-kart"><div class="pk-bas"><div class="pk-av">${AV ? avatarSvg(AV.t) : ''}</div><h2>${K.ad}</h2></div>
      <p class="pk-avnot">${AV && AV.kendi ? 'Parkurda <b>kendi avatarınla</b> koşacaksın!' : 'Kendi avatarını yap, parkurda onunla koş!'} <a href="avatarim.html">🎨 Avatarını ${AV && AV.kendi ? 'değiştir' : 'oluştur'}</a></p>
      <p>Tabeladaki <b>${K.soruyu}</b> çöz, <b>doğru cevap bloğuna alttan kafa at</b> ve kilitli kapıyı aç!</p>
      ${SEVIYE_SAY > 1 ? `<div class="pk-sv" role="group" aria-label="Seviye seç">${SIRA.map((_, i) => { const n = i + 1, kilit = n > acikSeviye(); return `<button type="button" data-sv="${n}" class="${n === seviye ? 'on' : ''}" aria-pressed="${n === seviye}" ${kilit ? 'disabled' : ''}>${kilit ? '🔒 ' : ''}${n}. Seviye<small>${SV_AD[i]}</small></button>`; }).join('')}</div>` : ''}
      <ul><li>🔓 ${KAPI} kilitli kapı, ${KAPI} ${K.soru}</li><li>💡 Yanlış blokta <b>ipucu</b> çıkar, tekrar dene</li><li>🚩 Düşersen son kontrol noktasından devam</li><li>⭐ İlk denemede doğru cevaplar yıldız kazandırır</li></ul>
      <button class="btn btn-yellow pk-basla">▶ Başla</button></div>`;
    kaplama.querySelector('.pk-basla').addEventListener('click', () => basla());
    kaplama.querySelectorAll('[data-sv]').forEach(b => b.addEventListener('click', () => {
      seviye = +b.dataset.sv;
      kaplama.querySelectorAll('[data-sv]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    }));
  }
  function basla(yeni) {
    if (yeni) seviye = yeni;
    avatarYukle();
    dunyaKur(); Object.assign(O, { x: 2, y: ZEMIN - O.h, vx: 0, vy: 0, yon: 1 });
    sure = 0; ceza = 0; dusme = 0; kapiNo = 0; sonKontrol = { x: 2, y: ZEMIN }; parcacik = []; mesaj = { yazi: SEVIYE_SAY > 1 ? `${seviye}. seviye: Hadi başla! ▶` : 'Hadi başla! ▶', renk: '#7B4FA8', t: 1.5 };
    stage.querySelector('.pk-sayac').textContent = 'Soru 0'; requestAnimationFrame(() => { stage.querySelector('.pk-sayac').textContent = 'Soru 1'; });
    kaplama.hidden = true; durum = 'oyun'; tuval.focus?.();
  }
  function bitir() {
    durum = 'bitti'; tus = { sol: false, sag: false, zipla: false };
    const toplam = Math.floor(sure), ilk = KAPI - dunya.kapilar.filter(g => g.bloklar.some(b => b.durum === 'yanlis')).length, yildiz = ilk === KAPI ? 3 : ilk >= KAPI - 2 ? 2 : 1;
    const cok = SEVIYE_SAY > 1, sonraki = cok && seviye < SEVIYE_SAY ? seviye + 1 : 0;
    if (sonraki > acikSeviye()) store.set(SV_KEY, sonraki);
    ses('tebrik'); try { confetti(); } catch (e) {}
    kaplama.hidden = false;
    kaplama.innerHTML = `<div class="pk-kart pk-son"><div class="g-stars">${[1, 2, 3].map(k => `<span class="${k <= yildiz ? 'on' : ''}">★</span>`).join('')}</div>
      <h2>${!cok ? 'Parkur tamam! 🏁' : sonraki ? `${seviye}. seviye tamam! 🎉` : 'Bütün seviyeler tamam! 🏆'}</h2><p>İlk denemede doğru: <b>${ilk}/${KAPI}</b> · Süre: <b>${toplam} sn</b></p>
      <div class="btns">${sonraki ? `<button class="btn btn-yellow pk-ileri">▶ ${sonraki}. seviyeye geç</button>` : ''}<button class="btn ${sonraki ? 'btn-ghost-dark' : 'btn-yellow'} pk-basla">↻ ${cok ? 'Tekrar oyna' : 'Yeni parkur'}</button><a class="btn btn-lilac" href="oyun-adasi.html">🏝️ Oyun Adası</a></div></div>`;
    kaplama.querySelector('.pk-basla').addEventListener('click', () => cok && !sonraki ? giris() : basla()); // son seviyeden sonra seviye seçimine dön
    const ileri = kaplama.querySelector('.pk-ileri'); if (ileri) ileri.addEventListener('click', () => basla(sonraki));
  }

  dunyaKur(); boyutla(); giris(); requestAnimationFrame(dongu);
})();
