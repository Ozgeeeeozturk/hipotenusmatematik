/* Ders Modu dersleri. Yeni ders eklemek için DERSLER'e bir kayıt yazmak yeterli; ekranlar ders-modu.js'te.
   adim türleri: isinma (sorular), gomulu (sitedeki bir etkinlik), cit-avi (iki takım), kagit (PDF), bilet (3 soru; her yanlış şıkkın arkasındaki yanılgı yazılı) */
const DERSLER = [
  {
    id: 'dikdortgen-cevre', sinif: 5, haftalar: [14, 15], kod: 'MAT.5.4.1',
    ad: 'Aynı Çit, Farklı Bahçe', konu: 'Dikdörtgenin Çevre Uzunluğu',
    cikti: 'Kenar uzunlukları doğal sayı olan bir dikdörtgenin çevre uzunluğu verildiğinde kenar uzunluklarını yorumlayabilme',
    hazirlik: ['Çalışma kâğıdını öğrenci sayısı kadar yazdırın.', 'Sınıfı iki takıma ayırmayı planlayın.'],
    adimlar: [
      { tur: 'isinma', ik: '🧠', ad: 'Hatırla', dk: 5, alt: '4 kısa soru, sözlü',
        not: { amac: 'Çevreyi ve karşılıklı kenarların eşitliğini hatırlatmak.', sor: 'Bütün kenarları tek tek toplamadan nasıl bulursun?', yanilgi: 'Öğrenci yalnızca görünen iki kenarı toplayabilir (6 + 4 = 10).' },
        sorular: [
          { s: 'Bu dikdörtgenin çevresi kaç birimdir?', sekil: [6, 4], c: '6 + 4 + 6 + 4 = <b>20 birim</b>' },
          { s: 'Bir kenarı 7 m olan dikdörtgenin, bunun <b>karşısındaki</b> kenarı kaç metredir?', c: 'Karşılıklı kenarlar eşittir: <b>7 m</b>' },
          { s: '36’nın yarısı kaçtır?', c: '36 ÷ 2 = <b>18</b>' },
          { s: 'Toplamı <b>10</b> olan kaç farklı doğal sayı çifti var? (0’ı kullanma)', c: '9-1, 8-2, 7-3, 6-4, 5-5: <b>5 çift</b>' },
        ] },
      { tur: 'gomulu', ik: '🔎', ad: 'Keşfet', dk: 10, alt: 'Bahçe Mimarı: çit aynı, bahçe değişiyor', src: 'bahce-mimari.html?gomulu=1&sekme=3',
        not: { amac: 'Aynı çevreye sahip birden çok dikdörtgen olduğunu gördürmek.', sor: '20 metre çitle başka hangi bahçeyi kurabiliriz? Hepsini bulduğumuzdan nasıl emin oluruz?', yanilgi: '“Çit aynıysa bahçe de aynıdır.” Mor düğmeyi sürükleyip tabloyu birlikte doldurun.' } },
      { tur: 'cit-avi', ik: '🏆', ad: 'Yarış', dk: 10, alt: 'Çit Avı: iki takım', cevreler: [16, 20, 24],
        not: { amac: 'Çevresi verilen dikdörtgenin bütün kenar çiftlerini bulmak.', sor: 'İki sayıyı seçmeden önce neyi hesapladın?', yanilgi: 'Öğrenci iki kenarın toplamını 20 yapabilir. Doğrusu 10’dur: çevrenin yarısı.' } },
      { tur: 'kagit', ik: '✏️', ad: 'Uygula', dk: 10, alt: 'Çalışma kâğıdı: 6 soru, bireysel', pdf: 'materyal/dikdortgen-cevre.pdf', resim: 'materyal/dikdortgen-cevre.png',
        not: { amac: 'Bireysel uygulama. Erken bitiren 4. soruyu 28 çubukla yeniden çözsün.', sor: '6. soruda uzun kenarın yerine kısa kenar cinsinden ne yazabilirsin?', yanilgi: '3. soruda 26 − 9 = 17 diyen öğrenci çevrenin yarısını almamıştır.' } },
      { tur: 'bilet', ik: '🙋', ad: 'Göster', dk: 5, alt: '3 soru, kim anladı?',
        not: { amac: 'Dersin sonunda kimin neyi anladığını görmek.', sor: 'Herkes harfini aynı anda parmakla göstersin: A 1, B 2, C 3, D 4 parmak.', yanilgi: 'Cevabı açınca her yanlış şıkkın hangi hatadan geldiği yazar.' },
        sorular: [
          { s: 'Çevresi <b>18 m</b>, uzun kenarı <b>6 m</b> olan dikdörtgenin kısa kenarı kaç metredir?', ad: 'Eksik kenarı bulma', d: 1, sec: [['12 m', '18 − 6 yaptı, çevrenin yarısını almadı'], ['3 m', '18 ÷ 2 = 9, 9 − 6 = 3'], ['9 m', 'Çevrenin yarısını buldu, orada durdu'], ['6 m', 'İki uzun kenarı çıkardı, kalanı 2’ye bölmedi']], oneri: ['Bahçe Mimarı: Çiti çek', 'bahce-mimari.html?sekme=1'] },
          { s: 'Hangi dikdörtgenin çevresi <b>14 birimdir</b>?', ad: 'Kenarlardan çevreye', d: 0, sec: [['5 ve 2', '2 × (5 + 2) = 14'], ['10 ve 4', 'İki kenarın toplamını çevre sandı'], ['7 ve 2', 'Alanı (7 × 2) çevre sandı'], ['14 ve 1', 'Alanı (14 × 1) çevre sandı']], oneri: ['Bahçe Mimarı: Çiti çek', 'bahce-mimari.html?sekme=1'] },
          { s: 'Çevreleri eşit iki dikdörtgenin kenarları da <b>eşit olmak zorunda mıdır</b>?', ad: 'Aynı çevre, farklı dikdörtgen', d: 2, sec: [['Evet, çevre aynıysa dikdörtgen de aynıdır.', 'Çevrenin dikdörtgeni tek başına belirlediğini sandı'], ['Evet, çünkü karşılıklı kenarlar eşittir.', 'Bir dikdörtgenin kendi kenarlarını, iki ayrı dikdörtgenle karıştırdı'], ['Hayır, 5 × 3 ile 6 × 2 gibi.', 'İkisinin de çevresi 16 birim'], ['Hayır, 5 × 3 ile 4 × 2 gibi.', 'Örneği denetlemedi: çevreler 16 ve 12']], oneri: ['Bahçe Mimarı: Çit aynı', 'bahce-mimari.html?sekme=3'] },
        ] },
    ],
  },
];
