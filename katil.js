/* Sınıfça Yarış (öğrenci ekranı): yalnızca Hipotenüs uygulamasında çalışır. Kod + takma ad, sonra cevap düğmeleri. Üyelik gerekmez, hiçbir şey kaydedilmez. */
(function () {
  initPage();
  const root = document.getElementById('ders'), H = 'ABCD', K = 'hip_yaris';
  const ses = ad => { try { Ses.cal(ad); } catch (e) {} };
  const oku = () => { try { return JSON.parse(sessionStorage.getItem(K)); } catch (e) { return null; } }, yaz = v => { try { v ? sessionStorage.setItem(K, JSON.stringify(v)) : sessionStorage.removeItem(K); } catch (e) {} };
  let ben = null, bag = null, bek = null, hal = null, secim = -1, gitti = false;
  const kutu = h => { root.innerHTML = `<div class="yk">${h}</div>`; };
  const kes = () => { clearTimeout(bek); if (bag) bag.kapat(); bag = null; };

  function giris(m) {
    kes(); ben = null; document.documentElement.classList.remove('dm-ders'); const k = new URLSearchParams(location.search).get('k') || '';
    root.innerHTML = `<article class="dm-kart yk-giris"><h1>🎮 Oyuna katıl</h1>${m ? `<p class="yr-uyari" role="alert">${m}</p>` : ''}
      <form><label>Tahtadaki kod<input name="kod" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="000 000" value="${/^\d{6}$/.test(k) ? k : ''}" required></label><label>Takma adın<input name="ad" autocomplete="off" maxlength="14" placeholder="Örn. Kaplan" value="${esc(store.get('hip_takma', ''))}" required></label><small>Soyadını yazma. Takma adın oyun bitince silinir.</small><button class="btn btn-yellow">Katıl</button></form></article>`;
    const f = root.querySelector('form'); if (f.kod.value) f.ad.focus();
    f.addEventListener('submit', e => { e.preventDefault(); const kod = f.kod.value.replace(/\D/g, ''), ad = Yaris.temizAd(f.ad.value); if (kod.length !== 6) return giris('Kod 6 rakamdan oluşur.'); if (!ad) return giris('Bir takma ad yaz.'); store.set('hip_takma', ad); katil({ kod, ad, id: Yaris.kimlik() }); });
  }
  function katil(b) {
    if (!Yaris.varMi()) return giris('Bağlantı kurulamadı. İnterneti kontrol et.');
    kes(); ben = b; hal = null; document.documentElement.classList.add('dm-ders'); kutu('<p class="yk-buyuk">Bağlanıyor…</p>');
    bek = setTimeout(() => { if (!hal) { yaz(null); giris('Bu kodla açık bir oyun bulunamadı. Kodu kontrol et.'); } }, 10000);
    bag = Yaris.dinle(b.kod, 't', gelen, s => { if (s === 'SUBSCRIBED' && ben === b) Yaris.ilet(b.kod, { t: 'gir', id: b.id, ad: b.ad }); });
  }
  function gelen(m) {
    if (!ben || (m.kime && m.kime !== ben.id)) return;
    if (m.t === 'cikar') { yaz(null); return giris('Öğretmenin seni oyundan çıkardı. Uygun bir takma adla yeniden katılabilirsin.'); }
    if (m.t === 'dolu') { yaz(null); return giris('Oyun dolu.'); }
    if (m.t !== 'hal' || (!m.kime && !ben.girdi && m.asama !== 'kapandi')) return;
    if (m.kime) { ben.girdi = true; ben.ad = m.ad || ben.ad; yaz(ben); if (m.asama === 'soru' && hal && hal.asama === 'soru' && hal.n === m.n) return; }
    const yeni = !hal || hal.n !== m.n || hal.asama === 'son'; hal = m;
    if (m.asama === 'soru' && yeni) { secim = Number.isInteger(m.cevap) ? m.cevap : -1; gitti = secim >= 0; }
    ciz();
  }
  const ust = s => `<header><b>${esc(ben.ad)}</b><span>${s}</span></header>`;
  function ciz() {
    const m = hal;
    if (m.asama === 'bekle') return kutu(`${ust('')}<div class="yk-orta"><span>👋</span><p class="yk-buyuk">Katıldın, ${esc(ben.ad)}!</p><p>Oyun birazdan başlayacak. Tahtaya bak.</p></div>`);
    if (m.asama === 'kapandi') { yaz(null); return giris('Oyun kapandı. Yeni kodla katılabilirsin.'); }
    if (m.asama === 'soru') {
      kutu(`${ust(`${m.n + 1} / ${m.toplam}`)}<p class="yk-soru">${esc(m.s)}</p><div class="yk-sik">${m.sec.map((x, i) => `<button data-i="${i}" class="s${i}${secim >= 0 ? (secim === i ? ' on' : ' soluk') : ''}"${secim >= 0 ? ' disabled' : ''}><b>${H[i]}</b><span>${esc(x)}</span></button>`).join('')}</div><p class="yk-alt" aria-live="polite">${secim < 0 ? 'Şekil tahtada. Bir cevap seç.' : gitti ? '✓ Cevabın gitti. Tahtayı bekle.' : 'Gönderiliyor…'}</p>`);
      root.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', async () => {
        if (secim >= 0) return; secim = +b.dataset.i; const n = m.n; ses('parilti'); ciz(); const ok = await Yaris.ilet(ben.kod, { t: 'cevap', id: ben.id, s: n, c: secim });
        if (!hal || hal.asama !== 'soru' || hal.n !== n) return; if (ok) gitti = true; else secim = -1; ciz(); if (!ok) root.querySelector('.yk-alt').textContent = 'Gönderilemedi, yeniden dokun.';
      })); return;
    }
    if (m.asama === 'sonuc') {
      const r = (m.r || {})[ben.id]; if (!r) return kutu(`${ust('')}<div class="yk-orta"><p class="yk-buyuk">Sonraki soruda oyundasın.</p></div>`); const ok = r[0] === m.d;
      ses(ok ? 'dogru' : 'yanlis');
      return kutu(`${ust(`${r[2]} puan`)}<div class="yk-orta ${ok ? 'iyi' : ''}"><span>${ok ? '🎉' : r[0] < 0 ? '⏰' : '💪'}</span><p class="yk-buyuk">${ok ? `Doğru! +${r[1]}` : r[0] < 0 ? 'Süre bitti' : 'Bu sefer olmadı'}</p>${ok ? '' : `<p>Doğru cevap: <b>${H[m.d]}) ${esc(m.sec[m.d])}</b></p>`}<p>💡 ${esc(m.cz)}</p><p class="yk-sira">${r[3]}. sıradasın</p></div>`);
    }
    if (m.asama === 'son') {
      const r = (m.r || {})[ben.id] || [0, 0, 0]; yaz(null); if (r[0] && r[0] < 4) { ses('tebrik'); try { confetti(); } catch (e) {} }
      kutu(`${ust('')}<div class="yk-orta iyi"><span>${['🏁', '🥇', '🥈', '🥉'][r[0]] || '🏁'}</span><p class="yk-buyuk">${r[0] ? `${r[0]}. oldun!` : 'Oyun bitti'}</p><p><b>${r[2]} / ${m.toplam}</b> doğru · ${r[1]} puan</p><a class="btn btn-yellow" href="katil.html">Yeni oyuna katıl</a></div>`);
    }
  }
  // Uygulama arka plandan dönünce güncel soruyu yeniden iste
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ben && ben.girdi && hal && hal.asama !== 'son') Yaris.ilet(ben.kod, { t: 'gir', id: ben.id, ad: ben.ad }); });
  // Siteden katılım yok: tarayıcıda açan öğrenci uygulamaya yönlendirilir
  if (!IS_APP) {
    const android = /Android/i.test(navigator.userAgent);
    root.innerHTML = `<article class="dm-kart yk-indir"><span aria-hidden="true">🎮</span><h1>Oyuna uygulamadan katılınır</h1>${!Yaris.CIHAZLI ? '<p>Bu özellik Hipotenüs uygulamasının yeni sürümüyle geliyor.</p>' : android ? '<p>Hipotenüs’ün Android uygulaması yakında Google Play’de.</p>' : '<p>Hipotenüs uygulamasını indir, aç ve <b>Oyuna Katıl</b>’a bas. Uygulama sende varsa güncel olduğundan emin ol.</p><a class="btn btn-yellow" href="https://apps.apple.com/tr/app/hipoten%C3%BCs/id6834816946" target="_blank" rel="noopener">App Store’dan indir</a>'}</article>`;
    return;
  }
  const eski = oku(), k = new URLSearchParams(location.search).get('k');
  if (eski && eski.kod && (!k || k === eski.kod)) katil({ kod: eski.kod, ad: eski.ad, id: eski.id }); else giris();
})();
