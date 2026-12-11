/* Kareler Yarışması: 1'den 25'e kadar sayıların kareleri (tam kare sayılar) ve karekökleri. yarışma motoruyla (bilgi-sovu.js).
   Sorular her yarışmada rastgele; en sık hata olan "13² = 26" (sayıyı 2 ile çarpmak) şıklarda bilerek yer alır. */
(function () {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sec = a => a[Math.floor(Math.random() * a.length)];
  const kare = n => n * n;
  const fmt = n => n.toLocaleString('tr-TR');
  const ust = n => `${n}<sup>2</sup>`;
  const kok = n => `√${fmt(n)}`;
  // Doğru cevap + yanlışlardan benzersiz 4 şık
  const soru = (q, dogru, yanlislar, a, gorsel = '') => {
    const t = [...new Set(yanlislar.map(String).filter(x => x !== String(dogru)))];
    const o = shuffle([String(dogru), ...shuffle(t).slice(0, 3)]);
    return { q, gorsel, o, d: o.indexOf(String(dogru)), a };
  };
  // Bir turda aynı sayı iki kez sorulmasın
  const kullanilan = new Set();
  const sayiSec = (a, b) => { for (let i = 0; i < 40; i++) { const n = R(a, b); if (!kullanilan.has(n)) { kullanilan.add(n); return n; } } return R(a, b); };
  // Rakamları yer değiştirmiş sayı (169 → 196 gibi), olmazsa komşu
  const takla = n => { const s = String(n); if (s.length < 2) return n + 10; const t = s.slice(0, -2) + s.slice(-1) + s.slice(-2, -1); return t === s || t.startsWith('0') ? n + 10 : Number(t); };

  // 1) n² kaçtır?
  function kareAl(a, b) {
    const n = sayiSec(a, b);
    const yanlis = [2 * n, kare(n - 1), kare(n + 1), takla(kare(n)), kare(n) + 10, kare(n) - 10].filter(x => x > 0);
    return soru(`<span class="kr-buyuk">${ust(n)} = ?</span>`, fmt(kare(n)), yanlis.map(fmt),
      `${ust(n)} = ${n} × ${n} = ${fmt(kare(n))}. Dikkat: kare almak 2 ile çarpmak değildir (${n} × 2 = ${2 * n}).`);
  }
  // 2) Hangi sayının karesi …?
  function hangiSayi(a, b) {
    const n = sayiSec(a, b);
    return soru(`Karesi <b>${fmt(kare(n))}</b> olan pozitif tam sayı kaçtır?`, n, [n - 1, n + 1, n + 2, Math.round(kare(n) / 2), n * 10].filter(x => x > 0),
      `${n} × ${n} = ${fmt(kare(n))} olduğu için aradığımız sayı ${n}.`);
  }
  // 3) Karekök
  function karekok(a, b) {
    const n = sayiSec(a, b);
    return soru(`<span class="kr-buyuk">${kok(kare(n))} = ?</span>`, n, [n - 1, n + 1, Math.round(kare(n) / 2), n + 10].filter(x => x > 0),
      `Karekök, "hangi sayının karesi?" sorusudur: ${n}<sup>2</sup> = ${fmt(kare(n))} → ${kok(kare(n))} = ${n}.`);
  }
  // 4) Görsel: n × n karoluk kare
  function karoSay() {
    const n = sayiSec(4, 11), boy = 200 / n;
    let s = '';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s += `<rect x="${80 + j * boy}" y="${i * boy}" width="${boy - 1.5}" height="${boy - 1.5}" rx="2" fill="${(i + j) % 2 ? '#9EE6C9' : '#C9F0DF'}"/>`;
    s += `<text x="70" y="100" text-anchor="end" class="kr-et">${n}</text><text x="180" y="218" text-anchor="middle" class="kr-et">${n}</text>`;
    const g = `<svg viewBox="0 0 360 225" class="sv-svg" role="img" aria-label="${n} sıra ${n} sütun karo">${s}</svg>`;
    return soru('Bu kare bahçede kaç karo var?', fmt(kare(n)), [4 * n, 2 * n, kare(n) - n, kare(n) + n].map(fmt),
      `Her sırada ${n} karo, ${n} sıra var: ${n} × ${n} = ${fmt(kare(n))}. Karoları tek tek saymana gerek yok!`, g);
  }
  // 5) Kare alan → kenar
  function alanKenar(a, b) {
    const n = sayiSec(a, b);
    return soru(`Alanı <b>${fmt(kare(n))} m²</b> olan kare biçimindeki bir bahçenin bir kenarı kaç metredir?`, `${n} m`, [`${n - 1} m`, `${n + 1} m`, `${Math.round(kare(n) / 4)} m`, `${Math.round(kare(n) / 2)} m`],
      `Karenin alanı = kenar × kenar. ${n} × ${n} = ${fmt(kare(n))} olduğundan kenar ${n} m.`);
  }
  // 6) Hangisi tam karedir?
  function tamKareHangisi() {
    const n = sayiSec(6, 25), k = kare(n);
    const yakinlar = [k + 1, k - 1, k + 2, k + n, k - n + 1, k + 10, 2 * k].filter(x => Math.sqrt(x) % 1 !== 0);
    return soru('Hangisi bir <b>tam kare</b> sayıdır?', fmt(k), shuffle(yakinlar).map(fmt),
      `${fmt(k)} = ${n} × ${n}, yani ${ust(n)}. Tam kare sayı, bir tam sayının karesi olan sayıdır.`);
  }
  // 7) Karekök hangi iki tam sayı arasında?
  function arasinda() {
    const n = sayiSec(5, 24), x = R(kare(n) + 1, kare(n + 1) - 1);
    const s = (a, b) => `${a} ile ${b}`;
    return soru(`<b>${kok(x)}</b> hangi iki ardışık tam sayı arasındadır?`, s(n, n + 1), [s(n - 1, n), s(n + 1, n + 2), s(n - 2, n - 1), s(Math.floor(x / 20), Math.floor(x / 20) + 1)],
      `${ust(n)} = ${fmt(kare(n))} < ${fmt(x)} < ${fmt(kare(n + 1))} = ${ust(n + 1)} olduğu için ${n} < ${kok(x)} < ${n + 1}.`);
  }
  // 8) Birler basamağı: tam kareler 2, 3, 7, 8 ile bitmez
  function birlerBasamagi() {
    const olamaz = sec([2, 3, 7, 8]), olabilir = shuffle([0, 1, 4, 5, 6, 9]).slice(0, 3);
    return soru('Bir tam kare sayının birler basamağı hangisi <b>olamaz</b>?', olamaz, olabilir,
      `0'dan 9'a rakamların karelerinin son rakamlarına bak: 0, 1, 4, 9, 6, 5, 6, 9, 4, 1. Bir tam kare asla 2, 3, 7 ya da 8 ile bitmez.`);
  }
  // 9) Örüntü: 1, 4, 9, 16, … n. terim
  function oruntu() {
    const n = sayiSec(12, 25);
    return soru(`1, 4, 9, 16, 25, … örüntüsünün <b>${n}. terimi</b> kaçtır?`, fmt(kare(n)), [2 * n, kare(n - 1), kare(n + 1), n * 5].map(fmt),
      `Örüntünün n. terimi n<sup>2</sup>: ${n}. terim ${ust(n)} = ${fmt(kare(n))}.`);
  }
  // 10) İki kare arasındaki fark (ardışık kareler: 2n+1 artar)
  function ardisikFark() {
    const n = sayiSec(10, 24);
    return soru(`${ust(n + 1)} − ${ust(n)} = ?`, 2 * n + 1, [1, 2, 2 * n, 2 * n + 2, n + 1],
      `${fmt(kare(n + 1))} − ${fmt(kare(n))} = ${2 * n + 1}. Ardışık iki karenin farkı, iki sayının toplamına eşittir: ${n} + ${n + 1} = ${2 * n + 1}.`);
  }

  const TABLO = `<details class="kr-tablo"><summary>📋 Önce kareler tablosuna göz at</summary>
      <div class="kr-izgara">${Array.from({ length: 25 }, (_, i) => `<span><small>${ust(i + 1)}</small><b>${fmt(kare(i + 1))}</b></span>`).join('')}</div>
      <p class="kr-ipucu">💡 <b>5 ile bitenler için kısayol:</b> onlar basamağını bir fazlasıyla çarp, sonuna 25 yaz. 15<sup>2</sup>: 1 × 2 = 2 → <b>225</b> · 25<sup>2</sup>: 2 × 3 = 6 → <b>625</b></p>
    </details>`;

  bilgiSovu({
    key: 'kareler-1-25',
    ikon: '🟩',
    baslik: 'Tam Kare Sayılar ve Karekökler',
    aciklama: '1<sup>2</sup>’den 25<sup>2</sup>’ye kadar tam kare sayıları ve kareköklerini ne kadar hızlı hatırlıyorsun? Kareler şampiyonu ol!',
    unvan: 'Kareler şampiyonu!',
    ada: { href: 'oyun-adasi.html?ada=sayilar', ad: '🏝️ Sayılar Adası' },
    adet: 5,
    turlar: [
      { ad: 'Isınma Turu', ikon: '🌱', sure: 20, carpan: 1, not: '1’den 12’ye kadar kareler. Her soru için 20 saniye.' },
      { ad: 'Hız Turu', ikon: '⚡', sure: 10, carpan: 1.5, not: '13’ten 25’e! Süre 10 saniye ama puanlar ×1,5. Ezberin konuşsun!' },
      { ad: 'Büyük Final', ikon: '👑', sure: 25, carpan: 2, not: 'Karekökler, tahmin ve örüntüler. Puanlar ×2!' },
    ],
    girisEk: TABLO,
    tur(i) {
      if (i === 0) kullanilan.clear();
      if (i === 0) return shuffle([kareAl(1, 12), kareAl(2, 12), hangiSayi(2, 12), karoSay(), sec([() => alanKenar(3, 12), () => karekok(2, 12)])()]);
      if (i === 1) return shuffle([kareAl(13, 25), kareAl(13, 25), kareAl(13, 25), hangiSayi(13, 25), sec([() => karekok(13, 25), () => alanKenar(13, 25)])()]);
      return shuffle([karekok(11, 25), tamKareHangisi(), arasinda(), sec([birlerBasamagi, oruntu, ardisikFark])(), sec([() => kareAl(14, 25), () => hangiSayi(14, 25), ardisikFark])()]);
    },
  });
})();
