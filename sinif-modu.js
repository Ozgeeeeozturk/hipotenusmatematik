/* Sınıf Modu: solda bölümler, sağda seçilen bölümün açıldığı büyük alan (akıllı tahta için).
   Adres: sinif-modu.html?sinif=5&hafta=14&bolum=oyun
   Hafta içerikleri öğrenme çıktısı koduna göre CIKTI'dan gelir; kodu olmayan haftada temanın içerikleri gösterilir.
   ders/oyun: sayfa adı (.html'siz, gerekirse ?sekme ile) · kagit/set: materyal/ içindeki PDF adı · video: { baslik, src } · stem: { baslik, pdf } */
(function () {
  const G = ['geometri-sovu'];
  const CIKTI = {
    'MAT.5.3.1': { ders: ['es-dogru', 'pergel'], oyun: G, kagit: ['nokta-dogru-parcasi-isin-dogru', 'es-dogru-paralellik', 'dikme-cizme'] },
    'MAT.5.3.2': { ders: ['kayip-hazine', 'pergel', 'es-dogru'], oyun: G, kagit: ['dikme-cizme', 'es-dogru-paralellik', 'cemberin-temel-elemanlari'] },
    'MAT.5.3.3': { ders: ['aci-ustasi'], oyun: ['saat-aci', 'geometri-sovu'], kagit: ['aci-olcme', 'aci-cesitleri-es-acilar', 'aci-turleri-testi'] },
    'MAT.5.3.4': { ders: ['aci-boyama'], oyun: G, kagit: ['dogrularin-durumlari', 'aci-cesitleri-es-acilar'] },
    'MAT.5.3.5': { ders: ['katla-kes'], oyun: ['parkur'] },
    'MAT.5.3.6': { ders: ['katla-kes'], oyun: ['parkur'] },
    'MAT.5.3.7': { ders: ['cember-ucgen', 'yaricap-tasi'], oyun: ['ikizkenar'], kagit: ['cemberin-temel-elemanlari'] },
    'MAT.5.1.1': { ders: ['sayi-basamak'], oyun: ['basamak-degeri'], set: ['basamak-degeri-paketi'] },
    'MAT.5.1.2': { ders: ['zihinden-toplama', 'zihinden-cikarma', 'yuvarlama'], oyun: ['alan-kapmaca', 'carpim-merdiveni'], set: ['carpim-carki-paketi'] },
    'MAT.5.4.1': { ders: ['bahce-mimari?sekme=1'], oyun: ['sinif-yarisi', 'bahce-mimari'], kagit: ['dikdortgen-cevre'], set: ['cevre-alan-kes-yapistir'] },
    'MAT.5.4.2': { ders: ['bahce-mimari?sekme=2'], oyun: ['sinif-yarisi', 'bahce-mimari'], set: ['cevre-alan-kes-yapistir'] },
    'MAT.5.4.3': { ders: ['bahce-mimari?sekme=3'], oyun: ['sinif-yarisi', 'bahce-mimari'], kagit: ['dikdortgen-cevre'], set: ['cevre-alan-kes-yapistir'] },
    'MAT.5.4.4': { ders: ['bahce-mimari?sekme=1'], oyun: ['sinif-yarisi', 'bahce-mimari'] },
  };
  // 8. sınıf (2018 programı): kazanım kodunun başı → sitedeki ünite
  const UNITE8 = { 'M.8.1.1': 'Çarpanlar ve Katlar', 'M.8.1.2': 'Üslü İfadeler', 'M.8.1.3': 'Kareköklü İfadeler', 'M.8.4.1': 'Veri Analizi', 'M.8.5.1': 'Basit Olayların Olasılığı', 'M.8.2.1': 'Cebirsel İfadeler ve Özdeşlikler', 'M.8.2.2': 'Doğrusal Denklemler', 'M.8.2.3': 'Eşitsizlikler', 'M.8.3.1': 'Üçgenler', 'M.8.3.2': 'Dönüşüm Geometrisi', 'M.8.3.3': 'Eşlik ve Benzerlik', 'M.8.3.4': 'Geometrik Cisimler' };
  const BOLUM = [['kazanim', '🎯', 'Kazanımlar'], ['plan', '🗒️', 'Ders Planı'], ['ders', '🖥️', 'Ders Materyali'], ['video', '🎬', 'Tarih Videosu'], ['stem', '🔬', 'STEM Etkinliği'], ['set', '✂️', 'Materyal'], ['oyun', '🎲', 'Oyun'], ['kagit', '📝', 'Çalışma Kâğıtları'], ['odev', '📚', 'Ödev']]
    .filter(([id]) => !['video', 'stem'].includes(id) || Object.values(CIKTI).some(k => (k[id] || []).length)); // hiç içeriği olmayan bölüm, ilk içerik eklenince görünür

  initPage();
  document.documentElement.classList.add('dm-ders');
  const root = document.getElementById('sinifmodu'), q = new URLSearchParams(location.search);
  const plan = g => KAZANIM_PLAN.find(p => p.sinif === g), haftalar = g => plan(g).items.filter(i => i.no && (i.ciktilar || []).some(c => c.kod));
  const AY = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', '', '', 'eylül', 'ekim', 'kasım', 'aralık'];
  // Bugünün haftası; hafta sonunda ve tatilde sıradaki hafta
  function buHafta(g) {
    const L = haftalar(g), simdi = new Date();
    for (const w of L) { const m = String(w.tarih).toLocaleLowerCase('tr').match(/-\s*(\d+)\s*([a-zçğıöşü]+)/), a = m ? AY.indexOf(m[2]) : -1; if (a >= 0 && simdi <= new Date(a >= 8 ? 2026 : 2027, a, +m[1], 23, 59)) return w.no; }
    return L[L.length - 1].no;
  }
  let g = [5, 6, 7, 8].includes(+q.get('sinif')) ? +q.get('sinif') : ([5, 6, 7, 8].includes(store.get('hip_kz_grade', 5)) ? store.get('hip_kz_grade', 5) : 5);
  let no = +q.get('hafta'), bolum = BOLUM.some(b => b[0] === q.get('bolum')) ? q.get('bolum') : 'kazanim';
  if (!haftalar(g).some(w => w.no === no)) no = buHafta(g);
  // Hazır 40 dakikalık dersi olan haftada menünün başında "Dersi başlat" çıkar
  const dersler = () => DERSLER.filter(d => d.sinif === g && d.haftalar.includes(no)).map(d => ({ ad: d.ad, alt: `${d.konu} · 40 dakika`, ik: '▶️', href: `ders-modu.html?gomulu=1&ders=${d.id}` }));
  const menu = () => (dersler().length ? [['basla', '▶', 'Dersi başlat']] : []).concat(BOLUM);
  if (q.get('bolum') === 'basla') bolum = 'basla';
  const W = () => haftalar(g).find(w => w.no === no);
  const TR = s => String(s).toLocaleUpperCase('tr');

  // Haftanın içerikleri → [{ ad, alt, ik, href | pdf, resim }]
  function icerik(tur) {
    const w = W(), kod = w.ciktilar.map(c => c.kod), K = kod.map(k => CIKTI[k]).filter(Boolean), sec = [...new Set(K.flatMap(k => k[tur] || []))];
    const temalar = g === 8 ? kod.map(k => UNITE8[String(k).split('.').slice(0, 4).join('.')]) : (UNITS[g] || []).filter(u => (w.tema || []).some(t => TR(t).includes(TR(u))));
    if (tur === 'ders' || tur === 'oyun') {
      const kart = s => { const [ad, ek] = s.split('?'), o = BUILTIN_GAMES.find(x => x.href === ad + '.html'); return o && { ad: o.title, alt: o.text, ik: o.icon, href: `${o.href}?gomulu=1${ek ? '&' + ek : ''}` }; };
      const L = sec.map(kart).filter(Boolean);
      if (!K.length) BUILTIN_GAMES.filter(o => o.grades.includes(g) && temalar.includes(typeof gameUnit === 'function' ? gameUnit(o, g) : o.unit) && !/[?#]/.test(o.href) && /Oyun|Yarışma|Hız|Soru/.test(o.type) === (tur === 'oyun')).forEach(o => L.push(kart(o.href.replace('.html', ''))));
      return L;
    }
    if (tur === 'kagit' || tur === 'set') return WORKSHEETS.filter(s => (s.tur === 'set') === (tur === 'set') && (K.length ? sec.includes(s.pdf.replace(/^materyal\/|\.pdf$/g, '')) : (s.grades || [s.grade]).includes(g) && temalar.includes(s.unit))).map(s => ({ ad: s.title, alt: s.info, pdf: s.pdf, resim: s.thumb }));
    return K.flatMap(k => k[tur] || []).map(x => ({ ad: x.baslik, video: x.src, pdf: x.pdf, resim: x.resim }));
  }

  const bos = ad => `<div class="sm-bos"><b>Bu hafta için ${ad} henüz eklenmedi.</b></div>`;
  const ADLAR = { ders: 'ders materyali', video: 'tarih videosu', stem: 'STEM etkinliği', set: 'materyal', oyun: 'oyun', kagit: 'çalışma kâğıdı' };
  function ac(k, x, tek) {
    const genis = matchMedia('(min-width:900px)').matches;
    k.innerHTML = `<div class="sm-acik">${tek ? '' : `<div class="sm-serit"><button class="kz-mini" data-don>‹ Geri</button><b>${esc(x.ad)}</b></div>`}${x.video ? `<video src="${x.video}" controls playsinline></video>`
      : x.pdf && !genis ? `<div class="sm-kagit"><img src="${x.resim}" alt="${esc(x.ad)}"><a class="btn btn-yellow" href="${x.pdf}" target="_blank" rel="noopener">📄 Aç / yazdır</a></div>`
      : `<iframe title="${esc(x.ad)}" src="${x.pdf ? x.pdf + '#view=FitH' : x.href}" allow="fullscreen"></iframe>`}</div>`;
    k.querySelector('[data-don]')?.addEventListener('click', () => goster());
  }
  const surec = w => String(w.surec || '').split('\n').map(x => x.trim()).filter(Boolean);
  function goster() {
    const k = root.querySelector('#smIcerik'), w = W(); k.scrollTop = 0;
    if (bolum === 'kazanim') {
      k.innerHTML = `<div class="sm-yazi"><small>${esc((w.tema || []).join(' · '))}</small><h2>${esc(String(w.konu || '').replace(/\n/g, ', '))}</h2>
        ${w.ciktilar.filter(c => c.kod).map(c => `<p class="sm-cikti"><b>${esc(c.kod)}</b>${esc(c.metin)}</p>`).join('')}
        ${surec(w).length ? `<details><summary>Süreç becerileri</summary>${surec(w).map(x => `<p>${esc(x)}</p>`).join('')}</details>` : ''}</div>`;
    } else if (bolum === 'plan') {
      k.innerHTML = `<div class="sm-acik"><iframe title="Günlük plan" src="gunluk-plan.html?gomulu=1&sinif=${g}&hafta=${no}"></iframe></div>`;
    } else if (bolum === 'odev') {
      const L = [...icerik('oyun'), ...icerik('kagit')];
      k.innerHTML = `<div class="sm-yazi"><h2>Bu haftanın ödevi</h2>${L.length ? `<p>Bu hafta ödev olarak verebilecekleriniz:</p><ul>${L.map(x => `<li>${x.ik || '📝'} ${esc(x.ad)}</li>`).join('')}</ul>` : ''}<p><a class="btn btn-yellow" href="takip.html">📚 Sınıfıma ödev ver</a></p></div>`;
    } else {
      const L = bolum === 'basla' ? dersler() : icerik(bolum);
      if (!L.length) k.innerHTML = bos(ADLAR[bolum]);
      else if (L.length === 1) ac(k, L[0], true);
      else {
        k.innerHTML = `<div class="sm-liste">${L.map((x, i) => `<button data-i="${i}">${x.resim ? `<img src="${x.resim}" alt="">` : `<span aria-hidden="true">${x.ik || '📄'}</span>`}<b>${esc(x.ad)}</b><small>${esc(x.alt || '')}</small></button>`).join('')}</div>`;
        k.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => ac(k, L[+b.dataset.i])));
      }
    }
  }
  function ciz() {
    const L = haftalar(g); if (!menu().some(b => b[0] === bolum)) bolum = 'kazanim';
    root.innerHTML = `<div class="sm"><header class="sm-ust">
        <div class="sm-sec"><select id="smSinif" aria-label="Sınıf">${[5, 6, 7, 8].map(x => `<option value="${x}"${x === g ? ' selected' : ''}>${x}. Sınıf</option>`).join('')}</select><select id="smHafta" aria-label="Hafta">${L.map(w => `<option value="${w.no}"${w.no === no ? ' selected' : ''}>${w.no}. Hafta · ${esc(String(w.tarih).replace(/^[:\s]+/, ''))}</option>`).join('')}</select></div>
        <h1>Sınıf Modu</h1>
        <div class="sm-sag"><button class="kz-mini" id="smTam">⛶ Tam ekran</button><a class="dm-cik" href="sinif.html?s=${g}&b=materyal" aria-label="Sınıf Modu'ndan çık">✕</a></div></header>
      <nav class="sm-menu" aria-label="Bölümler">${menu().map(([id, ik, ad]) => `<button data-b="${id}" class="${id === 'basla' ? 'basla ' : ''}${id === bolum ? 'on' : ''}"${id === bolum ? ' aria-current="page"' : ''}><span aria-hidden="true">${ik}</span>${ad}</button>`).join('')}</nav>
      <section class="sm-icerik" id="smIcerik"></section></div>`;
    const yaz = () => { try { history.replaceState(null, '', `?sinif=${g}&hafta=${no}&bolum=${bolum}`); } catch (e) {} };
    root.querySelector('#smSinif').addEventListener('change', e => { g = +e.target.value; no = buHafta(g); ciz(); });
    root.querySelector('#smHafta').addEventListener('change', e => { no = +e.target.value; ciz(); root.querySelector('#smHafta').focus(); });
    root.querySelectorAll('[data-b]').forEach(b => b.addEventListener('click', () => { bolum = b.dataset.b; root.querySelectorAll('[data-b]').forEach(x => { x.classList.toggle('on', x === b); x === b ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'); }); yaz(); goster(); }));
    const T = root.querySelector('#smTam'), d = document; if (!d.documentElement.requestFullscreen) T.hidden = true;
    T.addEventListener('click', () => (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch(() => {}));
    yaz(); goster();
  }
  ciz();
})();
