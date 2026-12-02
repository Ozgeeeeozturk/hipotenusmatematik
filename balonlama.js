/* Balonlama Yöntemi: iç içe kesirli denklemleri adım adım çözme.
   Her adımda bilinmeyen içeren kısım bir "balon" ile kapatılır ve tek bir sayı gibi düşünülür:
   4 + 12/🎈 = 6  →  12/🎈 = 2  →  🎈 = 6. Sonra balon patlar, içindeki ifade yeni denklem olur.
   Sorular içten dışa üretilir, böylece her adımın cevabı tam sayı çıkar. */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const SORU_SAYISI = 4;

  // ---- Soru üretimi ----
  // seviye: { a, op: '+'|'−', b }  →  a op b / (iç) ;  en içte: k·x ± c
  function soruUret(katman) {
    for (let deneme = 0; deneme < 200; deneme++) {
      const k = Math.random() < 0.75 ? 1 : 2;
      const x = R(1, 9), c = R(1, 6), arti = Math.random() < 0.7 || k * x - c < 2;
      const ic = { k, c, arti, x, deger: arti ? k * x + c : k * x - c };
      if (ic.deger < 2) continue;
      let d = ic.deger, ok = true;
      const sev = [];
      for (let i = 0; i < katman; i++) {
        const secenek = [1, 2, 3, 4, 5].filter(m => d * m <= 60);
        if (!secenek.length) { ok = false; break; }
        const m = secenek[R(0, secenek.length - 1)];
        const eksi = Math.random() < 0.25;
        const a = eksi ? R(m + 1, m + 8) : R(1, 9);
        const v = eksi ? a - m : a + m;
        sev.unshift({ a, op: eksi ? '−' : '+', b: d * m, m, d, v });
        d = v;
      }
      if (ok) return { sev, ic, hedef: d };
    }
    // Güvenli yedek
    return { sev: [{ a: 2, op: '+', b: 12, m: 2, d: 6, v: 4 }, { a: 1, op: '+', b: 10, m: 2, d: 5, v: 3 }].slice(0, katman), ic: { k: 1, c: 1, arti: true, x: 4, deger: 5 }, hedef: 4 };
  }

  // ---- Görselleştirme ----
  const icYaz = ic => `${ic.k > 1 ? ic.k : ''}<i>x</i> ${ic.arti ? '+' : '−'} ${ic.c}`;
  const kesir = (pay, payda) => `<span class="bl-kesir"><span class="bl-pay">${pay}</span><span class="bl-payda">${payda}</span></span>`;
  // i. seviyeden başlayan ifade
  function ifade(S, i) {
    if (i >= S.sev.length) return `<span class="bl-ic">${icYaz(S.ic)}</span>`;
    const s = S.sev[i];
    return `<span class="bl-ifade">${s.a} ${s.op} ${kesir(s.b, ifade(S, i + 1))}</span>`;
  }
  // i. seviyede: paydası balonla kapatılmış hali
  function balonlu(S, i) {
    const s = S.sev[i];
    return `<span class="bl-ifade">${s.a} ${s.op} ${kesir(s.b, `<span class="bl-balon" title="Balon">${ifade(S, i + 1)}<span class="bl-ip" aria-hidden="true"></span></span>`)}</span>`;
  }

  // ---- Oyun durumu ----
  let st;
  function basla() {
    const katmanlar = [2, 2, 3, 3];
    st = { sorular: katmanlar.slice(0, SORU_SAYISI).map(soruUret), no: 0, ilkDogru: 0, adimSay: 0 };
    soruBasla();
  }

  function soruBasla() {
    const S = st.sorular[st.no];
    st.S = S; st.seviye = 0; st.alt = 'A'; st.yol = [];
    ciz();
  }

  function secenekler(dogru, yanlislar) {
    const t = [...new Set(yanlislar.filter(y => y !== dogru && Number.isFinite(y) && y > -50))];
    return shuffle([dogru, ...shuffle(t).slice(0, 3)]);
  }

  // O anki adımın sorusu, seçenekleri ve ipucu
  function adim() {
    const S = st.S, i = st.seviye;
    if (i >= S.sev.length) {
      const ic = S.ic, d = ic.deger;
      const kx = ic.arti ? d - ic.c : d + ic.c;
      return {
        denklem: `<span class="bl-ic">${icYaz(ic)}</span> = ${d}`,
        soru: `Son balon da patladı! <b>${icYaz(ic)} = ${d}</b> ise <b><i>x</i></b> kaçtır?`,
        dogru: ic.x, yanlis: [d, ic.arti ? d + ic.c : d - ic.c, ic.x + 1, ic.x - 1, kx, d * ic.k],
        ipucu: ic.arti
          ? `${ic.c} eklenince ${d} oluyorsa önce ${ic.c} çıkar: ${d} − ${ic.c} = ${kx}.${ic.k > 1 ? ` Sonra ${ic.k}<i>x</i> = ${kx} → <i>x</i> = ${kx} ÷ ${ic.k}.` : ''}`
          : `${ic.c} çıkarılınca ${d} kalıyorsa ${ic.c} geri ekle: ${d} + ${ic.c} = ${kx}.${ic.k > 1 ? ` Sonra ${ic.k}<i>x</i> = ${kx} → <i>x</i> = ${kx} ÷ ${ic.k}.` : ''}`,
        yolYaz: `${icYaz(ic)} = ${d} → <b><i>x</i> = ${ic.x}</b>`,
        son: true,
      };
    }
    const s = S.sev[i], kes = `<span class="bl-mini">${s.b}/🎈</span>`;
    if (st.alt === 'A') {
      return {
        denklem: `${balonlu(S, i)} = ${s.v}`,
        soru: `Balonun içini şimdilik unut, onu tek bir sayı gibi düşün. <b>${s.a} ${s.op} ${kes} = ${s.v}</b> olması için ${kes} kaç olmalı?`,
        dogru: s.m, yanlis: [s.v, s.a + s.v, Math.abs(s.v - s.a) + 1, s.m + 1, s.m - 1, s.b],
        ipucu: s.op === '+'
          ? `${s.a} sayısına ne eklenirse ${s.v} olur? ${s.v} − ${s.a} = ?`
          : `${s.a} sayısından ne çıkarılırsa ${s.v} kalır? ${s.a} − ${s.v} = ?`,
      };
    }
    return {
      denklem: `${kesir(s.b, '<span class="bl-balon bl-kapali">🎈</span>')} = ${s.m}`,
      soru: `<b>${s.b} ÷ 🎈 = ${s.m}</b> ise balonun içindeki değer kaç olmalı?`,
      dogru: s.d, yanlis: [s.b * s.m, s.b - s.m, s.d + 1, s.d - 1, s.m, s.b + s.m],
      ipucu: `${s.b} sayısını kaça bölersek ${s.m} çıkar? ${s.b} ÷ ${s.m} = ?`,
      yolYaz: `${s.a} ${s.op} ${s.b}/🎈 = ${s.v} → ${s.b}/🎈 = ${s.m} → <b>🎈 = ${s.d}</b>`,
    };
  }

  function ciz() {
    const S = st.S, A = adim();
    st.A = A; st.hata = false;
    const sec = secenekler(A.dogru, A.yanlis);
    const toplamAdim = S.sev.length * 2 + 1, buAdim = st.seviye * 2 + (st.alt === 'B' ? 1 : 0) + (A.son ? 0 : 1);
    stage.innerHTML = `
      <div class="bl-ust">
        <span class="bl-no">Soru ${st.no + 1} / ${st.sorular.length}</span>
        <span class="bl-adim">${A.son ? toplamAdim : buAdim}. adım / ${toplamAdim}</span>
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
    const balon = stage.querySelector('.bl-simdi .bl-balon');
    if (balon && st.alt === 'B') balon.classList.add('bl-patla');
    if (A.yolYaz) st.yol.push(A.yolYaz);
    setTimeout(ilerle, st.alt === 'B' ? 750 : 550);
  }

  function ilerle() {
    const S = st.S;
    if (st.seviye >= S.sev.length) return soruBitti();
    if (st.alt === 'A') st.alt = 'B';
    else { st.alt = 'A'; st.seviye++; }
    ciz();
  }

  function soruBitti() {
    const S = st.S;
    stage.innerHTML = `
      <div class="bl-bitti">
        <div class="bl-buyuk-ikon" aria-hidden="true">🎈🎉</div>
        <h2><i>x</i> = ${S.ic.x}</h2>
        <div class="bl-yol"><small>🧾 Çözüm yolu</small><ol>${st.yol.map(y => `<li>${y}</li>`).join('')}</ol></div>
        <div class="bl-kontrol"><small>✔ Kontrol et</small><p><i>x</i> = ${S.ic.x} yerine yazılınca en içteki ifade ${S.ic.deger} olur; balonları dıştan içe doldurunca eşitliğin sol tarafı gerçekten <b>${S.hedef}</b> çıkar.</p></div>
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
    const ornek = { sev: [{ a: 2, op: '+', b: 8, m: 2, d: 4, v: 4 }], ic: { k: 1, c: 1, arti: true, x: 3, deger: 4 }, hedef: 4 };
    stage.innerHTML = `
      <div class="bl-giris">
        <h2>🎈 Balonlama yöntemi nedir?</h2>
        <p>İç içe kesirli bir denklemde bilinmeyenin olduğu kısmı bir <b>balonla kapat</b> ve onu tek bir sayı gibi düşün. Önce balonun değerini bul, sonra balonu patlat: içindeki ifade yeni, daha kısa bir denklem olur.</p>
        <div class="bl-ornek">
          <div class="bl-denklem">${balonlu(ornek, 0)} = 4</div>
          <ol>
            <li>2 + <span class="bl-mini">8/🎈</span> = 4 → <span class="bl-mini">8/🎈</span> = 2</li>
            <li>8 ÷ 🎈 = 2 → <b>🎈 = 4</b></li>
            <li>Balon patlar: <i>x</i> + 1 = 4 → <b><i>x</i> = 3</b></li>
          </ol>
        </div>
        <p class="bl-not">${SORU_SAYISI} soru · her soruda balonları dıştan içe doğru patlat. Takılırsan 💬 İpucu var.</p>
        <div class="btns"><button class="btn btn-yellow" id="blBasla">Başla 🎈</button></div>
      </div>`;
    stage.querySelector('#blBasla').addEventListener('click', basla);
  }

  giris();
})();
