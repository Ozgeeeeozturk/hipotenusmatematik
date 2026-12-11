/* Sayı Değeri mi, Basamak Değeri mi? (5. sınıf, MAT.5.1.1 · kavram yanılgısı)
   Öğrenciler sayı değeri ile basamak değerini karıştırır. Hedef kural:
   sayı değeri ile basamak değeri AYNI olanlar → birler basamağındaki rakam ve 0 (sıfır) olan rakamlar.
   İki bölüm: 🔍 Keşif Etkinliği (rakamlara dokun, kuralı kendin bul) · ⚡ Aynı mı? (12 soruluk oyun)
   Sayfa adresine ?mod=kesif | oyun eklenirse doğrudan o bölüm açılır. */
(function () {
  initPage();
  const stage = document.getElementById('stage');

  const ADLAR = ['Birler', 'Onlar', 'Yüzler', 'Binler', 'On binler', 'Yüz binler', 'Milyonlar'];
  const RENK = ['#F5B921', '#8E5BD6', '#3B8BEB', '#2FA36B', '#2D2440', '#2BB3C6', '#E8338A'];
  const fmt = s => (String(s).length <= 4 ? String(s) : String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ' '));
  const bd = (d, k) => (d === '0' ? '0' : d + '0'.repeat(k));      // basamak değeri (metin)
  const ayni = (d, k) => k === 0 || d === '0';                       // sayı değeri = basamak değeri ?
  const rasgele = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const karistir = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rasgele(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rakamlar = n => [...String(n)].reverse();                    // [birler, onlar, ...]

  // İçinde en az bir 0 olan, birler basamağı 0 olmayan, L basamaklı sayı
  function sayiUret(L, sifir = rasgele(1, 2)) {
    const a = Array.from({ length: L }, (_, i) => String(i === 0 ? rasgele(1, 9) : rasgele(1, 9)));
    const yer = karistir(Array.from({ length: L - 2 }, (_, i) => i + 1)).slice(0, sifir);
    yer.forEach(i => { a[i] = '0'; });
    return a.join('');
  }

  // Renkli rakam topları; k = basamak sırası (0 = birler)
  function toplar(n, { vurgu = null, tikla = false, acik = new Set(), etiket = true } = {}) {
    const r = rakamlar(n);
    return `<div class="bd-toplar">${[...r].reverse().map((d, i) => {
      const k = r.length - 1 - i, tag = tikla ? 'button' : 'span';
      const durum = acik.has(k) ? (ayni(d, k) ? ' sb-ayni' : ' sb-farkli') : '';
      return `<div class="bd-top-kutu${vurgu === k ? ' vurgu' : ''}${durum}" data-k="${k}">
        <${tag} class="bd-top" style="--c:${RENK[k]}" data-k="${k}"${tikla ? ` type="button" aria-label="${ADLAR[k]} basamağındaki ${d}"` : ''}>${d}</${tag}>
        ${etiket ? `<small>${ADLAR[k]}</small>` : ''}
      </div>`;
    }).join('')}</div>`;
  }
  // Metin içinde tek rakamı renkli gösteren sayı
  function renkliSayi(n, k) {
    const s = String(n), L = s.length, j = L - 1 - k;
    const parca = [...s].map((d, i) => (i === j ? `<span class="sb-renkli" style="--c:${RENK[k]}">${d}</span>` : d));
    // binlik boşlukları ekle (5+ basamakta)
    if (L > 4) for (let i = L - 3; i > 0; i -= 3) parca[i] = ' ' + parca[i];
    return `<span class="sb-sayi">${parca.join('')}</span>`;
  }

  function ekran() { setTimeout(() => { const t = stage.getBoundingClientRect().top; if (t < 0 || t > innerHeight * 0.4) scrollTo({ top: scrollY + t - 90, behavior: 'smooth' }); }, 100); }

  const KURAL = `<div class="sb-kural">
      <b>🟰 Sayı değeri ile basamak değeri ne zaman AYNI?</b>
      <span>1️⃣ Rakam <b>birler basamağındaysa</b> → 7’nin sayı değeri 7, basamak değeri 7</span>
      <span>2️⃣ Rakam <b>0 (sıfır)</b> ise → hangi basamakta olursa olsun ikisi de 0</span>
      <small>Diğer bütün rakamlarda basamak değeri, sayı değerinden <b>büyüktür</b>.</small>
    </div>`;

  // ================= Giriş =================
  function giris() {
    stage.innerHTML = `
      <div class="g-intro">
        <div class="big-ic" aria-hidden="true">🟰</div>
        <p><b>Sayı değeri</b> rakamın kendisidir. <b>Basamak değeri</b> ise rakamın bulunduğu yere göre değeridir. Peki bu ikisi hangi rakamlarda <b>aynı</b> olur? Önce keşfet, sonra oyna!</p>
        <div class="sb-ornek">
          ${toplar('3508', { etiket: true })}
          <div class="sb-ornek-satir"><span><b>5</b> → sayı değeri <b>5</b></span><span>basamak değeri <b>500</b></span></div>
        </div>
        <div class="btns g-result-btns">
          <button class="btn btn-yellow" data-m="kesif">🔍 Keşif Etkinliği</button>
          <button class="btn btn-lilac" data-m="oyun">⚡ Aynı mı? Oyunu</button>
        </div>
      </div>`;
    stage.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => ac(b.dataset.m)));
  }
  const ac = m => (m === 'kesif' ? kesif() : oyun());

  // ================= 🔍 Keşif Etkinliği =================
  // 4 sayı: her rakama dokun → sayı değeri ve basamak değeri yan yana; hepsi açılınca "kaç tane aynı?" sorusu
  function kesif() {
    const sayilar = [sayiUret(4, 1), sayiUret(5, 1), sayiUret(6, 2), sayiUret(7, 2)];
    let i = 0, puan = 0;
    const goster = () => {
      const n = sayilar[i], r = rakamlar(n), acik = new Set();
      const ciz = () => {
        stage.innerHTML = `
          ${progressBar(i, sayilar.length)}
          <div class="g-card sb-kesif">
            <p class="sb-yonerge">👆 Her rakama dokun: <b>sayı değeri</b> ile <b>basamak değeri</b> aynı mı?</p>
            <div class="sb-buyuk">${toplar(n, { tikla: true, acik })}</div>
            <div class="sb-tablo" role="table" aria-label="Sayı değeri ve basamak değeri">
              <div class="sb-tr sb-th" role="row"><span role="columnheader">Rakam</span><span role="columnheader">Basamak</span><span role="columnheader">Sayı değeri</span><span role="columnheader">Basamak değeri</span><span role="columnheader"></span></div>
              ${[...acik].sort((a, b) => b - a).map(k => `<div class="sb-tr ${ayni(r[k], k) ? 'ayni' : 'farkli'}" role="row">
                <span role="cell"><i style="--c:${RENK[k]}">${r[k]}</i></span><span role="cell">${ADLAR[k]}</span><span role="cell"><b>${r[k]}</b></span><span role="cell"><b>${fmt(bd(r[k], k))}</b></span>
                <span role="cell" class="sb-isaret">${ayni(r[k], k) ? '🟰 Aynı' : '≠ Farklı'}</span></div>`).join('')}
            </div>
            <p class="sb-kalan">${acik.size < r.length ? `Açılmayan rakam: <b>${r.length - acik.size}</b>` : ''}</p>
          </div>
          <div id="sbSoru"></div>`;
        stage.querySelectorAll('button.bd-top').forEach(b => b.addEventListener('click', () => {
          const k = +b.dataset.k; if (acik.has(k)) return;
          acik.add(k); try { if (window.Ses) Ses.tik && Ses.tik(); } catch {}
          ciz();
          if (acik.size === r.length) soru();
        }));
      };
      const soru = () => {
        const dogru = r.filter((d, k) => ayni(d, k)).length;
        const sec = karistir([...new Set([dogru, dogru + 1, Math.max(1, dogru - 1), dogru + 2, 0])].filter(x => x >= 0).slice(0, 4));
        if (!sec.includes(dogru)) sec[0] = dogru;
        const alan = stage.querySelector('#sbSoru');
        alan.innerHTML = `<div class="g-card g-question">Bu sayıda sayı değeri ile basamak değeri <b>aynı</b> olan kaç rakam var?</div>
          <div class="g-options">${karistir(sec).map((s, j) => `<button class="g-opt c${j}" data-v="${s}"><b>${'ABCD'[j]}</b><span>${s}</span></button>`).join('')}</div>
          <p class="pg-fb" id="sbFb" aria-live="polite"></p><div class="sb-eylem" id="sbEylem"></div>`;
        const btns = [...alan.querySelectorAll('.g-opt')]; let ilk = true;
        btns.forEach(b => b.addEventListener('click', () => {
          const ok = +b.dataset.v === dogru, fb = alan.querySelector('#sbFb');
          if (!ok) { b.classList.add('wrong'); b.disabled = true; ilk = false; fb.className = 'pg-fb no'; fb.innerHTML = 'Tablodaki <b>🟰 Aynı</b> satırlarını say!'; return; }
          if (ilk) puan++;
          btns.forEach(x => { x.disabled = true; }); b.classList.add('right');
          const hangi = r.map((d, k) => (ayni(d, k) ? (k === 0 ? `birler basamağındaki <b>${d}</b>` : `${ADLAR[k].toLocaleLowerCase('tr')} basamağındaki <b>0</b>`) : null)).filter(Boolean);
          fb.className = 'pg-fb ok'; fb.innerHTML = `✓ Doğru! Aynı olanlar: ${hangi.join(', ')}.${i === 0 ? ' Bir şey dikkatini çekti mi? 🤔' : ''}`;
          const son = i === sayilar.length - 1;
          const e = alan.querySelector('#sbEylem');
          e.innerHTML = `<button class="btn btn-yellow" id="sbSonra">${son ? 'Kuralı gör 🏁' : 'Sonraki sayı →'}</button>`;
          e.querySelector('#sbSonra').addEventListener('click', () => { i++; son ? kesifSon() : goster(); });
          e.querySelector('#sbSonra').focus({ preventScroll: true });
        }));
        alan.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      ciz(); ekran();
    };
    const kesifSon = () => {
      // Kural sorusu: keşfedilen kuralı öğrenci seçsin
      const sec = karistir([
        ['d', 'Birler basamağındaki rakam ve 0 olan rakamlar'],
        ['y1', 'En büyük basamaktaki rakam ve 9 olan rakamlar'],
        ['y2', 'Onlar basamağındaki rakam ve 1 olan rakamlar'],
        ['y3', 'Hiçbir rakamda aynı olmaz'],
      ]);
      stage.innerHTML = `
        <div class="g-card g-question">🔍 Keşfettiğin kural hangisi? Sayı değeri ile basamak değeri <b>aynı</b> olan rakamlar…</div>
        <div class="g-options sb-uzun">${sec.map(([v, t], j) => `<button class="g-opt c${j}" data-v="${v}"><b>${'ABCD'[j]}</b><span>${t}</span></button>`).join('')}</div>
        <p class="pg-fb" id="sbFb" aria-live="polite"></p>`;
      let ilk = true;
      stage.querySelectorAll('.g-opt').forEach(b => b.addEventListener('click', () => {
        const fb = stage.querySelector('#sbFb');
        if (b.dataset.v !== 'd') { b.classList.add('wrong'); b.disabled = true; ilk = false; fb.className = 'pg-fb no'; fb.textContent = 'Tablolarda 🟰 çıkan rakamları hatırla!'; return; }
        if (ilk) puan++;
        ozet('kesif', puan, sayilar.length + 1);
      }));
      ekran();
    };
    goster();
  }

  // ================= ⚡ Aynı mı? Oyunu =================
  // 12 soru, 4 tür karışık: aynı mı farklı mı · sayı değeri · basamak değeri · hangisinde aynı?
  function soruAyniMi(hedefAyni) {
    const n = sayiUret(rasgele(4, 7)), r = rakamlar(n);
    let adaylar = r.map((d, k) => k).filter(k => ayni(r[k], k) === hedefAyni);
    const k = adaylar[rasgele(0, adaylar.length - 1)], d = r[k];
    return {
      tur: 'ayni', soru: `${renkliSayi(n, k)}<br>Renkli rakamın <b>sayı değeri</b> ile <b>basamak değeri</b> aynı mı?`,
      sec: [['a', '🟰 Aynı'], ['f', '≠ Farklı']], dogru: hedefAyni ? 'a' : 'f',
      acik: `${ADLAR[k]} basamağındaki ${d}: sayı değeri <b>${d}</b>, basamak değeri <b>${fmt(bd(d, k))}</b>.${hedefAyni ? (k === 0 ? ' Birler basamağında ikisi hep aynıdır.' : ' Sıfırın basamak değeri de 0’dır.') : ''}`,
    };
  }
  function soruDeger(tip) {
    const n = sayiUret(rasgele(5, 7)), r = rakamlar(n);
    // basamak değeri sorularında bazen sıfırı sor (en sık yanılgı: 0’ın basamak değerini 1000 gibi yazmak)
    const sifirSor = tip === 'b' && Math.random() < 0.4;
    const adaylar = r.map((d, k) => k).filter(k => k >= 1 && (sifirSor ? r[k] === '0' : r[k] !== '0'));
    const k = adaylar[rasgele(0, adaylar.length - 1)], d = r[k];
    const dogru = tip === 's' ? d : fmt(bd(d, k));
    const yanlis = d === '0' ? [fmt('1' + '0'.repeat(k)), String(k), fmt('10')] : [tip === 's' ? fmt(bd(d, k)) : d, fmt(bd(d, k + 1)), fmt(bd(d, Math.max(1, k - 1) === k ? k + 2 : Math.max(1, k - 1)))];
    const sec = [dogru]; for (const y of yanlis) if (!sec.includes(y) && sec.length < 4) sec.push(y);
    while (sec.length < 4) { const y = fmt(bd(String(rasgele(1, 9)), k)); if (!sec.includes(y)) sec.push(y); }
    return {
      tur: tip, soru: `${renkliSayi(n, k)}<br>Renkli rakamın <b>${tip === 's' ? 'sayı değeri' : 'basamak değeri'}</b> kaçtır?`,
      sec: karistir(sec).map(x => [x, x]), dogru,
      acik: tip === 's' ? `Sayı değeri rakamın kendisidir: <b>${d}</b>. (Basamak değeri ise ${fmt(bd(d, k))})` :
        (d === '0' ? `0 hangi basamakta olursa olsun basamak değeri <b>0</b>’dır.` : `${ADLAR[k]} basamağındaki ${d}: ${d} × ${fmt('1' + '0'.repeat(k))} = <b>${fmt(bd(d, k))}</b>.`),
    };
  }
  function soruHangisi() {
    // 4 sayı, her birinde bir renkli rakam; yalnız birinde sayı değeri = basamak değeri
    const L = rasgele(4, 6), secenek = [];
    const dogruTur = Math.random() < 0.5 ? 'birler' : 'sifir';
    for (let j = 0; j < 4; j++) {
      const n = sayiUret(L, 1), r = rakamlar(n);
      let k;
      if (j === 0) k = dogruTur === 'birler' ? 0 : r.findIndex(d => d === '0');
      else { const c = r.map((d, kk) => kk).filter(kk => !ayni(r[kk], kk)); k = c[rasgele(0, c.length - 1)]; }
      secenek.push([String(j), renkliSayi(n, k)]);
    }
    return {
      tur: 'h', soru: 'Hangisinde renkli rakamın <b>sayı değeri</b> ile <b>basamak değeri</b> aynıdır?',
      sec: karistir(secenek), dogru: '0',
      acik: dogruTur === 'birler' ? 'Rakam <b>birler basamağında</b> olduğu için sayı değeri ile basamak değeri aynıdır.' : 'Rakam <b>0</b> olduğu için sayı değeri de basamak değeri de 0’dır.',
    };
  }

  function oyun() {
    const plan = karistir(['a1', 'a1', 'a0', 'a0', 'a0', 's', 's', 'b', 'b', 'b', 'h', 'h']);
    const sorular = plan.map(p => (p === 'a1' ? soruAyniMi(true) : p === 'a0' ? soruAyniMi(false) : p === 'h' ? soruHangisi() : soruDeger(p)));
    let i = 0, puan = 0, seri = 0, enIyi = 0;
    const goster = () => {
      const q = sorular[i];
      stage.innerHTML = `
        ${progressBar(i, sorular.length)}
        <div class="bd-av-ust"><span>Puan: <b>${puan}</b></span><span class="bd-seri${seri >= 2 ? ' sicak' : ''}">🔥 Seri: <b>${seri}</b></span></div>
        <div class="g-card g-question sb-soru">${q.soru}</div>
        <div class="g-options${q.tur === 'ayni' ? ' sb-iki' : ''}${q.tur === 'h' ? ' sb-hangi' : ''}">${q.sec.map(([v, t], j) => `<button class="g-opt c${j}" data-v="${v}"><b>${'ABCD'[j]}</b><span>${t}</span></button>`).join('')}</div>
        <p class="pg-fb" id="sbFb" aria-live="polite"></p><div class="sb-eylem" id="sbEylem"></div>`;
      const btns = [...stage.querySelectorAll('.g-opt')];
      btns.forEach(b => b.addEventListener('click', () => {
        const ok = b.dataset.v === q.dogru;
        btns.forEach(x => { x.disabled = true; if (x.dataset.v === q.dogru) x.classList.add('right'); });
        if (ok) { puan++; seri++; enIyi = Math.max(enIyi, seri); } else { seri = 0; b.classList.add('wrong'); }
        const dogruYazi = (q.sec.find(s => s[0] === q.dogru) || [])[1] || '';
        const fb = stage.querySelector('#sbFb'); fb.className = 'pg-fb ' + (ok ? 'ok' : 'no');
        fb.innerHTML = (ok ? (seri >= 3 ? `✓ Doğru! 🔥 ${seri} doğru üst üste! ` : '✓ Doğru! ') : (q.tur === 'h' ? '✗ ' : `✗ Doğru cevap: ${dogruYazi}. `)) + q.acik;
        const son = i === sorular.length - 1, e = stage.querySelector('#sbEylem');
        e.innerHTML = `<button class="btn btn-yellow" id="sbSonra">${son ? 'Bitir 🏁' : 'Sonraki →'}</button>`;
        const n = e.querySelector('#sbSonra'); n.focus({ preventScroll: true });
        n.addEventListener('click', () => { i++; son ? ozet('oyun', puan, sorular.length, enIyi) : goster(); });
      }));
      ekran();
    };
    goster();
  }

  // ================= Özet =================
  function ozet(mod, puan, en, seri) {
    const pct = puan / en, yildiz = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : pct > 0 ? 1 : 0;
    stage.innerHTML = `
      <div class="g-result">
        <div class="g-stars" aria-label="${yildiz} yıldız">${[1, 2, 3].map(k => `<span class="${k <= yildiz ? 'on' : ''}">★</span>`).join('')}</div>
        <h2>${mod === 'kesif' ? 'Kuralı keşfettin! 🔍' : 'Değer dedektifi! 🕵️'}</h2>
        <div class="g-score"><b>${puan}</b><span>/ ${en}</span></div>
        <p class="g-time">${mod === 'kesif' ? 'İlk denemede doğru cevaplanan soru' : `Doğru cevap${seri ? ` · En uzun seri: ${seri} 🔥` : ''}`}</p>
        ${KURAL}
        <div class="btns g-result-btns">
          <button class="btn btn-yellow" id="sbTekrar">↻ Tekrar</button>
          <button class="btn btn-mint" id="sbDiger">${mod === 'kesif' ? '⚡ Aynı mı? Oyunu' : '🔍 Keşif Etkinliği'}</button>
          <a class="btn btn-lilac" href="basamak-degeri.html">🔢 Basamak Değeri</a>
        </div>
      </div>`;
    stage.querySelector('#sbTekrar').addEventListener('click', () => ac(mod));
    stage.querySelector('#sbDiger').addEventListener('click', () => ac(mod === 'kesif' ? 'oyun' : 'kesif'));
    if (yildiz >= 2) confetti();
    ekran();
  }

  const m = new URLSearchParams(location.search).get('mod');
  ['kesif', 'oyun'].includes(m) ? ac(m) : giris();
})();
