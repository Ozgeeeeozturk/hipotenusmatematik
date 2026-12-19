/* İkizkenar Üçgende Açılar (5. sınıf): döndürülmüş ikizkenar üçgenlerde
   1) eşit kenarların buluştuğu köşeyi (tepe) bul, 2) verilen açının ikizini (öbür taban açısı) bul, 3) ikiz açıya değerini yaz.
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
  // Her turda bir taban açısı verilir; öğrenci onun ikizini bulup değerini yazar (açı toplamı gerekmez)
  function turlar() {
    const harf = HARFLER.slice().sort(() => Math.random() - .5);
    // ilk iki tur kolay (tepe yukarıda), sonra her yöne döner
    return Array.from({ length: TUR }, (_, i) => {
      let b; do { b = 5 * r(7, 15); } while (b === 60); // 35°–75°; 60° olursa eşkenar olur
      return { b, tepeAci: 180 - 2 * b, h: harf[i].split(''), tepe: r(0, 2), don: i < 2 ? r(-15, 15) : r(0, 359), ayna: Math.random() < .5 };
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
    if (d.ikizBulundu) h += yay(d.ikiz, 'esit' + (d.yazYanlis ? ' yanlis' : ''), d.ikizYazi || '?');
    h += yay(d.verilen, d.bitti && !d.yazYanlis ? 'esit' : 'verilen', `${T.b}°`);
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
    const verilen = sec(taban), ikiz = taban.find(i => i !== verilen);
    const d = { verilen, ikiz, ikizBulundu: false, ikizYazi: '', yazYanlis: false, tepeBulundu: false, parla: false, yanlisKose: -1, bitti: false };
    let adim = 'tepe', hata = false;
    const esitKenar = `[${T.h[T.tepe]}${T.h[taban[0]]}] ve [${T.h[T.tepe]}${T.h[taban[1]]}]`;

    stage.innerHTML = `${progressBar(idx, TUR)}
      <div class="ik-oyun">
        <div class="ik-sol" id="ikCizim"></div>
        <div class="ik-sag">
          <div class="ik-soru">
            <div class="ik-soru-ust"><span class="ik-no">${idx + 1}. Soru</span><span class="ik-ad">🔺 ${T.h.join('')} ikizkenar üçgeni</span></div>
            <div class="ik-soru-satir">
              <span class="ik-kutu sorulan"><small>Bul</small><span>${T.b}°’lik açının ikizi</span></span>
            </div>
          </div>
          <div class="ik-adimlar">
            <span class="ik-adim" data-a="tepe">1 ⭐ Tepeyi bul</span>
            <span class="ik-adim" data-a="ikiz">2 👯 İkiz açıyı bul</span>
            <span class="ik-adim" data-a="yaz">3 ✏️ Değerini yaz</span>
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
        const sira = ['tepe', 'ikiz', 'yaz', 'bitti'];
        s.classList.toggle('aktif', s.dataset.a === adim);
        s.classList.toggle('tamam', sira.indexOf(s.dataset.a) < sira.indexOf(adim));
      });
      gorev.innerHTML = adim === 'tepe' ? '👆 İşaretli iki kenar hangi köşede buluşuyor? O köşeye dokun.'
        : adim === 'ikiz' ? `👆 ${T.b}°’lik açının <b>ikizi</b> hangisi? O köşeye dokun.`
        : adim === 'yaz' ? `✏️ Yeşil açı kaç derece? Değerini yaz.` : '';
    };
    const geri = (ok, metin) => { fb.className = 'pg-fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = metin; };
    yenile(); adimGoster();

    cizim.addEventListener('click', e => {
      const c = e.target.closest('.ik-dokun'); if (!c) return;
      const k = +c.dataset.k;
      if (adim === 'tepe') {
        if (k === T.tepe) {
          d.tepeBulundu = true; d.parla = false; d.yanlisKose = -1; adim = 'ikiz';
          if (!hata) tepeIlk++;
          geri(true, `✓ Evet! ${esitKenar} kenarları <b>${T.h[T.tepe]}</b> köşesinde buluşuyor. ${T.h[T.tepe]} tepe.`);
        } else {
          hata = true; d.parla = true; d.yanlisKose = k;
          geri(false, `✗ ${T.h[k]} değil. Yanıp sönen işaretli kenarlara bak: <b>ikisinin de değdiği</b> köşe hangisi?`);
        }
      } else if (adim === 'ikiz') {
        if (k === T.tepe) { hata = true; geri(false, '✗ Tepedeki açı ikiz değil. İkiz açılar <b>tepenin karşısındaki kenarın iki ucunda</b>dır.'); return; }
        if (k === verilen) { hata = true; geri(false, `✗ Bu zaten ${T.b}°’lik açı. Onun ikizi <b>aynı kenarın öbür ucunda</b>!`); return; }
        d.ikizBulundu = true; adim = 'yaz';
        geri(true, `✓ Buldun! ${T.h[verilen]} ve ${T.h[ikiz]} köşelerindeki açılar ikiz.`);
        tuslar();
      } else return;
      yenile(); adimGoster();
    });

    function tuslar() {
      const kutu = stage.querySelector('#ikSecenek');
      kutu.innerHTML = `<div class="ik-tus">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'].map(t => `<button type="button" data-t="${t}" class="${t === '✓' ? 'tamam' : t === '⌫' ? 'sil' : ''}">${t === '✓' ? '✓ Tamam' : t}</button>`).join('')}</div>`;
      let v = '';
      const goster = () => { d.ikizYazi = v ? v + '°' : ''; yenile(); };
      const bas = t => {
        if (adim !== 'yaz') return;
        if (t === '⌫') v = v.slice(0, -1);
        else if (t === '✓') return v && kontrol();
        else if (v.length < 3) v = (v + t).replace(/^0+/, '');
        goster();
      };
      kutu.querySelectorAll('button').forEach(b => b.addEventListener('click', () => bas(b.dataset.t)));
      const klavye = ev => { if (adim !== 'yaz') return document.removeEventListener('keydown', klavye); if (/^[0-9]$/.test(ev.key)) bas(ev.key); else if (ev.key === 'Backspace') bas('⌫'); else if (ev.key === 'Enter') bas('✓'); };
      document.addEventListener('keydown', klavye);
      function kontrol() {
        const ok = +v === T.b;
        if (ok && !hata) puan++;
        d.yazYanlis = !ok; d.bitti = true; adim = 'bitti';
        if (!ok) { d.ikizYazi = T.b + '°'; d.yazYanlis = false; }
        kutu.querySelectorAll('button').forEach(b => { b.disabled = true; });
        geri(ok, ok ? `✓ Doğru! İkiz açılar eşittir: ${aci(T.h[ikiz])} = ${aci(T.h[verilen])} = <b>${T.b}°</b>`
          : `✗ Sen ${v}° yazdın. İkiz açılar eşittir, bu açı da <b>${T.b}°</b> olmalı.`);
        yenile(); adimGoster();
        sonraki();
      }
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
        <p class="pg-rule">⭐ Eşit kenarlar <b>tepede</b> buluşur. Tepe dışındaki iki açı <b>ikizdir, yani eşittir</b>. Üçgen dönse de kural aynı!</p>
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
