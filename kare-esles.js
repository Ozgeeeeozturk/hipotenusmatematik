/* Kare Eşleştirme Yarışı: 1–31 arası sayıların kareleri (26, 27, 28, 29 hariç)
   Sayı kartına (ör. 13²) ve karesine (169) dokunarak eşleştir. 4 tur, zorluk artar.
   Tek oyuncu: zamana karşı puan + seri bonusu · İki oyuncu: ekran ikiye bölünür, önce bitiren kazanır. */
(function () {
  initPage();
  const stage = document.getElementById('stage');
  const SAYILAR = Array.from({ length: 31 }, (_, i) => i + 1).filter(n => n < 26 || n > 29);
  const TURLAR = [[1, 2, 3, 4, 5, 6, 7], [8, 9, 10, 11, 12, 13, 14], [15, 16, 17, 18, 19, 20, 21], [22, 23, 24, 25, 30, 31]];
  const karistir = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const sure = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  let zamanlayici = null;

  // ---------- Giriş ----------
  function giris() {
    clearInterval(zamanlayici);
    stage.innerHTML = `<div class="ke-giris">
      <div class="ke-g-ust"><span class="ke-g-kup">13²</span><span class="ke-g-ok">↔</span><span class="ke-g-kup kare">169</span></div>
      <h2>Kare Eşleştirme Yarışı</h2>
      <div class="ke-modlar">
        <button class="ke-mod" data-m="1"><span>⏱️</span><b>Tek Oyuncu</b><small>Zamana karşı: hızlı ol, seri yap, puan topla</small></button>
        <button class="ke-mod iki" data-m="2"><span>⚔️</span><b>İki Oyuncu</b><small>Ekran ikiye bölünür: önce bitiren kazanır</small></button>
      </div>
    </div>`;
    stage.querySelectorAll('.ke-mod').forEach(b => b.addEventListener('click', () => (b.dataset.m === '2' ? ikiOyuncu() : tekOyuncu())));
  }

  // ---------- Eşleştirme tahtası (bir oyuncu, bir tur) ----------
  // kutu: tahtanın çizileceği öğe · sayilar: bu turun sayıları · olaylar: {dogru(n), yanlis(), bitti()}
  function tahta(kutu, sayilar, olaylar) {
    const sol = karistir(sayilar), sag = karistir(sayilar);
    kutu.innerHTML = `<div class="ke-tahta">
      <div class="ke-sutun">${sol.map(n => `<button class="ke-k sayi" data-n="${n}">${n}<sup>2</sup></button>`).join('')}</div>
      <div class="ke-sutun">${sag.map(n => `<button class="ke-k kare" data-n="${n}">${n * n}</button>`).join('')}</div>
    </div>`;
    let secili = null, kalan = sayilar.length, kilit = false;
    kutu.querySelectorAll('.ke-k').forEach(k => k.addEventListener('click', () => {
      if (kilit || k.classList.contains('bitti')) return;
      if (!secili) { secili = k; k.classList.add('secili'); return; }
      if (secili === k) { k.classList.remove('secili'); secili = null; return; }
      if (secili.classList.contains('sayi') === k.classList.contains('sayi')) { secili.classList.remove('secili'); secili = k; k.classList.add('secili'); return; }
      const a = secili, b = k; secili = null;
      if (a.dataset.n === b.dataset.n) {
        [a, b].forEach(x => { x.classList.remove('secili'); x.classList.add('dogru'); });
        setTimeout(() => [a, b].forEach(x => { x.classList.add('bitti'); x.disabled = true; }), 380);
        olaylar.dogru(+a.dataset.n, b);
        if (--kalan === 0) { kilit = true; setTimeout(olaylar.bitti, 500); }
      } else {
        kilit = true;
        [a, b].forEach(x => { x.classList.remove('secili'); x.classList.add('yanlis'); });
        // öğretici ipucu: yanlış eşlenen kare aslında hangi sayının karesi?
        const kr = a.classList.contains('kare') ? a : b, sy = kr === a ? b : a;
        kr.dataset.ipucu = `= ${kr.dataset.n}²`; sy.dataset.ipucu = `= ${sy.dataset.n * sy.dataset.n}`;
        olaylar.yanlis();
        setTimeout(() => { [a, b].forEach(x => { x.classList.remove('yanlis'); delete x.dataset.ipucu; }); kilit = false; }, 900);
      }
    }));
  }

  // Ortak geri bildirim satırı (ses sistemi .pg-fb ok/no sınıfını dinler)
  const fbYaz = (el, ok, m) => { el.className = 'pg-fb ke-fb ' + (ok ? 'ok' : 'no'); el.innerHTML = m; };

  // ---------- Tek oyuncu ----------
  function tekOyuncu() {
    let tur = 0, puan = 0, seri = 0, enSeri = 0, hata = 0, dogru = 0;
    const bas = Date.now();
    stage.innerHTML = `<div class="ke-hud">
        <span class="ke-h">⏱️ <b id="keSure">0:00</b></span>
        <span class="ke-h">⭐ <b id="kePuan">0</b></span>
        <span class="ke-h seri" id="keSeriKap" hidden>🔥 <b id="keSeri">0</b> seri</span>
        <span class="ke-h tur">Tur <b id="keTur">1</b>/4</span>
      </div>
      <div id="keAlan"></div>
      <p class="pg-fb ke-fb" id="keFb" aria-live="polite">Bir sayıya, sonra karesine dokun!</p>`;
    const $ = id => stage.querySelector('#' + id), fb = $('keFb');
    zamanlayici = setInterval(() => { $('keSure').textContent = sure(Date.now() - bas); }, 250);
    const hud = () => {
      $('kePuan').textContent = puan; $('keTur').textContent = tur + 1; $('keSeri').textContent = seri;
      $('keSeriKap').hidden = seri < 2; $('keSeriKap').className = 'ke-h seri' + (seri >= 5 ? ' s3' : seri >= 3 ? ' s2' : '');
    };
    const ucanPuan = (el, m) => { const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); const p = document.createElement('span'); p.className = 'ke-ucan'; p.textContent = m; p.style.left = (r.left - s.left + r.width / 2) + 'px'; p.style.top = (r.top - s.top) + 'px'; stage.appendChild(p); setTimeout(() => p.remove(), 900); };
    function turBaslat() {
      hud();
      tahta($('keAlan'), TURLAR[tur], {
        dogru(n, el) {
          seri++; dogru++; enSeri = Math.max(enSeri, seri);
          const ek = 100 + (seri >= 5 ? 100 : seri >= 3 ? 50 : 0); puan += ek;
          ucanPuan(el, '+' + ek); fbYaz(fb, true, `✓ ${n}² = ${n} × ${n} = <b>${n * n}</b>`); hud();
        },
        yanlis() { seri = 0; hata++; puan = Math.max(0, puan - 30); fbYaz(fb, false, '✗ Eşleşmedi! Kartların altındaki ipucuna bak.'); hud(); },
        bitti() {
          tur++;
          if (tur >= TURLAR.length) return bitir();
          $('keAlan').innerHTML = `<div class="ke-tur-ara"><b>${tur + 1}. Tur!</b><span>Sayılar büyüyor 🚀</span></div>`;
          setTimeout(turBaslat, 1300);
        },
      });
    }
    function bitir() {
      clearInterval(zamanlayici);
      const gecen = Date.now() - bas, sn = Math.floor(gecen / 1000);
      const zamanBonus = Math.max(0, 180 - sn) * 5; puan += zamanBonus;
      const yildiz = hata <= 2 && sn <= 120 ? 3 : hata <= 6 ? 2 : 1;
      stage.innerHTML = `<div class="g-result">
        <div class="g-stars" aria-label="${yildiz} yıldız">${[1, 2, 3].map(k => `<span class="${k <= yildiz ? 'on' : ''}">★</span>`).join('')}</div>
        <h2>${yildiz >= 3 ? 'Kare şampiyonu!' : yildiz >= 2 ? 'Çok hızlısın!' : 'Tebrikler, bitirdin!'}</h2>
        <div class="g-score"><b>${puan}</b><span>puan</span></div>
        <p class="g-time">⏱️ ${sure(gecen)} · ✓ ${dogru} eşleşme · ✗ ${hata} hata · 🔥 en uzun seri ${enSeri} · zaman bonusu +${zamanBonus}</p>
        <div class="ke-ozet">${SAYILAR.map(n => `<span>${n}²=<b>${n * n}</b></span>`).join('')}</div>
        <div class="btns g-result-btns">
          <button class="btn btn-yellow" id="keTekrar">↻ Tekrar Yarış</button>
          <button class="btn btn-lilac" id="keMenu">⚔️ Mod Seç</button>
        </div>
      </div>`;
      stage.querySelector('#keTekrar').addEventListener('click', tekOyuncu);
      stage.querySelector('#keMenu').addEventListener('click', giris);
      if (yildiz >= 2) confetti();
    }
    turBaslat();
  }

  // ---------- İki oyuncu ----------
  function ikiOyuncu() {
    const bas = Date.now(), CEZA = 3000;
    const O = [{ ad: '🟣 1. Oyuncu', tur: 0, ceza: 0, bitti: 0 }, { ad: '🟡 2. Oyuncu', tur: 0, ceza: 0, bitti: 0 }];
    stage.innerHTML = `<div class="ke-iki">${O.map((o, i) => `
      <div class="ke-oyuncu o${i}" id="keO${i}">
        <div class="ke-o-ust"><b>${o.ad}</b><span>Tur <i id="keT${i}">1</i>/4</span><span class="ke-ceza" id="keC${i}"></span></div>
        <div class="ke-o-alan" id="keA${i}"></div>
        <p class="ke-o-fb" id="keF${i}">Sayıya, sonra karesine dokun!</p>
      </div>`).join('')}</div>
      <p class="ke-iki-not">⏱️ <b id="keSure">0:00</b> · Her yanlış eşleşme <b>+3 saniye</b> ceza</p>`;
    const $ = id => stage.querySelector('#' + id);
    zamanlayici = setInterval(() => { $('keSure').textContent = sure(Date.now() - bas); }, 250);
    function oyuncuTur(i) {
      const o = O[i]; $('keT' + i).textContent = o.tur + 1;
      tahta($('keA' + i), TURLAR[o.tur], {
        dogru(n) { const f = $('keF' + i); f.className = 'ke-o-fb ok'; f.innerHTML = `✓ ${n}² = <b>${n * n}</b>`; },
        yanlis() { o.ceza += CEZA; $('keC' + i).textContent = `+${o.ceza / 1000} sn`; const f = $('keF' + i); f.className = 'ke-o-fb no'; f.textContent = '✗ +3 saniye!'; },
        bitti() {
          o.tur++;
          if (o.tur >= TURLAR.length) { o.bitti = Date.now() - bas + o.ceza; $('keA' + i).innerHTML = `<div class="ke-tur-ara"><b>🏁 Bitti!</b><span>${sure(o.bitti)} (cezalar dahil)</span></div>`; if (O.every(x => x.bitti)) sonuc(); else beklet(i); return; }
          $('keA' + i).innerHTML = `<div class="ke-tur-ara"><b>${o.tur + 1}. Tur!</b></div>`;
          setTimeout(() => oyuncuTur(i), 900);
        },
      });
    }
    // Biri bitirince öbürüne 20 saniye ek süre; bitiremezse kazanan belli
    let bekleme = null;
    function beklet(i) {
      const j = 1 - i; let k = 20;
      const yaz = () => { $('keF' + j).className = 'ke-o-fb no'; $('keF' + j).textContent = `⏳ Rakibin bitirdi! ${k} saniyen kaldı`; };
      yaz(); bekleme = setInterval(() => { k--; yaz(); if (k <= 0) { clearInterval(bekleme); sonuc(); } }, 1000);
    }
    function sonuc() {
      clearInterval(zamanlayici); clearInterval(bekleme);
      const sira = O.map((o, i) => ({ ...o, i })).sort((a, b) => (a.bitti || 1e12) - (b.bitti || 1e12));
      const kazanan = sira[0];
      stage.innerHTML = `<div class="ke-sonuc">
        <div class="ke-kupa">🏆</div>
        <h2>${kazanan.ad} kazandı!</h2>
        <div class="ke-tablo">${sira.map((o, k) => `<div class="${k ? '' : 'birinci'}"><b>${k ? '🥈' : '🥇'} ${o.ad}</b><span>${o.bitti ? sure(o.bitti) : `${o.tur}/4 tur`}</span><small>${o.ceza ? `ceza +${o.ceza / 1000} sn` : 'cezasız!'}</small></div>`).join('')}</div>
        <div class="btns g-result-btns">
          <button class="btn btn-yellow" id="keRovans">⚔️ Rövanş</button>
          <button class="btn btn-lilac" id="keMenu">Mod Seç</button>
        </div>
      </div>`;
      stage.querySelector('#keRovans').addEventListener('click', ikiOyuncu);
      stage.querySelector('#keMenu').addEventListener('click', giris);
      confetti();
    }
    oyuncuTur(0); oyuncuTur(1);
  }

  if (/[?&]test\b/.test(location.search)) window.__ke = { SAYILAR, TURLAR };
  giris();
})();
