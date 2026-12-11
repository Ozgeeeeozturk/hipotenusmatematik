/* ================= Günün Matematiği =================
   Hazır havuzdan her gün bir kart: kısa bir merak/bilgi, bir rakam ve iki zorlukta soru (5-6. / 7-8. sınıf).
   Kart sırası BASLANGIC tarihinden itibaren gün gün ilerler; havuz bitince başa döner.
   Yeni kart eklemek için HAVUZ dizisinin sonuna aynı biçimde bir nesne eklemek yeterli. */
(function () {
  const BASLANGIC = new Date(2026, 11, 11); // 11 Aralık 2026 = 1. kart
  const HAVUZ = [
    { id: 'kopru', kat: '📍 Türkiye', emo: '🌉', baslik: 'Dünyanın en uzun asma köprü açıklığı: 2023 metre',
      metin: '1915 Çanakkale Köprüsü’nün iki kulesi arasındaki açıklık tam 2023 metredir; bu sayı Cumhuriyet’in 100. yılını simgeler. Kulelerin yüksekliği ise 318 metredir; 18 Mart 1915’i hatırlatır.',
      rakam: ['2023 m', 'iki kule arasındaki açıklık'], oyun: ['basamak-degeri.html', 'Basamak Değeri'],
      s: { k: ['2023 sayısındaki iki tane 2 rakamının basamak değerleri toplamı kaçtır?', ['4', '22', '2002', '2020'], 3, 'Soldaki 2’nin basamak değeri 2000, sağdaki 2’nin 20’dir: 2000 + 20 = 2020.'],
           b: ['2023 sayısının asal çarpanları hangileridir?', ['3 ve 7', '7 ve 17', '7 ve 11', '17 ve 19'], 1, '2023 = 7 × 289 = 7 × 17 × 17. Asal çarpanları 7 ve 17’dir.'] } },
    { id: 'petek', kat: '🐝 Doğa', emo: '🍯', baslik: 'Arılar neden altıgen yapar?',
      metin: 'Bal peteğinin gözleri düzgün altıgendir. Altıgenler aralarında boşluk bırakmadan yan yana dizilir ve aynı alanı en az duvar malzemesiyle çevirir. Bu, 1999’da matematikçi Thomas Hales tarafından kanıtlandı.',
      rakam: ['6 kenar', 'boşluksuz döşenen en verimli şekil'], oyun: ['geometri-sovu.html', 'Geometri Şovu'],
      s: { k: ['Bir petek gözü, kenarı 3 mm olan düzgün altıgendir. Bu gözün çevresi kaç mm’dir?', ['9', '12', '18', '24'], 2, 'Düzgün altıgenin 6 eş kenarı var: 6 × 3 = 18 mm.'],
           b: ['Düzgün altıgenin bir iç açısı kaç derecedir?', ['60°', '108°', '120°', '135°'], 2, 'İç açılar toplamı (6 − 2) × 180° = 720°. Bir iç açı 720° : 6 = 120°.'] } },
    { id: 'saha', kat: '⚽ Spor', emo: '🏟️', baslik: 'Bir futbol sahası ne kadar büyük?',
      metin: 'Uluslararası maçlarda önerilen saha ölçüsü 105 metre uzunluk ve 68 metre genişliktir. Oyuncular bir maçta bu sahada ortalama 10 kilometreden fazla koşar.',
      rakam: ['105 × 68 m', 'önerilen saha ölçüsü'], oyun: ['alan-atolyesi.html', 'Alan Atölyesi'],
      s: { k: ['105 m × 68 m olan sahanın çevresinde bir tur koşan oyuncu kaç metre koşar?', ['173', '273', '346', '446'], 2, 'Çevre = 2 × (105 + 68) = 2 × 173 = 346 m.'],
           b: ['Sahanın alanı kaç dönümdür? (1 dönüm = 1000 m²)', ['0,714', '7,14', '71,4', '714'], 1, 'Alan = 105 × 68 = 7140 m². 7140 : 1000 = 7,14 dönüm.'] } },
    { id: 'everest', kat: '🌍 Dünya', emo: '🏔️', baslik: 'En yüksek zirveden en derin çukura',
      metin: 'Everest’in deniz seviyesinden yüksekliği yaklaşık 8849 metredir. Pasifik Okyanusu’ndaki Mariana Çukuru’nun en derin noktası ise deniz seviyesinin yaklaşık 10 935 metre altındadır.',
      rakam: ['+8849 m / −10 935 m', 'zirve ve çukur'], oyun: ['termometre.html', 'Termometre'],
      s: { k: ['8849 sayısı en yakın yüzlüğe yuvarlanırsa kaç olur?', ['8800', '8850', '8900', '9000'], 0, 'Onlar basamağı 4 (5’ten küçük) olduğu için yüzler aynı kalır: 8800.'],
           b: ['Everest zirvesi (+8849 m) ile Mariana Çukuru’nun dibi (−10 935 m) arasındaki yükseklik farkı kaç metredir?', ['2086', '10 935', '18 784', '19 784'], 3, '8849 − (−10 935) = 8849 + 10 935 = 19 784 m.'] } },
    { id: 'gunes', kat: '🚀 Uzay', emo: '☀️', baslik: 'Güneş ışığı bize kaç saniyede ulaşır?',
      metin: 'Işık saniyede yaklaşık 300 000 km yol alır. Güneş’ten çıkan ışık Dünya’ya yaklaşık 500 saniyede ulaşır. Yani gördüğümüz Güneş, birkaç dakika önceki Güneş’tir!',
      rakam: ['≈ 500 sn', 'Güneş’ten Dünya’ya ışık'], oyun: ['us-kulesi.html', 'Üs Kulesi'],
      s: { k: ['500 saniye kaç dakika kaç saniyedir?', ['5 dk', '8 dk 20 sn', '8 dk 50 sn', '50 dk'], 1, '500 = 8 × 60 + 20 → 8 dakika 20 saniye.'],
           b: ['Işık 500 saniyede saniyede 300 000 km hızla gittiğine göre Güneş–Dünya uzaklığı yaklaşık kaç km’dir?', ['1,5 × 10⁶', '1,5 × 10⁷', '1,5 × 10⁸', '1,5 × 10⁹'], 2, '300 000 × 500 = 150 000 000 = 1,5 × 10⁸ km.'] } },
    { id: 'satranc', kat: '🏛️ Efsane', emo: '♟️', baslik: 'Satranç tahtası ve buğday taneleri',
      metin: 'Bir efsaneye göre satrancı icat eden kişi ödül olarak şunu ister: ilk kareye 1 buğday, ikinciye 2, üçüncüye 4… Her karede bir öncekinin iki katı. Kral kabul eder ama ödül dünyadaki tüm buğdaydan fazla çıkar!',
      rakam: ['64 kare', 'her karede 2 katı'], oyun: ['us-kulesi.html', 'Üs Kulesi'],
      s: { k: ['İlk 5 karedeki buğday tanelerinin toplamı kaçtır?', ['16', '25', '31', '32'], 2, '1 + 2 + 4 + 8 + 16 = 31.'],
           b: ['64. karede kaç buğday tanesi vardır?', ['2⁶⁴', '2⁶³', '64²', '2 × 64'], 1, '1. karede 2⁰, 2. karede 2¹… n. karede 2ⁿ⁻¹ → 64. karede 2⁶³.'] } },
    { id: 'aycicegi', kat: '🌻 Doğa', emo: '🌻', baslik: 'Ayçiçeğindeki gizli sayılar',
      metin: 'Ayçiçeğinin tohumları iç içe spiraller oluşturur. Spiral sayıları çoğunlukla 34 ve 55 ya da 55 ve 89 gibi Fibonacci sayılarıdır: 1, 1, 2, 3, 5, 8, 13, 21… Her sayı kendinden önceki iki sayının toplamıdır.',
      rakam: ['34 · 55 · 89', 'ayçiçeği spiralleri'], oyun: ['oyunlar.html', 'Oyunlar'],
      s: { k: ['1, 1, 2, 3, 5, 8, 13, 21, 34, … örüntüsünde sıradaki sayı kaçtır?', ['42', '48', '55', '68'], 2, 'Son iki sayının toplamı: 21 + 34 = 55.'],
           b: ['55 : 34 bölümü yaklaşık kaçtır?', ['1,26', '1,38', '1,62', '2,05'], 2, '55 : 34 ≈ 1,617… Ardışık Fibonacci sayılarının oranı “altın oran”a (≈ 1,618) yaklaşır.'] } },
    { id: 'kar', kat: '❄️ Doğa', emo: '❄️', baslik: 'Her kar tanesi altı kollu',
      metin: 'İki kar tanesi neredeyse hiç aynı değildir ama hepsi altı kolludur. Bunun nedeni su moleküllerinin buz kristalinde altıgen bir düzende dizilmesidir.',
      rakam: ['6 kol', 'altıgen simetri'], oyun: ['donusum.html', 'Dönüşüm'],
      s: { k: ['Düzgün altı kollu bir kar tanesinin kaç simetri ekseni vardır?', ['2', '3', '6', '12'], 2, 'Her kolun ortasından ve iki kolun arasından geçen eksenler: toplam 6.'],
           b: ['Altı kollu kar tanesi kendi merkezi etrafında en az kaç derece döndürülürse ilk görünümüne gelir?', ['30°', '45°', '60°', '90°'], 2, '360° : 6 = 60°.'] } },
    { id: 'havuz', kat: '🏊 Spor', emo: '🏊', baslik: 'Olimpik yüzme havuzu',
      metin: 'Olimpiyat yüzme havuzu 50 metre uzunluğunda ve 25 metre genişliğindedir. Kurallara göre derinliği en az 2 metre olmalıdır.',
      rakam: ['50 × 25 m', 'olimpik havuz'], oyun: ['prizmalar.html', 'Prizmalar'],
      s: { k: ['Havuzun su yüzeyinin alanı kaç m²’dir?', ['75', '150', '1250', '2500'], 2, '50 × 25 = 1250 m².'],
           b: ['Derinliği 2 m olan havuz tamamen doluysa içinde kaç litre su vardır? (1 m³ = 1000 L)', ['2500', '25 000', '250 000', '2 500 000'], 3, 'Hacim = 50 × 25 × 2 = 2500 m³ = 2 500 000 L.'] } },
    { id: 'artik', kat: '📅 Takvim', emo: '📅', baslik: 'Şubat neden bazen 29 çeker?',
      metin: 'Dünya Güneş’in etrafında bir turu yaklaşık 365 gün 6 saatte tamamlar. Artan saatler 4 yılda bir güne tamamlanır ve Şubat 29 gün olur. Ama 100’e bölünüp 400’e bölünmeyen yıllar artık yıl sayılmaz!',
      rakam: ['366 gün', 'artık yıl'], oyun: ['oyunlar.html', 'Oyunlar'],
      s: { k: ['365 gün 6 saat, 4 yılda toplam kaç saat fazlalık eder?', ['6', '12', '24', '36'], 2, '4 × 6 = 24 saat = 1 gün. Bu gün Şubat’a eklenir.'],
           b: ['Aşağıdaki yıllardan hangisi artık yıl <u>değildir</u>?', ['2000', '2024', '2028', '2100'], 3, '2100, 100’e bölünür ama 400’e bölünmez → artık yıl değildir. 2000 ise 400’e bölündüğü için artık yıldır.'] } },
    { id: 'pota', kat: '🏀 Spor', emo: '🏀', baslik: 'Basketbol potası kaç metrede?',
      metin: 'Basketbolda pota çemberi yerden 3,05 metre yüksekliktedir. FIBA kurallarında üç sayı çizgisi, potanın yerdeki izdüşümüne 6,75 metre uzaklıktadır.',
      rakam: ['3,05 m', 'pota yüksekliği'], oyun: ['ondalik-market.html', 'Ondalık Market'],
      s: { k: ['3,05 metre kaç santimetredir?', ['30,5', '305', '350', '3050'], 1, '1 m = 100 cm → 3,05 × 100 = 305 cm.'],
           b: ['Üç sayı çizgisi, yarıçapı 6,75 m olan bir yarım çember gibi düşünülürse uzunluğu yaklaşık kaç metredir? (π ≈ 3)', ['13,5', '20,25', '27', '40,5'], 1, 'Yarım çember = π × r ≈ 3 × 6,75 = 20,25 m.'] } },
    { id: 'pi', kat: '🍕 Gündelik', emo: '🍕', baslik: 'Pizza ve π sayısı',
      metin: 'Her çemberin çevresi çapının yaklaşık 3,14 katıdır. Bu sabit sayıya π (pi) denir. 14 Mart (3/14) dünyada “Pi Günü” olarak kutlanır.',
      rakam: ['π ≈ 3,14', 'çevre ÷ çap'], oyun: ['pergel.html', 'Pergel'],
      s: { k: ['Çapı 10 cm olan bir pizzanın çevresi yaklaşık kaç cm’dir? (π ≈ 3,14)', ['13,14', '20', '31,4', '314'], 2, 'Çevre = π × çap ≈ 3,14 × 10 = 31,4 cm.'],
           b: ['Yarıçapı 10 cm olan pizzanın alanı yaklaşık kaç cm²’dir? (π ≈ 3,14)', ['31,4', '62,8', '314', '628'], 2, 'Alan = π × r² ≈ 3,14 × 100 = 314 cm².'] } },
    { id: 'ekvator', kat: '🌍 Dünya', emo: '🌐', baslik: 'Dünyanın belini ölçmek',
      metin: 'Dünya’nın ekvator çevresi yaklaşık 40 075 km’dir. Yürüyerek dolaşmak mümkün olsaydı, günde 40 km yürüyen biri bu yolu yaklaşık 1000 günde bitirirdi.',
      rakam: ['≈ 40 075 km', 'ekvator çevresi'], oyun: ['basamak-degeri.html', 'Basamak Değeri'],
      s: { k: ['40 075 sayısı en yakın bine yuvarlanırsa kaç olur?', ['40 000', '40 100', '41 000', '50 000'], 0, 'Yüzler basamağı 0 (5’ten küçük) → 40 000.'],
           b: ['Saatte 800 km hızla giden bir uçak 40 000 km’yi durmadan kaç saatte uçar?', ['5', '50', '500', '5000'], 1, '40 000 : 800 = 50 saat.'] } },
    { id: 'bayrak', kat: '📍 Türkiye', emo: '🚩', baslik: 'Bayrağımızın oranı',
      metin: 'Türk Bayrağı Kanunu’na göre bayrağın boyu, eninin 1,5 katıdır. Yani en ile boy arasındaki oran 2’ye 3’tür. Bayrak hangi büyüklükte yapılırsa yapılsın bu oran korunur.',
      rakam: ['2 : 3', 'en : boy'], oyun: ['limonata-orani.html', 'Limonata Oranı'],
      s: { k: ['Eni 2 metre olan bir Türk bayrağının boyu kaç metredir?', ['2', '2,5', '3', '4'], 2, 'Boy = 1,5 × en = 1,5 × 2 = 3 m.'],
           b: ['Boyu 4,5 m olan bir Türk bayrağının eni kaç metredir?', ['1,5', '2,25', '3', '6,75'], 2, 'En : boy = 2 : 3 → en = 4,5 × 2 : 3 = 3 m.'] } },
    { id: 'saat', kat: '⏰ Gündelik', emo: '⏰', baslik: 'Akrep ile yelkovan günde kaç kez buluşur?',
      metin: 'Akrep ile yelkovan bir günde (24 saatte) tam 22 kez üst üste gelir. 24 değil, çünkü akrep de yerinde durmaz; yelkovan onu her seferinde biraz geç yakalar.',
      rakam: ['22 kez', 'günde buluşma'], oyun: ['saat-aci.html', 'Saat ve Açı'],
      s: { k: ['Saat tam 3:00’te akrep ile yelkovan arasındaki küçük açı kaç derecedir?', ['30°', '60°', '90°', '180°'], 2, 'Her saat aralığı 360° : 12 = 30°. 3 aralık → 90°.'],
           b: ['Akrep 1 dakikada kaç derece döner?', ['0,5°', '1°', '6°', '30°'], 0, 'Akrep 60 dakikada 30° döner → 30° : 60 = 0,5°.'] } },
  ];

  const GUN = 864e5, bugun = new Date(); bugun.setHours(0, 0, 0, 0);
  const gunNo = Math.max(0, Math.round((bugun - BASLANGIC) / GUN));
  const kartOf = n => HAVUZ[((n % HAVUZ.length) + HAVUZ.length) % HAVUZ.length];
  const tarihOf = n => new Date(BASLANGIC.getTime() + n * GUN);
  const fmt = d => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
  // Ana sayfadaki kısa kart: yalnızca bugünün başlığını gösterir
  const ozet = document.getElementById('gmOzet');
  if (ozet) {
    const k = kartOf(gunNo);
    ozet.dataset.r = gunNo % 5;
    ozet.innerHTML = `<span class="gm-oz-emo" aria-hidden="true">${k.emo}</span><span class="gm-oz-yazi"><small>📰 Günün Matematiği · ${k.kat}</small><b>${k.baslik}</b></span><span class="gm-oz-ok">Oku →</span>`;
    return;
  }
  initPage();
  const COZ = 'hp-gm-cozulen';
  const cozulen = () => { try { return JSON.parse(localStorage.getItem(COZ)) || {}; } catch { return {}; } };
  const isaretle = (id, d) => { const c = cozulen(); c[id] = d ? 'd' : (c[id] === 'd' ? 'd' : 'y'); try { localStorage.setItem(COZ, JSON.stringify(c)); } catch {} };

  // Önizleme: ?gun=N ile havuzdaki N. karta bakılabilir (yalnızca bakmak için; tarih değişmez)
  const qg = +new URLSearchParams(location.search).get('gun');
  let secili = qg > 0 ? qg - 1 : gunNo, seviye = 'k';
  function kartCiz() {
    const k = kartOf(secili), r = secili % 5, q = k.s[seviye], cid = k.id + '-' + seviye, onceki = cozulen()[cid];
    document.getElementById('tarih').textContent = (secili === gunNo ? 'Bugün · ' : '') + fmt(tarihOf(secili));
    document.getElementById('kart').innerHTML = `<article class="gm-kart" data-r="${r}">
      <div class="gm-bas"><span class="gm-emo" aria-hidden="true">${k.emo}</span><span class="gm-kat">${k.kat}</span><h2>${k.baslik}</h2></div>
      <div class="gm-govde">
        <p class="gm-metin">${k.metin}</p>
        <div class="gm-rakam"><b>${k.rakam[0]}</b><span>${k.rakam[1]}</span></div>
        <div class="gm-soru">
          <div class="gm-sekme" role="group" aria-label="Zorluk">
            <button type="button" data-s="k" aria-pressed="${seviye === 'k'}">5–6. sınıf</button>
            <button type="button" data-s="b" aria-pressed="${seviye === 'b'}">7–8. sınıf</button>
          </div>
          <h3>❓ ${q[0]}</h3>
          <div class="gm-sec">${q[1].map((x, i) => `<button type="button" data-i="${i}"><b>${'ABCD'[i]})</b>${x}</button>`).join('')}</div>
          <div class="gm-acik" hidden></div>
        </div>
        <div class="gm-alt"><a href="${k.oyun[0]}">🎲 ${k.oyun[1]} oyna →</a><small>${onceki ? (onceki === 'd' ? '✓ Bu soruyu daha önce çözdün' : 'Bu soruyu daha önce denedin') : 'Yarın yeni bir merak seni bekliyor!'}</small></div>
      </div>
    </article>`;
    const kap = document.getElementById('kart');
    kap.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => { seviye = b.dataset.s; kartCiz(); }));
    kap.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i, dogru = i === q[2];
      kap.querySelectorAll('[data-i]').forEach(x => { x.disabled = true; if (+x.dataset.i === q[2]) x.classList.add('dogru'); });
      if (!dogru) b.classList.add('yanlis');
      const a = kap.querySelector('.gm-acik'); a.hidden = false; a.innerHTML = (dogru ? '🎉 <b>Doğru!</b> ' : '💡 <b>Doğrusu ' + 'ABCD'[q[2]] + ').</b> ') + q[3];
      isaretle(cid, dogru); listeCiz();
      try { if (typeof sesCal === 'function') sesCal(dogru ? 'dogru' : 'yanlis'); } catch {}
    }));
  }
  function listeCiz() {
    const c = cozulen(), gunler = [];
    for (let n = gunNo; n > gunNo - 7 && n >= 0; n--) gunler.push(n);
    document.getElementById('liste').innerHTML = gunler.map(n => { const k = kartOf(n), bitti = c[k.id + '-k'] === 'd' || c[k.id + '-b'] === 'd';
      return `<button type="button" class="gm-mini" data-r="${n % 5}" data-n="${n}" aria-current="${n === secili}"><i aria-hidden="true">${k.emo}</i><small>${n === gunNo ? 'Bugün' : fmt(tarihOf(n))}</small><b>${k.baslik}</b>${bitti ? '<span class="ok">✓</span>' : ''}</button>`; }).join('');
    document.querySelectorAll('.gm-mini').forEach(b => b.addEventListener('click', () => { secili = +b.dataset.n; kartCiz(); listeCiz(); scrollTo({ top: 0, behavior: 'smooth' }); }));
  }
  kartCiz(); listeCiz();
})();
