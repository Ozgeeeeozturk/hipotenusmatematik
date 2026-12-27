/* Tam Kare Toplamı ve Farkı (8. sınıf)
   1) Kareyi Kur: (a+b)² karesinin dört parçasına alanını yerleştir
   2) Kareyi Tamamla: her doğru cevap 3×3 karenin bir karosu */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), sec = l => l[rnd(0, l.length - 1)];
  const kar = l => { const a = [...l]; for (let i = a.length - 1; i; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const X = (n, u = '') => `${n === 1 ? '' : n}x${u}`; // 3x, x²
  const BOLUM = [['Kareyi Kur', '(a + b)²'], ['Kareyi Tamamla', 'Oyun: (a + b)² ve (a − b)²']];
  const TOPLAM = 12;
  let bolum = 0, tur = 0, sorular = [], puanlar = {}, turlar;

  // Bir tur: a terimi (kx ya da sayı) ve b; tüm alanlar buradan çıkar
  const harf = (k, b) => ({ a: X(k), b: '' + b, a2: X(k * k, '²'), ab: X(k * b), ab2: X(2 * k * b), b2: '' + b * b, k, n: b });
  const sayi = (a, b) => ({ a: '' + a, b: '' + b, a2: '' + a * a, ab: '' + a * b, ab2: '' + 2 * a * b, b2: '' + b * b, sayi: a, n: b });
  function yeni() {
    puanlar = {}; bolum = 0; tur = 0; sorular = soruUret();
    turlar = [harf(1, sec([3, 4, 5])), harf(2, sec([3, 5])), sayi(100, sec([3, 4]))];
  }
  const puan = () => Object.values(puanlar).filter(Boolean).length;
  const basa = () => { const h = document.querySelector('.site-header'); scrollTo({ top: Math.max(0, stage.getBoundingClientRect().top + scrollY - (h ? h.offsetHeight : 0) - 4), behavior: 'instant' }); };

  function kabuk(ic) {
    stage.innerHTML = `<nav class="tk-bolum" aria-label="Bölümler">${BOLUM.map((b, i) => `<button data-b="${i}" class="${i === bolum ? 'on' : ''}" ${i === bolum ? 'aria-current="step"' : ''}><i>${i + 1}</i><span><b>${b[0]}</b><small>${b[1]}</small></span></button>`).join('')}</nav>${ic}`;
    stage.querySelectorAll('[data-b]').forEach(d => d.addEventListener('click', () => { bolum = +d.dataset.b; tur = 0; ciz(); }));
  }
  const $ = s => stage.querySelector(s);
  function ciz() { bolum ? oyun() : kur(); }
  function ileri() { tur++; if (tur >= (bolum ? 9 : 3)) { tur = 0; bolum++; } bolum > 1 ? bitis() : ciz(); basa(); }

  let hatasiz = true;
  const not = (t, ok) => { const m = $('#tkNot'); m.className = 'kk-not ' + (ok ? 'tam' : 'yok'); m.innerHTML = t; if (!ok) hatasiz = false; };
  // Seçenekli adım: yanlışta düğme söner, ipucu çıkar; doğruda devam eder
  function sor(soru, dogru, yanlislar, ipucu, sonra) {
    $('#tkSoru').innerHTML = `<p class="kk-yon g-question">${soru}</p><div class="tk-sik">${kar([dogru, ...yanlislar.filter((y, i, l) => y !== dogru && l.indexOf(y) === i)].map((t, i) => ({ t, d: !i }))).map(o => `<button data-d="${o.d ? 1 : 0}">${o.t}</button>`).join('')}</div>`;
    stage.querySelectorAll('.tk-sik button').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.d === '1') { $('#tkSoru').innerHTML = ''; sonra(); return; }
      b.disabled = true; b.classList.add('wrong'); not(typeof ipucu === 'function' ? ipucu(b.innerHTML) : ipucu);
    }));
  }
  function turSonu(mesaj) {
    puanlar[bolum + '-' + tur] = hatasiz;
    not(`${hatasiz ? '⭐ Hatasız!' : '✓ Tamamladın.'} ${mesaj}`, 1);
    $('#tkIleri').innerHTML = `<button class="btn btn-yellow" id="tkSon">${tur < 2 ? 'Sonraki Kare →' : 'Oyuna Geç →'}</button>`;
    $('#tkSon').addEventListener('click', ileri); $('#tkSon').focus({ preventScroll: true });
  }
  const yazi = (x, y, t, c = '') => `<text x="${x}" y="${y}" class="${c}" text-anchor="middle" dominant-baseline="central">${t}</text>`;
  const govde = svg => `<div class="tk-duzen"><div class="tk-sekil"><span class="fy-qno">${tur + 1} / 3</span>${svg}</div><div class="tk-yan"><div class="tk-ifade" id="tkIf"></div><div id="tkSoru"></div><p class="kk-not" id="tkNot" aria-live="polite"></p><div class="aci-actions" id="tkIleri"></div></div></div>`;

  // ---------- 1. Kareyi Kur ----------
  function kur() {
    const T = turlar[tur], A = 210, B = 100, o = 46;
    hatasiz = true;
    const P = [{ x: o, y: o, w: A, h: A, c: 'a', d: T.a2, k: [T.a, T.a] }, { x: o + A, y: o, w: B, h: A, c: 'ab', d: T.ab, k: [T.b, T.a] }, { x: o, y: o + A, w: A, h: B, c: 'ab', d: T.ab, k: [T.a, T.b] }, { x: o + A, y: o + A, w: B, h: B, c: 'b', d: T.b2, k: [T.b, T.b] }];
    kabuk(govde(`<svg viewBox="0 0 366 366" class="tk-svg" role="img" aria-label="Kenarı ${T.a} artı ${T.b} olan, dört parçaya ayrılmış kare">
      ${P.map((p, i) => `<g class="tk-p ${p.c}" data-i="${i}" tabindex="0" role="button" aria-label="${i + 1}. parça"><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}"/>${yazi(p.x + p.w / 2, p.y + p.h / 2, '?')}</g>`).join('')}
      ${yazi(o + A / 2, 24, T.a, 'ka')}${yazi(o + A + B / 2, 24, T.b, 'kb')}${yazi(22, o + A / 2, T.a, 'ka')}${yazi(22, o + A + B / 2, T.b, 'kb')}</svg>`));
    const ifade = s => { $('#tkIf').innerHTML = `<b>${T.sayi ? `${T.sayi + T.n}² = ` : ''}(${T.a} + ${T.b})²</b>${s ? ` <em>=</em> ${s}` : ''}`; };
    ifade();
    // Kartlar: dört doğru parça ve iki çeldirici (kare yerine 2 katı, çarpma yerine toplama)
    const cel = [T.sayi ? '200' : X(2 * T.k), '' + 2 * T.n, T.sayi ? '' + (T.sayi + T.n) : X(T.k + T.n)].filter(c => ![T.a2, T.ab, T.b2].includes(c)).slice(0, 2);
    const kart = kar([T.a2, T.ab, T.ab, T.b2, ...cel]).map((t, i) => ({ t, i, var: true }));
    let aktif = 0;
    function goster() {
      stage.querySelectorAll('.tk-p').forEach((g, i) => g.classList.toggle('aktif', i === aktif && !P[i].ok));
      const p = P[aktif];
      $('#tkSoru').innerHTML = `<p class="kk-yon g-question">Yanıp sönen parçanın kenarları <b>${p.k[0]}</b> ve <b>${p.k[1]}</b>. Alanı hangisi?</p><div class="tk-kart">${kart.map(k => `<button data-k="${k.i}" ${k.var ? '' : 'disabled class="bos"'}>${k.t}</button>`).join('')}</div>`;
      stage.querySelectorAll('.tk-kart button').forEach(b => b.addEventListener('click', () => {
        const k = kart[+b.dataset.k];
        if (k.t !== p.d) { b.classList.add('wrong'); not(p.k[0] === p.k[1] ? `Karenin alanı bir kenarın <b>kendisiyle çarpımıdır</b>: ${p.k[0]} · ${p.k[1]}` : `Dikdörtgenin alanı için iki kenarı <b>çarp</b>: ${p.k[0]} · ${p.k[1]}`); return; }
        k.var = false; p.ok = true;
        const g = $(`.tk-p[data-i="${aktif}"]`); g.classList.add('dolu'); g.querySelector('text').textContent = p.d;
        not(`✓ ${p.k[0]} · ${p.k[1]} = ${p.d}`, 1);
        const s = P.findIndex(q => !q.ok);
        if (s < 0) { stage.querySelectorAll('.tk-p').forEach(x => x.classList.remove('aktif')); topla(); } else { aktif = s; goster(); }
      }));
    }
    stage.querySelectorAll('.tk-p').forEach((g, i) => { const f = () => { if (!P[i].ok) { aktif = i; goster(); } }; g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); });
    function topla() {
      ifade(`<span class="r-a">${T.a2}</span> + <span class="r-ab">${T.ab}</span> + <span class="r-ab">${T.ab}</span> + <span class="r-b">${T.b2}</span>`);
      sor(`Aynı iki parçayı birleştir: <b>${T.ab} + ${T.ab}</b> = ?`, T.ab2, T.sayi ? [T.ab, '' + T.sayi * T.n * T.n, '' + 2 * T.n] : [X(2 * T.k * T.n, '²'), T.ab, X(T.k * T.n * T.n)], `İki tane ${T.ab} var. Kaç eder?`, () => {
        ifade(`<span class="r-a">${T.a2}</span> + <span class="r-ab">${T.ab2}</span> + <span class="r-b">${T.b2}</span>${T.sayi ? ` <em>=</em> <strong>${(T.sayi + T.n) ** 2}</strong>` : ''}`);
        turSonu(T.sayi ? `<b>${T.sayi + T.n}²</b> işlemini alt alta çarpmadan buldun!` : `Yalnızca ${T.a2} + ${T.b2} yazsaydık <b>iki ${T.ab} parçası</b> dışarıda kalırdı.`);
      });
    }
    goster();
  }

  // ---------- 2. Kareyi Tamamla ----------
  const kutu = '<span class="tk-bosluk">?</span>';
  function soruUret() {
    const b = kar([3, 4, 5, 6, 7, 8, 9]), k = sec([2, 3]), n = sec([2, 3, 4]), m = sec([1, 2, 3]), kb = sec([4, 5, 7]);
    const ac = (k, b, is) => `${X(k * k, '²')} ${is} ${X(2 * k * b)} + ${b * b}`;
    return [
      { q: `(x + ${b[0]})² = x² + ${kutu} + ${b[0] * b[0]}`, d: X(2 * b[0]), y: [X(b[0]), X(b[0] * b[0]), '' + 2 * b[0]], i: `Karede ${X(b[0])} parçasından <b>iki tane</b> var.` },
      { q: `(x + ${b[1]})² hangisine eşittir?`, d: ac(1, b[1], '+'), y: [`x² + ${b[1] ** 2}`, `x² + ${X(b[1])} + ${b[1] ** 2}`, `x² + ${X(2 * b[1])} + ${2 * b[1]}`], i: `Dört parçayı düşün: x², iki tane ${X(b[1])} ve ${b[1]}².` },
      { q: `(x − ${b[2]})² hangisine eşittir?`, d: ac(1, b[2], '−'), y: [`x² − ${b[2] ** 2}`, `x² − ${X(2 * b[2])} − ${b[2] ** 2}`, `x² + ${X(2 * b[2])} + ${b[2] ** 2}`], i: `Ortadaki terim eksi. Sondaki ise artı: (−${b[2]}) · (−${b[2]}) = +${b[2] ** 2}` },
      { q: `x² + ${X(2 * b[3])} + ${b[3] ** 2} = (${kutu})²`, d: `x + ${b[3]}`, y: [`x + ${2 * b[3]}`, `x − ${b[3]}`, `x + ${b[3] ** 2}`], i: `Hangi sayının karesi ${b[3] ** 2}, iki katı ${2 * b[3]}?` },
      { q: `x² − ${X(2 * b[4])} + ${kutu} ifadesi tam kare olsun.`, d: '' + b[4] ** 2, y: ['' + b[4], '' + 2 * b[4], '' + 4 * b[4] ** 2], i: `Ortadaki sayının <b>yarısını</b> al, sonra karesini bul.` },
      { q: `${100 + n}² = 100² + ${kutu} + ${n}²`, d: '' + 200 * n, y: ['' + 100 * n, '' + 20 * n, '' + 2 * n], i: `Ortadaki terim: 2 · 100 · ${n}` },
      { q: `(${k}x + ${kb})² hangisine eşittir?`, d: ac(k, kb, '+'), y: [`${k}x² + ${2 * k * kb}x + ${kb * kb}`, `${k * k}x² + ${k * kb}x + ${kb * kb}`, `${k * k}x² + ${kb * kb}`], i: `(${k}x)² = ${k * k}x². Orta terim: 2 · ${k}x · ${kb}` },
      { q: `${50 - m}² = 50² − ${kutu} + ${m}²`, d: '' + 100 * m, y: ['' + 50 * m, '' + 10 * m, '' + 2 * m], i: `Ortadaki terim: 2 · 50 · ${m}` },
      { q: `Kenarı x metre olan kare bahçenin her kenarı ${b[5]} metre uzatılıyor. Bahçenin alanı kaç m² artar?`, uzun: 1, d: `${X(2 * b[5])} + ${b[5] ** 2}`, y: ['' + b[5] ** 2, `${X(b[5])} + ${b[5] ** 2}`, `x² + ${b[5] ** 2}`], i: `Yeni bahçe (x + ${b[5]})². Eski bahçeyi, yani x²’yi çıkar.` },
    ];
  }
  function oyun() {
    const S = sorular[tur]; hatasiz = true;
    const karo = i => { const p = puanlar['1-' + i]; return `<i class="${i < tur ? (p ? 'altin' : 'lila') : i === tur ? 'simdi' : ''}">${i < tur ? (p ? '★' : '✓') : i + 1}</i>`; };
    kabuk(`<div class="tk-duzen tk-oyun"><div class="tk-sekil"><div class="tk-mozaik" id="tkMoz">${[...Array(9).keys()].map(karo).join('')}</div><p class="tk-aciklama">İlk denemede bulursan karo <b>altın</b> olur.</p></div>
      <div class="tk-yan"><div class="tk-ifade ${S.uzun ? 'uzun' : ''}" id="tkIf">${S.q}</div><div id="tkSoru"></div><p class="kk-not" id="tkNot" aria-live="polite"></p><div class="aci-actions" id="tkIleri"></div></div></div>`);
    sor(S.uzun || S.q.includes('hangisine') ? '' : 'Soru işaretinin yerine ne gelmeli?', S.d, S.y, S.i, () => {
      puanlar['1-' + tur] = hatasiz;
      const k = $('#tkMoz').children[tur]; k.className = (hatasiz ? 'altin' : 'lila') + ' yeni'; k.textContent = hatasiz ? '★' : '✓';
      $('#tkIf').innerHTML = S.q.includes(kutu) ? S.q.replace(kutu, `<span class="tk-bosluk dolu">${S.d}</span>`) : `${S.q}<br><span class="tk-bosluk dolu">${S.d}</span>`;
      not(hatasiz ? '⭐ Altın karo!' : '✓ Doğru, karo yerine oturdu.', 1);
      $('#tkIleri').innerHTML = `<button class="btn btn-yellow" id="tkSon">${tur < 8 ? 'Sonraki Karo →' : 'Bitir 🏁'}</button>`;
      $('#tkSon').addEventListener('click', ileri); $('#tkSon').focus({ preventScroll: true });
    });
    const yon = $('.kk-yon'); if (yon && !yon.textContent) yon.innerHTML = '';
  }

  function bitis() {
    const p = puan(), o = p / TOPLAM, y = o >= 0.85 ? 3 : o >= 0.55 ? 2 : p > 0 ? 1 : 0;
    stage.innerHTML = `<div class="g-result">
      <div class="g-stars" aria-label="${y} yıldız">${[1, 2, 3].map(k => `<span class="${k <= y ? 'on' : ''}">★</span>`).join('')}</div>
      <h2>Kare tamamlandı!</h2>
      <div class="g-score"><b>${p}</b><span>/ ${TOPLAM}</span></div><p class="g-time">İlk denemede doğru</p>
      <div class="tk-ozet"><span>(a + b)² = <i class="r-a">a²</i> + <i class="r-ab">2ab</i> + <i class="r-b">b²</i></span><span>(a − b)² = <i class="r-a">a²</i> − <i class="r-ab">2ab</i> + <i class="r-b">b²</i></span></div>
      <div class="btns g-result-btns"><button class="btn btn-yellow" id="tkBas">↻ Yeni Sayılarla Oyna</button><a class="btn btn-lilac" href="oyunlar.html">🎲 Diğer Oyunlar</a></div></div>`;
    $('#tkBas').addEventListener('click', () => { yeni(); ciz(); basa(); });
    if (y >= 2) confetti();
  }
  yeni(); ciz();
})();
