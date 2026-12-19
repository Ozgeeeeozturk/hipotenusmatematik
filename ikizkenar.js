/* İkizkenar Üçgende Açılar: döndürülmüş ikizkenar üçgenlerde
   1) eşit kenarların buluştuğu köşeyi (tepe) bul, 2) eşit iki açıyı (taban açıları) işaretle, 3) eksik açıyı hesapla.
   Amaç: öğrenci eşit açıları üçgenin duruşundan değil, kenar işaretlerinden bulsun. */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const TUR = 10;
  const HARFLER = ['ABC', 'KLM', 'DEF', 'PRS', 'XYZ', 'TUV', 'ABC', 'KLM', 'DEF', 'NOP'];
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sec = a => a[Math.floor(Math.random() * a.length)];
  const aci = h => `s(<span class="ik-sapka">${h}</span>)`;


  // ---------- Tur üretimi ----------
  // tur: 'tepe' (taban açısı verilir, tepe açısı sorulur) · 'taban2' (taban açısı verilir, öbür taban açısı sorulur)
  //      'taban' (tepe açısı verilir, taban açısı sorulur)
  function turlar() {
    const t = ['tepe', 'taban2', 'taban', 'tepe', 'taban2', 'taban', 'tepe', 'taban2', 'taban', sec(['tepe', 'taban2', 'taban'])];
    const harf = HARFLER.slice().sort(() => Math.random() - .5);
    // ilk iki tur kolay (tepe yukarıda), sonra her yöne döner
    return t.map((tip, i) => {
      let b; do { b = r(32, 76); } while (b === 60); // 60° olursa eşkenar olur
      const tepeAci = 180 - 2 * b;
      const h = harf[i].split('');
      const tepe = r(0, 2); // harflerden hangisi tepe
      const don = i < 2 ? r(-15, 15) : r(0, 359);
      return { tip, b, tepeAci, h, tepe, don, ayna: Math.random() < .5 };
    });
  }

  // ---------- Çizim ----------
  const W = 420, H = 330, PAY = 56;
  function geometri(T) {
    // tepe (0,0); bacaklar aşağı doğru, aralarındaki açı = tepe açısı
    const L = 100, y = (T.tepeAci / 2) * Math.PI / 180;
    let P = [[0, 0], [-L * Math.sin(y), L * Math.cos(y)], [L * Math.sin(y), L * Math.cos(y)]];
    if (T.ayna) P = [P[0], P[2], P[1]];
    const d = T.don * Math.PI / 180, c = Math.cos(d), s = Math.sin(d);
    P = P.map(([x, yy]) => [x * c - yy * s, x * s + yy * c]);
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
    const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
    const k = Math.min((W - 2 * PAY) / (maxx - minx), (H - 2 * PAY) / (maxy - miny));
    const ox = (W - (maxx - minx) * k) / 2 - minx * k, oy = (H - (maxy - miny) * k) / 2 - miny * k;
    P = P.map(([x, yy]) => [x * k + ox, yy * k + oy]);
    // köşe sırası: tepe harfi T.tepe; diğer ikisi kalan harfler
    const kose = [];
    const digerler = [0, 1, 2].filter(i => i !== T.tepe);
    kose[T.tepe] = P[0]; kose[digerler[0]] = P[1]; kose[digerler[1]] = P[2];
    return kose; // kose[i] = T.h[i] harfinin noktası
  }
  const fark = (a, b) => [b[0] - a[0], b[1] - a[1]];
  const boy = v => Math.hypot(v[0], v[1]);
  const birim = v => { const l = boy(v) || 1; return [v[0] / l, v[1] / l]; };

  function ciz(T, K, d) {
    const [A, B, C] = K, G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
    const taban = [0, 1, 2].filter(i => i !== T.tepe);
    let h = `<svg viewBox="0 0 ${W} ${H}" class="ik-svg" role="img" aria-label="İkizkenar üçgen ${T.h.join('')}">`;
    h += `<polygon points="${K.map(p => p.join(',')).join(' ')}" class="ik-ucgen"/>`;
    // eşit kenar işaretleri (tepeden çıkan iki kenar)
    taban.forEach(i => {
      const a = K[T.tepe], b = K[i], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = birim(fark(a, b)), n = [-u[1], u[0]];
      h += `<line class="ik-kenar${d.parla ? ' parla' : ''}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
      h += `<line class="ik-cizgi" x1="${m[0] - n[0] * 9}" y1="${m[1] - n[1] * 9}" x2="${m[0] + n[0] * 9}" y2="${m[1] + n[1] * 9}"/>`;
    });
    // açı yayları
    const yay = (i, sinif, yazi) => {
      const v = K[i], o = K.filter((_, j) => j !== i), u1 = birim(fark(v, o[0])), u2 = birim(fark(v, o[1])), R = 30;
      const p1 = [v[0] + u1[0] * R, v[1] + u1[1] * R], p2 = [v[0] + u2[0] * R, v[1] + u2[1] * R];
      const capraz = u1[0] * u2[1] - u1[1] * u2[0];
      let s = `<path class="ik-yay ${sinif}" d="M${v[0]} ${v[1]} L${p1[0]} ${p1[1]} A${R} ${R} 0 0 ${capraz > 0 ? 1 : 0} ${p2[0]} ${p2[1]} Z"/>`;
      if (yazi) { const bs = birim([u1[0] + u2[0], u1[1] + u2[1]]); s += `<text class="ik-deger" x="${v[0] + bs[0] * 52}" y="${v[1] + bs[1] * 52 + 6}" text-anchor="middle">${yazi}</text>`; }
      return s;
    };
    [0, 1, 2].forEach(i => {
      const verilen = i === d.verilen, sorulan = i === d.sorulan && !d.bitti;
      const esit = d.esitGoster && i !== T.tepe;
      const sinif = (esit ? 'esit' : '') + (d.secilen.includes(i) ? ' secili' : '') + (sorulan ? ' sorulan' : '') + (verilen ? ' verilen' : '');
      const yazi = verilen ? `${d.verilenDeger}°` : sorulan ? '?' : d.bitti && i === d.sorulan ? `${d.cevap}°` : '';
      if (sinif.trim() || yazi) h += yay(i, sinif, yazi);
    });
    // köşe harfleri, tepe yıldızı ve dokunma alanları
    K.forEach((p, i) => {
      const u = birim(fark(G, p));
      h += `<text class="ik-harf" x="${p[0] + u[0] * 26}" y="${p[1] + u[1] * 26 + 8}" text-anchor="middle">${T.h[i]}</text>`;
      if (d.tepeBulundu && i === T.tepe) h += `<text class="ik-yildiz" x="${p[0] + u[0] * 26 + (u[0] >= 0 ? 20 : -20)}" y="${p[1] + u[1] * 26 - 8}" text-anchor="middle">⭐</text>`;
      if (d.yanlisKose === i) h += `<circle class="ik-yanlis" cx="${p[0]}" cy="${p[1]}" r="20"/>`;
      h += `<circle class="ik-dokun" data-k="${i}" cx="${p[0]}" cy="${p[1]}" r="34"><title>${T.h[i]} köşesi</title></circle>`;
    });
    return h + '</svg>';
  }

  // ---------- Oyun ----------
  let T, idx = 0, puan = 0, tepeIlk = 0, liste = turlar();

  function tur() {
    T = liste[idx];
    const K = geometri(T), taban = [0, 1, 2].filter(i => i !== T.tepe);
    // verilen ve sorulan açılar
    let verilen, sorulan, verilenDeger, cevap;
    if (T.tip === 'tepe') { verilen = sec(taban); sorulan = T.tepe; verilenDeger = T.b; cevap = T.tepeAci; }
    else if (T.tip === 'taban2') { verilen = sec(taban); sorulan = taban.find(i => i !== verilen); verilenDeger = T.b; cevap = T.b; }
    else { verilen = T.tepe; sorulan = sec(taban); verilenDeger = T.tepeAci; cevap = T.b; }
    const d = { verilen, sorulan, verilenDeger, cevap, secilen: [], esitGoster: false, tepeBulundu: false, parla: false, yanlisKose: -1, bitti: false };
    let adim = 'tepe', hata = false;
    const esitKenar = `[${T.h[T.tepe]}${T.h[taban[0]]}] ve [${T.h[T.tepe]}${T.h[taban[1]]}]`;

    stage.innerHTML = `${progressBar(idx, TUR)}
      <div class="ik-oyun">
        <div class="ik-sol" id="ikCizim"></div>
        <div class="ik-sag">
          <div class="ik-soru">
            <div class="ik-soru-ust"><span class="ik-no">${idx + 1}. Soru</span><span class="ik-ad">🔺 ${T.h.join('')} ikizkenar üçgeni</span></div>
            <div class="ik-soru-satir">
              <span class="ik-kutu sorulan"><small>Bul</small><span>${aci(T.h[sorulan])} = ?</span></span>
            </div>
          </div>
          <div class="ik-adimlar">
            <span class="ik-adim" data-a="tepe">1 ⭐ Tepeyi bul</span>
            <span class="ik-adim" data-a="esit">2 🎨 Eşit açılar</span>
            <span class="ik-adim" data-a="hesap">3 🧮 Hesapla</span>
          </div>
          <p class="ik-gorev" id="ikGorev"></p>
          <div id="ikSecenek"></div>
          <p class="pg-fb" id="ikFb" aria-live="polite"></p>
          <div class="aci-actions" id="ikActions"></div>
        </div>
      </div>`;
    const cizim = stage.querySelector('#ikCizim'), gorev = stage.querySelector('#ikGorev'), fb = stage.querySelector('#ikFb');
    const yenile = () => { cizim.innerHTML = ciz(T, K, d); };
    const adimGoster = () => {
      stage.querySelectorAll('.ik-adim').forEach(s => {
        const sira = ['tepe', 'esit', 'hesap', 'bitti'];
        s.classList.toggle('aktif', s.dataset.a === adim);
        s.classList.toggle('tamam', sira.indexOf(s.dataset.a) < sira.indexOf(adim));
      });
      gorev.innerHTML = adim === 'tepe' ? '👆 İşaretli iki kenar hangi köşede buluşuyor? O köşeye dokun.'
        : adim === 'esit' ? '👆 Şimdi <b>eşit olan iki açıya</b> dokun.'
        : adim === 'hesap' ? `🧮 Üçgenin iç açıları toplamı 180°. ${aci(T.h[sorulan])} kaç derece?` : '';
    };
    const geri = (ok, metin) => { fb.className = 'pg-fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = metin; };
    yenile(); adimGoster();

    cizim.addEventListener('click', e => {
      const c = e.target.closest('.ik-dokun'); if (!c) return;
      const k = +c.dataset.k;
      if (adim === 'tepe') {
        if (k === T.tepe) {
          d.tepeBulundu = true; d.parla = false; d.yanlisKose = -1; adim = 'esit';
          if (!hata) tepeIlk++;
          geri(true, `✓ Evet! ${esitKenar} kenarları <b>${T.h[T.tepe]}</b> köşesinde buluşuyor. ${T.h[T.tepe]} tepe.`);
        } else {
          hata = true; d.parla = true; d.yanlisKose = k;
          geri(false, `✗ ${T.h[k]} değil. Yanıp sönen işaretli kenarlara bak: <b>ikisinin de değdiği</b> köşe hangisi?`);
        }
      } else if (adim === 'esit') {
        if (k === T.tepe) { hata = true; geri(false, '✗ Tepe açısı farklıdır. Eşit açılar <b>tepenin karşısındaki kenarın iki ucunda</b>dır.'); return; }
        if (!d.secilen.includes(k)) d.secilen.push(k);
        if (d.secilen.length === 2) {
          d.esitGoster = true; d.secilen = []; adim = 'hesap';
          geri(true, `✓ ${aci(T.h[taban[0]])} = ${aci(T.h[taban[1]])}. Taban açıları eşit!`);
          secenekler();
        } else geri(true, '👍 Bir tane daha!');
      } else return;
      yenile(); adimGoster();
    });

    function secenekler() {
      const yanlis = T.tip === 'tepe' ? [T.b, Math.round((180 - T.b) / 2), 180 - T.b, 90 - T.b]
        : T.tip === 'taban2' ? [180 - 2 * T.b, Math.round((180 - T.b) / 2), 90 - T.b, 180 - T.b]
        : [T.tepeAci, 180 - 2 * T.tepeAci, 180 - T.tepeAci, 90 - T.tepeAci];
      const sik = shuffle([cevap, ...[...new Set(yanlis.filter(x => x > 0 && x < 180 && x !== cevap))].slice(0, 3)]);
      const kutu = stage.querySelector('#ikSecenek');
      kutu.innerHTML = `<div class="g-options pg-opts">${sik.map((v, i) => `<button class="g-opt c${i}" data-v="${v}"><b>${'ABCD'[i]}</b>${v}°</button>`).join('')}</div>`;
      kutu.querySelectorAll('.g-opt').forEach(b => b.addEventListener('click', () => {
        const ok = +b.dataset.v === cevap;
        kutu.querySelectorAll('.g-opt').forEach(x => { x.disabled = true; if (+x.dataset.v === cevap) x.classList.add('right'); });
        if (!ok) { b.classList.add('wrong'); hata = true; }
        if (ok && !hata) puan++;
        const tb = T.b, ta = T.tepeAci, Ht = T.h[T.tepe], H1 = T.h[taban[0]], H2 = T.h[taban[1]];
        const cozum = T.tip === 'tepe' ? `${aci(H1)} = ${aci(H2)} = ${tb}° → ${aci(Ht)} = 180° − ${tb}° − ${tb}° = <b>${ta}°</b>`
          : T.tip === 'taban2' ? `Taban açıları eşit: ${aci(T.h[sorulan])} = ${aci(T.h[verilen])} = <b>${tb}°</b>`
          : `${aci(H1)} + ${aci(H2)} = 180° − ${ta}° = ${180 - ta}° → her biri ${180 - ta}° : 2 = <b>${tb}°</b>`;
        geri(ok, `${ok ? '✓ Doğru!' : `✗ Doğru cevap ${cevap}°.`}<br>${cozum}`);
        adim = 'bitti'; d.bitti = true; yenile(); adimGoster();
        sonraki();
      }));
    }
  }

  function sonraki() {
    const son = idx + 1 >= TUR, a = stage.querySelector('#ikActions');
    a.innerHTML = `<button class="btn btn-yellow" id="ikNext">${son ? 'Bitir 🏁' : 'Sonraki Üçgen →'}</button>`;
    const b = a.querySelector('#ikNext'); b.focus({ preventScroll: true });
    b.addEventListener('click', () => { idx++; son ? ozet() : tur(); });
  }

  function ozet() {
    const oran = puan / TUR, yildiz = oran >= 0.9 ? 3 : oran >= 0.6 ? 2 : oran > 0 ? 1 : 0;
    stage.innerHTML = `
      <div class="g-result">
        <div class="g-stars" aria-label="${yildiz} yıldız">${[1, 2, 3].map(k => `<span class="${k <= yildiz ? 'on' : ''}">★</span>`).join('')}</div>
        <h2>${yildiz >= 3 ? 'İkizkenar ustası!' : yildiz >= 2 ? 'Çok iyi!' : 'Biraz daha pratik!'}</h2>
        <div class="g-score"><b>${puan}</b><span>/ ${TUR}</span></div>
        <p class="g-time">Hiç hata yapmadan çözülen üçgen · Tepeyi ilk seferde bulduğun: ${tepeIlk} / ${TUR}</p>
        <p class="pg-rule">⭐ Eşit kenarlar <b>tepede</b> buluşur. Tepe dışındaki <b>iki açı eşittir</b>. Üçgen dönse de kural aynı!</p>
        <div class="btns g-result-btns">
          <button class="btn btn-yellow" id="ikAgain">↻ Yeni Üçgenler</button>
          <a class="btn btn-lilac" href="oyunlar.html">🎲 Diğer Oyunlar</a>
        </div>
      </div>`;
    stage.querySelector('#ikAgain').addEventListener('click', () => { idx = 0; puan = 0; tepeIlk = 0; liste = turlar(); tur(); });
    if (yildiz >= 2) confetti();
  }

  tur();
})();
