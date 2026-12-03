/* Balonlama Yöntemi: iç içe kesirli denklemleri adım adım çözme.
   Örnek:  15 − 42/(1 + 5/x) = 8
     1) Kesrin tamamı balona alınır:   15 − 🎈 = 8      → 🎈 = 7
     2) Payda balona alınır:           42 ÷ 🎈 = 7      → 🎈 = 6
     3) Balon patlar, içi denklem olur: 1 + 5/x = 6 → 5/x balona alınır: 1 + 🎈 = 6 → 🎈 = 5
     4) 5 ÷ x = 5 → x = 1
   Sorular içten dışa üretilir, böylece her adımın cevabı tam sayı çıkar. */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sec1 = arr => arr[R(0, arr.length - 1)];
  const KATMANLAR = [2, 2, 2, 3];
  const X = '<i>x</i>';

  // ---- Soru üretimi ----
  // Her seviye:  a op b/(iç)   (a === null ise yalnızca b/(iç))
  // m = b/(iç) kesrinin değeri, d = iç ifadenin değeri, v = seviyenin toplam değeri
  // En içteki payda doğrudan x'tir.
  function soruUret(katman) {
    for (let deneme = 0; deneme < 300; deneme++) {
      const x = R(1, 9);
      let d = x, ok = true;
      const sev = [];
      for (let i = 0; i < katman; i++) {
        const enIc = i === 0, enDis = i === katman - 1;
        const sinir = enIc ? 48 : 72;
        const ms = [2, 3, 4, 5, 6, 7, 8, 9].filter(m => d * m <= sinir);
        if (!ms.length) { ok = false; break; }
        const m = sec1(ms), b = d * m;
        let a, op, v;
        if (enDis && katman > 1 && Math.random() < 0.35) { a = null; op = ''; v = m; }
        else if (enIc) { a = Math.random() < 0.65 ? 1 : R(2, 5); op = '+'; v = a + m; }
        else if (Math.random() < 0.5) { a = m + R(1, 12); op = '−'; v = a - m; }
        else { a = R(1, 9); op = '+'; v = a + m; }
        if (!enDis && v < 2) { ok = false; break; }
        sev.unshift({ a, op, b, m, d, v });
        d = v;
      }
      if (ok) return { sev, x, hedef: d };
    }
    return ORNEK;
  }
  // Öğretmenin örneği: 15 − 42/(1 + 5/x) = 8
  const ORNEK = { sev: [{ a: 15, op: '−', b: 42, m: 7, d: 6, v: 8 }, { a: 1, op: '+', b: 5, m: 5, d: 1, v: 6 }], x: 1, hedef: 8 };

  // ---- Görselleştirme ----
  const kesir = (pay, payda) => `<span class="bl-kesir"><span class="bl-pay">${pay}</span><span class="bl-payda">${payda}</span></span>`;
  const balon = (ic, kapali) => `<span class="bl-balon${kapali ? ' bl-kapali' : ''}">${ic}<span class="bl-ip" aria-hidden="true"></span></span>`;
  const bas = s => s.a === null ? '' : `${s.a} ${s.op} `;
  // i. seviyeden başlayan ifade
  function ifade(S, i) {
    if (i >= S.sev.length) return X;
    const s = S.sev[i];
    return `<span class="bl-ifade">${bas(s)}${kesir(s.b, ifade(S, i + 1))}</span>`;
  }
  const BL = '<span class="bl-mini">🎈</span>';

  // ---- Oyun durumu ----
  let st;
  function basla() {
    st = { sorular: KATMANLAR.map(soruUret), no: 0, ilkDogru: 0, adimSay: 0 };
    soruBasla();
  }

  function soruBasla() {
    const S = st.sorular[st.no];
    st.S = S; st.yol = []; st.k = 0;
    // Adım listesi: her seviyede (a varsa) önce kesrin tamamı, sonra payda
    st.adimlar = [];
    S.sev.forEach((s, i) => { if (s.a !== null) st.adimlar.push({ i, tip: 'A' }); st.adimlar.push({ i, tip: 'B' }); });
    ciz();
  }

  function secenekler(dogru, yanlislar) {
    const t = [...new Set(yanlislar.filter(y => y !== dogru && Number.isInteger(y) && y > 0))];
    return shuffle([dogru, ...shuffle(t).slice(0, 3)]);
  }

  // O anki adımın denklemi, sorusu, seçenekleri ve ipucu
  function adim() {
    const S = st.S, { i, tip } = st.adimlar[st.k], s = S.sev[i];
    const sonSeviye = i === S.sev.length - 1;
    if (tip === 'A') {
      return {
        denklem: `${bas(s)}${balon(kesir(s.b, ifade(S, i + 1)))} = ${s.v}`,
        soru: `Kesrin tamamını balona aldık; onu tek bir sayı gibi düşün. <b>${s.a} ${s.op} ${BL} = ${s.v}</b> ise balonun değeri kaç?`,
        dogru: s.m, yanlis: [s.v, s.a + s.v, Math.abs(s.v - s.a) + 1, s.m + 1, s.m - 1, s.m + 2],
        ipucu: s.op === '+'
          ? `${s.a} sayısına kaç eklenirse ${s.v} olur? ${s.v} − ${s.a} = ?`
          : `${s.a} sayısından kaç çıkarılırsa ${s.v} kalır? ${s.a} − ${s.v} = ?`,
        yolYaz: `${s.a} ${s.op} ${BL} = ${s.v} → <b>${BL} = ${s.m}</b>`,
      };
    }
    if (sonSeviye) {
      return {
        denklem: `${kesir(s.b, balon(X))} = ${s.m}`,
        soru: `Son adım! <b>${s.b} ÷ ${X} = ${s.m}</b> ise ${X} kaçtır?`,
        dogru: s.d, yanlis: [s.b * s.m, s.b - s.m, s.d + 1, s.d - 1, s.m, s.b + s.m],
        ipucu: `${s.b} sayısını kaça bölersek ${s.m} çıkar? ${s.b} ÷ ${s.m} = ?`,
        yolYaz: `${s.b} ÷ ${X} = ${s.m} → <b>${X} = ${s.d}</b>`,
        son: true,
      };
    }
    return {
      denklem: `${kesir(s.b, balon(ifade(S, i + 1)))} = ${s.m}`,
      soru: `Şimdi paydayı balona aldık. <b>${s.b} ÷ ${BL} = ${s.m}</b> ise balonun değeri kaç?`,
      dogru: s.d, yanlis: [s.b * s.m, s.b - s.m, s.d + 1, s.d - 1, s.m, s.b + s.m],
      ipucu: `${s.b} sayısını kaça bölersek ${s.m} çıkar? ${s.b} ÷ ${s.m} = ?`,
      yolYaz: `${s.b} ÷ ${BL} = ${s.m} → <b>${BL} = ${s.d}</b> (balon patlar)`,
    };
  }

  function ciz() {
    const S = st.S, A = adim();
    st.A = A; st.hata = false;
    const sec = secenekler(A.dogru, A.yanlis);
    stage.innerHTML = `
      <div class="bl-ust">
        <span class="bl-no">Soru ${st.no + 1} / ${st.sorular.length}</span>
        <span class="bl-adim">${st.k + 1}. adım / ${st.adimlar.length}</span>
      </div>
      <div class="bl-ilk" aria-label="Soru">
        <small>Soru</small>
        <div class="bl-denklem">${ifade(S, 0)} = ${S.hedef}</div>
        <p>Yukarıdaki eşitliğe göre <b><i>x</i></b> kaçtır?</p>
      </div>
      <div class="bl-calisma">
        <div class="bl-simdi"><small>Şu anki denklem</small><div class="bl-denklem bl-buyuk">${A.denklem}</div></div>
        <div class="qbox bl-soru"><p class="g-question">${A.soru}</p></div>
        <div class="g-opts bl-secenek">${sec.map(v => `<button class="g-opt" data-v="${v}">${v}</button>`).join('')}</div>
        <div class="bl-alt">
          <button class="btn btn-plain bl-ipucu-btn" id="blIpucu">💬 İpucu</button>
          <p class="bl-ipucu" id="blIpucuMetin" hidden>${A.ipucu}</p>
        </div>
      </div>
      ${st.yol.length ? `<div class="bl-yol"><small>🧾 Çözüm yolu</small><ol>${st.yol.map(y => `<li>${y}</li>`).join('')}</ol></div>` : ''}`;
    stage.querySelector('#blIpucu').addEventListener('click', ipucuAc);
    stage.querySelectorAll('.g-opt').forEach(b => b.addEventListener('click', () => cevap(b)));
  }

  function ipucuAc() {
    const p = stage.querySelector('#blIpucuMetin');
    if (p) { p.hidden = false; st.hata = true; }
  }

  function cevap(b) {
    if (b.disabled) return;
    const v = Number(b.dataset.v), A = st.A;
    if (v !== A.dogru) {
      b.classList.add('wrong'); b.disabled = true;
      st.hata = true;
      const p = stage.querySelector('#blIpucuMetin'); if (p) p.hidden = false;
      return;
    }
    b.classList.add('right');
    stage.querySelectorAll('.g-opt').forEach(x => { x.disabled = true; });
    st.adimSay++; if (!st.hata) st.ilkDogru++;
    const bl = stage.querySelector('.bl-simdi .bl-balon');
    if (bl) bl.classList.add('bl-patla');
    st.yol.push(A.yolYaz);
    setTimeout(ilerle, 700);
  }

  function ilerle() {
    st.k++;
    if (st.k >= st.adimlar.length) return soruBitti();
    ciz();
  }

  function soruBitti() {
    const S = st.S, son = S.sev[S.sev.length - 1];
    stage.innerHTML = `
      <div class="bl-bitti">
        <div class="bl-buyuk-ikon" aria-hidden="true">🎈🎉</div>
        <h2><i>x</i> = ${S.x}</h2>
        <div class="bl-yol"><small>🧾 Çözüm yolu</small><ol>${st.yol.map(y => `<li>${y}</li>`).join('')}</ol></div>
        <div class="bl-kontrol"><small>✔ Kontrol et</small><p><i>x</i> = ${S.x} yazınca en içteki kesir ${son.b} ÷ ${S.x} = ${son.m} olur; balonları içten dışa doldurunca sol taraf gerçekten <b>${S.hedef}</b> çıkar.</p></div>
        <div class="btns"><button class="btn btn-yellow" id="blSonraki">${st.no + 1 < st.sorular.length ? 'Sonraki soru →' : 'Sonucu gör →'}</button></div>
      </div>`;
    stage.querySelector('#blSonraki').addEventListener('click', () => {
      st.no++;
      if (st.no < st.sorular.length) soruBasla(); else sonuc();
    });
  }

  function sonuc() {
    const oran = st.ilkDogru / st.adimSay;
    const yildiz = oran >= 0.85 ? 3 : oran >= 0.6 ? 2 : 1;
    stage.innerHTML = `
      <div class="g-result">
        <div class="g-stars" aria-label="${yildiz} yıldız">${[1, 2, 3].map(k => `<span class="${k <= yildiz ? 'on' : ''}">★</span>`).join('')}</div>
        <h2>${yildiz === 3 ? 'Balon ustası oldun!' : yildiz === 2 ? 'Harika! Balonlar emin ellerde.' : 'Güzel başlangıç, bir tur daha?'}</h2>
        <div class="g-score"><b>${st.ilkDogru}</b><span>/ ${st.adimSay}</span></div>
        <p class="g-time">Adımı ilk denemede, ipucusuz doğru yaptın</p>
        <div class="btns g-result-btns">
          <button class="btn btn-yellow" id="blTekrar">↻ Yeni Sorular</button>
          <a class="btn btn-lilac" href="oyunlar.html">🎲 Diğer Oyunlar</a>
        </div>
      </div>`;
    stage.querySelector('#blTekrar').addEventListener('click', basla);
    if (yildiz >= 2) confetti();
  }

  function giris() {
    const O = ORNEK;
    stage.innerHTML = `
      <div class="bl-giris">
        <h2>🎈 Balonlama yöntemi nedir?</h2>
        <p>İç içe kesirli bir denklemde bilinmeyenin olduğu kısmı bir <b>balonla kapat</b> ve onu tek bir sayı gibi düşün. Balonun değerini bul, sonra balonu patlat: içindeki ifade yeni, daha kısa bir denklem olur.</p>
        <div class="bl-ornek">
          <small>Örnek</small>
          <div class="bl-denklem">${ifade(O, 0)} = ${O.hedef}</div>
          <ol>
            <li>Kesrin tamamını balona al: 15 − ${BL} = 8 → <b>${BL} = 7</b></li>
            <li>Paydayı balona al: 42 ÷ ${BL} = 7 → <b>${BL} = 6</b></li>
            <li>Balon patlar: 1 + <span class="bl-mini">5/<i>x</i></span> = 6 → 1 + ${BL} = 6 → <b>${BL} = 5</b></li>
            <li>5 ÷ <i>x</i> = 5 → <b><i>x</i> = 1</b></li>
          </ol>
        </div>
        <p class="bl-not">${KATMANLAR.length} soru · her soruda balonları dıştan içe doğru patlat. Takılırsan 💬 İpucu var.</p>
        <div class="btns"><button class="btn btn-yellow" id="blBasla">Başla 🎈</button></div>
      </div>`;
    stage.querySelector('#blBasla').addEventListener('click', basla);
  }

  giris();
})();
