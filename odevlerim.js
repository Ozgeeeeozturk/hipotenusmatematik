/* Ödevlerim: öğrencinin, katıldığı sınıflarda kendisine verilen ödevler. Tamamlanma kendi oyun kayıtlarından hesaplanır. */
(function () {
  initPage();
  const app = document.getElementById('app');
  const BUILTIN = Object.fromEntries([...BUILTIN_GAMES, ...(typeof KALDIRILAN_OYUNLAR !== 'undefined' ? KALDIRILAN_OYUNLAR : [])].map(g => [g.href.replace(/\.html$/, ''), g]));
  const empty = (title, text, btn = '') => `<div class="empty"><b>${title}</b><p>${text}</p>${btn}</div>`;
  const yildiz = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  const kalanGun = son => Math.round((new Date(son + 'T12:00:00') - new Date(new Date().toDateString() + ' 12:00')) / 864e5);
  const kalanYazi = k => (k < 0 ? `⏰ Süresi ${-k} gün önce geçti` : k === 0 ? '🔔 Bugün son gün!' : k === 1 ? '⏳ Yarın son gün' : `⏳ ${k} gün kaldı`);

  async function start() {
    const u = await Auth.refresh().catch(() => Auth.current());
    if (!u) { app.innerHTML = empty('Önce giriş yap', 'Ödevlerini görmek için hesabınla giriş yapmalısın.', '<a class="btn btn-yellow" href="giris.html">Giriş Yap</a>'); return; }
    if (u.role === 'ogretmen') { app.innerHTML = empty('Bu sayfa öğrenciler için', 'Öğrencilerine ödev vermek için <b>Öğrenci Takibi</b> sayfasında sınıfını seçip <b>📚 Ödevler</b> sekmesini aç.', '<a class="btn btn-yellow" href="takip.html">📊 Öğrenci Takibi</a>'); return; }
    let odevler, plays = [], siniflar = [], duellolar = [], sinifim = [];
    try {
      [odevler, siniflar, duellolar] = await Promise.all([Odev.mine(), Classes.joined(), Duello.mine().catch(() => [])]);
      [sinifim, avatarlar] = await Promise.all([
        Promise.all(siniflar.map(s => Avatarlar.sinifim(s.class_id).then(k => ({ s, k })).catch(() => null))).then(x => x.filter(Boolean)),
        Avatarlar.getir(duellolar.flatMap(d => [d.ogrenci_a, d.ogrenci_b])),
      ]);
      if (odevler.length) {
        const ilk = odevler.reduce((m, o) => (o.created_at < m ? o.created_at : m), odevler[0].created_at);
        plays = (await Odev.myPlays(ilk)).map(p => ({ ...p, event: 'bitirdi' }));
      }
    } catch (e) {
      app.innerHTML = empty('Ödevler yüklenemedi', 'İnternet bağlantını kontrol edip sayfayı yenile.');
      return;
    }
    if (!siniflar.length && !odevler.length) {
      app.innerHTML = empty('Henüz bir sınıfa katılmadın', 'Öğretmeninin verdiği 6 karakterlik kodla sınıfa katıl; verdiği ödevler burada görünsün.', '<button class="btn btn-yellow" id="katil">🏫 Sınıfa Katıl</button>');
      app.querySelector('#katil').addEventListener('click', () => openJoinClass());
      return;
    }
    const liste = odevler.map(o => ({ o, d: odevIlerleme(o, plays) }));
    const bekleyen = liste.filter(x => !x.d.tamam).sort((a, b) => a.o.son_tarih.localeCompare(b.o.son_tarih));
    const biten = liste.filter(x => x.d.tamam).sort((a, b) => b.d.tamamAt.localeCompare(a.d.tamamAt));
    const s = Seri.hesap();
    const ozet = `<div class="od-ozet">
        <div class="od-ozet-kutu"><span aria-hidden="true">📚</span><b>${bekleyen.length}</b><small>bekleyen ödev</small></div>
        <div class="od-ozet-kutu"><span aria-hidden="true">✅</span><b>${biten.length}</b><small>tamamlanan</small></div>
        <div class="od-ozet-kutu${s.bugunTamam ? ' on' : ''}"><span aria-hidden="true">🔥</span><b>${s.seri}</b><small>gün seri${s.bugunTamam ? ' · bugün tamam' : ''}</small></div>
      </div>`;
    const bekleyenHtml = bekleyen.length
      ? `<h2 class="od-h">⏳ Yapılacaklar</h2><div class="od-liste">${bekleyen.map(kart).join('')}</div>`
      : empty('Bekleyen ödevin yok 🎉', odevler.length ? 'Tüm ödevlerini bitirdin. Harika! İstersen Oyun Adası’nda serini sürdür.' : 'Öğretmenin ödev verdiğinde burada görünecek.', '<a class="btn btn-yellow" href="oyun-adasi.html">🏝️ Oyun Adası</a>');
    const bitenHtml = biten.length ? `<details class="od-biten"><summary>✅ Tamamlanan ödevler (${biten.length})</summary><div class="od-liste">${biten.map(kart).join('')}</div></details>` : '';
    app.innerHTML = ozet + duelloHtml(duellolar, u) + bekleyenHtml + bitenHtml + sinifimHtml(sinifim, u);
    duelloBagla(duellolar, u);
    davetBagla(sinifim);
    // 🔔 Uygulamada bir kez: yeni ödev bildirimi izni
    if (siniflar.length) bildirimKarti().then(k => { const oz = app.querySelector('.od-ozet'); if (k && oz) oz.insertAdjacentElement('afterend', k); }).catch(() => {});
    if (location.hash === '#duellolar') { const el = document.getElementById('duellolar'); if (el) el.scrollIntoView({ block: 'start' }); }
  }

  // ---- 👥 Sınıfım: öğretmen ve sınıf arkadaşlarının avatarları ----
  let avatarlar = {};
  function sinifimHtml(liste, u) {
    if (!liste.length) return '';
    return `<section class="sn-bolum" id="sinifim"><h2 class="od-h">👥 Sınıfım</h2>${liste.map(({ s, k }) => {
      const ogr = k.filter(x => x.ogretmen), ark = k.filter(x => !x.ogretmen).sort((a, b) => (b.user_id === u.id) - (a.user_id === u.id) || a.ad.localeCompare(b.ad, 'tr'));
      const kisi = (x, alt) => `<div class="sn-kisi${x.user_id === u.id ? ' ben' : ''}">${avatarKisi(x.ad, x.user_id === u.id ? avatarOf(u) : x.avatar, 'avatar sn-av')}<b>${x.user_id === u.id ? 'Sen' : esc(x.ad)}</b>${alt ? `<small>${alt}</small>` : ''}${!x.ogretmen && x.user_id !== u.id ? `<button class="sn-duello" data-davet="${x.user_id}" data-sinif="${s.class_id}" data-ad="${esc(x.ad)}" aria-label="${esc(x.ad)} ile düello">⚔️ Düello</button>` : ''}</div>`;
      return `<div class="sn-sinif"><h3>🏫 ${esc(s.classes ? s.classes.name : 'Sınıf')} <small>${ark.length} öğrenci</small></h3>${ark.length > 1 ? '<p class="dl-not sn-ipucu">Bir arkadaşının <b>⚔️ Düello</b> düğmesine dokun, oyun seç ve davet gönder!</p>' : ''}
          <div class="sn-izgara">${ogr.map(x => kisi(x, 'Öğretmenin')).join('')}${ark.map(x => kisi(x, '')).join('')}</div></div>`;
    }).join('')}<p class="dl-not">Avatarını <a href="avatarim.html">🎨 Avatarım</a> sayfasından değiştirebilirsin; sınıf arkadaşların ve öğretmenin de görür.</p></section>`;
  }

  // ---- ⚔️ Düellolar ----
  function duelloHtml(liste, u) {
    if (!liste.length) return '';
    const sira = d => { const du = duelloDurum(d, u.id); return du.gelen ? -1 : du.sonuc === 'davet' ? 1 : du.davet ? 2 : !du.ben.s && !du.bitti ? 0 : du.sonuc === 'bekliyor' ? 1 : 2; };
    const sirali = liste.slice().sort((a, b) => sira(a) - sira(b) || b.created_at.localeCompare(a.created_at));
    const acik = sirali.filter(d => sira(d) < 2), kapali = sirali.filter(d => sira(d) === 2);
    return `<section id="duellolar" class="dl-bolum">
        <h2 class="od-h">⚔️ Düellolar</h2>
        ${acik.length ? `<div class="od-liste">${acik.map(d => duelloKart(d, u)).join('')}</div>` : '<p class="dl-bos">Bekleyen düellon yok. Aşağıdaki <a href="#sinifim">👥 Sınıfım</a> bölümünden bir arkadaşına düello daveti gönderebilirsin.</p>'}
        ${kapali.length ? `<details class="od-biten"><summary>🏁 Biten düellolar (${kapali.length})</summary><div class="od-liste">${kapali.map(d => duelloKart(d, u)).join('')}</div></details>` : ''}
      </section>`;
  }

  function duelloKart(d, u) {
    const du = duelloDurum(d, u.id), ben = du.ben, rakip = du.rakip, k = kalanGun(d.son_tarih);
    const b = BUILTIN[d.oyun] || { title: d.oyun_adi || d.oyun, icon: '🎲' };
    if (du.davet) return davetKart(d, u, du, b);
    const benYazi = ben.s ? `<b>${skorYaz(ben.s)}</b>${ben.s.sure_ms != null ? `<small>⏱ ${sureYaz(ben.s.sure_ms)}</small>` : ''}${ben.s.onay ? '' : '<small class="dl-bekle">⏳ öğretmen onayı bekliyor</small>'}`
      : du.bitti ? '<small>Oynamadın</small>' : '<small>Henüz oynamadın</small>';
    const rakipYazi = !ben.s && !du.bitti ? '<small>🔒 Önce sen oyna, sonra görürsün</small>'
      : rakip.s ? `<b>${skorYaz(rakip.s)}</b>${rakip.s.sure_ms != null ? `<small>⏱ ${sureYaz(rakip.s.sure_ms)}</small>` : ''}${rakip.s.onay ? '' : '<small class="dl-bekle">⏳ onay bekliyor</small>'}`
        : du.bitti ? '<small>Oynamadı</small>' : '<small>Henüz oynamadı</small>';
    let sonuc = '';
    if (du.sonuc === 'bitti') sonuc = du.kazanan.id === u.id ? '<div class="dl-sonuc kazan">🏆 Kazandın! Tebrikler!</div>' : `<div class="dl-sonuc">🤝 İyi mücadele! Bu sefer ${esc(rakip.ad)} kazandı.</div>`;
    else if (du.sonuc === 'berabere') sonuc = '<div class="dl-sonuc kazan">🤝 Berabere! İkiniz de harikaydınız.</div>';
    else if (du.sonuc === 'oynanmadi') sonuc = '<div class="dl-sonuc">⌛ Süre doldu, düello oynanmadı.</div>';
    const istedim = (d.rovans_istek || []).includes(u.id);
    const rovans = du.sonuc !== 'bekliyor' && d.davet_eden ? `<button class="btn btn-plain dl-rovans" data-yeniden="${d.id}">🔁 Rövanş daveti gönder</button>`
      : du.sonuc !== 'bekliyor'
      ? (istedim ? '<p class="dl-not">🔁 Rövanş istedin. Öğretmenin uygun görürse yeni düello açacak.</p>' : `<button class="btn btn-plain dl-rovans" data-rovans="${d.id}">🔁 Rövanş iste</button>`) : '';
    const oyna = !ben.s && !du.bitti ? `<div class="dl-eylem">
        <a class="btn btn-yellow" href="${oyunHref(d.oyun, d)}">⚔️ Oyna (tek deneme)</a>
        <details class="dl-elle"><summary>Skorumu elle gireceğim</summary>
          <form class="dl-elle-form" data-elle="${d.id}">
            <label>Skorum <input class="input" type="number" name="skor" min="0" max="100000" required></label>
            <label>Toplam <small>(varsa)</small> <input class="input" type="number" name="toplam" min="1" max="100000"></label>
            <button class="btn btn-mint" type="submit">Kaydet</button>
            <small>Elle girilen skor öğretmenin onaylayınca geçerli olur. Tek hakkın var.</small>
          </form>
        </details>
      </div>` : '';
    const etiket = du.sonuc !== 'bekliyor' ? '' : `<span class="od-etiket ${k < 0 ? 'no' : k <= 1 ? 'acil' : ''}">${kalanYazi(k)}</span>`;
    return `<article class="od-kart dl-kart">
        <div class="od-kart-bas">
          <div><h3>${b.icon} ${esc(b.title)}</h3><small>🏫 ${esc(d.classes ? d.classes.name : 'Sınıf')} · 📅 ${tarihKisa(d.son_tarih)} · tek deneme · beraberlikte hızlı olan kazanır</small></div>
          ${etiket}
        </div>
        <div class="dl-vs">
          <div class="dl-oyuncu${du.kazanan && du.kazanan.id === ben.id ? ' kazan' : ''}">${avatarKisi(u.name, avatarOf(u), 'avatar dl-av')}<span>Sen</span>${benYazi}</div>
          <div class="dl-vs-ik" aria-hidden="true">⚔️</div>
          <div class="dl-oyuncu${du.kazanan && du.kazanan.id === rakip.id ? ' kazan' : ''}">${avatarKisi(rakip.ad, avatarlar[rakip.id], 'avatar dl-av')}<span>${esc(rakip.ad)}</span>${rakipYazi}</div>
        </div>
        ${sonuc}${oyna}${rovans}
      </article>`;
  }

  function davetKart(d, u, du, b) {
    const rakip = du.rakip;
    const bas = du.gelen ? `📨 <b>${esc(rakip.ad)}</b> seni düelloya çağırıyor!`
      : du.sonuc === 'davet' ? `📨 <b>${esc(rakip.ad)}</b> davetine yanıt bekleniyor`
        : du.sonuc === 'reddedildi' ? (d.davet_eden === u.id ? `🚫 ${esc(rakip.ad)} bu sefer daveti kabul etmedi` : '🚫 Daveti kabul etmedin')
          : '⌛ Davet zamanında yanıtlanmadı';
    const eylem = du.gelen ? `<div class="btns"><button class="btn btn-mint" data-kabul="${d.id}">✓ Kabul et</button><button class="btn btn-plain" data-redd="${d.id}">Şimdi değil</button></div>`
      : du.sonuc === 'davet' ? `<div class="btns"><button class="btn btn-plain" data-iptal="${d.id}">Daveti geri al</button></div>` : '';
    return `<article class="od-kart dl-kart dl-davet${du.gelen ? ' gelen' : ''}">
        <div class="dl-davet-bas">${avatarKisi(rakip.ad, avatarlar[rakip.id], 'avatar dl-av')}<div><p>${bas}</p><small>${b.icon} ${esc(b.title)} · 🏫 ${esc(d.classes ? d.classes.name : 'Sınıf')}${du.sonuc === 'davet' ? ' · kabul edilince 3 gün süre başlar' : ''}</small></div></div>
        ${eylem}
      </article>`;
  }

  // Sınıf arkadaşına düello daveti: oyun seçme penceresi
  function davetBagla(sinifim) {
    app.querySelectorAll('[data-davet]').forEach(btn => btn.addEventListener('click', () => {
      const kayit = sinifim.find(x => x.s.class_id === btn.dataset.sinif);
      const sinif = kayit && kayit.s.classes || {}, ad = btn.dataset.ad;
      const oyunlar = BUILTIN_GAMES.filter(g => !sinif.grade || g.grades.includes(sinif.grade));
      const back = document.createElement('div');
      back.className = 'modal-back';
      back.innerHTML = `<div class="modal modal-mint" role="dialog" aria-modal="true" aria-labelledby="dvBaslik"><div class="modal-body">
          <h3 id="dvBaslik">⚔️ ${esc(ad)} ile düello</h3>
          <p>Bir oyun seç ve davet gönder. ${esc(ad)} kabul edince ikinize de <b>aynı sorular</b> gelir; <b>tek deneme</b> hakkınız ve 3 gün süreniz olur. Beraberlikte hızlı olan kazanır.</p>
          <input class="input" id="dvAra" placeholder="🔎 Oyun ara…" autocomplete="off">
          <div class="tk-oyun-sec" id="dvOyunlar">${oyunlar.map(g => { const id = g.href.replace(/\.html$/, ''); return `<label data-ad="${esc((g.title + ' ' + (g.unit || '')).toLocaleLowerCase('tr'))}"><input type="radio" name="dvoy" value="${id}" data-baslik="${esc(g.title)}"><span>${g.icon} ${esc(g.title)}${g.unit ? `<small>${esc(g.unit)}</small>` : ''}</span></label>`; }).join('')}</div>
          <div class="form-error" id="dvHata" role="alert" hidden></div>
          <div class="modal-actions"><button class="btn btn-plain" id="dvKapat">Vazgeç</button><button class="btn btn-yellow" id="dvGonder" style="justify-content:center">⚔️ Davet Gönder</button></div>
        </div></div>`;
      document.body.appendChild(back);
      const $ = s => back.querySelector(s);
      const kapat = () => { back.remove(); document.removeEventListener('keydown', esc_); };
      const esc_ = e => { if (e.key === 'Escape') kapat(); };
      document.addEventListener('keydown', esc_);
      back.addEventListener('click', e => { if (e.target === back) kapat(); });
      $('#dvKapat').addEventListener('click', kapat);
      $('#dvAra').addEventListener('input', e => {
        const q = e.target.value.trim().toLocaleLowerCase('tr');
        back.querySelectorAll('#dvOyunlar label').forEach(l => { l.hidden = q && !l.dataset.ad.includes(q) && !l.querySelector('input').checked; });
      });
      $('#dvGonder').addEventListener('click', async () => {
        const sec = back.querySelector('input[name=dvoy]:checked'), hata = $('#dvHata');
        if (!sec) { hata.textContent = 'Önce bir oyun seç.'; hata.hidden = false; return; }
        const g = $('#dvGonder'); g.disabled = true; g.textContent = 'Gönderiliyor…';
        try {
          await Duello.davet(btn.dataset.sinif, btn.dataset.davet, sec.value, sec.dataset.baslik);
          kapat(); toast(`📨 <b>${esc(ad)}</b> düello davetini aldı! Kabul edince burada göreceksin.`, 4500); start();
        } catch (e) {
          hata.textContent = (e && e.message && !/fetch|network/i.test(e.message)) ? e.message : 'Davet gönderilemedi. İnternet bağlantını kontrol et.';
          hata.hidden = false; g.disabled = false; g.textContent = '⚔️ Davet Gönder';
        }
      });
      $('#dvAra').focus();
    }));
  }

  function duelloBagla(liste, u) {
    const islem = (sec, fn, ok) => app.querySelectorAll(sec).forEach(b => b.addEventListener('click', async () => {
      b.disabled = true;
      try { await fn(b); if (ok) toast(ok, 4000); start(); }
      catch (e) { b.disabled = false; toast(e && e.message && !/fetch|network/i.test(e.message) ? esc(e.message) : 'İşlem yapılamadı. İnternet bağlantını kontrol et.'); }
    }));
    islem('[data-kabul]', b => Duello.yanit(b.dataset.kabul, true), '⚔️ <b>Düello başladı!</b> 3 gün içinde tek denemeyle oyna.');
    islem('[data-redd]', b => Duello.yanit(b.dataset.redd, false), 'Davet kapatıldı.');
    islem('[data-iptal]', b => Duello.iptal(b.dataset.iptal), 'Davetin geri alındı.');
    islem('[data-yeniden]', b => { const d = liste.find(x => x.id === b.dataset.yeniden), r = duelloDurum(d, Auth.current().id).rakip; return Duello.davet(d.class_id, r.id, d.oyun, d.oyun_adi); }, '📨 Rövanş daveti gönderildi!');
    app.querySelectorAll('[data-rovans]').forEach(b => b.addEventListener('click', async () => {
      b.disabled = true;
      try { await Duello.rovans(b.dataset.rovans); toast('🔁 Rövanş isteğin öğretmenine iletildi.'); start(); }
      catch (e) { b.disabled = false; toast('İstek gönderilemedi. İnternet bağlantını kontrol et.'); }
    }));
    app.querySelectorAll('[data-elle]').forEach(f => f.addEventListener('submit', async e => {
      e.preventDefault();
      const skor = Number(f.skor.value), toplam = f.toplam.value ? Number(f.toplam.value) : null;
      if (!Number.isInteger(skor) || skor < 0 || (toplam != null && (!Number.isInteger(toplam) || toplam < 1 || skor > toplam))) { toast('Skoru kontrol et: skor toplamdan büyük olamaz.'); return; }
      if (!confirm(`Skorun ${skor}${toplam ? '/' + toplam : ''} olarak kaydedilsin mi? Tek hakkın var; öğretmenin onaylayınca geçerli olur.`)) return;
      const btn = f.querySelector('[type=submit]'); btn.disabled = true;
      try { await Duello.skorYaz({ duello_id: f.dataset.elle, skor, toplam, kaynak: 'elle', onay: false }); toast('⏳ Skorun kaydedildi, öğretmen onayı bekleniyor.'); start(); }
      catch (err) { btn.disabled = false; toast('Skor kaydedilemedi (süre dolmuş ya da zaten skorun olabilir).'); }
    }));
  }

  function kart({ o, d }) {
    const k = kalanGun(o.son_tarih);
    const durum = d.tamam ? `<span class="od-etiket ok">✓ Tamamlandı${d.gec ? ' (geç)' : ''}</span>` : `<span class="od-etiket ${k < 0 ? 'no' : k <= 1 ? 'acil' : ''}">${kalanYazi(k)}</span>`;
    return `<article class="od-kart${d.tamam ? ' tamam' : ''}">
        <div class="od-kart-bas">
          <div><h3>${esc(o.baslik)}</h3><small>🏫 ${esc(o.classes ? o.classes.name : 'Sınıf')} · 📅 ${tarihKisa(o.son_tarih)} · ${o.min_yildiz ? `en az ${'⭐'.repeat(o.min_yildiz)} gerekli` : 'oyunu bitirmen yeterli'}</small></div>
          ${durum}
        </div>
        ${o.aciklama ? `<p class="od-not">📝 ${esc(o.aciklama)}</p>` : ''}
        <div class="od-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${d.toplam}" aria-valuenow="${d.biten}"><i style="width:${d.biten / d.toplam * 100}%"></i><span>${d.biten}/${d.toplam} oyun</span></div>
        <div class="od-oyunlar">${o.oyunlar.map(g => {
          const b = BUILTIN[g] || { title: g, icon: '📝' }, st = d.oyun[g];
          const href = g.startsWith('oyun:') ? `oyun.html?id=${encodeURIComponent(g.slice(5))}` : `${g}.html`;
          const bilgi = st.bitti ? `<span class="od-o-dur ok">✓ ${st.enIyi ? yildiz(st.enIyi.yildiz) : 'tamam'}</span>`
            : st.enIyi ? `<span class="od-o-dur mid">${yildiz(st.enIyi.yildiz)} · ${o.min_yildiz} yıldız gerek</span>` : '';
          return `<a class="od-oyun${st.bitti ? ' ok' : ''}" href="${href}"><span class="od-o-ik" aria-hidden="true">${b.icon}</span><span class="od-o-ad">${esc(b.title)}${bilgi}</span><span class="od-o-git">${st.bitti ? 'Tekrar' : 'Oyna'} ▶</span></a>`;
        }).join('')}</div>
      </article>`;
  }

  Auth.refresh().then(start).catch(start);
})();
