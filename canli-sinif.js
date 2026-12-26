/* Canlı Sınıf: kâğıt kartlarla anlık yoklama. Öğrencide cihaz gerekmez; öğretmen kartları kamerayla okur.
   İki kullanım: telefonda tek başına ya da 6 haneli kodla tahtadaki Ders Modu'na bağlı. */
(function () {
  initPage();
  const root = document.getElementById('canli'), kok = document.documentElement;
  const ses = ad => { try { Ses.cal(ad); } catch (e) {} };
  let kam = null, bag = null, mevcut = store.get('hip_mevcut', 30);
  const birak = () => { if (kam) kam.kapat(); kam = null; if (bag) bag.kapat(); bag = null; };
  addEventListener('pagehide', birak);

  function giris(mesaj) {
    birak(); kok.classList.remove('dm-ders');
    root.innerHTML = `<article class="dm-kart cs-giris"><small class="dm-kod">Öğretmen için · öğrencide cihaz gerekmez</small><h1>📷 Canlı Sınıf</h1>
      <p class="dm-cikti">Soruyu sorun, öğrenciler kartını kaldırsın, telefonunuz cevapları saysın.</p>
      <ol class="cs-adim"><li><b>Kartları bir kez yazdırın.</b> Her öğrenci sınıf listesindeki numarasının kartını alır.<br><a class="btn btn-lilac" href="materyal/cevap-kartlari.pdf" target="_blank" rel="noopener">🖨️ 40 kartı aç / yazdır</a></li>
        <li><b>Öğrenci cevabının harfini yukarı getirir.</b> Kart hangi kenarı yukarıdaysa cevap odur.</li>
        <li><b>Kamerayı sınıfa tutun.</b> Okunan kartın üstünde yeşil im çıkar.</li></ol>
      ${mesaj ? `<p class="cs-uyari" role="alert">${mesaj}</p>` : ''}
      <label class="cs-mevcut">Sınıf mevcudu <input type="number" id="csMevcut" min="1" max="40" inputmode="numeric" value="${mevcut}"></label>
      <button class="btn btn-yellow dm-basla" id="csBasla">📷 Kartları oku</button>
      <form class="cs-bagla" id="csBagla"><label for="csKod"><b>Tahtada Ders Modu açık mı?</b> Tahtadaki 6 haneli kodu yazın:</label><div><input id="csKod" inputmode="numeric" autocomplete="off" maxlength="6" pattern="[0-9]{6}" placeholder="000000" required><button class="btn btn-mint">🔗 Bağlan</button></div></form>
      <p class="cs-gizli">🔒 Kamera görüntüsü yalnızca bu cihazda işlenir; kaydedilmez ve gönderilmez.</p></article>`;
    const M = root.querySelector('#csMevcut');
    M.addEventListener('change', () => { mevcut = Math.min(40, Math.max(1, Math.round(+M.value) || 30)); M.value = mevcut; store.set('hip_mevcut', mevcut); });
    root.querySelector('#csBasla').addEventListener('click', () => okut(1));
    root.querySelector('#csBagla').addEventListener('submit', e => { e.preventDefault(); const k = root.querySelector('#csKod').value.trim(); if (/^\d{6}$/.test(k)) bagli(k); });
  }

  const iskelet = (baslik, son) => { kok.classList.add('dm-ders'); root.innerHTML = `<div class="cs-okut"><header><button class="dm-cik" id="csCik" aria-label="Çık">✕</button><b id="csBaslik">${baslik}</b><span id="csSay" aria-live="polite">0 / ${mevcut}</span></header><div id="csKamera"></div><footer><p id="csEksik"></p><div><button class="kz-mini" id="csSil">↺ Sıfırla</button>${son}</div></footer></div>`; root.querySelector('#csCik').addEventListener('click', () => giris()); root.querySelector('#csSil').addEventListener('click', () => kam && kam.sifirla()); };
  function durumYaz(c) {
    const n = Object.keys(c).length, eksik = Array.from({ length: mevcut }, (_, i) => i + 1).filter(k => !c[k]), S = root.querySelector('#csSay'), E = root.querySelector('#csEksik'); if (!S) return;
    S.textContent = `${n} / ${mevcut}`; S.classList.toggle('tamam', !eksik.length);
    E.textContent = !n ? 'Henüz kart okunmadı.' : !eksik.length ? '✓ Bütün kartlar okundu' : eksik.length <= 12 ? `Okunmayan: ${eksik.join(', ')}` : `${eksik.length} kart bekleniyor`;
  }

  // ---------- Tek başına ----------
  async function okut(no) {
    if (kam) kam.kapat();
    iskelet(`${no}. soru`, '<button class="btn btn-yellow" id="csBitir">✓ Sonucu gör</button>');
    let c = {}; durumYaz(c);
    root.querySelector('#csBitir').addEventListener('click', () => { const s = kam ? kam.cevap : c; if (kam) kam.kapat(); kam = null; sonuc(no, s); });
    const k = await KartKamera.ac(root.querySelector('#csKamera'), x => { if (Object.keys(x).length > Object.keys(c).length) ses('parilti'); c = x; durumYaz(c); });
    if (root.querySelector('#csKamera')) kam = k; else k.kapat();
  }
  function sonuc(no, c, dogru) {
    kok.classList.remove('dm-ders'); const d = KartKamera.dagilim(c), n = d.reduce((a, b) => a + b, 0), en = Math.max(1, ...d), kim = h => Object.keys(c).map(Number).filter(k => c[k] === h).sort((a, b) => a - b);
    root.innerHTML = `<article class="dm-kart cs-sonuc"><small class="dm-kod">${no}. soru · ${n} cevap</small><h1>${dogru ? `${d['ABCD'.indexOf(dogru)]} öğrenci doğru yaptı` : 'Doğru cevap hangisi?'}</h1>
      <div class="cs-sutun">${'ABCD'.split('').map((h, i) => `<button data-h="${h}" class="${dogru ? (h === dogru ? 'iyi' : 'soluk') : ''}" aria-pressed="${h === dogru}"><em>${d[i]}</em><i style="height:${Math.round(d[i] / en * 130) + 6}px"></i><b>${h}</b></button>`).join('')}</div>
      ${dogru ? `<div class="dm-hazir"><b>Yeniden bakılacak kartlar</b><ul>${'ABCD'.split('').filter(h => h !== dogru && kim(h).length).map(h => `<li>${h} diyenler: ${kim(h).join(', ')}</li>`).join('') || '<li>Yok, herkes doğru yaptı 🎉</li>'}</ul></div>` : '<p class="dm-cikti">Doğru harfe dokunun.</p>'}
      <div class="dm-dugme"><button class="btn btn-yellow" id="csSonraki">📷 ${no + 1}. soruya geç</button><button class="kz-mini" id="csBit">Bitir</button></div></article>`;
    root.querySelectorAll('[data-h]').forEach(b => b.addEventListener('click', () => { if (!dogru) ses('dogru'); sonuc(no, c, b.dataset.h); }));
    root.querySelector('#csSonraki').addEventListener('click', () => okut(no + 1)); root.querySelector('#csBit').addEventListener('click', () => giris());
    scrollTo({ top: 0, behavior: 'instant' });
  }

  // ---------- Tahtaya bağlı ----------
  async function bagli(kod) {
    birak(); iskelet('Tahtaya bağlanılıyor…', '<span class="cs-canli">🔗 Tahtaya bağlı</span>'); durumYaz({});
    let soru = null, tahta = false;
    const bek = setTimeout(() => { if (!tahta) giris('Bu kodla açık bir tahta bulunamadı. Kodu ve interneti kontrol edin.'); }, 9000);
    const b = bag = KartKamera.kanal(kod, m => {
      if (m.t === 'soru') {
        tahta = true; clearTimeout(bek); const B = root.querySelector('#csBaslik'); if (!B) return;
        if (soru !== m.id) { soru = m.id; if (kam) kam.sifirla(); }
        B.textContent = m.acik ? `${m.no}. soru bitti` : `${m.no}. soru / ${m.toplam}`;
      } else if (m.t === 'son') { clearTimeout(bek); giris('Tahtadaki çıkış bileti bitti. 👏'); }
    }, s => { if (s === 'bagli') b.gonder({ t: 'merhaba' }); else if (s === 'hata') { clearTimeout(bek); if (bag === b) giris('Bağlantı kurulamadı. İnterneti kontrol edip yeniden deneyin.'); } });
    const k = await KartKamera.ac(root.querySelector('#csKamera'), x => { durumYaz(x); if (soru !== null) b.gonder({ t: 'cevap', id: soru, c: x }); });
    if (bag === b && root.querySelector('#csKamera')) kam = k; else k.kapat();
  }
  const ilk = new URLSearchParams(location.search).get('kod');
  if (/^\d{6}$/.test(ilk || '')) bagli(ilk); else giris();
})();
