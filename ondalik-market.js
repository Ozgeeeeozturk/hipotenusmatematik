/* Ondalık Market: market problemlerinde ondalık gösterimlerle toplama ve çıkarma.
   Her soruda: 1) öğrenci işlemi seçer (toplama / çıkarma), 2) işlem paneli açılır, virgülleri hizalar,
   3) sonucu her basamak için ayrı kutucuğa yazar. Hepsi tek ekranda. */
(function () {
  const { rnd, sec } = R_;
  // Tutarlar yüzde bir (kuruş) cinsinden tam sayı: { v, b } → b gösterilen ondalık basamak sayısı
  const tl = (enAz, enCok, b) => {
    const t = rnd(enAz, enCok);
    if (b === 0) return { v: t * 100, b };
    const o = b === 1 ? rnd(1, 9) * 10 : rnd(1, 9) * 10 + rnd(1, 9);
    return { v: t * 100 + o, b };
  };
  const yaz = x => { const t = Math.floor(x.v / 100), o = x.v % 100; return x.b === 0 ? String(t) : x.b === 1 ? `${t},${o / 10}` : `${t},${String(o).padStart(2, '0')}`; };
  const URUN = [['🍎', 'Elma'], ['🧃', 'Meyve suyu'], ['🍞', 'Ekmek'], ['🥛', 'Süt'], ['🧀', 'Peynir'], ['🍫', 'Çikolata'], ['✏️', 'Kalem'], ['📒', 'Defter'], ['🍌', 'Muz'], ['🧁', 'Kek'], ['🍪', 'Bisküvi'], ['🥚', 'Yumurta']];
  const KISI = ['Elif', 'Can', 'Zeynep', 'Ali', 'Defne', 'Mert', 'Ece', 'Ayaz'];
  const b12 = () => sec([1, 2, 2]);

  // Problem kalıpları: { op, a, b, soru } (çıkarmada a > b)
  const TOPLAMA = [
    () => { const [u1, u2] = shuffle(URUN).slice(0, 2), a = tl(5, 40, b12()), b = tl(2, 30, b12()), k = sec(KISI);
      return { a, b, soru: `🛒 ${k} markette ${u1[0]} <b>${u1[1]}</b> (${yaz(a)} TL) ve ${u2[0]} <b>${u2[1]}</b> (${yaz(b)} TL) aldı. Kasada <b>toplam kaç TL</b> ödeyecek?` }; },
    () => { const a = tl(1, 4, b12()), b = tl(1, 3, b12());
      return { a, b, soru: `⚖️ Manavdan <b>${yaz(a)} kg</b> elma ve <b>${yaz(b)} kg</b> portakal alındı. <b>Toplam kaç kg</b> meyve alındı?` }; },
    () => { const a = tl(20, 60, b12()), b = tl(5, 30, b12());
      return { a, b, soru: `🧾 Kasada <b>${yaz(a)} TL</b> vardı. Bir müşteri alışverişi için <b>${yaz(b)} TL</b> ödedi. Kasada <b>kaç TL</b> oldu?` }; },
    () => { const a = tl(10, 45, b12()), b = tl(5, 25, sec([0, 1, 2])), k = sec(KISI);
      return { a, b, soru: `🐷 ${k}'in market harçlığı için kumbarasında <b>${yaz(a)} TL</b> vardı. Dedesi <b>${yaz(b)} TL</b> daha verdi. ${k}'in <b>kaç TL</b> parası oldu?` }; },
  ];
  const CIKARMA = [
    () => { const u = sec(URUN), b = tl(3, 45, b12()), a = { v: (b.v < 2000 ? 20 : b.v < 5000 ? 50 : 100) * 100, b: 0 }, k = sec(KISI);
      return { a, b, soru: `💵 ${k} ${u[0]} <b>${u[1]}</b> aldı (${yaz(b)} TL) ve kasaya <b>${yaz(a)} TL</b> verdi. <b>Para üstü</b> kaç TL?` }; },
    () => { const [u1, u2] = shuffle(URUN).slice(0, 2); let a = tl(15, 45, b12()), b = tl(3, 14, b12());
      return { a, b, soru: `🏷️ Markette ${u1[0]} <b>${u1[1]}</b> ${yaz(a)} TL, ${u2[0]} <b>${u2[1]}</b> ${yaz(b)} TL. İki ürünün fiyatları arasındaki <b>fark kaç TL</b>?` }; },
    () => { const u = sec(URUN), a = tl(20, 60, b12()), b = tl(4, 18, b12()), k = sec(KISI);
      return { a, b, soru: `👛 ${k}'in cüzdanında <b>${yaz(a)} TL</b> vardı. Markette ${u[0]} <b>${u[1]}</b> için <b>${yaz(b)} TL</b> harcadı. Cüzdanında <b>kaç TL kaldı</b>?` }; },
    () => { const u = sec(URUN), a = tl(12, 50, b12()), b = tl(1, 9, b12());
      return { a, b, soru: `🔖 ${u[0]} <b>${u[1]}</b> ürününün fiyatı <b>${yaz(a)} TL</b> idi. İndirimde <b>${yaz(b)} TL</b> ucuzladı. <b>Yeni fiyatı</b> kaç TL?` }; },
  ];

  const kur = (P, op) => (kutu, bitir) => {
    kutu.innerHTML = `<div class="om-pu"><div class="om-adim"><p class="om-adim-s"><b>1. adım:</b> Bu problemi çözmek için hangi işlemi yapmalısın?</p>
        <div class="om-isl-sec"><button type="button" class="btn btn-mint" data-i="+">➕ Toplama</button><button type="button" class="btn btn-lilac" data-i="−">➖ Çıkarma</button></div>
        <p class="om-adim-fb" aria-live="polite"></p></div>
      <div class="om-adim2"><p class="om-adim-s soluk"><b>2. adım:</b> Virgülleri alt alta getir, sonra her basamağı kutucuklara yaz.</p><div class="oc-panel om-panel" hidden></div></div></div>`;
    const fb = kutu.querySelector('.om-adim-fb');
    kutu.querySelectorAll('.om-isl-sec [data-i]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.i !== op) {
        fb.className = 'om-adim-fb no';
        fb.innerHTML = op === '−' ? '✗ Tekrar düşün: bir miktardan bir kısmı <b>gidiyor / azalıyor</b> ya da iki fiyat <b>karşılaştırılıyor</b>.' : '✗ Tekrar düşün: miktarlar <b>bir araya geliyor / artıyor</b>.';
        b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400);
        try { Ses.cal('yanlis'); } catch (e) {}
        return;
      }
      kutu.querySelectorAll('.om-isl-sec button').forEach(x => { x.disabled = true; x.classList.toggle('secili', x === b); });
      fb.className = 'om-adim-fb ok';
      fb.innerHTML = `✓ ${op === '+' ? 'Toplama' : 'Çıkarma'}: <b>${yaz(P.a)} ${op} ${yaz(P.b)}</b>`;
      try { Ses.cal('dogru'); } catch (e) {}
      kutu.querySelector('.om-adim2 .om-adim-s').classList.remove('soluk');
      const pn = kutu.querySelector('.om-panel'); pn.hidden = false;
      ondalikPanel(pn, { a: P.a, b: P.b, op, s: op === '+' ? P.a.v + P.b.v : P.a.v - P.b.v }, bitir);
    }));
    // Bilgisayarda soru, adımlar ve sonuç tek ekranda kalsın
    if (innerWidth >= 900) requestAnimationFrame(() => { const q = document.querySelector('#stage .qbox'), h = document.querySelector('.site-header'); if (q) scrollTo({ top: q.getBoundingClientRect().top + scrollY - (h ? h.offsetHeight : 0) - 8 }); });
  };

  const uret = () => {
    const t = shuffle(TOPLAMA.slice()), c = shuffle(CIKARMA.slice());
    const liste = shuffle([...t.map(f => [f, '+']), ...c.map(f => [f, '−'])]);
    return liste.map(([f, op]) => {
      let P;
      for (let i = 0; i < 30; i++) { P = f(); if (P.a.v !== P.b.v && (op === '+' || P.a.v > P.b.v) && P.a.v + P.b.v < 10000) break; }
      return { tip: 'ozel', soru: P.soru, kur: kur(P, op) };
    });
  };

  temaOyunu({
    siniflar: [6],
    unvan: 'Market ustası! 🛒',
    not: () => '<div class="pg-def om-not sa-note"><span class="pg-def-ic" aria-hidden="true">🛒</span><p>Önce <b class="k1">toplama mı çıkarma mı</b> karar ver. Sonra <mark>virgülleri alt alta</mark> getir; eksik basamaklara 0 yazabilirsin: 4,5 = 4,50</p></div>',
    uret,
    kural: () => 'Artıyor, bir araya geliyorsa toplama; azalıyor, kalıyor ya da fark soruluyorsa çıkarma. Virgül virgülün altına!',
  });
})();
