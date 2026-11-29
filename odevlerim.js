/* Ödevlerim: öğrencinin, katıldığı sınıflarda kendisine verilen ödevler. Tamamlanma kendi oyun kayıtlarından hesaplanır. */
(function () {
  initPage();
  const app = document.getElementById('app');
  const BUILTIN = Object.fromEntries(BUILTIN_GAMES.map(g => [g.href.replace(/\.html$/, ''), g]));
  const empty = (title, text, btn = '') => `<div class="empty"><b>${title}</b><p>${text}</p>${btn}</div>`;
  const yildiz = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  const kalanGun = son => Math.round((new Date(son + 'T12:00:00') - new Date(new Date().toDateString() + ' 12:00')) / 864e5);
  const kalanYazi = k => (k < 0 ? `⏰ Süresi ${-k} gün önce geçti` : k === 0 ? '🔔 Bugün son gün!' : k === 1 ? '⏳ Yarın son gün' : `⏳ ${k} gün kaldı`);

  async function start() {
    const u = await Auth.refresh().catch(() => Auth.current());
    if (!u) { app.innerHTML = empty('Önce giriş yap', 'Ödevlerini görmek için hesabınla giriş yapmalısın.', '<a class="btn btn-yellow" href="giris.html">Giriş Yap</a>'); return; }
    if (u.role === 'ogretmen') { app.innerHTML = empty('Bu sayfa öğrenciler için', 'Öğrencilerine ödev vermek için <b>Öğrenci Takibi</b> sayfasında sınıfını seçip <b>📚 Ödevler</b> sekmesini aç.', '<a class="btn btn-yellow" href="takip.html">📊 Öğrenci Takibi</a>'); return; }
    let odevler, plays = [], siniflar = [];
    try {
      [odevler, siniflar] = await Promise.all([Odev.mine(), Classes.joined()]);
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
    app.innerHTML = ozet + bekleyenHtml + bitenHtml;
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
