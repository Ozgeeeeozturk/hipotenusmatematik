/* Bilgi Yarışması: yarışma tarzı test motoru (Hipotenüs).
   3 tur × 4 soru. Her turun süresi ve puan çarpanı farklı; hızlı cevap ve üst üste doğru (seri) ek puan getirir.
   Jokerler (her biri bir kez): ✂️ Yarı Yarıya, ⏱️ Ek Süre, ✖️2 Çift Puan. Tur aralarında 🎁 sürpriz kutu.
   cfg: { key, baslik, aciklama, ikon, ada (geri dönüş bağlantısı), tur(i) → ADET soru,
          adet? (tur başına soru, varsayılan 4), turlar? (tur ad/süre/çarpan/not), girisEk? (girişe ek html), girisBagla?(stage) }
   Soru: { q: html, gorsel?: svg, o: [şık html], d: doğru şık sırası, a: açıklama } */
function bilgiSovu(cfg) {
  initPage();
  const stage = document.getElementById('stage');
  const TURLAR = cfg.turlar || [
    { ad: 'Isınma Turu', ikon: '🌱', sure: 30, carpan: 1, not: 'Her soru için 30 saniye. Acele etme, şekle dikkatle bak.' },
    { ad: 'Hız Turu', ikon: '⚡', sure: 15, carpan: 1.5, not: 'Süre 15 saniyeye iniyor ama puanlar ×1,5!' },
    { ad: 'Büyük Final', ikon: '👑', sure: 30, carpan: 2, not: 'En zor sorular burada. Puanlar ×2!' },
  ];
  const HARF = 'ABCD';
  const ADET = cfg.adet || 4, TOPLAM = TURLAR.length * ADET;
  const KEY = 'hp-sov-' + cfg.key;
  const rekorOku = () => { try { return Number(localStorage.getItem(KEY)) || 0; } catch (e) { return 0; } };
  const rekorYaz = v => { try { localStorage.setItem(KEY, String(v)); } catch (e) {} };
  const sayiFmt = n => n.toLocaleString('tr-TR');
  let st, sayac = null;

  function giris() {
    const rekor = rekorOku();
    stage.innerHTML = `<div class="sv-giris">
        <div class="sv-isik" aria-hidden="true">${cfg.ikon || '🎤'}</div>
        <h2>${cfg.baslik}</h2>
        <p>${cfg.aciklama}</p>
        <ul class="sv-kurallar">
          <li><span aria-hidden="true">🎯</span><span>3 tur, ${TOPLAM} soru. Her turda süre ve puan çarpanı değişir.</span></li>
          <li><span aria-hidden="true">⚡</span><span>Ne kadar hızlı cevaplarsan o kadar çok puan. Üst üste 3 doğru = <b>🔥 seri bonusu</b>.</span></li>
          <li><span aria-hidden="true">🃏</span><span>Jokerlerin: <b>✂️ Yarı Yarıya</b>, <b>⏱️ Ek Süre</b>, <b>✖️2 Çift Puan</b>. Her biri bir kez.</span></li>
          <li><span aria-hidden="true">🎁</span><span>Tur aralarında sürpriz kutu seni bekliyor.</span></li>
        </ul>
        ${cfg.girisEk || ''}
        ${rekor ? `<p class="sv-rekor">🏆 Rekorun: <b>${sayiFmt(rekor)}</b> puan</p>` : ''}
        <button class="btn btn-yellow sv-basla" id="svBasla">🎤 Yarışmaya Başla</button>
      </div>`;
    stage.querySelector('#svBasla').addEventListener('click', basla);
    if (cfg.girisBagla) cfg.girisBagla(stage);
  }

  function basla() {
    st = { tur: 0, i: 0, sorular: TURLAR.map((T, k) => cfg.tur(k)), puan: 0, dogru: 0, seri: 0, enSeri: 0,
      joker: { yari: 1, sure: 1, cift: 1 }, cift: false, bedavaCift: false };
    turGiris();
  }

  function turGiris() {
    const T = TURLAR[st.tur];
    stage.innerHTML = `<div class="sv-tur-kart">
        <div class="sv-tur-ikon" aria-hidden="true">${T.ikon}</div>
        <small>${st.tur + 1}. Tur</small>
        <h2>${T.ad}</h2>
        <p>${T.not}</p>
        <div class="sv-tur-bilgi"><span>⏱️ ${T.sure} sn</span><span>✖️ ${String(T.carpan).replace('.', ',')} puan</span><span>❓ ${ADET} soru</span></div>
        <button class="btn btn-yellow" id="svTurBasla">Hazırım! ▶</button>
      </div>`;
    stage.querySelector('#svTurBasla').addEventListener('click', () => { st.i = 0; soruGoster(); });
  }

  const jokerHtml = () => `<div class="sv-jokerler" role="group" aria-label="Jokerler">
      <button class="sv-joker" data-j="yari" ${st.joker.yari ? '' : 'disabled'} title="İki yanlış şıkkı siler">✂️<span>Yarı Yarıya</span></button>
      <button class="sv-joker" data-j="sure" ${st.joker.sure ? '' : 'disabled'} title="10 saniye ekler">⏱️<span>+10 sn</span></button>
      <button class="sv-joker${st.cift ? ' aktif' : ''}" data-j="cift" ${st.joker.cift && !st.cift ? '' : 'disabled'} title="Bu sorunun puanını ikiye katlar">✖️2<span>Çift Puan</span></button>
    </div>`;

  function soruGoster() {
    const T = TURLAR[st.tur], S = st.sorular[st.tur][st.i];
    const no = st.tur * ADET + st.i + 1;
    st.cift = st.bedavaCift; st.bedavaCift = false;
    stage.innerHTML = `<div class="sv-hud">
        <span class="sv-tur-ad">${T.ikon} ${T.ad}</span>
        <span class="sv-no">Soru ${no}/${TOPLAM}</span>
        <span class="sv-seri${st.seri >= 2 ? ' on' : ''}" title="Üst üste doğru">🔥 ${st.seri}</span>
        <span class="sv-puan"><small>Puan</small><b id="svPuan">${sayiFmt(st.puan)}</b></span>
      </div>
      <div class="sv-sure" aria-hidden="true"><i id="svSure"></i><span id="svSn">${T.sure}</span></div>
      <div class="g-card g-question sv-soru"><div class="sv-q">${S.q}</div>${S.gorsel ? `<div class="sv-gorsel">${S.gorsel}</div>` : ''}</div>
      <div class="g-options sv-siklar">${S.o.map((o, j) => `<button class="g-opt c${j}" data-j="${j}"><b>${HARF[j]}</b><span>${o}</span></button>`).join('')}</div>
      ${jokerHtml()}
      <p class="pg-fb" id="svFb" aria-live="polite"></p>
      <div class="aci-actions" id="svDevam"></div>`;
    const btns = [...stage.querySelectorAll('.g-opt')];
    btns.forEach(b => b.addEventListener('click', () => cevapla(+b.dataset.j)));
    stage.querySelectorAll('.sv-joker').forEach(b => b.addEventListener('click', () => joker(b.dataset.j)));
    // Süre
    st.sure = T.sure; st.bas = performance.now(); st.bitti = false;
    clearInterval(sayac);
    sayac = setInterval(sureGuncelle, 100);
    sureGuncelle();
  }

  const kalan = () => Math.max(0, st.sure - (performance.now() - st.bas) / 1000);
  function sureGuncelle() {
    const k = kalan(), bar = stage.querySelector('#svSure'), sn = stage.querySelector('#svSn');
    if (!bar) { clearInterval(sayac); return; }
    bar.style.width = `${Math.min(100, k / st.sure * 100)}%`;
    bar.classList.toggle('az', k <= 5);
    sn.textContent = Math.ceil(k);
    if (k <= 0 && !st.bitti) cevapla(-1);
  }

  function joker(tur) {
    if (st.bitti || !st.joker[tur]) return;
    const S = st.sorular[st.tur][st.i];
    st.joker[tur] = 0;
    if (tur === 'yari') {
      const yanlis = S.o.map((x, j) => j).filter(j => j !== S.d);
      shuffle(yanlis).slice(0, Math.max(1, S.o.length - 2)).forEach(j => {
        const b = stage.querySelector(`.g-opt[data-j="${j}"]`); b.disabled = true; b.classList.add('sv-elendi');
      });
    } else if (tur === 'sure') {
      st.sure += 10;
      const s = stage.querySelector('.sv-sure'); s.classList.add('ek'); setTimeout(() => s.classList.remove('ek'), 700);
    } else st.cift = true;
    const yeni = document.createElement('div'); yeni.innerHTML = jokerHtml();
    stage.querySelector('.sv-jokerler').replaceWith(yeni.firstElementChild);
    stage.querySelectorAll('.sv-joker').forEach(b => b.addEventListener('click', () => joker(b.dataset.j)));
  }

  function ucanPuan(metin, cls = '') {
    const el = document.createElement('div');
    el.className = 'sv-ucan ' + cls; el.textContent = metin;
    stage.querySelector('.sv-soru').appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }

  function cevapla(j) {
    if (st.bitti) return;
    st.bitti = true; clearInterval(sayac);
    const T = TURLAR[st.tur], S = st.sorular[st.tur][st.i];
    const btns = [...stage.querySelectorAll('.g-opt')];
    btns.forEach(b => { b.disabled = true; });
    stage.querySelectorAll('.sv-joker').forEach(b => { b.disabled = true; });
    const fb = stage.querySelector('#svFb'), ok = j === S.d;
    const dogruSik = btns[S.d];
    if (ok) {
      const hiz = Math.round(50 * kalan() / st.sure);
      let p = Math.round((100 + hiz) * T.carpan) * (st.cift ? 2 : 1);
      st.seri++; st.dogru++; st.enSeri = Math.max(st.enSeri, st.seri);
      const bonus = st.seri % 3 === 0 ? 100 : 0;
      st.puan += p + bonus;
      dogruSik.classList.add('right');
      fb.className = 'pg-fb ok';
      fb.innerHTML = `✓ Doğru! <b>+${p}</b> puan${hiz >= 35 ? ' · ⚡ şimşek hızı' : ''}${st.cift ? ' · ✖️2' : ''}${bonus ? ` · 🔥 ${st.seri} seri! <b>+${bonus}</b>` : ''}<br><small>${S.a || ''}</small>`;
      ucanPuan(`+${p + bonus}`);
    } else {
      st.seri = 0;
      if (j >= 0) btns[j].classList.add('wrong');
      else stage.querySelector('.sv-soru').insertAdjacentHTML('beforeend', '<div class="g-timeout">⏰ Süre doldu!</div>');
      dogruSik.classList.add('right');
      fb.className = 'pg-fb no';
      fb.innerHTML = `✗ ${j >= 0 ? 'Olmadı.' : 'Süre bitti.'} Doğru cevap: <b>${dogruSik.querySelector('span').innerHTML}</b><br><small>${S.a || ''}</small>`;
    }
    const pEl = stage.querySelector('#svPuan'); pEl.textContent = sayiFmt(st.puan); pEl.classList.add('zipla');
    const sEl = stage.querySelector('.sv-seri'); sEl.textContent = `🔥 ${st.seri}`; sEl.classList.toggle('on', st.seri >= 2);
    const sonSoru = st.i === ADET - 1;
    const etiket = sonSoru ? (st.tur === TURLAR.length - 1 ? '🏁 Sonuçları gör' : '🎁 Tur sonu') : 'Sonraki soru ▶';
    const dev = stage.querySelector('#svDevam');
    dev.innerHTML = `<button class="btn btn-yellow" id="svIleri">${etiket}</button>`;
    dev.querySelector('#svIleri').addEventListener('click', ileri);
    dev.querySelector('#svIleri').focus({ preventScroll: true });
  }

  function ileri() {
    if (st.i < ADET - 1) { st.i++; soruGoster(); return; }
    if (st.tur < TURLAR.length - 1) { surprizKutu(); return; }
    sonuc();
  }

  // Tur arası: üç kutudan birini seç, hepsi iyi bir şey verir
  function surprizKutu() {
    const odul = shuffle([
      { ic: '💰', ad: '+150 puan', uygula: () => { st.puan += 150; } },
      { ic: '🃏', ad: 'Jokerlerin yenilendi', uygula: () => { st.joker = { yari: 1, sure: 1, cift: 1 }; } },
      { ic: '🍀', ad: 'Sonraki soru çift puan', uygula: () => { st.bedavaCift = true; } },
    ]);
    stage.innerHTML = `<div class="sv-tur-kart">
        <small>${st.tur + 1}. tur bitti</small>
        <h2>🎁 Sürpriz Kutu</h2>
        <p>Puanın: <b>${sayiFmt(st.puan)}</b> · Bir kutu seç!</p>
        <div class="sv-kutular">${odul.map((o, k) => `<button class="sv-kutu" data-k="${k}" aria-label="${k + 1}. kutu"><span class="kapak">🎁</span><span class="ic" hidden>${o.ic}<small>${o.ad}</small></span></button>`).join('')}</div>
        <p class="pg-fb" id="svKutuFb" aria-live="polite"></p>
        <div class="aci-actions" id="svKutuDevam"></div>
      </div>`;
    const kutular = [...stage.querySelectorAll('.sv-kutu')];
    kutular.forEach(b => b.addEventListener('click', () => {
      const o = odul[+b.dataset.k];
      o.uygula();
      kutular.forEach(x => { x.disabled = true; x.classList.add('acik'); x.querySelector('.kapak').hidden = true; x.querySelector('.ic').hidden = false; });
      b.classList.add('secilen');
      const fb = stage.querySelector('#svKutuFb'); fb.className = 'pg-fb ok'; fb.innerHTML = `${o.ic} <b>${o.ad}!</b>`;
      const T = TURLAR[st.tur + 1];
      const d = stage.querySelector('#svKutuDevam');
      d.innerHTML = `<button class="btn btn-yellow" id="svSonrakiTur">${T.ikon} ${T.ad} ▶</button>`;
      d.querySelector('button').addEventListener('click', () => { st.tur++; turGiris(); });
    }));
  }

  function sonuc() {
    const oran = st.dogru / TOPLAM;
    const yildiz = oran >= 0.85 ? 3 : oran >= 0.55 ? 2 : st.dogru ? 1 : 0;
    const eski = rekorOku(), rekor = st.puan > eski;
    if (rekor) rekorYaz(st.puan);
    const unvan = yildiz === 3 ? (cfg.unvan || 'Yarışmanın yıldızı sensin!') : yildiz === 2 ? 'Harika yarıştın!' : 'İyi deneme, bir tur daha?';
    const u = typeof Auth !== 'undefined' && Auth.current ? Auth.current() : null;
    const adIlk = u && u.name ? adTemizle(u.name.split(' ')[0]) : (localStorage.getItem('hp-sov-ad') || '');
    const sonuc = { puan: st.puan, dogru: st.dogru };
    stage.innerHTML = `
      <div class="g-result sv-son">
        <div class="g-stars" aria-label="${yildiz} yıldız">${[1, 2, 3].map(k => `<span class="${k <= yildiz ? 'on' : ''}">★</span>`).join('')}</div>
        <h2>${unvan}</h2>
        <div class="sv-kupa-alan" aria-label="Puanın: ${sayiFmt(st.puan)}">
          <div class="sv-puan-cik"><b id="svPuanSay">0</b><small>puan</small></div>
          <div class="sv-kupa" aria-hidden="true">🏆</div>
        </div>
        ${rekor && eski ? '<p class="sv-yeni-rekor">🎉 Yeni rekor!</p>' : ''}
        <div class="sv-ozet">
          <span><small>Doğru cevap</small><b>✅ ${st.dogru} / ${TOPLAM}</b></span>
          <span><small>En uzun seri</small><b>🔥 ${st.enSeri}</b></span>
          <span><small>Rekorun</small><b>🏆 ${sayiFmt(Math.max(eski, st.puan))}</b></span>
        </div>
        ${sb ? `<form class="sv-kaydet" id="svKaydet" autocomplete="off">
          <label for="svAd">Skorunu adınla kaydet, skor tablosuna gir!</label>
          <div class="sv-kaydet-satir">
            <input class="input" id="svAd" maxlength="20" placeholder="Adın" value="${esc(adIlk)}" required>
            <button class="btn btn-yellow" type="submit">💾 Kaydet</button>
          </div>
          <small>Skor tablosunu herkes görür; yalnızca <b>ilk adını</b> yaz.</small>
          <p class="form-error" id="svHata" role="alert" hidden></p>
        </form>
        <div class="sv-tablo" id="svTablo"></div>` : ''}
        <div class="btns g-result-btns">
          <button class="btn btn-yellow" id="svTekrar">↻ Yeni Yarışma</button>
          ${cfg.ada ? `<a class="btn btn-mint" href="${cfg.ada.href}">${cfg.ada.ad}</a>` : ''}
          <a class="btn btn-lilac" href="oyunlar.html">🎲 Diğer Oyunlar</a>
        </div>
      </div>`;
    stage.querySelector('#svTekrar').addEventListener('click', basla);

    // Kupadan çıkan puan: sayarak büyür
    const el = stage.querySelector('#svPuanSay'), hedef = st.puan, sure = 1400;
    let t0 = null;
    const say = t => { if (t0 == null) t0 = t; const p = Math.min(1, (t - t0) / sure); el.textContent = sayiFmt(Math.round(hedef * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(say); };
    setTimeout(() => requestAnimationFrame(say), 450);
    setTimeout(() => { el.textContent = sayiFmt(hedef); }, 450 + sure + 400); // animasyon durursa da son puan görünsün

    // Ortalamanın üstündeyse kupadan konfeti patlasın
    const kutla = () => { konfetiPatlat(stage.querySelector('.sv-kupa')); confetti(); };
    (async () => {
      let iyi = yildiz >= 2;
      if (sb) {
        try {
          const { data } = await sb.rpc('sov_ortalama', { p_oyun: cfg.key });
          const o = data && data[0];
          if (o && Number(o.adet) >= 3) iyi = st.puan > Number(o.ortalama);
        } catch (e) {}
      }
      if (iyi) setTimeout(kutla, 900);
    })();

    if (!sb) return;
    let benimId = null;
    const tabloCiz = async () => {
      const kutu = stage.querySelector('#svTablo'); if (!kutu) return;
      try {
        const { data, error } = await sb.from('sov_skorlar').select('id,ad,puan,dogru,toplam').eq('oyun', cfg.key).order('puan', { ascending: false }).order('created_at').limit(10);
        if (error) throw error;
        let sira = '';
        if (benimId && !data.some(r => r.id === benimId)) {
          const { count } = await sb.from('sov_skorlar').select('id', { count: 'exact', head: true }).eq('oyun', cfg.key).gt('puan', sonuc.puan);
          if (count != null) sira = `<p class="sv-sira">Sen <b>${count + 1}.</b> sıradasın. İlk 10'a girmek için bir daha dene!</p>`;
        }
        kutu.innerHTML = data.length ? `<h3>🏆 Skor Tablosu</h3><ol class="sv-liste">${data.map((r, j) => `<li class="${r.id === benimId ? 'ben' : ''}"><span class="sv-no">${['🥇', '🥈', '🥉'][j] || j + 1}</span><span class="sv-ad">${esc(r.ad)}</span><span class="sv-dogru">${r.dogru}/${r.toplam}</span><b>${sayiFmt(r.puan)}</b></li>`).join('')}</ol>${sira}`
          : '<p class="sv-sira">Skor tablosu henüz boş. İlk sen kaydet! 🚀</p>';
      } catch (e) { kutu.innerHTML = ''; }
    };
    tabloCiz();
    const form = stage.querySelector('#svKaydet'), inp = stage.querySelector('#svAd'), hata = stage.querySelector('#svHata');
    inp.addEventListener('input', () => { const v = inp.value.replace(/[^A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû ]/g, '').replace(/ {2,}/g, ' '); if (v !== inp.value) inp.value = v; hata.hidden = true; });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const ad = adTemizle(inp.value);
      if (ad.length < 2) { hata.textContent = 'Adın en az 2 harf olmalı.'; hata.hidden = false; inp.focus(); return; }
      const btn = form.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Kaydediliyor…';
      try {
        const { data, error } = await sb.from('sov_skorlar').insert({ oyun: cfg.key, ad, puan: sonuc.puan, dogru: sonuc.dogru, toplam: TOPLAM }).select('id').single();
        if (error) throw error;
        benimId = data.id;
        try { localStorage.setItem('hp-sov-ad', ad); } catch (x) {}
        form.innerHTML = `<p class="sv-kaydedildi">✅ <b>${esc(ad)}</b>, skorun kaydedildi!</p>`;
        tabloCiz();
      } catch (err) {
        btn.disabled = false; btn.textContent = '💾 Kaydet';
        hata.textContent = err && /bekle/i.test(err.message || '') ? 'Biraz bekle, sonra tekrar kaydet.' : 'Kaydedilemedi. İnternet bağlantını kontrol et.';
        hata.hidden = false;
      }
    });
  }

  // Skor tablosu adı: yalnızca harf ve tek boşluk, en çok 20 karakter
  function adTemizle(s) {
    return String(s || '').replace(/[^A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû ]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20).trim();
  }

  // Kupanın içinden her yöne konfeti patlaması
  function konfetiPatlat(kaynak) {
    if (!kaynak || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const R = window.gercekRastgele || Math.random, r = kaynak.getBoundingClientRect();
    const kutu = document.createElement('div'); kutu.className = 'sv-patla'; kutu.setAttribute('aria-hidden', 'true');
    kutu.style.left = r.left + r.width / 2 + 'px'; kutu.style.top = r.top + r.height / 2 + 'px';
    const renk = ['#FFD84D', '#C8A2E8', '#9EE6C9', '#FF8FAB', '#7B4FA8', '#3D8FD1'];
    for (let n = 0; n < 80; n++) {
      const p = document.createElement('i'), a = R() * Math.PI * 2, d = 120 + R() * 260;
      p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', Math.sin(a) * d - 80 + 'px');
      p.style.setProperty('--r', (R() * 900 - 450) + 'deg');
      p.style.background = renk[n % renk.length];
      p.style.animationDelay = R() * 0.15 + 's';
      if (n % 3 === 0) p.style.borderRadius = '50%';
      kutu.appendChild(p);
    }
    document.body.appendChild(kutu);
    kaynak.classList.add('zipla');
    setTimeout(() => kutu.remove(), 2200);
  }

  giris();
}
