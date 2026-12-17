/* Avatarım: çocuğun kendi çizgi karakterini yaptığı sayfa. Fotoğraf yok, kişisel veri yok.
   Giriş yapılmışsa avatar hesaba (user_metadata.avatar) kaydedilir; yapılmamışsa yalnızca bu cihazda tutulur.
   Bazı parçalar yıldız ve seri kazandıkça açılır (AVATAR.kilit, app.js). */
(function () {
  initPage();
  const app = document.getElementById('app');
  let A = Object.assign({}, AVATAR.varsayilan, avatarOf(Auth.current()) || {});
  // İlerleme: toplam yıldız ve en uzun seri (bu cihazdaki oyunlardan)
  const ilerleme = (() => {
    try { const h = Seri.hesap(); return { yildiz: Object.values(h.oyun || {}).reduce((t, y) => t + y, 0), seri: Math.max(h.enUzun || 0, h.seri || 0), gunluk: h.gunlukTam || 0 }; }
    catch (e) { return { yildiz: 0, seri: 0, gunluk: 0 }; }
  })();
  const kilit = (alan, deger) => AVATAR.kilit[`${alan}:${deger}`] || null;
  const acik = k => !k || ((!k.yildiz || ilerleme.yildiz >= k.yildiz) && (!k.seri || ilerleme.seri >= k.seri) && (!k.gunluk || ilerleme.gunluk >= k.gunluk));
  const kosul = k => (k.yildiz ? `${k.yildiz} yıldız topla` : k.gunluk ? 'Bir günde yıldız hedefinin 5. seviyesine ulaş' : `${k.seri} günlük seri yap`);

  const BOLUM = [
    { alan: 'sac', ad: '💇 Saç', secenek: AVATAR.sac, ad2: { kisa: 'Kısa', uzun: 'Uzun', kahkulsuz: 'Kahkülsüz', kisakahkulsuz: 'Kısa kahkülsüz', kut: 'Küt', kivircik: 'Kıvırcık', topuz: 'Topuz', atkuyrugu: 'At kuyruğu', diken: 'Dikenli', kel: 'Saçsız' } },
    { alan: 'sacRenk', ad: '🎨 Saç rengi', renk: AVATAR.sacRenk },
    { alan: 'ten', ad: '🙂 Ten rengi', renk: AVATAR.ten },
    { alan: 'goz', ad: '👀 Gözler', secenek: AVATAR.goz, ad2: { mutlu: 'Gülen', normal: 'Tatlı', buyuk: 'Parıltılı', kirpma: 'Göz kırpma' } },
    { alan: 'agiz', ad: '😄 Ağız', secenek: AVATAR.agiz, ad2: { gulumse: 'Gülümseme', kahkaha: 'Kahkaha', dil: 'Dil', sasirma: 'Şaşkın' } },
    { alan: 'kiyafet', ad: '👕 Kıyafet', renk: AVATAR.kiyafet },
    { alan: 'aks', ad: '✨ Aksesuar', secenek: AVATAR.aks, ad2: { yok: 'Yok', gozluk: 'Gözlük', sapka: 'Şapka', toka: 'Yıldız toka', kedi: 'Kedi kulağı', kulaklik: 'Kulaklık', tac: 'Taç', kask: 'Astronot kaskı', anten: 'Yıldız anteni' } },
    { alan: 'arka', ad: '🖼️ Arka plan', renk: AVATAR.arka },
  ];

  let aktif = 'sac'; // açık sekme: tek seferde yalnızca bir bölümün seçenekleri görünür
  function ciz() {
    const u = Auth.current();
    app.innerHTML = `<div class="av-duzen">
        <div class="av-onizleme">
          <div class="av-buyuk">${avatarSvg(A)}</div>
          <p class="av-ilerleme">⭐ <b>${ilerleme.yildiz}</b> yıldız · 🔥 en uzun seri <b>${ilerleme.seri}</b> gün</p>
          <div class="av-dugmeler"><button class="btn btn-plain" id="avRastgele">🎲 Rastgele</button><button class="btn btn-yellow" id="avKaydet">💾 Kaydet</button></div>
          <p class="av-not">${u ? 'Avatarın hesabına kaydedilir; her cihazda aynı görünür.' : 'Giriş yapmadığın için avatarın yalnızca bu cihazda saklanır.'}</p>
        </div>
        <div class="av-bolumler">
          <div class="av-sekmeler" role="tablist" aria-label="Parçalar">${BOLUM.map(b => `<button type="button" role="tab" class="av-sekme${b.alan === aktif ? ' on' : ''}" data-sekme="${b.alan}" aria-selected="${b.alan === aktif}">${b.ad}</button>`).join('')}</div>
          ${BOLUM.filter(b => b.alan === aktif).map(b => `<section class="av-bolum" role="tabpanel" aria-label="${b.ad}"><div class="av-secenekler">${
          (b.renk ? b.renk.map((c, i) => [i, c]) : b.secenek.map(s => [s, null])).map(([deger, c]) => {
            const k = kilit(b.alan, deger), kapali = !acik(k), sec = A[b.alan] === deger;
            const ornek = c ? `<span class="av-renk" style="background:${c}"></span>` : `<span class="av-mini">${avatarSvg(Object.assign({}, A, { [b.alan]: deger }))}</span>`;
            return `<button type="button" class="av-sec${sec ? ' on' : ''}${kapali ? ' kilitli' : ''}" data-alan="${b.alan}" data-deger="${deger}" ${kapali ? `title="Kilidi açmak için: ${kosul(k)}"` : ''} aria-pressed="${sec}">
              ${ornek}${b.ad2 ? `<small>${b.ad2[deger]}</small>` : ''}${kapali ? `<span class="av-kilit">🔒<i>${kosul(k)}</i></span>` : ''}</button>`;
          }).join('')}</div></section>`).join('')}</div>
      </div>`;
    app.querySelectorAll('.av-sekme').forEach(b => b.addEventListener('click', () => { aktif = b.dataset.sekme; ciz(); }));
    app.querySelectorAll('.av-sec').forEach(b => b.addEventListener('click', () => {
      if (b.classList.contains('kilitli')) { toast(`🔒 Bu parçanın kilidi açılmadı: ${b.title.replace('Kilidi açmak için: ', '')}`); return; }
      const d = b.dataset.deger;
      A[b.dataset.alan] = /^\d+$/.test(d) ? Number(d) : d;
      ciz();
    }));
    app.querySelector('#avRastgele').addEventListener('click', () => {
      BOLUM.forEach(b => {
        const l = (b.renk ? b.renk.map((c, i) => i) : b.secenek).filter(d => acik(kilit(b.alan, d)));
        A[b.alan] = l[Math.floor(Math.random() * l.length)];
      });
      ciz();
    });
    app.querySelector('#avKaydet').addEventListener('click', kaydet);
  }

  async function kaydet() {
    const btn = app.querySelector('#avKaydet');
    try { localStorage.setItem('hp-avatar', JSON.stringify(A)); } catch (e) {}
    const u = Auth.current();
    if (u && sb) {
      btn.disabled = true; btn.textContent = 'Kaydediliyor…';
      try {
        const { error } = await sb.auth.updateUser({ data: { name: u.name, role: u.role, grade: u.grade, avatar: A } });
        if (error) throw error;
        await Auth.refresh();
        await Avatarlar.kaydet(A).catch(() => {}); // sınıf arkadaşları ve öğretmen görsün
      } catch (e) { toast('Avatar hesabına kaydedilemedi; bu cihazda saklandı. İnternet bağlantını kontrol et.'); }
    }
    renderUserArea();
    toast('🎨 Avatarın kaydedildi!');
    ciz();
  }

  ciz();
})();
