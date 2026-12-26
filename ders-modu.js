/* Ders Modu: öğretmen "Dersi başlat"a basar, 40 dakikalık ders tahtada adım adım akar.
   Adresler: ders-modu.html (liste), ?ders=kimlik (ders kartı), ?ders=kimlik&adim=2 (o adımdan devam) */
(function () {
  initPage();
  const root = document.getElementById('ders'), kok = document.documentElement;
  const q = new URLSearchParams(location.search);
  const ses = ad => { try { Ses.cal(ad); } catch (e) {} };
  const DUR = ['Çoğu yaptı', 'Yarısı yaptı', 'Azı yaptı'];
  let D = null, adim = -1, saat = null, notAcik = false;
  let sayim = null; // kâğıt kartlarla sayım: { kod, bag, telefon, kam, cevap: [soru başına { kartNo: harf }] }
  let bilet = []; // çıkış biletinde öğretmenin işaretlediği sınıf durumu (0, 1, 2)

  const toplam = d => d.adimlar.reduce((t, a) => t + a.dk, 0);
  const adres = () => { try { history.replaceState(null, '', D ? `?ders=${D.id}${adim >= 0 ? `&adim=${adim + 1}` : ''}` : location.pathname); } catch (e) {} };
  const durdur = () => { clearInterval(saat); saat = null; if (sayim && sayim.kam) { sayim.kam.kapat(); sayim.kam = null; } };
  const kartBirak = () => { if (!sayim) return; if (sayim.kam) sayim.kam.kapat(); if (sayim.bag) { const b = sayim.bag; b.gonder({ t: 'son' }); setTimeout(() => b.kapat(), 600); } sayim = null; };

  function liste() {
    D = null; adim = -1; durdur(); kok.classList.remove('dm-ders'); adres();
    root.innerHTML = `<div class="dm-ust-yazi"><h1>🎬 Ders Modu</h1><p>40 dakikalık ders hazır: başlat, tahtada adım adım aksın.</p></div>
      <div class="dm-liste">${DERSLER.map(d => `<button class="dm-ders-kart" data-id="${d.id}"><small>${d.sinif}. Sınıf · ${d.kod}</small><b>${d.ad}</b><span>${d.konu} · ${toplam(d)} dk</span></button>`).join('')}</div>`;
    root.querySelectorAll('[data-id]').forEach(b => b.addEventListener('click', () => kart(DERSLER.find(d => d.id === b.dataset.id))));
  }

  function kart(d) {
    D = d; adim = -1; bilet = []; durdur(); kartBirak(); kok.classList.remove('dm-ders'); adres();
    const kagit = d.adimlar.find(a => a.tur === 'kagit');
    root.innerHTML = `<article class="dm-kart">
      <small class="dm-kod">${d.sinif}. Sınıf · ${d.konu} · ${d.kod}</small>
      <h1>${d.ad}</h1><p class="dm-cikti">🎯 ${d.cikti}</p>
      <ol class="dm-akis">${d.adimlar.map((a, i) => `<li><button data-a="${i}"><span class="dm-ik">${a.ik}</span><span><b>${a.ad}</b><small>${a.alt}</small></span><em>${a.dk} dk</em></button></li>`).join('')}</ol>
      <div class="dm-hazir"><b>Derse gelmeden</b><ul>${d.hazirlik.map(h => `<li>${h}</li>`).join('')}<li>İsterseniz <a href="canli-sinif.html">cevap kartlarını</a> dağıtın: çıkış biletini telefonunuz saysın.</li></ul>${kagit ? `<a class="kz-mini" href="${kagit.pdf}" target="_blank" rel="noopener">🖨️ Çalışma kâğıdını aç</a>` : ''}</div>
      <button class="btn btn-yellow dm-basla" id="dmBasla">▶ Dersi başlat · ${toplam(d)} dk</button></article>`;
    root.querySelector('#dmBasla').addEventListener('click', () => git(0));
    root.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => git(+b.dataset.a)));
  }

  // ---------- Ders akışı ----------
  function git(n) {
    durdur(); adim = n; adres(); kok.classList.add('dm-ders');
    if (n >= D.adimlar.length) return bitti();
    const a = D.adimlar[n], son = n === D.adimlar.length - 1;
    root.innerHTML = `<div class="dm-sahne">
      <header class="dm-cubuk"><button class="dm-cik" id="dmCik" aria-label="Dersten çık">✕</button>
        <nav aria-label="Ders adımları">${D.adimlar.map((x, i) => `<button data-a="${i}" class="${i === n ? 'on' : i < n ? 'gecti' : ''}"${i === n ? ' aria-current="step"' : ''}><span>${x.ik}</span><b>${x.ad}</b></button>`).join('')}</nav>
        <button class="dm-saat" id="dmSaat" title="Durdur / devam et"></button></header>
      <section class="dm-icerik" id="dmIcerik" tabindex="-1"></section>
      <aside class="dm-not" id="dmNot"${notAcik ? '' : ' hidden'}><p><b>Amaç</b> ${a.not.amac}</p><p><b>Sorun</b> ${a.not.sor}</p><p><b>Dikkat</b> ${a.not.yanilgi}</p></aside>
      <footer class="dm-alt"><button class="kz-mini" id="dmGeri"${n ? '' : ' disabled'}>‹ Geri</button><button class="kz-mini" id="dmNotAc" aria-expanded="${notAcik}">💡 Öğretmene not</button><button class="btn btn-yellow" id="dmIleri">${son ? 'Dersi bitir ✓' : `${D.adimlar[n + 1].ik} ${D.adimlar[n + 1].ad} ›`}</button></footer></div>`;
    root.querySelector('#dmCik').addEventListener('click', () => kart(D));
    root.querySelector('#dmGeri').addEventListener('click', () => git(n - 1));
    root.querySelector('#dmIleri').addEventListener('click', () => git(n + 1));
    root.querySelectorAll('nav [data-a]').forEach(b => b.addEventListener('click', () => git(+b.dataset.a)));
    root.querySelector('#dmNotAc').addEventListener('click', e => { notAcik = !notAcik; root.querySelector('#dmNot').hidden = !notAcik; e.currentTarget.setAttribute('aria-expanded', notAcik); });
    sayac(a.dk * 60);
    ({ isinma, gomulu, 'cit-avi': citAvi, kagit, bilet: biletAdim })[a.tur](root.querySelector('#dmIcerik'), a);
    scrollTo({ top: 0, behavior: 'instant' });
  }
  // Süre yalnızca yol gösterir: bitince uyarır, adımı kendiliğinden değiştirmez
  function sayac(sn) {
    const b = root.querySelector('#dmSaat'); let akiyor = true;
    const yaz = () => { b.textContent = sn > 0 ? `${akiyor ? '⏱' : '⏸'} ${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}` : '⏰ Süre doldu'; b.classList.toggle('az', sn <= 60); b.classList.toggle('dur', !akiyor); };
    b.addEventListener('click', () => { if (sn > 0) { akiyor = !akiyor; yaz(); } });
    saat = setInterval(() => { if (!akiyor) return; sn--; yaz(); if (sn <= 0) { durdur(); ses('parilti'); } }, 1000);
    yaz();
  }

  // ---------- 1. Isınma ----------
  const dikdortgen = ([w, h], u = 34) => `<svg class="dm-dik" viewBox="-30 -8 ${w * u + 40} ${h * u + 44}" role="img" aria-label="Kenarları ${w} ve ${h} birim olan dikdörtgen"><rect width="${w * u}" height="${h * u}" fill="#DDF6EC"/><path d="${Array.from({ length: w - 1 }, (_, i) => `M${(i + 1) * u} 0V${h * u}`).join('')}${Array.from({ length: h - 1 }, (_, i) => `M0 ${(i + 1) * u}H${w * u}`).join('')}" stroke="#A9DCC8"/><rect width="${w * u}" height="${h * u}" fill="none" stroke="#8A5A2B" stroke-width="6" stroke-linejoin="round"/><text x="${w * u / 2}" y="${h * u + 30}" text-anchor="middle">${w}</text><text x="-17" y="${h * u / 2 + 8}" text-anchor="middle">${h}</text></svg>`;
  function isinma(k, a) {
    let i = 0, acik = false;
    const ciz = () => {
      const s = a.sorular[i];
      k.innerHTML = `<div class="dm-soru"><small>${i + 1} / ${a.sorular.length}</small>${s.sekil ? dikdortgen(s.sekil) : ''}<h2>${s.s}</h2>
        <p class="dm-cevap" aria-live="polite">${acik ? s.c : ''}</p>
        <div class="dm-dugme">${acik ? (i < a.sorular.length - 1 ? '<button class="btn btn-mint" data-i>Sonraki soru ›</button>' : '<p class="dm-tamam">✓ Isınma tamam</p>') : '<button class="btn btn-lilac" data-c>👀 Cevabı göster</button>'}</div></div>`;
      k.querySelector('[data-c]')?.addEventListener('click', () => { acik = true; ses('dogru'); ciz(); });
      k.querySelector('[data-i]')?.addEventListener('click', () => { i++; acik = false; ciz(); });
    };
    ciz();
  }

  // ---------- 2. Keşif: sitedeki etkinlik dersin içinde açılır ----------
  function gomulu(k, a) { k.innerHTML = `<iframe class="dm-cerceve" src="${a.src}" title="${a.alt}"></iframe>`; }

  // ---------- 3. Yarışma: Çit Avı ----------
  function citAvi(k, a) {
    const AD = ['Mor Takım', 'Sarı Takım'], IK = ['🟣', '🟡'], puan = [0, 0];
    let t = 0, sira = 0, bulunan = [], sec = [], mesaj = '', iyi = false, bitti = false;
    const ciz = () => {
      const C = a.cevreler[t], kac = Math.floor(C / 4), tamam = bulunan.length === kac, son = t === a.cevreler.length - 1;
      const u = 118 / (C / 2), kucuk = b => `<figure class="o${b.o}"><svg viewBox="-3 -3 ${b.w * u + 6} ${b.h * u + 6}" width="${b.w * u + 6}" height="${b.h * u + 6}" aria-hidden="true"><rect width="${b.w * u}" height="${b.h * u}" rx="2"/></svg><figcaption>${b.w} ve ${b.h}</figcaption></figure>`;
      k.innerHTML = `<div class="dm-av">
        <div class="dm-puan">${[0, 1].map(i => `<span class="o${i}${!bitti && sira === i ? ' sira' : ''}">${IK[i]} ${AD[i]} <b>${puan[i]}</b></span>`).join('')}</div>
        ${bitti ? `<div class="dm-kazanan">🏆<h2>${IK[puan[0] > puan[1] ? 0 : 1]} ${AD[puan[0] > puan[1] ? 0 : 1]} kazandı!</h2><p>Bir uzun ve bir kısa kenarın toplamı, <b>çevrenin yarısıdır</b>.</p><button class="btn btn-lilac" data-yeni>↻ Yeniden oyna</button></div>`
        : `<h2>Çevresi <b>${C} m</b> olan bir dikdörtgen bul</h2>
        <div class="dm-secilen"><span>${sec[0] ?? '?'}</span><i>ve</i><span>${sec[1] ?? '?'}</span></div>
        <p class="dm-mesaj ${iyi ? 'iyi' : ''}" aria-live="polite">${mesaj || `${IK[sira]} Sıra <b>${AD[sira]}</b>’da: iki kenar seç.`}</p>
        ${tamam ? `<button class="btn btn-yellow" data-tur>${son ? '🏁 Sonucu gör' : `${a.cevreler[t + 1]} metreye geç ›`}</button>` : `<div class="dm-sayilar">${Array.from({ length: C / 2 }, (_, i) => `<button data-n="${i + 1}">${i + 1}</button>`).join('')}</div>`}
        <div class="dm-bulunan"><small>Bulunan: ${bulunan.length} / ${kac}</small><div>${bulunan.map(kucuk).join('')}</div></div>`}</div>`;
      k.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => sayi(+b.dataset.n)));
      k.querySelector('[data-tur]')?.addEventListener('click', () => { mesaj = ''; iyi = false; sec = []; if (son) { bitti = true; ses('tebrik'); try { confetti(); } catch (e) {} } else { t++; bulunan = []; } ciz(); });
      k.querySelector('[data-yeni]')?.addEventListener('click', () => citAvi(k, a));
    };
    function sayi(n) {
      if (sec.length === 2) { sec = []; mesaj = ''; iyi = false; }
      sec.push(n);
      if (sec.length < 2) return ciz();
      const C = a.cevreler[t], w = Math.max(...sec), h = Math.min(...sec), P = 2 * (w + h), eski = sira;
      const cift = bulunan.some(b => b.w === w);
      if (P !== C) { iyi = false; mesaj = `${w} + ${h} = ${w + h}, 2 × ${w + h} = <b>${P} m</b>. ${C} m olmalıydı.`; ses('yanlis'); }
      else if (cift) { iyi = false; mesaj = `Doğru ama ${w} ve ${h} daha önce bulundu.`; ses('yanlis'); }
      else { iyi = true; puan[sira]++; bulunan.push({ w, h, o: sira }); mesaj = `${w} + ${h} = ${w + h}, 2 × ${w + h} = <b>${P} m</b>. ${IK[sira]} 1 puan!`; ses('dogru'); }
      sira = 1 - eski;
      if (bulunan.length < Math.floor(C / 4)) mesaj += ` Sıra ${IK[sira]} <b>${AD[sira]}</b>’da.`; else mesaj += ' Hepsi bulundu!';
      ciz();
    }
    ciz();
  }

  // ---------- 4. Çalışma kâğıdı ----------
  function kagit(k, a) {
    k.innerHTML = `<div class="dm-kagit"><a href="${a.pdf}" target="_blank" rel="noopener"><img src="${a.resim}" alt="Çalışma kâğıdı önizlemesi"></a><div><h2>Kâğıtları dağıtın</h2><p>Öğrenciler ${a.alt.split(',')[0]} üzerinde <b>bireysel</b> çalışır. Bitiren, sıra arkadaşıyla cevabını karşılaştırır.</p><a class="btn btn-lilac" href="${a.pdf}" target="_blank" rel="noopener">🖨️ Aç / yazdır</a><p class="dm-ufak">Kâğıt dağıtamıyorsanız açıp tahtaya yansıtın.</p></div></div>`;
  }

  // ---------- 5. Çıkış bileti ----------
  function biletAdim(k, a) {
    let i = 0, acik = false;
    const cev = () => (sayim && sayim.cevap[i]) || {}, adet = () => Object.keys(cev()).length;
    const duyur = () => { if (sayim && sayim.bag) sayim.bag.gonder({ t: 'soru', id: i, no: i + 1, toplam: a.sorular.length, acik }); };
    const canli = () => { const e = k.querySelector('#dmKartSay'); if (e) e.innerHTML = kartDurum(); };
    const kartDurum = () => `${sayim.telefon ? '🔗 Telefon bağlı' : sayim.kam ? '📷 Kamera açık' : '⏳ Telefon bekleniyor'} · <b>${adet()} kart okundu</b>`;
    // Cevaplar geldikçe yalnızca sayı görünür; dağılım cevap açılınca (öğrenciler birbirine bakmasın)
    const al = (n, c) => { if (acik && n === i) return; sayim.cevap[n] = c; canli(); };
    function kartAc() {
      sayim = { kod: KartKamera.kodUret(), cevap: [], telefon: false, kam: null };
      sayim.bag = KartKamera.kanal(sayim.kod, m => {
        if (!sayim) return;
        if (m.t === 'merhaba') { sayim.telefon = true; duyur(); ciz(); } else if (m.t === 'cevap' && m.id === i) al(i, KartKamera.temiz(m.c));
      }, s => { if (sayim) { sayim.sorun = s === 'hata'; canli(); } });
      ciz();
    }
    async function kamera() { const yer = k.querySelector('#dmKamera'); if (!yer || sayim.kam) return; const n = i, x = await KartKamera.ac(yer, c => { if (sayim) al(n, c); }); if (sayim && !acik && i === n && k.isConnected) { sayim.kam = x; canli(); } else x.kapat(); }
    const kartHtml = () => !sayim ? '<button class="kz-mini" data-kart>📷 Kartlarla say</button>'
      : `<div class="dm-kartlar">${sayim.telefon ? '' : `<p>Telefonda <b>hipotenusmatematik.com/canli-sinif.html</b> açın, kodu yazın: <strong>${sayim.kod.slice(0, 3)} ${sayim.kod.slice(3)}</strong></p><button class="kz-mini" data-kam>Bu cihazın kamerasını kullan</button>`}<div id="dmKamera"></div><p id="dmKartSay" aria-live="polite">${kartDurum()}</p></div>`;
    const ciz = () => {
      if (!k.isConnected) return;
      if (sayim && sayim.kam) { sayim.kam.kapat(); sayim.kam = null; }
      const s = a.sorular[i], son = i === a.sorular.length - 1, d = sayim ? KartKamera.dagilim(cev()) : null, var_ = adet() > 0;
      k.innerHTML = `<div class="dm-soru dm-bilet"><small>${i + 1} / ${a.sorular.length}</small><h2>${s.s}</h2>
        <ol>${s.sec.map(([y, n], j) => `<li class="${acik ? (j === s.d ? 'iyi' : 'soluk') : ''}"><b>${'ABCD'[j]}</b><span>${y}${acik ? `<small>${n}</small>` : ''}</span>${acik && var_ ? `<em class="dm-kac" aria-label="${d[j]} öğrenci">${d[j]} 👤</em>` : ''}</li>`).join('')}</ol>
        ${acik ? `<p class="dm-sinif">${var_ ? `${adet()} karttan ${d[s.d]} doğru` : 'Sınıfta durum nasıl?'}</p><div class="dm-durum">${DUR.map((x, j) => `<button data-d="${j}" class="d${j}${bilet[i] === j ? ' on' : ''}" aria-pressed="${bilet[i] === j}">${['😀', '🤔', '😟'][j]} ${x}</button>`).join('')}</div>${son ? '' : '<div class="dm-dugme"><button class="btn btn-mint" data-i>Sonraki soru ›</button></div>'}`
        : `${kartHtml()}<div class="dm-dugme"><button class="btn btn-lilac" data-c>👀 Cevabı göster</button></div>`}</div>`;
      k.querySelector('[data-kart]')?.addEventListener('click', kartAc);
      k.querySelector('[data-kam]')?.addEventListener('click', e => { e.currentTarget.hidden = true; sayim.yerel = true; kamera(); });
      k.querySelector('[data-c]')?.addEventListener('click', () => {
        acik = true; const n = adet(), o = n ? KartKamera.dagilim(cev())[s.d] / n : 0; if (n) bilet[i] = o >= .7 ? 0 : o >= .4 ? 1 : 2;
        ses('dogru'); duyur(); ciz();
      });
      k.querySelector('[data-i]')?.addEventListener('click', () => { i++; acik = false; duyur(); ciz(); if (sayim && sayim.yerel && !sayim.telefon) { k.querySelector('[data-kam]').hidden = true; kamera(); } });
      k.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { bilet[i] = +b.dataset.d; ciz(); }));
    };
    duyur(); ciz();
  }

  function bitti() {
    const cev = sayim ? sayim.cevap : []; kartBirak();
    kok.classList.remove('dm-ders'); ses('tebrik');
    const sorular = D.adimlar.find(a => a.tur === 'bilet').sorular, zor = sorular.filter((_, i) => bilet[i] > 0), isaretli = sorular.some((_, i) => bilet[i] !== undefined);
    root.innerHTML = `<article class="dm-kart dm-son"><div class="dm-kupa">🎉</div><h1>Ders tamamlandı</h1><p class="dm-cikti">${D.ad} · ${D.kod}</p>
      ${isaretli ? `<ul class="dm-ozet">${sorular.map((s, i) => `<li><span>${s.ad}</span><b class="d${bilet[i] ?? ''}">${bilet[i] === undefined ? 'İşaretlenmedi' : DUR[bilet[i]]}${cev[i] && Object.keys(cev[i]).length ? ` · ${KartKamera.dagilim(cev[i])[s.d]}/${Object.keys(cev[i]).length}` : ''}</b></li>`).join('')}</ul>` : ''}
      ${!isaretli ? '' : zor.length ? `<div class="dm-hazir"><b>Sonraki derse bununla başlayın</b><ul>${zor.map(s => `<li>${s.ad}: <a href="${s.oneri[1]}">${s.oneri[0]}</a></li>`).join('')}</ul></div>` : '<div class="dm-hazir"><b>Sınıf hazır, sonraki konuya geçebilirsiniz.</b></div>'}
      <div class="dm-dugme"><a class="btn btn-yellow" href="takip.html">📚 Ödev ver</a><a class="btn btn-lilac" href="kazanimlar.html?sinif=${D.sinif}">📋 Öğretmen Masası</a><button class="kz-mini" id="dmBas">↻ Baştan</button></div></article>`;
    root.querySelector('#dmBas').addEventListener('click', () => kart(D));
    scrollTo({ top: 0, behavior: 'instant' });
  }

  const ilk = DERSLER.find(d => d.id === q.get('ders')), n = +q.get('adim');
  if (!ilk) liste(); else { D = ilk; n >= 1 && n <= ilk.adimlar.length ? git(n - 1) : kart(ilk); }
})();
