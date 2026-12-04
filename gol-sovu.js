/* Gol Maçı: 1. ve 2. sınıf düzeyinde çarpım tablosu (1'ler ve 2'ler) futbol yarışması.
   Çocuk kendi futbolcusunu yapar (ad, numara, forma rengi); doğru cevap = gol, yanlış = kaleci kurtarır, rakip gol atar.
   2 devre × 5 soru. Süre yok. 🔊 soruyu sesli okur, 💡 topları gruplar halinde gösterir. */
initPage();
(function () {
  const stage = document.getElementById('stage');
  const KEY = 'hp-gol-sovu-futbolcu';
  const RENKLER = [
    { ad: 'Kırmızı', forma: '#E53935', yazi: '#fff' }, { ad: 'Lacivert', forma: '#1E3A8A', yazi: '#FFD453' },
    { ad: 'Sarı', forma: '#FFC928', yazi: '#1E3A8A' }, { ad: 'Yeşil', forma: '#2E9E78', yazi: '#fff' },
    { ad: 'Mor', forma: '#6E58BD', yazi: '#fff' }, { ad: 'Beyaz', forma: '#F5F5F5', yazi: '#C62828' },
  ];
  const SORU_SAYI = 10, DEVRE = 5;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const oku = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  const yaz = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  const ses = ad => { if (typeof Ses !== 'undefined') Ses.cal(ad); };
  let F = oku(), st;

  // Basit, özgün çizgi futbolcu (SVG). x,y: ayakların ortası
  function futbolcuSvg(x, y, renk, no, olcek = 1, ten = '#F2C29B', sac = '#4A2E1A') {
    const r = RENKLER.find(c => c.forma === renk) || RENKLER[0];
    return `<g transform="translate(${x},${y}) scale(${olcek})">
      <ellipse cx="0" cy="2" rx="16" ry="4" fill="rgba(0,0,0,.18)"/>
      <rect x="-10" y="-22" width="7" height="22" rx="3" fill="${ten}"/><rect x="3" y="-22" width="7" height="22" rx="3" fill="${ten}"/>
      <rect x="-11" y="-6" width="9" height="6" rx="2" fill="#222"/><rect x="2" y="-6" width="9" height="6" rx="2" fill="#222"/>
      <rect x="-12" y="-34" width="24" height="14" rx="4" fill="#fff"/>
      <rect x="-15" y="-62" width="30" height="30" rx="8" fill="${r.forma}" stroke="rgba(0,0,0,.15)"/>
      <text x="0" y="-41" text-anchor="middle" font-size="15" font-weight="800" fill="${r.yazi}" font-family="Nunito,sans-serif">${no}</text>
      <rect x="-23" y="-60" width="8" height="20" rx="4" fill="${r.forma}"/><rect x="15" y="-60" width="8" height="20" rx="4" fill="${r.forma}"/>
      <circle cx="-19" cy="-38" r="4" fill="${ten}"/><circle cx="19" cy="-38" r="4" fill="${ten}"/>
      <circle cx="0" cy="-74" r="13" fill="${ten}"/>
      <path d="M-13,-77 Q-12,-90 0,-89 Q13,-90 13,-77 Q6,-83 0,-82 Q-7,-83 -13,-77Z" fill="${sac}"/>
      <circle cx="-4.5" cy="-74" r="1.7" fill="#222"/><circle cx="4.5" cy="-74" r="1.7" fill="#222"/>
      <path d="M-4,-68 Q0,-65 4,-68" stroke="#7a3b2e" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    </g>`;
  }
  const kaleciSvg = (x, y) => futbolcuSvg(x, y, '#2E9E78', 1, 0.62, '#E8B48A', '#222');
  const top = (x, y, r = 9, id = '') => `<g ${id ? `id="${id}"` : ''} class="gs-top" style="transform:translate(${x}px,${y}px)"><circle r="${r}" fill="#fff" stroke="#222" stroke-width="1.5"/><path d="M0,-${r * 0.45} l${r * 0.43},${r * 0.31} -${r * 0.16},${r * 0.5} h-${r * 0.54} l-${r * 0.16},-${r * 0.5}z" fill="#222"/></g>`;

  function saha() {
    const r = RENKLER.find(c => c.forma === F.renk) || RENKLER[0];
    let cim = ''; for (let i = 0; i < 6; i++) cim += `<rect x="0" y="${i * 40}" width="360" height="20" fill="#4CAF50" opacity=".35"/>`;
    return `<svg viewBox="0 0 360 240" class="gs-saha" role="img" aria-label="Futbol sahası">
      <rect width="360" height="240" fill="#43A047"/>${cim}
      <path d="M60,240 L60,150 L300,150 L300,240" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>
      <rect x="110" y="18" width="140" height="58" fill="rgba(255,255,255,.12)"/>
      <g stroke="#fff" stroke-width=".8" opacity=".55">${Array.from({ length: 13 }, (_, i) => `<line x1="${110 + i * 11.6}" y1="18" x2="${110 + i * 11.6}" y2="76"/>`).join('')}${Array.from({ length: 5 }, (_, i) => `<line x1="110" y1="${18 + i * 14.5}" x2="250" y2="${18 + i * 14.5}"/>`).join('')}</g>
      <path d="M106,78 L106,14 L254,14 L254,78" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="180" cy="186" r="2.5" fill="#fff"/>
      <g id="gsKaleci" class="gs-kaleci">${kaleciSvg(180, 78)}</g>
      <g id="gsOyuncu" class="gs-oyuncu">${futbolcuSvg(150, 232, r.forma, F.no, 0.82)}</g>
      ${top(180, 186, 9, 'gsTop')}
    </svg>`;
  }

  // ---- 1) Futbolcunu yap ----
  function futbolcuYap() {
    const v = F || { ad: '', no: 10, renk: RENKLER[0].forma };
    stage.innerHTML = `<div class="gs-kart">
        <h2>⚽ Futbolcunu yap!</h2>
        <p>Maça çıkmadan önce futbolcunu hazırla. Doğru cevap verdikçe gol atacaksın!</p>
        <div class="gs-yap">
          <svg viewBox="-40 -100 80 110" class="gs-onizleme" id="gsOnizleme" aria-hidden="true"></svg>
          <div class="gs-alanlar">
            <label>Futbolcunun adı<input id="gsAd" maxlength="12" placeholder="Örn. Can" value="${esc(v.ad)}" autocomplete="off"></label>
            <label>Forma numarası<input id="gsNo" type="number" min="1" max="99" value="${v.no}"></label>
            <div class="gs-renkler" role="group" aria-label="Forma rengi">${RENKLER.map(c => `<button type="button" class="gs-renk${c.forma === v.renk ? ' on' : ''}" data-renk="${c.forma}" style="background:${c.forma}" aria-label="${c.ad} forma"></button>`).join('')}</div>
          </div>
        </div>
        <button class="btn btn-yellow gs-basla" id="gsHazir">Sahaya çık! ⚽</button>
      </div>`;
    const ciz = () => { document.getElementById('gsOnizleme').innerHTML = futbolcuSvg(0, 0, v.renk, v.no || 10, 1); };
    ciz();
    stage.querySelector('#gsAd').addEventListener('input', e => { v.ad = e.target.value.trim(); });
    stage.querySelector('#gsNo').addEventListener('input', e => { v.no = Math.max(1, Math.min(99, Number(e.target.value) || 1)); ciz(); });
    stage.querySelectorAll('.gs-renk').forEach(b => b.addEventListener('click', () => {
      v.renk = b.dataset.renk; stage.querySelectorAll('.gs-renk').forEach(x => x.classList.toggle('on', x === b)); ciz();
    }));
    stage.querySelector('#gsHazir').addEventListener('click', () => {
      v.ad = v.ad || 'Yıldız'; F = v; yaz(F); macBasla();
    });
  }

  // ---- 2) Maç ----
  function sorular() {
    const hepsi = [];
    for (const a of [1, 2]) for (let b = 1; b <= 10; b++) hepsi.push([a, b]);
    // 2'ler biraz daha çok gelsin; her maçta karışık sırada 10 farklı soru
    const ikiler = shuffle(hepsi.filter(x => x[0] === 2)).slice(0, 6), birler = shuffle(hepsi.filter(x => x[0] === 1)).slice(0, 4);
    return shuffle([...ikiler, ...birler]).map(([a, b]) => (Math.random() < 0.5 ? [a, b] : [b, a]));
  }
  function siklar(a, b) {
    const d = a * b, adaylar = shuffle([d + 1, d - 1, a + b, d + 2, d - 2, d + a].filter(x => x > 0 && x !== d));
    return shuffle([d, ...[...new Set(adaylar)].slice(0, 2)]);
  }
  // Gol: cihazın Türkçe sesi, çocuk sesine benzesin diye tiz ve uzun "Gooool!" der. Türkçe ses yoksa düdük çalar.
  function golSesi() {
    if (typeof Ses === 'undefined' || (Ses.acik && !Ses.acik())) return;
    try {
      const sesler = 'speechSynthesis' in window ? speechSynthesis.getVoices() : [];
      const tr = sesler.find(v => /^tr/i.test(v.lang));
      if (!tr) { ses('gol'); return; }
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance('Goooool!');
      u.voice = tr; u.lang = 'tr-TR'; u.pitch = 2; u.rate = 0.85; u.volume = 1;
      speechSynthesis.speak(u);
    } catch (e) { ses('gol'); }
  }
  // Bazı tarayıcılar ses listesini geç yükler
  try { if ('speechSynthesis' in window) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); } } catch (e) {}

  function macBasla() { st = { s: sorular(), i: 0, gol: 0, rakip: 0 }; soruGoster(); }

  const tabela = () => `<div class="gs-tabela"><span class="gs-takim">${esc(F.ad)}</span><b id="gsSkor">${st.gol} – ${st.rakip}</b><span class="gs-takim">Rakip</span><small>${st.i < DEVRE ? '1. Devre' : '2. Devre'} · Soru ${st.i + 1}/${SORU_SAYI}</small></div>`;
  const toplar = (a, b) => `<div class="gs-gruplar" aria-label="${a} grup, her grupta ${b} top">${Array.from({ length: a }, () => `<span class="gs-grup">${'⚽'.repeat(b)}</span>`).join('')}</div>`;
  const oku_ = (a, b) => {
    try {
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(`${a} kere ${b} kaç eder?`); u.lang = 'tr-TR'; u.rate = 0.9;
      speechSynthesis.speak(u);
    } catch (e) {}
  };

  function soruGoster() {
    const [a, b] = st.s[st.i], o = siklar(a, b);
    stage.innerHTML = `${tabela()}
      <div class="gs-sahne">${saha()}<div class="gs-yazi" id="gsYazi" aria-live="polite"></div></div>
      <div class="g-card gs-soru"><span class="gs-islem g-question">${a} × ${b} = ?</span>
        <div class="gs-yardim"><button class="kz-mini" id="gsOku" type="button">🔊 Sesli oku</button><button class="kz-mini" id="gsIpucu" type="button">💡 Topları say</button></div>
        <div id="gsTopYer"></div></div>
      <div class="g-options gs-siklar">${o.map((x, j) => `<button class="g-opt c${j}" data-v="${x}"><span>${x}</span></button>`).join('')}</div>`;
    stage.querySelector('#gsOku').addEventListener('click', () => oku_(a, b));
    stage.querySelector('#gsIpucu').addEventListener('click', e => { stage.querySelector('#gsTopYer').innerHTML = toplar(a, b); e.target.disabled = true; });
    stage.querySelectorAll('.g-opt').forEach(btn => btn.addEventListener('click', () => cevap(a, b, Number(btn.dataset.v), btn)));
  }

  async function cevap(a, b, v, btn) {
    const btns = [...stage.querySelectorAll('.g-opt')];
    btns.forEach(x => { x.disabled = true; });
    const dogru = v === a * b, svg = stage.querySelector('.gs-saha'), t = svg.querySelector('#gsTop'), k = svg.querySelector('#gsKaleci'), oyuncu = svg.querySelector('#gsOyuncu');
    const yazi = stage.querySelector('#gsYazi');
    oyuncu.classList.add('vur');
    await sleep(250);
    if (dogru) {
      btn.classList.add('gs-dogru'); // 'right' değil: genel doğru sesi çalmasın, yalnızca gol sesi duyulsun
      st.gol++;
      const kose = Math.random() < 0.5 ? 125 : 235;
      k.style.transform = `translateX(${kose < 180 ? 40 : -40}px)`;
      t.style.transform = `translate(${kose}px,40px) scale(.8)`;
      ses('gol'); // düdük
      yazi.innerHTML = `<b>GOOOL!</b> ${esc(F.ad)} attı! ${a} × ${b} = ${a * b}`;
      yazi.className = 'gs-yazi gol';
    } else {
      btn.classList.add('wrong');
      btns.find(x => Number(x.dataset.v) === a * b).classList.add('right');
      st.rakip++;
      t.style.transform = 'translate(180px,64px)';
      ses('kurtaris');
      yazi.innerHTML = `<b>Kaleci kurtardı!</b> Doğrusu: ${a} × ${b} = ${a * b}`;
      yazi.className = 'gs-yazi kurtaris';
      stage.querySelector('#gsTopYer').innerHTML = toplar(a, b) + `<p class="gs-not">${a} grupta ${b}'er top: hepsi ${a * b} top.</p>`;
    }
    stage.querySelector('#gsSkor').textContent = `${st.gol} – ${st.rakip}`;
    await sleep(dogru ? 1700 : 2900);
    st.i++;
    if (st.i === DEVRE) return devreArasi();
    if (st.i >= SORU_SAYI) return macSonu();
    soruGoster();
  }

  function devreArasi() {
    ses('duduk');
    stage.innerHTML = `<div class="gs-kart">
        <div class="gs-buyuk-ikon" aria-hidden="true">⏸️</div>
        <h2>Devre arası!</h2>
        <p class="gs-skor-buyuk">${esc(F.ad)} <b>${st.gol} – ${st.rakip}</b> Rakip</p>
        <p>${st.gol > st.rakip ? 'Harika gidiyorsun, böyle devam!' : st.gol === st.rakip ? 'Maç başa baş! İkinci yarıda fark at!' : 'Henüz bitmedi! İkinci yarıda geri dönebilirsin!'}</p>
        <button class="btn btn-yellow gs-basla" id="gsDevam">2. Devreye başla ⚽</button>
      </div>`;
    stage.querySelector('#gsDevam').addEventListener('click', () => { ses('duduk'); soruGoster(); });
  }

  function macSonu() {
    ses('duduk');
    const yildiz = st.gol >= 9 ? 3 : st.gol >= 6 ? 2 : st.gol >= 1 ? 1 : 0;
    const sonuc = st.gol > st.rakip ? { ic: '🏆', ad: 'Maçı kazandın!' } : st.gol === st.rakip ? { ic: '🤝', ad: 'Berabere!' } : { ic: '', ad: 'Rövanşta kazanırsın!' };
    stage.innerHTML = `
      <div class="g-result gs-sonuc">
        ${sonuc.ic === '🏆' || !sonuc.ic ? '' : `<div class="gs-buyuk-ikon" aria-hidden="true">${sonuc.ic}</div>`}
        <div class="g-stars" aria-label="${yildiz} yıldız">${[1, 2, 3].map(k => `<span class="${k <= yildiz ? 'on' : ''}">★</span>`).join('')}</div>
        <h2>${sonuc.ad}</h2>
        <div class="g-score"><b>${st.gol}</b><span>/ ${SORU_SAYI}</span></div>
        <p class="g-time">Gol (doğru cevap) · Maç skoru ${st.gol} – ${st.rakip}</p>
        <div class="btns g-result-btns">
          <button class="btn btn-yellow" id="gsRovans">⚽ Rövanş!</button>
          <button class="btn btn-mint" id="gsDegistir">👕 Futbolcumu değiştir</button>
          <a class="btn btn-lilac" href="oyunlar.html">🎲 Diğer Oyunlar</a>
        </div>
      </div>`;
    stage.querySelector('#gsRovans').addEventListener('click', macBasla);
    stage.querySelector('#gsDegistir').addEventListener('click', futbolcuYap);
    if (st.gol > st.rakip) { ses('tebrik'); confetti(); }
  }

  F ? (function hosgeldin() {
    stage.innerHTML = `<div class="gs-kart">
        <svg viewBox="-40 -100 80 110" class="gs-onizleme" aria-hidden="true">${futbolcuSvg(0, 0, F.renk, F.no, 1)}</svg>
        <h2>Tekrar hoş geldin, ${esc(F.ad)}!</h2>
        <p>1'ler ve 2'ler çarpım tablosu maçı başlıyor. Her doğru cevap bir gol!</p>
        <div class="btns"><button class="btn btn-yellow gs-basla" id="gsBasla">Maça başla ⚽</button><button class="btn btn-plain" id="gsDegistir">👕 Futbolcumu değiştir</button></div>
      </div>`;
    stage.querySelector('#gsBasla').addEventListener('click', () => { ses('duduk'); macBasla(); });
    stage.querySelector('#gsDegistir').addEventListener('click', futbolcuYap);
  })() : futbolcuYap();
})();
