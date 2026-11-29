/* Üyeler (yalnızca yönetici): kayıt olan herkes, özet sayılar, son bakıştan sonraki yeni üyeler. Kaynak: uye_listesi() (supabase/uyeler.sql) */
(async function () {
  initPage();
  const app = document.getElementById('app');
  const bos = (b, p, btn = '') => `<div class="empty"><b>${b}</b><p>${p}</p>${btn}</div>`;
  const me = await Auth.refresh().catch(() => Auth.current());
  if (!me) { app.innerHTML = bos('Önce giriş yap', 'Bu sayfa yalnızca site yöneticisi içindir.', '<a class="btn btn-yellow" href="giris.html">Giriş Yap</a>'); return; }
  if (!me.yonetici) { app.innerHTML = bos('Bu sayfa yöneticiler için', 'Üye listesini yalnızca site yöneticisi görebilir.'); return; }

  const sonBakis = uyeSonBakis();
  const { data, error } = await sb.rpc('uye_listesi');
  if (error) { app.innerHTML = bos('Liste yüklenemedi', 'İnternet bağlantını kontrol et. Sorun sürerse Supabase’de <b>uyeler.sql</b> dosyasının çalıştırıldığından emin ol.'); return; }
  const liste = data || [];
  uyeSonBakis(new Date().toISOString()); // bu ziyaretten sonra gelenler bir dahaki sefere "yeni" olur

  const gunBasi = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
  const tarih = d => {
    if (!d) return '—';
    const t = new Date(d), bugun = gunBasi(0), dun = gunBasi(1);
    const saat = t.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    if (t >= bugun) return `bugün ${saat}`;
    if (t >= dun) return `dün ${saat}`;
    return t.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: t.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }) + ` ${saat}`;
  };
  const ogr = liste.filter(u => u.rol !== 'ogretmen'), ogt = liste.filter(u => u.rol === 'ogretmen');
  const yeniler = sonBakis ? liste.filter(u => new Date(u.kayit) > new Date(sonBakis)) : [];
  const sinifSay = [5, 6, 7, 8].map(s => ({ s, n: ogr.filter(u => u.sinif === s).length }));
  const enCok = Math.max(1, ...sinifSay.map(x => x.n));

  let filtre = 'hepsi', ara = '';
  function ciz() {
    const q = ara.toLocaleLowerCase('tr');
    const gor = liste.filter(u => (filtre === 'hepsi' || (filtre === 'ogretmen' ? u.rol === 'ogretmen' : filtre === 'yeni' ? yeniler.includes(u) : u.rol !== 'ogretmen'))
      && (!q || (u.ad + ' ' + u.eposta).toLocaleLowerCase('tr').includes(q)));
    app.querySelector('#uyeListe').innerHTML = gor.length ? gor.map(u => `
      <div class="uye-satir${yeniler.includes(u) ? ' yeni' : ''}">
        <span class="avatar" aria-hidden="true">${esc((u.ad || u.eposta || '?')[0].toLocaleUpperCase('tr'))}</span>
        <div class="uye-kim">
          <b>${esc(u.ad || '(adsız)')}${yeniler.includes(u) ? ' <span class="yeni-rozet">YENİ</span>' : ''}</b>
          <span>${esc(u.eposta || '')}</span>
          <small>${u.rol === 'ogretmen' ? '🍎 Öğretmen' : `🎒 ${u.sinif ? u.sinif + '. sınıf ' : ''}öğrenci`} · kayıt: ${tarih(u.kayit)} · son giriş: ${tarih(u.son_giris)}${u.dogrulandi ? '' : ' · <em class="uye-uyari">e-posta doğrulanmadı</em>'}</small>
        </div>
        <div class="uye-etiket">${u.biten_oyun ? `<span>🎲 ${u.biten_oyun}</span>` : ''}${u.sinifta ? '<span>🏫 sınıfta</span>' : ''}</div>
      </div>`).join('') : '<p class="onay-bos">Bu filtrede kimse yok.</p>';
  }

  app.innerHTML = `
    <div class="uye-ozet">
      <div><b>${liste.length}</b><small>toplam üye</small></div>
      <div><b>${ogr.length}</b><small>öğrenci</small></div>
      <div><b>${ogt.length}</b><small>öğretmen</small></div>
      <div><b>${liste.filter(u => new Date(u.kayit) >= gunBasi(6)).length}</b><small>son 7 gün</small></div>
      <div class="${liste.some(u => new Date(u.kayit) >= gunBasi(0)) ? 'on' : ''}"><b>${liste.filter(u => new Date(u.kayit) >= gunBasi(0)).length}</b><small>bugün</small></div>
    </div>
    ${yeniler.length ? `<p class="uye-yeni-not">🎉 Son bakışından (${tarih(sonBakis)}) bu yana <b>${yeniler.length} yeni üye</b> var.</p>` : ''}
    <div class="uye-sinif">${sinifSay.map(x => `<div><span>${x.s}. sınıf</span><i style="width:${x.n / enCok * 100}%"></i><b>${x.n}</b></div>`).join('')}</div>
    <div class="filters uye-filtre" role="group" aria-label="Filtre">
      <button class="chip" data-f="hepsi" aria-pressed="true">Tümü</button>
      ${yeniler.length ? `<button class="chip" data-f="yeni" aria-pressed="false">🎉 Yeni (${yeniler.length})</button>` : ''}
      <button class="chip" data-f="ogrenci" aria-pressed="false">🎒 Öğrenciler</button>
      <button class="chip" data-f="ogretmen" aria-pressed="false">🍎 Öğretmenler</button>
      <input class="input" id="uyeAra" placeholder="🔎 Ad ya da e-posta ara…" autocomplete="off">
    </div>
    <div id="uyeListe" class="uye-liste"></div>`;
  app.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => {
    filtre = b.dataset.f; app.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); ciz();
  }));
  app.querySelector('#uyeAra').addEventListener('input', e => { ara = e.target.value.trim(); ciz(); });
  ciz();
})();
