/* ⛏️ Blok Kazısı (7. sınıf): Tam sayılar ve rasyonel sayılar.
   Yer altına blok blok in; her blok bir soru. Kristal yalnızca ilk denemede çıkar,
   yanlışta ceza yok, ipucu var; yanlış yapılan soru türü birkaç blok sonra yeni sayılarla tekrar gelir.
   Özgün çizimler (sitenin renkleri), öğrencinin kendi avatarı, Web Audio sesleri (ses.js). */
(() => {
  try { initPage(); } catch (e) {} // ortak başlatma: tam ekran, oyun kaydı, seri, bitiş süsleri
  const stage = document.getElementById('stage');
  if (!stage) return;
  const ses = ad => { try { Ses.cal(ad); } catch (e) {} };
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sec = d => d[Math.floor(Math.random() * d.length)];
  const karistir = d => { const a = d.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const TUR = 12; let SUT = 7; // sütun sayısı ekran genişliğine göre oyun başında ayarlanır

  // ---------- Rasyonel sayı yardımcıları ----------
  const ebob = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const K = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = ebob(p, q); return { p: p / g, q: q / g }; };
  const top = (a, b) => K(a.p * b.q + b.p * a.q, a.q * b.q);
  const cik = (a, b) => K(a.p * b.q - b.p * a.q, a.q * b.q);
  const carp = (a, b) => K(a.p * b.p, a.q * b.q);
  const bol = (a, b) => K(a.p * b.q, a.q * b.p);
  const esit = (a, b) => a.p === b.p && a.q === b.q;
  const eksi = '−';
  const tam = n => (n < 0 ? eksi + Math.abs(n) : String(n));
  const tamP = n => (n < 0 ? `(${eksi}${Math.abs(n)})` : String(n)); // işlemde negatif sayı parantezli
  const kesH = (p, q) => `<span class="kz-kes"><span>${p}</span><span>${q}</span></span>`;
  function yaz(x, parantez) { // x: {p,q}
    if (x.q === 1) return parantez ? tamP(x.p) : tam(x.p);
    const s = kesH(Math.abs(x.p), x.q);
    if (x.p < 0) return parantez ? `(${eksi}${s})` : `${eksi}${s}`;
    return s;
  }
  const anahtar = x => x.p + '/' + x.q;

  // ---------- Soru türleri ----------
  // seviye: 0 kolay, 1 orta, 2 zor · konu: 'tam' | 'kes'
  const TURLER = {
    'tz-topla': { konu: 'tam', sev: 0, ad: 'Tam sayılarla toplama', gen() {
      let a, b; do { a = R(-15, 15); b = R(-15, 15); } while (!a || !b || (a > 0 && b > 0));
      const c = a + b;
      return { soru: `${tam(a)} + ${tamP(b)} = ?`, c: K(c), yaz: true,
        yanlis: [K(-c), K(a - b), K(Math.abs(a) + Math.abs(b)), K(c + sec([1, -1]))],
        ipucu: Math.sign(a) === Math.sign(b) ? 'Aynı işaretli sayılar toplanırken mutlak değerler toplanır, ortak işaret korunur.' : 'Farklı işaretliler: mutlak değerleri çıkar, mutlak değeri büyük olanın işaretini al.' };
    } },
    'tz-cikar': { konu: 'tam', sev: 0, ad: 'Tam sayılarla çıkarma', gen() {
      let a, b; do { a = R(-12, 12); b = R(-12, 12); } while (!a || !b || b > 0 && Math.random() < .7);
      const c = a - b;
      return { soru: `${tam(a)} − ${tamP(b)} = ?`, c: K(c), yaz: true, yanlis: [K(a + b), K(-c), K(c + sec([1, -1, 2]))],
        ipucu: 'Çıkarma, çıkanın ters işaretlisini eklemektir: a − (−b) = a + b, a − b = a + (−b).' };
    } },
    'tz-problem': { konu: 'tam', sev: 1, ad: 'Tam sayı problemleri', gen() {
      const t = R(0, 2);
      if (t === 0) { const a = -R(2, 12), b = R(5, 18); return { soru: `Sabah sıcaklık <b>${tam(a)} °C</b> idi. Öğlene kadar <b>${b} °C</b> arttı. Öğlen sıcaklık kaç °C?`, c: K(a + b), yaz: true, yanlis: [K(a - b), K(-(a + b)), K(b - a)], ipucu: 'Artış toplamadır: başlangıç + artış. Sayı doğrusunda sıfırın solundan sağa doğru say.' }; }
      if (t === 1) { const a = -R(20, 60), b = R(5, 15); return { soru: `Bir denizaltı deniz seviyesinin <b>${Math.abs(a)} m</b> altındayken <b>${b} m</b> yükseliyor. Yeni konumu kaç metredir? (Deniz seviyesi 0)`, c: K(a + b), yaz: true, yanlis: [K(a - b), K(-(a + b)), K(-a + b)], ipucu: 'Deniz seviyesinin altı negatiftir. Yükselmek, sayıyı büyütür: (−a) + b.' }; }
      const a = R(3, 9), b = -R(2, 7), g = R(3, 6); return { soru: `Bir dalgıç her dakika <b>${Math.abs(b)} m</b> aşağı iniyor. <b>${g} dakika</b> sonra konumu kaç metre değişir?`, c: K(b * g), yaz: true, yanlis: [K(-b * g), K(b + g), K(b * g + a)], ipucu: 'Aşağı inmek negatif yöndür: (−iniş) · dakika.' };
    } },
    'tz-carp': { konu: 'tam', sev: 1, ad: 'Tam sayılarla çarpma ve bölme', gen() {
      let a, b; do { a = R(-9, 9); b = R(-9, 9); } while (!a || !b || (a > 0 && b > 0) || Math.abs(a) < 2 || Math.abs(b) < 2);
      if (Math.random() < .5) return { soru: `${tamP(a)} · ${tamP(b)} = ?`, c: K(a * b), yaz: true, yanlis: [K(-a * b), K(a + b), K(a * b + sec([a, b]))], ipucu: 'İşaret kuralı: aynı işaretlilerin çarpımı pozitif (+), farklı işaretlilerin çarpımı negatiftir (−).' };
      const p = a * b; return { soru: `${tamP(p)} : ${tamP(a)} = ?`, c: K(b), yaz: true, yanlis: [K(-b), K(p - a), K(b + sec([1, -1]))], ipucu: 'Bölmede de işaret kuralı çarpmadaki gibidir: aynı işaretli → +, farklı işaretli → −.' };
    } },
    'tz-oncelik': { konu: 'tam', sev: 2, ad: 'İşlem önceliği', gen() {
      let a, b, c, d; do { a = R(-5, 5); b = R(-6, 8); c = R(-6, 8); d = R(-9, 9); } while (!a || b === c || Math.abs(a) < 2 || !d);
      const s = a * (b - c) + d;
      return { soru: `${tam(a)} · (${tam(b)} − ${tamP(c)}) + ${tamP(d)} = ?`, c: K(s), yaz: true, yanlis: [K(a * b - c + d), K(a * (b + c) + d), K(-s), K(a * (b - c) - d)],
        ipucu: 'Önce parantezin içi, sonra çarpma, en son toplama. Parantezde çıkarmayı “ters işaretlisini ekle” diye düşün.' };
    } },
    'tz-us': { konu: 'tam', sev: 2, ad: 'Tam sayıların kuvveti', gen() {
      const a = R(2, 5), n = a <= 3 ? R(2, 4) : R(2, 3), neg = Math.random() < .75;
      const taban = neg ? -a : a, c = Math.pow(taban, n), us = '⁰¹²³⁴⁵'[n];
      if (neg && Math.random() < .35) { const c2 = -Math.pow(a, n); return { soru: `${eksi}${a}${us} = ?`, c: K(c2), yaz: true, yanlis: [K(Math.pow(-a, n) === c2 ? -c2 : Math.pow(-a, n)), K(-a * n), K(a * n)], ipucu: `−${a}${us} ifadesinde üs yalnızca ${a}'ya aittir: −(${a}${us}). Parantez yoksa eksi işareti en sonda gelir.` }; }
      return { soru: `${tamP(taban)}${us} = ?`, c: K(c), yaz: true, yanlis: [K(-c), K(taban * n), K(c + taban)], ipucu: 'Negatif sayının çift kuvveti pozitif, tek kuvveti negatiftir. Tabanı üs kadar kendisiyle çarp.' };
    } },
    'kr-topla': { konu: 'kes', sev: 0, ad: 'Kesirlerde toplama ve çıkarma', gen() {
      const q1 = sec([2, 3, 4, 5]), k = sec([2, 3]), q2 = q1 * k; const a = K(R(1, q1 - 1), q1), b = K(R(1, q2 - 1), q2);
      const ekle = Math.random() < .6; const c = ekle ? top(a, b) : cik(a, b);
      if (!c.p || esit(a, b)) return this.gen();
      return { soru: `${yaz(a)} ${ekle ? '+' : '−'} ${yaz(b)} = ?`, c, yanlis: [K(a.p + (ekle ? b.p : -b.p), a.q + b.q), K(-c.p, c.q), K(ekle ? a.p * k + b.p + 1 : a.p * k - b.p + 1, q2)],
        ipucu: `Paydaları eşitle: ${yaz(a)} kesrini ${k} ile genişlet. Sonra yalnızca payları ${ekle ? 'topla' : 'çıkar'}, payda aynı kalır.` };
    } },
    'kr-ondalik': { konu: 'kes', sev: 1, ad: 'Ondalık ↔ rasyonel', gen() {
      const s = sec([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [1, 8], [3, 8]]), neg = Math.random() < .6;
      const c = K(neg ? -s[0] : s[0], s[1]), d = (s[0] / s[1]).toFixed(s[1] === 8 ? 3 : 2).replace(/0+$/, '').replace('.', ',');
      return { soru: `${neg ? eksi : ''}${d} hangi rasyonel sayıya eşittir?`, c, yanlis: [K(-c.p, c.q), K(c.p, c.q * 10), K(c.p > 0 ? c.p + 1 : c.p - 1, c.q)],
        ipucu: 'Virgülden sonraki basamak sayısı kadar 10, 100, 1000 paydasıyla yaz; sonra sadeleştir. İşareti unutma.' };
    } },
    'kr-negtopla': { konu: 'kes', sev: 1, ad: 'Rasyonel sayılarla toplama', gen() {
      const q1 = sec([2, 3, 4]), k = sec([2, 3]), q2 = q1 * k; const a = K(-R(1, q1 - 1), q1), b = K(R(1, q2 - 1) * sec([1, -1]), q2);
      const c = top(a, b);
      return { soru: `${yaz(a)} + ${yaz(b, true)} = ?`, c, yanlis: [K(-c.p, c.q), K(a.p + b.p, a.q + b.q), cik(a, b)],
        ipucu: 'Paydaları eşitle, sonra payları tam sayılardaki gibi işaretleriyle topla.' };
    } },
    'kr-carp': { konu: 'kes', sev: 1, ad: 'Rasyonel sayılarla çarpma', gen() {
      const a = K(-R(1, 5), sec([3, 4, 5, 6, 7])), b = K(R(1, 6) * sec([1, -1, 1]), sec([2, 3, 5, 8, 9]));
      if (a.p === 0 || b.p === 0) return this.gen();
      const c = carp(a, b);
      return { soru: `${yaz(a, true)} · ${yaz(b, true)} = ?`, c, yanlis: [K(-c.p, c.q), top(a, b), K(a.p * b.q, a.q * b.p)],
        ipucu: 'Payları çarp, paydaları çarp, sonra sadeleştir. İşaret kuralı tam sayılardaki gibidir.' };
    } },
    'kr-bol': { konu: 'kes', sev: 2, ad: 'Rasyonel sayılarla bölme', gen() {
      const a = K(R(1, 7) * sec([-1, 1]), sec([3, 4, 5, 6])), b = K(R(1, 5) * sec([-1, -1, 1]), sec([2, 3, 4, 9, 10]));
      if (!a.p || !b.p) return this.gen();
      const c = bol(a, b);
      return { soru: `${yaz(a, true)} : ${yaz(b, true)} = ?`, c, yanlis: [carp(a, b), K(-c.p, c.q), K(c.q * Math.sign(c.p), Math.abs(c.p))].filter(x => x.p),
        ipucu: 'Bölmede ikinci sayı ters çevrilip çarpılır: a/b : c/d = a/b · d/c. İşaret kuralını unutma.' };
    } },
    'kr-karisik': { konu: 'kes', sev: 2, ad: 'Rasyonel sayılarda işlem önceliği', gen() {
      const q = sec([2, 3, 4]), k = sec([2, 3]); const a = K(R(1, q - 1), q), b = K(-R(1, q * k - 1), q * k), m = R(1, 2) * sec([-1, 1]) * q * k;
      const ic = top(a, b); if (!ic.p) return this.gen(); const c = carp(ic, K(m));
      return { soru: `(${yaz(a)} + ${yaz(b, true)}) · ${tamP(m)} = ?`, c, yanlis: [K(-c.p, c.q), top(a, carp(b, K(m))), carp(cik(a, b), K(m))],
        ipucu: 'Önce parantezin içini hesapla (paydaları eşitle), sonra sonucu dışarıdaki sayıyla çarp.' };
    } }
  };
  const KONULAR = {
    tam: { ad: 'Tam Sayılar', ik: '➖', aciklama: 'Toplama, çıkarma, çarpma, bölme, kuvvet, işlem önceliği' },
    kes: { ad: 'Rasyonel Sayılar', ik: '½', aciklama: 'Kesirlerle dört işlem, negatif kesirler, ondalık gösterim' },
    kar: { ad: 'Karışık', ik: '🎲', aciklama: 'İkisinden karışık sorular' }
  };
  function turSec(konu, sev, zorla) {
    if (zorla && TURLER[zorla]) return zorla;
    const uy = Object.keys(TURLER).filter(t => (konu === 'kar' || TURLER[t].konu === konu));
    const tam = uy.filter(t => TURLER[t].sev === sev);
    const alt = uy.filter(t => TURLER[t].sev < sev);
    return sec(tam.length ? (alt.length && Math.random() < .25 ? alt : tam) : uy);
  }
  function soruUret(tur) {
    for (let d = 0; d < 30; d++) {
      const s = TURLER[tur].gen();
      const sec3 = []; const gor = new Set([anahtar(s.c)]);
      for (const y of s.yanlis) { if (!y || !Number.isFinite(y.p) || !Number.isFinite(y.q) || !y.q) continue; const k = anahtar(y); if (gor.has(k)) continue; gor.add(k); sec3.push(y); if (sec3.length === 2) break; }
      let ek = 1; while (sec3.length < 2) { const y = K(s.c.p + ek * s.c.q * (ek % 2 ? 1 : -1), s.c.q); ek++; const k = anahtar(y); if (!gor.has(k)) { gor.add(k); sec3.push(y); } }
      if (sec3.length === 2) { s.secenek = karistir([s.c, ...sec3]); s.tur = tur; return s; }
    }
  }

  // ---------- Avatar (öğrencinin Avatarım sayfasındaki karakteri) ----------
  let AVS = '';
  let TEN = '#F2C29B', KIY = '#6E58BD';
  function avatarYukle() {
    try {
      let a = null; try { a = avatarOf(typeof Auth !== 'undefined' && Auth.current ? Auth.current() : null); } catch (e) { try { a = avatarOf(null); } catch (e2) {} }
      const t = avatarTemiz(a) || AVATAR.varsayilan;
      AVS = avatarSvg(t); TEN = AVATAR.ten[t.ten] || TEN; KIY = AVATAR.kiyafet[t.kiyafet] || KIY; return !!a;
    } catch (e) { AVS = '<span style="font-size:2rem">🧒</span>'; return false; }
  }
  // Sihirli değnekler (eski adıyla "kazma"; kayıttaki 'kazma' alanı değneğin seviyesini tutar)
  const KAZMALAR = [
    { ad: 'Tahta asa', renk: { sap: '#B07A4A', yildiz: '#FFE27A' } },
    { ad: 'Gümüş asa', renk: { sap: '#9C93B8', yildiz: '#E4E0F0' } },
    { ad: 'Altın asa', renk: { sap: '#D9A400', yildiz: '#FFD453' } },
    { ad: 'Gökkuşağı asa', renk: { sap: '#7B4FA8', yildiz: 'gok' } },
    { ad: 'Buz asa', renk: { sap: '#5BB8E8', yildiz: '#BFEFFF' } },
    { ad: 'Alev asa', renk: { sap: '#C2410C', yildiz: '#FF8A3D' } },
    { ad: 'Gece asa', renk: { sap: '#2D2440', yildiz: '#B197FC' } }
  ];
  // Kristal kumbarası: değnekler kristalle de alınabilir (ilk dördü seriyle de açılır)
  const FIYAT = [0, 2000, 4000, 9000, 6000, 7500, 12000];
  const SERI_DEGNEK = 3; // seriyle açılabilen son değnek (Gökkuşağı)
  const sahipler = k => k.sahip || [...Array((k.kazma || 0) + 1).keys()];
  const seciliNo = k => (k.secili ?? k.kazma ?? 0);
  const binlik = n => Math.floor(n).toLocaleString('tr-TR');
  const KILITLI = { sap: '#CFCADB', yildiz: '#E6E2EE' };
  // Oyuncunun kolu, eli ve elindeki değnek (tek parça; omuzdan döner)
  function elSvg(r) {
    const id = 'kze' + (++degnekNo), gok = r.yildiz === 'gok', dolgu = gok ? `url(#${id})` : r.yildiz;
    return `<svg class="kz-el" viewBox="0 0 100 100" aria-hidden="true">${gok ? `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8DC0"/><stop offset=".35" stop-color="#FFD453"/><stop offset=".65" stop-color="#8FDDC6"/><stop offset="1" stop-color="#B197FC"/></linearGradient></defs>` : ''}`
      + `<path d="M64 68 Q74 76 84 72" fill="none" stroke="#2D2440" stroke-width="13" stroke-linecap="round"/><path d="M64 68 Q74 76 84 72" fill="none" stroke="${KIY}" stroke-width="9" stroke-linecap="round"/>`
      + `<line x1="86" y1="78" x2="104" y2="42" stroke="#2D2440" stroke-width="7.5" stroke-linecap="round"/><line x1="86" y1="78" x2="104" y2="42" stroke="${r.sap}" stroke-width="4.2" stroke-linecap="round"/>`
      + `<path d="M106 22 L109.6 30.6 L118.8 31.4 L111.8 37.4 L114 46.4 L106 41.6 L98 46.4 L100.2 37.4 L93.2 31.4 L102.4 30.6 Z" fill="${dolgu}" stroke="#2D2440" stroke-width="2.2" stroke-linejoin="round"/><circle cx="103" cy="31" r="1.8" fill="#fff" opacity=".85"/>`
      + `<circle cx="90" cy="70" r="7.5" fill="${TEN}" stroke="#2D2440" stroke-width="2.4"/><path d="M85.5 67 Q90 64.5 94.5 67" fill="none" stroke="#2D2440" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>`
      + `<path class="kz-pirilti" d="M120 50 l1.6 3.6 3.6 1.6 -3.6 1.6 -1.6 3.6 -1.6 -3.6 -3.6 -1.6 3.6 -1.6z" fill="#fff"/></svg>`;
  }
  let degnekNo = 0;
  const kazmaSvg = (r, w = 34) => {
    const id = 'kzg' + (++degnekNo), gok = r.yildiz === 'gok';
    const dolgu = gok ? `url(#${id})` : r.yildiz;
    return `<svg class="kz-kazma" viewBox="0 0 40 40" width="${w}" height="${w}" aria-hidden="true">${gok ? `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8DC0"/><stop offset=".35" stop-color="#FFD453"/><stop offset=".65" stop-color="#8FDDC6"/><stop offset="1" stop-color="#B197FC"/></linearGradient></defs>` : ''}<line x1="7" y1="36" x2="24" y2="17" stroke="#2D2440" stroke-width="5.4" stroke-linecap="round"/><line x1="7" y1="36" x2="24" y2="17" stroke="${r.sap}" stroke-width="3" stroke-linecap="round"/><path d="M28 3 L30.6 9.3 L37.4 9.8 L32.2 14.2 L33.8 20.8 L28 17.2 L22.2 20.8 L23.8 14.2 L18.6 9.8 L25.4 9.3 Z" fill="${dolgu}" stroke="#2D2440" stroke-width="1.6" stroke-linejoin="round"/><circle cx="26" cy="10.5" r="1.4" fill="#fff" opacity=".8"/>${r === KILITLI ? '' : '<path class="kz-pirilti" d="M36 23 l1 2.4 2.4 1 -2.4 1 -1 2.4 -1 -2.4 -2.4 -1 2.4 -1z" fill="#fff"/>'}</svg>`;
  };
  const kristalSvg = (renk, w = 26) => `<svg viewBox="0 0 40 40" width="${w}" height="${w}" aria-hidden="true"><path d="M20 3 L33 15 L27 37 L13 37 L7 15 Z" fill="${renk}" stroke="#2D2440" stroke-width="2.2" stroke-linejoin="round"/><path d="M7 15 H33 M20 3 L16 15 L20 37 M20 3 L24 15" stroke="#2D2440" stroke-width="1.2" opacity=".45" fill="none"/><circle cx="15" cy="10" r="2.4" fill="#fff" opacity=".85"/></svg>`;
  const karaTasSvg = (w = 26) => `<svg viewBox="0 0 40 40" width="${w}" height="${w}" aria-hidden="true"><path d="M8 26 L12 12 L26 8 L34 18 L31 32 L15 34 Z" fill="#4A4060" stroke="#2D2440" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 16 L22 13" stroke="#8A80A6" stroke-width="2" stroke-linecap="round"/></svg>`;
  function degerRozet(v) {
    const neg = v.p < 0;
    return `<span class="kz-kr kz-deger ${neg ? 'eksi' : 'arti'}">${neg ? karaTasSvg(B * .34) : kristalSvg(v.q === 1 ? KRISTAL.lila.renk : KRISTAL.pembe.renk, B * .34)}<span>${neg ? '' : '+'}${yaz(v)}</span></span>`;
  }
  const KRISTAL = { lila: { renk: '#B197FC', ad: 'Lila Tam Kristal' }, pembe: { renk: '#FF8DC0', ad: 'Pembe Kesir Kristali' }, sari: { renk: '#FFD84D', ad: 'Altın Pay' } };
  // Kayıt (kumbara, asalar, rekor): giriş yapan öğrencinin hesabında (user_metadata.kazi) durur, cihazda yalnızca kopyası.
  // Giriş yapılmamışsa yalnızca bu cihazda ('hp-kazi').
  const KAYIT_MISAFIR = 'hp-kazi';
  const uye = () => { try { return (typeof Auth !== 'undefined' && sb && Auth.current()) || null; } catch (e) { return null; } };
  const kayitAnahtar = () => { const u = uye(); return u ? 'hp-kazi-u-' + u.id : KAYIT_MISAFIR; };
  const yerelAl = key => { try { return JSON.parse(localStorage.getItem(key)) || null; } catch (e) { return null; } };
  const kayitAl = () => yerelAl(kayitAnahtar()) || {};
  // Hesaba gönderilecek alanlar (yalnızca beklenen değerler)
  const kayitTemiz = d => ({
    kazma: Math.max(0, Math.min(KAZMALAR.length - 1, d.kazma | 0)),
    kristal: Math.max(0, Math.min(1e7, Math.floor(+d.kristal || 0))),
    enDerin: Math.max(0, Math.min(999, d.enDerin | 0)),
    sahip: [...new Set((Array.isArray(d.sahip) ? d.sahip : []).filter(i => Number.isInteger(i) && i >= 0 && i < KAZMALAR.length))],
    secili: Number.isInteger(d.secili) && d.secili >= 0 && d.secili < KAZMALAR.length ? d.secili : 0
  });
  let hesapZaman = null;
  function hesabaYaz(d) {
    if (!uye()) return;
    clearTimeout(hesapZaman);
    hesapZaman = setTimeout(() => { sb.auth.updateUser({ data: { kazi: kayitTemiz(d) } }).catch(() => {}); }, 600);
  }
  const kayitYaz = d => { try { localStorage.setItem(kayitAnahtar(), JSON.stringify(d)); } catch (e) {} hesabaYaz(d); };
  // Sayfa açılınca: hesaptaki kayıt esas alınır. Hesapta yoksa bu cihazdaki misafir kaydı hesaba taşınır (bir kez).
  async function hesaptanYukle() {
    const u = uye(); if (!u) return;
    try {
      const { data, error } = await sb.auth.getUser(); if (error || !data || !data.user || data.user.id !== u.id) return;
      const h = data.user.user_metadata && data.user.user_metadata.kazi;
      if (h && typeof h === 'object') { localStorage.setItem(kayitAnahtar(), JSON.stringify(kayitTemiz(h))); }
      else {
        const yerel = yerelAl(kayitAnahtar()) || yerelAl(KAYIT_MISAFIR);
        if (yerel) { kayitYaz(yerel); localStorage.removeItem(KAYIT_MISAFIR); }
      }
      const g = $('kzGiris'); if (g && !g.hidden && !stage.querySelector('.kz-dukkan')) girisGoster();
    } catch (e) {}
  }

  // ---------- Ekran ----------
  stage.innerHTML = `
    <div class="kz-giris" id="kzGiris"></div>
    <div class="kz-oyun" id="kzOyun" hidden>
      <div class="kz-ust">
        <span class="kz-hud">⬇️ <b id="kzDer">0</b>. kat</span>
        <span class="kz-hud">💎 <b id="kzKri">0</b></span>
        <span class="kz-hud">⭐ İlk denemede <b id="kzIlk">0</b></span>
        <span class="kz-hud kz-combo" id="kzCombo" hidden>🔥 <b id="kzSeri">0</b> seri <i id="kzCarpan"></i></span>
        <span class="kz-hud kz-hud-soru">Blok <b id="kzNo">0</b>/${TUR}</span>
      </div>
      <div class="kz-govde">
        <div class="kz-sahne" id="kzSahne"><div class="kz-dunya" id="kzDunya"></div></div>
        <div class="kz-panel" id="kzPanel"></div>
      </div>
    </div>
    <div class="kz-son" id="kzSon" hidden></div>`;
  const $ = id => stage.querySelector('#' + id);
  const sahne = $('kzSahne'), dunya = $('kzDunya'), panel = $('kzPanel');

  const S = {};
  function girisGoster() {
    const kendi = avatarYukle(), k = kayitAl(), kz = KAZMALAR[seciliNo(k)];
    $('kzOyun').hidden = true; $('kzSon').hidden = true;
    const g = $('kzGiris'); g.hidden = false;
    g.innerHTML = `<div class="kz-g-kart">
      <div class="kz-g-av">${AVS}${kazmaSvg(kz.renk, 46)}</div>
      <h2>Yer altına in, blokları matematikle kır!</h2>
      <p class="kz-g-not">${kendi ? 'Kendi avatarınla kazıyorsun!' : 'Kendi avatarını yap, onunla kaz!'} <a href="avatarim.html">🎨 Avatarını ${kendi ? 'değiştir' : 'oluştur'}</a> · Asan: <b>${kz.ad}</b>${k.enDerin ? ` · En derin: <b>${k.enDerin}. kat</b>` : ''}</p>
      <div class="kz-kumbara"><span>🐷 Kristal kumbaran: <b>💎 ${binlik(k.kristal || 0)}</b></span><button class="kz-dukkan-btn" id="kzDukkanAc">🛍️ Asa dükkânı</button></div>
      <div class="kz-konular">${Object.entries(KONULAR).map(([id, o]) => `<button class="kz-konu" data-k="${id}"><span>${o.ik}</span><b>${o.ad}</b><small>${o.aciklama}</small></button>`).join('')}</div>
    </div>`;
    g.querySelectorAll('.kz-konu').forEach(b => b.addEventListener('click', () => basla(b.dataset.k)));
    $('kzDukkanAc').addEventListener('click', () => dukkan(girisGoster));
  }
  // ---------- Değnek dükkânı ----------
  function dukkan(kapaninca) {
    const ciz_ = () => {
      const k = kayitAl(), sah = sahipler(k), sec_ = seciliNo(k), kasa = k.kristal || 0;
      let d = stage.querySelector('.kz-dukkan');
      if (!d) { d = document.createElement('div'); d.className = 'kz-dukkan'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Asa dükkânı'); stage.appendChild(d); }
      d.innerHTML = `<div class="kz-dk-kart">
        <div class="kz-dk-ust"><h3>🛍️ Asa dükkânı</h3><span class="kz-dk-kasa">💎 ${binlik(kasa)}</span><button class="kz-dk-kapat" aria-label="Kapat">✕</button></div>
        <p class="kz-dk-not">Kazılarda topladığın kristaller kumbarana birikir. Biriktir, yeni asalar al!</p>
        <div class="kz-dk-liste">${KAZMALAR.map((z, i) => {
          const var_ = sah.includes(i), secili = i === sec_, yeter = kasa >= FIYAT[i];
          const dugme = secili ? '<span class="kz-dk-durum">✓ Elinde</span>'
            : var_ ? `<button class="kz-dk-sec" data-sec="${i}">Seç</button>`
            : `<button class="kz-dk-al" data-al="${i}"${yeter ? '' : ' disabled'}>💎 ${binlik(FIYAT[i])}</button>${yeter ? '' : `<small>${binlik(FIYAT[i] - kasa)} kristal daha</small>`}`;
          return `<div class="kz-dk-oge${var_ ? ' var' : ''}${secili ? ' secili' : ''}">${kazmaSvg(var_ || yeter ? z.renk : KILITLI, 46)}<b>${z.ad}</b>${dugme}${!var_ && i <= SERI_DEGNEK ? '<small class="kz-dk-ipucu">ya da 5 seri yap</small>' : ''}</div>`;
        }).join('')}</div>
      </div>`;
      d.querySelector('.kz-dk-kapat').addEventListener('click', () => { d.remove(); if (kapaninca) kapaninca(); });
      d.addEventListener('click', e => { if (e.target === d) { d.remove(); if (kapaninca) kapaninca(); } });
      d.querySelectorAll('[data-sec]').forEach(b => b.addEventListener('click', () => { const k2 = kayitAl(); k2.sahip = sahipler(k2); k2.secili = +b.dataset.sec; kayitYaz(k2); ses('dogru'); ciz_(); }));
      d.querySelectorAll('[data-al]').forEach(b => b.addEventListener('click', () => {
        const i = +b.dataset.al, k2 = kayitAl(); k2.sahip = sahipler(k2);
        if ((k2.kristal || 0) < FIYAT[i] || k2.sahip.includes(i)) return;
        k2.kristal -= FIYAT[i]; k2.sahip.push(i); k2.secili = i; kayitYaz(k2);
        ses('tebrik'); try { confetti(); } catch (e) {} ciz_();
      }));
    };
    ciz_();
  }

  // ---------- Dünya ----------
  const KATMAN = r => r < 0 ? 'hava' : r < 3 ? (r === 0 ? 'cim' : 'toprak') : r < 7 ? 'tas' : r < 10 ? 'koyu' : 'kristal';
  const SEVIYE = r => r < 3 ? 0 : r < 7 ? 1 : 2;
  function basla(konu) {
    Object.assign(S, { konu, kaz: new Set(), deger: {}, oy: { c: 3, r: -1 }, no: 0, ilk: 0, seri: 0, puan: K(0), secim: null, tekrar: [], soru: null, yanlis: 0, hedef: null, kilit: false, enDerin: 0, kazmaVerildi: false });
    $('kzGiris').hidden = true; $('kzOyun').hidden = false; $('kzSon').hidden = true;
    // oyun başlayınca tam ekran (dokunuşla başladığı için tarayıcı izin verir)
    if (!document.body.classList.contains('oyun-tam')) { const te = document.querySelector('.te-btn'); if (te) te.click(); }
    ciz(); hudYaz(); bosPanel();
    S.kilit = true; setTimeout(secimAc, 500);
    // telefonda oyun alanı ekranın başına gelsin
    if (innerWidth < 760) { const y = $('kzOyun').getBoundingClientRect().top + scrollY - 64; scrollTo({ top: y, behavior: 'smooth' }); }
  }

  // ---------- Serbest kazı: her blokta kristal; öğrenci yanındaki ya da altındaki bloğu seçer ----------
  const DEGERLER = r => (r < 3 ? [50, 100, 150] : r < 7 ? [50, 100, 150, 200] : [100, 150, 200, 250]).map(n => K(n));
  function degerVer(c, r) { const k = c + ',' + r; if (r >= 0 && !S.kaz.has(k) && !S.deger[k]) S.deger[k] = sec(DEGERLER(r)); }
  function secimAc() {
    if ($('kzOyun').hidden || S.no >= TUR) return;
    S.hedef = null; S.soru = null; S.kilit = false;
    if (!S.kaz.size) sutAyarla();
    S.secim = S.oy.r < 0 ? [...Array(SUT).keys()].map(c => ({ c, r: 0 })) : komsular();
    ciz();
    panel.innerHTML = `<div class="kz-soru-kart kz-catal">
      <div class="kz-s-metin">Hangi bloğu kırmak istersin?</div>
      <p class="kz-catal-yol">👆 ${S.oy.r < 0 ? 'Kazmaya başlamak için çimendeki bir bloğa dokun.' : 'Yanındaki ya da altındaki parlayan bloklardan birine dokun.'}</p>
    </div>`;
  }
  dunya.addEventListener('click', e => {
    const bl = e.target.closest('.kz-blok.secilebilir'); if (!bl || !S.secim || S.kilit) return;
    const c = +bl.dataset.c, r = +bl.dataset.r;
    S.secim = null; S.hedef = { c, r }; S.kilit = true;
    if (S.oy.r < 0 && S.oy.c !== c) { // yüzeyde: önce bloğun üstüne yürü
      const oy = dunya.querySelector('.kz-oyuncu'); oy.classList.toggle('solda', c < S.oy.c); oy.style.left = c * B + 'px'; S.oy.c = c;
      setTimeout(() => { S.kilit = false; soruAc(); }, 450);
    } else { S.kilit = false; soruAc(); }
  });
  const kazildi = (c, r) => r < 0 || S.kaz.has(c + ',' + r);
  function komsular() {
    const { c, r } = S.oy, d = [];
    if (r + 1 >= 0 && !kazildi(c, r + 1)) d.push({ c, r: r + 1, yon: 'asagi' });
    if (r >= 0) { if (c > 0 && !kazildi(c - 1, r)) d.push({ c: c - 1, r, yon: 'sol' }); if (c < SUT - 1 && !kazildi(c + 1, r)) d.push({ c: c + 1, r, yon: 'sag' }); }
    return d;
  }
  function sonrakiSoru(bekle) {
    S.kilit = true;
    setTimeout(secimAc, bekle);
  }
  let B = 60;
  // Geniş ekranda bloklar aşırı büyümesin: en az ~4-5 sıra görünecek kadar sütun (7–14)
  function sutAyarla() {
    const W = sahne.clientWidth || 420, H = sahne.clientHeight || 420;
    SUT = Math.max(7, Math.min(14, Math.round(W / (H / 4.6))));
    if (S.oy.c >= SUT) S.oy.c = Math.floor(SUT / 2);
  }
  function ciz() {
    const W = sahne.clientWidth || 420, H = sahne.clientHeight || 420;
    if (!S.kaz.size) sutAyarla();
    B = W / SUT; // harita genişliği tam doldurur (kenar boşluğu yok)
    dunya.style.width = W + 'px'; dunya.style.left = '0';
    const gor = Math.ceil(H / B) + 1;
    // kamera: oyuncu üstten ~1/3'te dursun
    const kamR = Math.max(-2, S.oy.r - Math.floor(gor / 3));
    let h = '';
    for (let r = kamR; r < kamR + gor + 1; r++) for (let c = 0; c < SUT; c++) {
      const x = c * B, y = (r - kamR) * B, k = c + ',' + r, kat = KATMAN(r);
      if (kat === 'hava') { h += `<div class="kz-blok hava" style="left:${x}px;top:${y}px;width:${B}px;height:${B}px"></div>`; continue; }
      if (kazildi(c, r)) { h += `<div class="kz-blok bos" style="left:${x}px;top:${y}px;width:${B}px;height:${B}px"></div>`; continue; }
      degerVer(c, r);
      const v = S.deger[k], sec_ = S.hedef && S.hedef.c === c && S.hedef.r === r;
      const tCls = S.secim && S.secim.some(x => x.c === c && x.r === r) ? ' secilebilir' : '';
      h += `<div class="kz-blok ${kat}${tCls}${sec_ ? ' hedef' : ''}${sec_ && S.yanlis ? ' catlak' : ''}" data-c="${c}" data-r="${r}" style="left:${x}px;top:${y}px;width:${B}px;height:${B}px">${v ? degerRozet(v) : ''}</div>`;
    }
    // yeryüzü süsleri
    if (kamR <= -1) h += `<div class="kz-gunes" style="left:${W - B * 1.1}px;top:${(-2 - kamR) * B + B * .25}px;width:${B * .7}px;height:${B * .7}px"></div>`;
    // oyuncu
    h += `<div class="kz-oyuncu${S.seri >= 5 ? ' combo3' : S.seri >= 3 ? ' combo2' : ''}" id="kzOyuncu" style="left:${S.oy.c * B}px;top:${(S.oy.r - kamR) * B}px;width:${B}px;height:${B}px"><div class="kz-av">${AVS}</div><div class="kz-ayna">${elSvg(KAZMALAR[seciliNo(kayitAl())].renk)}</div></div>`;
    // katman etiketleri
    [[0, 'Çimen'], [1, 'Toprak'], [3, 'Taş'], [7, 'Koyu taş'], [10, 'Kristal mağarası']].forEach(([r, t]) => { if (r >= kamR && r < kamR + gor) h += `<span class="kz-etiket" style="top:${(r - kamR) * B + 3}px">${t}</span>`; });
    dunya.innerHTML = h;
    dunya.style.height = (gor + 1) * B + 'px';
  }
  let sonG = 0;
  new ResizeObserver(() => { const w = sahne.clientWidth + 'x' + sahne.clientHeight; if (sahne.clientWidth && w !== sonG && S.konu) { sonG = w; ciz(); } }).observe(sahne);

  function hudYaz() {
    $('kzDer').textContent = Math.max(0, S.enDerin); $('kzIlk').textContent = S.ilk; $('kzNo').textContent = S.no;
    $('kzKri').innerHTML = yaz(S.puan);
    const cb = $('kzCombo'), c_ = S.seri >= 5 ? 3 : S.seri >= 3 ? 2 : 1;
    cb.hidden = S.seri < 2; $('kzSeri').textContent = S.seri; $('kzCarpan').textContent = c_ > 1 ? '×' + c_ : 'sıradaki ×2';
    cb.className = 'kz-hud kz-combo c' + c_;
    const oy = dunya.querySelector('.kz-oyuncu'); if (oy) { oy.classList.toggle('combo2', c_ === 2); oy.classList.toggle('combo3', c_ === 3); }
  }
  function bosPanel(ek = '') {
    panel.innerHTML = `${ek}<div class="kz-bos"><div class="kz-bos-ok">🪄</div><p><b>Sıradaki blok geliyor…</b></p></div>`;
  }
  function geri(m, tur) { const g = panel.querySelector('.kz-geri'); if (g) { g.innerHTML = m; g.className = 'kz-geri ' + (tur || ''); } }

  // ---------- Soru ----------
  function soruAc() {
    const sev = SEVIYE(S.hedef.r);
    let zorla = null;
    if (S.tekrar.length && S.tekrar[0].kalan <= 0) zorla = S.tekrar.shift().tur;
    S.tekrar.forEach(t => t.kalan--);
    const tur = turSec(S.konu, sev, zorla);
    S.soru = soruUret(tur); S.yanlis = 0; S.tekrarMi = !!zorla;
    // bazı tam sayı sorularında şık yok: cevabı öğrenci yazar (tahmini caydırır)
    S.soru.yazma = S.soru.yaz && Math.random() < .4;
    ciz(); soruCiz();
  }
  const KATAD = { cim: 'çimen', toprak: 'toprak', tas: 'taş', koyu: 'koyu taş', kristal: 'kristal' };
  function soruCiz() {
    const s = S.soru;
    panel.innerHTML = `<div class="kz-soru-kart">
      ${S.tekrarMi ? '<div class="kz-tekrar">🔁 Az önce zorlandığın türden yeni bir soru</div>' : ''}
      <div class="kz-s-metin">${s.soru}</div>
      ${s.yazma ? `<div class="kz-yaz"><div class="kz-giri" id="kzGiri" aria-live="polite">&nbsp;</div>
        <div class="kz-tus">${['7', '8', '9', '4', '5', '6', '1', '2', '3', '−', '0', '⌫'].map(t => `<button data-t="${t}">${t}</button>`).join('')}</div>
        <button class="btn btn-yellow kz-tamam" id="kzTamam">🪄 Kır!</button></div>`
        : `<div class="kz-secenek">${s.secenek.map((x, i) => `<button class="kz-sec" data-i="${i}">${yaz(x)}</button>`).join('')}</div>`}
      <p class="kz-geri" aria-live="polite"></p>
    </div>`;
    if (s.yazma) {
      let v = '';
      const goster = () => { $('kzGiri').innerHTML = v || '&nbsp;'; };
      panel.querySelectorAll('.kz-tus button').forEach(b => b.addEventListener('click', () => {
        const t = b.dataset.t;
        if (t === '⌫') v = v.slice(0, -1); else if (t === '−') { v = v.startsWith('−') ? v.slice(1) : '−' + v; } else if (v.replace('−', '').length < 4) v += t;
        goster();
      }));
      S.klavye = e => {
        if (!S.soru || !S.soru.yazma || $('kzOyun').hidden) return;
        if (/^[0-9]$/.test(e.key) && v.replace('−', '').length < 4) v += e.key;
        else if (e.key === '-') v = v.startsWith('−') ? v.slice(1) : '−' + v;
        else if (e.key === 'Backspace') v = v.slice(0, -1);
        else if (e.key === 'Enter') return cevapla(v ? K(Number(v.replace('−', '-'))) : null);
        else return;
        e.preventDefault(); goster();
      };
      $('kzTamam').addEventListener('click', () => cevapla(v ? K(Number(v.replace('−', '-'))) : null));
    } else {
      S.klavye = null;
      panel.querySelectorAll('.kz-sec').forEach(b => b.addEventListener('click', () => { if (!b.disabled) cevapla(s.secenek[+b.dataset.i], b); }));
    }
  }
  document.addEventListener('keydown', e => { if (S.klavye) S.klavye(e); });

  // Değnek dokunuşu: değnek bloğa doğru sallanır, her dokunuşta "ting" sesi, blokta ışık sızan çatlak ve küçük ışıltılar
  // Her vuruşta biraz daha büyüyen çatlak (3 aşama) ve kopan küçük kırıntılar
  const CATLAK_SVG = '<svg class="kz-catlak" viewBox="0 0 40 40" aria-hidden="true">'
    + '<path class="a1" d="M21 3 L18 11 L22 16 L19 21"/>'
    + '<path class="a2" d="M19 21 L12 25 L8 32 M22 16 L29 14 L35 18 M18 11 L12 8"/>'
    + '<path class="a3" d="M19 21 L23 29 L21 37 M12 25 L4 23 M29 14 L33 6 M8 32 L4 36 M23 29 L31 31"/>'
    + '<path class="a3 kopuk" d="M30 25 L35 27 L33 32 L28 30 Z M6 10 L10 12 L8 16 L4 14 Z"/></svg>';
  function vur(n) {
    const oy = dunya.querySelector('.kz-oyuncu'), blok = S.hedef && dunya.querySelector(`.kz-blok[data-c="${S.hedef.c}"][data-r="${S.hedef.r}"]`);
    if (!oy) return;
    const yon = S.hedef.r > S.oy.r ? 'asagi' : S.hedef.c < S.oy.c ? 'sol' : 'sag';
    oy.classList.toggle('solda', yon === 'sol');
    oy.classList.remove('vur', 'sol', 'sag', 'asagi'); void oy.offsetWidth;
    oy.classList.add('vur', yon); oy.style.setProperty('--vur', n);
    if (blok && !blok.querySelector('.kz-catlak')) blok.insertAdjacentHTML('beforeend', CATLAK_SVG);
    for (let i = 0; i < n; i++) setTimeout(() => {
      ses('degnek');
      if (!blok) return;
      isin(oy, blok);
      setTimeout(() => isilti(blok, 3, false), 220);
      blok.dataset.kirik = Math.min(3, (+blok.dataset.kirik || 0) + 1);
      blok.classList.remove('titre'); void blok.offsetWidth; blok.classList.add('titre');
    }, 150 + i * 330);
    setTimeout(() => oy.classList.remove('vur'), n * 330 + 150);
  }
  // Işıltı: bloğun içinden saçılan küçük yıldızlar. buyuk=true → blok tamamen parıltıya dönüşür
  const ISIK_RENK = ['#FFD453', '#FFFFFF', '#FF8DC0', '#B197FC', '#8FDDC6'];
  function isilti(blok, n, buyuk) {
    if (!blok) return;
    const x = parseFloat(blok.style.left) + B / 2, y = parseFloat(blok.style.top) + B / 2;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('span'); p.className = 'kz-isik' + (buyuk ? ' buyuk' : '');
      const a = Math.random() * Math.PI * 2, d = B * (buyuk ? 0.55 + Math.random() * 0.75 : 0.3 + Math.random() * 0.35), s = B * (buyuk ? 0.16 + Math.random() * 0.14 : 0.1 + Math.random() * 0.08);
      p.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${ISIK_RENK[i % ISIK_RENK.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - B * (buyuk ? .35 : .15)}px;--r:${Math.random() * 360}deg`;
      dunya.appendChild(p); setTimeout(() => p.remove(), 950);
    }
  }
  // Değnek ucundan bloğa süzülen küçük ışık yıldızları
  function isin(oy, blok) {
    const x0 = parseFloat(oy.style.left) + B * (oy.classList.contains('solda') ? -.1 : 1.1), y0 = parseFloat(oy.style.top) + B * .25;
    const x1 = parseFloat(blok.style.left) + B / 2, y1 = parseFloat(blok.style.top) + B / 2;
    for (let i = 0; i < 3; i++) {
      const p = document.createElement('span'); p.className = 'kz-isik kz-isin';
      const s = B * .16;
      p.style.cssText = `left:${x0}px;top:${y0}px;width:${s}px;height:${s}px;background:${ISIK_RENK[i]};--dx:${x1 - x0}px;--dy:${y1 - y0}px;animation-delay:${i * 60}ms`;
      dunya.appendChild(p); setTimeout(() => p.remove(), 700);
    }
  }
  function parcala(blok) {
    if (!blok) return;
    blok.classList.add('parliyor');
    isilti(blok, 16, true);
  }

  const OVGU = ['Harika! 🎉', 'Süpersin! 🌟', 'Tam isabet! 🎯', 'Mükemmel! 💜', 'Bravo! 🪄'];
  function cevapla(x, btn) {
    if (S.kilit || !S.soru) return;
    const s = S.soru;
    if (!x) { geri('Önce cevabını yaz.', 'dikkat'); return; }
    if (!esit(x, s.c)) {
      S.yanlis++; vur(1); setTimeout(() => ses('yanlis'), 180); S.seri = 0; hudYaz();
      if (btn) { btn.classList.add('hata'); btn.disabled = true; }
      const blok = dunya.querySelector(`.kz-blok[data-c="${S.hedef.c}"][data-r="${S.hedef.r}"]`); if (blok) { blok.classList.add('catlak'); }
      if (!S.tekrar.some(t => t.tur === s.tur)) S.tekrar.push({ tur: s.tur, kalan: 2 });
      geri(`🤔 Bir daha düşün! <span class="kz-ipucu">💡 ${s.ipucu}</span>`, 'dikkat');
      // ikinci yanlışta şıklar karışsın (tahmini caydırır)
      if (S.yanlis === 2 && !s.yazma) {
        s.secenek = karistir(s.secenek);
        const kalan = [...panel.querySelectorAll('.kz-sec')].map(b => b.disabled);
        panel.querySelector('.kz-secenek').innerHTML = s.secenek.map((y, i) => `<button class="kz-sec" data-i="${i}">${yaz(y)}</button>`).join('');
        panel.querySelectorAll('.kz-sec').forEach(b => b.addEventListener('click', () => { if (!b.disabled) cevapla(s.secenek[+b.dataset.i], b); }));
        void kalan;
      }
      return;
    }
    // doğru
    S.kilit = true; S.klavye = null;
    if (btn) btn.classList.add('dogru');
    const ilk = S.yanlis === 0, k = S.hedef.c + ',' + S.hedef.r, v = S.deger[k], kr = v && v.p > 0 && ilk;
    let ek = '';
    if (ilk) { S.ilk++; S.seri++; }
    const carpan = ilk ? (S.seri >= 5 ? 3 : S.seri >= 3 ? 2 : 1) : 1;
    if (v && v.p > 0) { if (ilk) { const kz_ = carp(v, K(carpan)); S.puan = top(S.puan, kz_); ek = carpan > 1 ? ` +${yaz(kz_)} kristal! <span class="kz-combo-yazi">🔥 ${S.seri} seri: ×${carpan}</span>` : ` +${yaz(v)} kristal!`; } else ek = ' Kristal ilk denemede çıkar; bu kez kaçtı.'; }
    else if (v) { S.puan = top(S.puan, v); ek = ` Kara taş: ${yaz(v)} kristal.`; }
    geri(`${sec(OVGU)}${ek}`, 'iyi');
    const blok = dunya.querySelector(`.kz-blok[data-c="${S.hedef.c}"][data-r="${S.hedef.r}"]`);
    vur(3);
    setTimeout(() => {
      ses('buyu'); parcala(blok);
      if (blok) { blok.classList.add('kiriliyor'); if (ilk && kr) blok.classList.add('kristalli'); }
      setTimeout(() => ses(ilk && kr ? 'parilti' : 'dogru'), 250);
    }, 1050);
    // kazma geliştirme: üst üste 4 ilk deneme doğrusu
    const kay = kayitAl();
    let yeniKazma = null;
    // her turda en fazla bir yeni kazma: üst üste 5 soruyu ilk denemede bilmek gerekir
    if (!S.kazmaVerildi && S.seri >= 5) {
      const sah = sahipler(kay), siradaki = [...Array(SERI_DEGNEK + 1).keys()].find(i => !sah.includes(i));
      if (siradaki !== undefined) { sah.push(siradaki); kay.sahip = sah; kay.kazma = Math.max(kay.kazma || 0, siradaki); kay.secili = siradaki; kayitYaz(kay); yeniKazma = KAZMALAR[siradaki]; S.kazmaVerildi = true; }
    }
    setTimeout(() => {
      S.kaz.add(k); delete S.deger[k];
      S.oy = { c: S.hedef.c, r: S.hedef.r }; S.enDerin = Math.max(S.enDerin, S.oy.r + 1);
      S.no++; S.soru = null; S.hedef = null; S.kilit = false;
      hudYaz(); ciz();
      if (S.no >= TUR) return setTimeout(bitir, 400);
      bosPanel(`<p class="kz-geri iyi">${ilk ? '✔ ' : ''}${sec(OVGU)}${ek}</p>${yeniKazma ? `<div class="kz-yeni-kazma">${kazmaSvg(yeniKazma.renk, 40)}<b>Yeni asa: ${yeniKazma.ad}!</b><small>Üst üste 5 soruyu ilk denemede bildin.</small></div>` : ''}`);
      if (yeniKazma) ses('tebrik');
      sonrakiSoru(yeniKazma ? 2400 : 900);
    }, 1750);
  }

  function bitir() {
    const y = S.ilk >= TUR - 1 ? 3 : S.ilk >= TUR - 4 ? 2 : 1;
    const kazanc = Math.max(0, Math.floor(S.puan.p / S.puan.q));
    const kay = kayitAl(); kay.enDerin = Math.max(kay.enDerin || 0, S.enDerin); kay.kristal = (kay.kristal || 0) + kazanc; kay.sahip = sahipler(kay); kayitYaz(kay);
    const sah = kay.sahip, kz = KAZMALAR[seciliNo(kay)], ucuz = KAZMALAR.map((z, i) => i).filter(i => !sah.includes(i)).sort((a, b) => FIYAT[a] - FIYAT[b])[0];
    ses('tebrik'); try { confetti(); } catch (e) {}
    $('kzOyun').hidden = true; const son = $('kzSon'); son.hidden = false;
    son.innerHTML = `<div class="g-result kz-son-kart">
      <div class="g-stars" aria-label="${y} yıldız">${[1, 2, 3].map(n => `<span class="${n <= y ? 'on' : ''}">★</span>`).join('')}</div>
      <h2>Bugün ${S.enDerin}. kata indin! 🎉</h2>
      <p class="g-score">İlk denemede doğru: <b>${S.ilk}</b> <span>/ ${TUR}</span></p>
      <div class="kz-toplanan"><span>${kristalSvg(KRISTAL.lila.renk, 30)} Toplam kristal: ${yaz(S.puan)}</span></div>
      <div class="kz-kumbara son"><span>🐷 Kumbarana <b>+${binlik(kazanc)}</b> kristal eklendi · Toplam: <b>💎 ${binlik(kay.kristal)}</b></span></div>
      <div class="kz-kazmalar">${KAZMALAR.map((k, i) => `<div class="kz-km${sah.includes(i) ? ' acik' : ''}">${kazmaSvg(sah.includes(i) ? k.renk : KILITLI, 40)}<small>${sah.includes(i) ? k.ad : '💎 ' + binlik(FIYAT[i])}</small></div>`).join('')}</div>
      <p class="kz-son-not">Asan: <b>${kz.ad}</b>.${ucuz !== undefined ? (kay.kristal >= FIYAT[ucuz] ? ` <b>${KAZMALAR[ucuz].ad}</b> için yeterli kristalin var, dükkâna uğra! 🛍️` : ` <b>${KAZMALAR[ucuz].ad}</b> için <b>${binlik(FIYAT[ucuz] - kay.kristal)}</b> kristal daha biriktir!`) : ' Bütün asalara sahipsin! 💜'}${kay.enDerin ? ` · Rekorun: <b>${kay.enDerin}. kat</b>` : ''}</p>
      <div class="btns g-result-btns"><button class="btn btn-yellow" id="kzYeniden">↻ Yeniden kaz</button><button class="btn btn-mint" id="kzDukkan2">🛍️ Dükkân</button><button class="btn btn-lilac" id="kzKonu">🎲 Konu değiştir</button></div>
    </div>`;
    $('kzYeniden').addEventListener('click', () => basla(S.konu));
    $('kzKonu').addEventListener('click', girisGoster);
    $('kzDukkan2').addEventListener('click', () => dukkan());
  }

  if (/[?&]test\b/.test(location.search)) window.__kz = { S, TURLER, soruUret, esit, yaz, hesaptanYukle, kayitAl, kayitYaz };
  const q = new URLSearchParams(location.search).get('konu');
  girisGoster(); hesaptanYukle();
  if (q && KONULAR[q]) basla(q);
})();
