/* Sınıfça Yarış (tahta ekranı). İki kullanım:
   - Kendi cihazlarıyla: öğrenciler Hipotenüs uygulamasındaki Oyuna Katıl ekranından (katil.html) kod ve takma adla girer, puan doğruluk + biraz hız.
   - Takımlarla: 2-4 takım tahtada sırayla cevaplar; bilemezse soru sıradaki takıma yarım puanla geçer. */
(function () {
  initPage();
  const root = document.getElementById('ders'), kok = document.documentElement, H = 'ABCD', MADALYA = ['🥇', '🥈', '🥉'];
  const ses = ad => { try { Ses.cal(ad); } catch (e) {} };
  const set = YARISLAR.find(s => s.id === new URLSearchParams(location.search).get('set')) || YARISLAR[0];
  const TAKIM = [['Sarı Takım', '#FFD84D'], ['Yeşil Takım', '#9EE6C9'], ['Mor Takım', '#D2B4F5'], ['Pembe Takım', '#FFB9D0']];
  let O = null, saat = null; // O: yürüyen oyun
  const dur = () => { clearInterval(saat); saat = null; };
  const sirali = () => [...O.oyuncu.values()].sort((a, b) => b.puan - a.puan || a.no - b.no);
  const sahne = h => { root.innerHTML = `<div class="yr">${h}</div>`; root.querySelector('#yrCik')?.addEventListener('click', cik); };
  const ust = (sol, sag) => `<header class="yr-ust"><button class="dm-cik" id="yrCik" aria-label="Oyundan çık">✕</button><b>${sol}</b><span>${sag || ''}</span></header>`;
  const hazirla = () => set.sorular.map(q => ({ ...q, sik: Yaris.karistir(q.sec.map(([y, n], i) => ({ y, n, d: i === 0 }))) }));
  function birak() { dur(); if (O && O.kanal) { const k = O; if (k.asama !== 'son') k.yay({ t: 'hal', asama: 'kapandi' }); setTimeout(() => { k.kanal.kapat(); k.gelenK.kapat(); }, 500); } O = null; removeEventListener('beforeunload', uyar); }
  const uyar = e => { e.preventDefault(); e.returnValue = ''; };
  function cik() { if (O && O.asama !== 'son' && !confirm('Oyun bitirilsin mi? Puanlar silinir.')) return; birak(); giris(); }

  function giris(m) {
    kok.classList.remove('dm-ders');
    root.innerHTML = `<article class="dm-kart yr-giris"><small class="dm-kod">${set.sinif}. Sınıf · ${set.konu}</small><h1>${set.ik} Sınıfça Yarış: ${set.ad}</h1><p class="dm-cikti">${set.sorular.length} soru. Soru tahtada çıkar, bütün sınıf cevaplar.</p>
      ${m ? `<p class="yr-uyari" role="alert">${m}</p>` : ''}
      <div class="yr-sec"><button id="yrCihaz"${Yaris.CIHAZLI ? '' : ' disabled'}><span>📱</span><b>Kendi cihazlarıyla</b><small>${Yaris.CIHAZLI ? 'Öğrenciler tahtadaki kodla Hipotenüs uygulamasından katılır.' : 'Hipotenüs uygulamasının yeni sürümüyle açılacak.'}</small></button>
      <div><span>👥</span><b>Takımlarla tahtada</b><small>Öğrencide cihaz gerekmez. Takımlar sırayla tahtaya dokunur.</small><p>${[2, 3, 4].map(n => `<button class="btn btn-lilac" data-n="${n}">${n} takım</button>`).join('')}</p></div></div></article>`;
    root.querySelector('#yrCihaz').addEventListener('click', lobi);
    root.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => takimBasla(+b.dataset.n)));
  }

  // ================= Kendi cihazlarıyla =================
  function lobi() {
    if (!Yaris.varMi() || !navigator.onLine) return giris('İnternet bağlantısı yok. Takımlarla tahtada oynayabilirsiniz.');
    const kod = Yaris.kodUret(); O = { kod, asama: 'bekle', n: -1, oyuncu: new Map(), atilan: new Set(), sorular: hazirla(), kayit: [], son: null };
    const o = O; let sayac = 0;
    o.kanal = Yaris.dinle(kod, 't', () => {}, s => { if (O !== o) return; if (s === 'SUBSCRIBED') { o.bagli = true; lobiListe(); } else if (s === 'CHANNEL_ERROR' && !o.bagli) { birak(); giris('Bağlantı kurulamadı. İnterneti kontrol edip yeniden deneyin.'); } });
    o.yay = p => o.kanal.gonder(p);
    o.gelenK = Yaris.dinle(kod, 'o', m => {
      if (O !== o || typeof m.id !== 'string' || m.id.length > 20 || o.atilan.has(m.id)) return;
      let u = o.oyuncu.get(m.id);
      if (m.t === 'gir') {
        if (!u) {
          if (o.oyuncu.size >= 60) return o.yay({ t: 'dolu', kime: m.id });
          let ad = Yaris.temizAd(m.ad) || 'Oyuncu', a = ad, i = 2; const al = x => [...o.oyuncu.values()].some(y => y.ad.toLocaleLowerCase('tr') === x.toLocaleLowerCase('tr')); while (al(a)) a = `${ad.slice(0, 11)} ${i++}`;
          u = { id: m.id, ad: a, puan: 0, dogru: 0, no: sayac++ }; o.oyuncu.set(m.id, u); ses('parilti'); lobiListe(); sayim();
        }
        o.yay({ ...hal(), kime: m.id, ad: u.ad, cevap: o.asama === 'soru' && o.verilen.has(m.id) ? o.verilen.get(m.id).c : undefined, puan: u.puan });
      } else if (m.t === 'cevap' && u && o.asama === 'soru' && m.s === o.n && !o.verilen.has(m.id) && Number.isInteger(m.c) && m.c >= 0 && m.c < 4) {
        o.verilen.set(m.id, { c: m.c, sure: Math.max(0, (o.bitis - Date.now()) / 1000) }); sayim();
        if (o.verilen.size >= o.oyuncu.size) setTimeout(() => { if (O === o && o.asama === 'soru') sonucAc(); }, 500);
      }
    });
    kok.classList.add('dm-ders'); addEventListener('beforeunload', uyar);
    sahne(`${ust('Oyuna katılın')}<section class="yr-lobi"><div class="yr-kod"><p>Hipotenüs uygulamasını açın:<b>🎮 Oyuna Katıl’a basın</b></p><p>Kodu yazın:<strong>${kod.slice(0, 3)} ${kod.slice(3)}</strong></p></div><figure class="yr-indir">${Yaris.karekod('https://hipotenusmatematik.com/katil.html')}<figcaption>Uygulama yoksa okutup indirin</figcaption></figure></section>
      <section class="yr-gelen"><p id="yrSay" aria-live="polite">Bağlanıyor…</p><div id="yrAd"></div></section><footer class="yr-alt"><small>Uygun olmayan adı silmek için üstüne dokunun.</small><button class="btn btn-yellow" id="yrBasla" disabled>▶ Oyunu başlat</button></footer>`);
    root.querySelector('#yrBasla').addEventListener('click', () => soruAc(0));
  }
  function lobiListe() {
    const L = root.querySelector('#yrAd'); if (!L) return; const o = O;
    root.querySelector('#yrSay').textContent = o.oyuncu.size ? `${o.oyuncu.size} öğrenci katıldı` : 'Öğrenciler bekleniyor…'; root.querySelector('#yrBasla').disabled = !o.oyuncu.size;
    L.innerHTML = [...o.oyuncu.values()].map(u => `<button data-id="${esc(u.id)}" title="Oyundan çıkar">${esc(u.ad)}</button>`).join('');
    L.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { const u = o.oyuncu.get(b.dataset.id); if (u && confirm(`${u.ad} oyundan çıkarılsın mı?`)) { o.oyuncu.delete(u.id); o.atilan.add(u.id); o.yay({ t: 'cikar', kime: u.id }); lobiListe(); } }));
  }
  const duz = s => String(s).replace(/<[^>]+>/g, '');
  // Öğrenci cihazlarına giden durum; doğru cevap süre bitmeden gönderilmez
  function hal() {
    const o = O; if (o.asama === 'bekle') return { t: 'hal', asama: 'bekle' }; if (o.asama === 'son') return o.son;
    const q = o.sorular[o.n], p = { t: 'hal', asama: o.asama, n: o.n, toplam: o.sorular.length, s: duz(q.s), sec: q.sik.map(x => x.y) };
    if (o.asama === 'soru') p.kalan = Math.max(0, o.bitis - Date.now()); else Object.assign(p, o.sonuc);
    return p;
  }
  const soruHtml = (q, durum, sayi) => `<div class="yr-soru"><h2>${q.s}</h2>${Yaris.sekil(q.sekil)}</div><ol class="yr-sik">${q.sik.map((x, i) => `<li><button data-i="${i}" class="s${i}${durum ? (x.d ? ' iyi' : ' soluk') : ''}"${durum === null ? '' : ' disabled'}><b>${H[i]}</b><span>${x.y}${durum && sayi && sayi[i] && x.n ? `<small>${x.n}</small>` : ''}</span>${sayi ? `<em>${sayi[i]} 👤</em>` : ''}</button></li>`).join('')}</ol>`;
  function sayim() { const e = root.querySelector('#yrCevap'); if (e && O && O.verilen) e.textContent = `${O.verilen.size} / ${O.oyuncu.size} cevap`; }
  function soruAc(n) {
    const o = O, q = o.sorular[n]; dur(); o.n = n; o.asama = 'soru'; o.verilen = new Map(); o.bitis = Date.now() + q.sn * 1000;
    sahne(`${ust(`Soru ${n + 1} / ${o.sorular.length}`, `<i id="yrCevap"></i> <i class="yr-sn" id="yrSn">${q.sn}</i>`)}<section class="yr-sahne">${soruHtml(q, false)}</section><footer class="yr-alt"><small>Öğrenciler cevabı kendi ekranından verir.</small><button class="btn btn-lilac" id="yrBitir">Cevabı göster</button></footer>`);
    sayim(); o.yay(hal()); root.querySelector('#yrBitir').addEventListener('click', sonucAc);
    saat = setInterval(() => { const k = Math.ceil((o.bitis - Date.now()) / 1000), e = root.querySelector('#yrSn'); if (e) { e.textContent = Math.max(0, k); e.classList.toggle('az', k <= 5); } if (k <= 0) sonucAc(); }, 200);
  }
  function sonucAc() {
    const o = O; if (!o || o.asama !== 'soru') return; dur(); o.asama = 'sonuc';
    const q = o.sorular[o.n], d = q.sik.findIndex(x => x.d), sayi = [0, 0, 0, 0], r = {};
    // Doğruluk 700, hız en çok 300 puan: acele eden değil doğru yapan kazansın
    for (const u of o.oyuncu.values()) { const v = o.verilen.get(u.id); u.kazan = 0; if (v) { sayi[v.c]++; if (v.c === d) { u.kazan = 700 + Math.round(300 * Math.min(1, v.sure / q.sn)); u.puan += u.kazan; u.dogru++; } } }
    sirali().forEach((u, i) => { const v = o.verilen.get(u.id); r[u.id] = [v ? v.c : -1, u.kazan, u.puan, i + 1]; });
    const say = o.verilen.size; o.kayit[o.n] = [sayi[d], o.oyuncu.size]; o.sonuc = { d, cz: q.cz, r }; o.yay(hal()); ses('dogru');
    const son = o.n === o.sorular.length - 1;
    sahne(`${ust(`Soru ${o.n + 1} / ${o.sorular.length}`, `${say ? `${say} cevaptan ${sayi[d]} doğru` : 'Cevap gelmedi'}`)}<section class="yr-sahne">${soruHtml(q, true, sayi)}<p class="yr-cz">💡 ${q.cz}</p></section><footer class="yr-alt"><small></small><button class="btn btn-yellow" id="yrIleri">${son ? '🏆 Sonuçlar' : 'Sıralama ›'}</button></footer>`);
    root.querySelector('#yrIleri').addEventListener('click', () => (son ? bitir() : siralama()));
  }
  function siralama() {
    const o = O, L = sirali().slice(0, 5), en = Math.max(1, L[0] ? L[0].puan : 1);
    sahne(`${ust('Sıralama', `${o.n + 1} / ${o.sorular.length} soru`)}<section class="yr-sira"><ol>${L.map((u, i) => `<li><b>${i + 1}</b><span style="--g:${Math.round(u.puan / en * 100)}%">${esc(u.ad)}</span><em>${u.puan}</em></li>`).join('')}</ol></section><footer class="yr-alt"><small>Herkes kendi sırasını cihazında görür.</small><button class="btn btn-yellow" id="yrIleri">Sonraki soru ›</button></footer>`);
    root.querySelector('#yrIleri').addEventListener('click', () => soruAc(o.n + 1));
  }
  const zorlar = K => K.map((x, i) => ({ i, o: x && x[1] ? x[0] / x[1] : 1 })).filter(x => x.o < .6).sort((a, b) => a.o - b.o).slice(0, 3);
  function bitir() {
    const o = O; o.asama = 'son'; removeEventListener('beforeunload', uyar); const S = sirali(), r = {}; S.forEach((u, i) => { r[u.id] = [i + 1, u.puan, u.dogru]; });
    o.son = { t: 'hal', asama: 'son', toplam: o.sorular.length, kisi: S.length, r }; o.yay(o.son);
    const top = o.kayit.reduce((a, x) => a + x[0], 0), hep = o.kayit.reduce((a, x) => a + x[1], 0);
    sonEkran(S.slice(0, 3).map(u => [u.ad, `${u.puan} puan`]), hep ? `Sınıfça doğru oranı: %${Math.round(top / hep * 100)}` : '', o.kayit.map(x => `${x[0]}/${x[1]} doğru`));
  }
  function sonEkran(ilk, alt, oran) {
    const o = O, z = zorlar(o.kayit); ses('tebrik'); try { confetti(); } catch (e) {}
    sahne(`${ust('Oyun bitti', alt)}<section class="yr-sahne"><div class="yr-kursu">${[1, 0, 2, 3].filter(i => ilk[i]).map(i => [i, ilk.findIndex(x => x[1] === ilk[i][1])]).map(([i, m]) => `<div class="k${m}"><span>${MADALYA[m] || ''}</span><b>${esc(ilk[i][0])}</b><em>${ilk[i][1]}</em></div>`).join('')}</div>
      <div class="yr-tekrar"><b>${z.length ? 'Yeniden bakılacak konular' : 'Bütün konular iyi gitti 👏'}</b>${z.map(x => `<p>${o.sorular[x.i].ad} <small>${oran[x.i]}</small></p>`).join('')}</div></section><footer class="yr-alt"><small></small><button class="btn btn-yellow" id="yrYeni">↻ Yeniden oyna</button></footer>`);
    root.querySelector('#yrYeni').addEventListener('click', () => { birak(); giris(); });
  }

  // ================= Takımlarla tahtada =================
  function takimBasla(k) { O = { asama: 'takim', n: 0, k, puan: Array(k).fill(0), sorular: hazirla(), kayit: [] }; kok.classList.add('dm-ders'); addEventListener('beforeunload', uyar); takimSoru(); }
  function takimSoru() {
    const o = O, q = o.sorular[o.n], ilk = o.n % o.k; let sira = ilk, deneme = 0; const kapali = new Set();
    const serit = () => `<div class="yr-takim">${o.puan.map((p, i) => `<div class="${i === sira ? 'on' : ''}" style="--r:${TAKIM[i][1]}"><b>${TAKIM[i][0]}</b><em>${p}</em></div>`).join('')}</div>`;
    function ciz(bitti, mesaj) {
      const son = o.n === o.sorular.length - 1;
      sahne(`${ust(`Soru ${o.n + 1} / ${o.sorular.length}`)}${serit()}<section class="yr-sahne">${soruHtml(q, bitti ? true : null)}<p class="yr-cz" aria-live="polite">${mesaj}</p></section><footer class="yr-alt"><small></small>${bitti ? `<button class="btn btn-yellow" id="yrIleri">${son ? '🏆 Sonuçlar' : 'Sonraki soru ›'}</button>` : '<button class="kz-mini" id="yrPas">Pas geç</button>'}</footer>`);
      root.querySelectorAll('[data-i]').forEach(b => { const i = +b.dataset.i; if (kapali.has(i) && !bitti) { b.disabled = true; b.classList.add('soluk'); } b.addEventListener('click', () => sec(i)); });
      root.querySelector('#yrPas')?.addEventListener('click', () => gec(`${TAKIM[sira][0]} pas geçti.`));
      root.querySelector('#yrIleri')?.addEventListener('click', () => { if (son) { o.asama = 'son'; removeEventListener('beforeunload', uyar); takimSon(); } else { o.n++; takimSoru(); } });
    }
    function gec(m) {
      deneme++; if (deneme >= Math.min(o.k, 3)) { o.kayit[o.n] = [0, 1]; return ciz(true, `${m} 💡 ${q.cz}`); }
      sira = (sira + 1) % o.k; ciz(false, `${m} Sıra <b>${TAKIM[sira][0]}</b>’da: doğru cevap 50 puan.`);
    }
    function sec(i) {
      if (q.sik[i].d) { const p = deneme ? 50 : 100; o.puan[sira] += p; o.kayit[o.n] = [deneme ? 0 : 1, 1]; ses('dogru'); return ciz(true, `✓ ${TAKIM[sira][0]} +${p} puan! 💡 ${q.cz}`); }
      ses('yanlis'); kapali.add(i); gec(`${H[i]} değil: ${q.sik[i].n.charAt(0).toLocaleLowerCase('tr') + q.sik[i].n.slice(1)}.`);
    }
    ciz(false, `Sıra <b>${TAKIM[sira][0]}</b>’da: doğru cevap 100 puan.`);
  }
  function takimSon() {
    const o = O, L = o.puan.map((p, i) => [TAKIM[i][0], p]).sort((a, b) => b[1] - a[1]), esit = L.filter(x => x[1] === L[0][1]);
    sonEkran(L.map(x => [x[0], `${x[1]} puan`]), esit.length > 1 ? 'Berabere!' : `Kazanan: ${L[0][0]}`, o.kayit.map(() => 'ilk denemede bulunamadı'));
  }
  addEventListener('pagehide', () => { if (O && O.kanal && O.asama !== 'son') O.yay({ t: 'hal', asama: 'kapandi' }); });
  giris();
})();
