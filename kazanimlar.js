/* Öğretmen Masası: 4–8. sınıf matematik kazanımları, hafta hafta (MEB 2026-2027 taslak çerçeve yıllık planı) */
(function () {
  initPage();
  const root = document.getElementById('kz');
  const GRADES = [4, 5, 6, 7, 8];
  const AYLAR = { ocak: 0, şubat: 1, mart: 2, nisan: 3, mayıs: 4, haziran: 5, temmuz: 6, ağustos: 7, eylül: 8, ekim: 9, kasım: 10, aralık: 11 };

  // "28 Eylül-02 Ekim", "14-18 Eylül" → başlangıç ve bitiş tarihi (Eylül–Aralık 2026, Ocak–Haziran 2027)
  function range(t) {
    const m = String(t || '').toLocaleLowerCase('tr').match(/(\d+)\s*([a-zçğıöşü]+)?\s*-\s*(\d+)\s*([a-zçğıöşü]+)/);
    if (!m) return null;
    const m2 = AYLAR[m[4]], m1 = m[2] && AYLAR[m[2]] != null ? AYLAR[m[2]] : m2;
    if (m2 == null) return null;
    const y = mo => (mo >= 8 ? 2026 : 2027);
    return [new Date(y(m1), m1, +m[1]), new Date(y(m2), m2, +m[3], 23, 59)];
  }
  const plan = g => KAZANIM_PLAN.find(p => p.sinif === g);
  const weeks = g => plan(g).items.filter(i => i.no);
  function currentWeek(g) {
    const now = new Date(), ws = weeks(g);
    let best = ws[0];
    for (const w of ws) { const r = range(w.tarih); if (!r) continue; if (now >= r[0] && now <= r[1]) return w.no; if (now > r[1]) best = w; }
    return best.no;
  }

  // Durum (bu cihazda saklanır)
  const K = { grade: 'hip_kz_grade', done: g => `hip_kz_done_${g}` };
  let grade = store.get(K.grade, 5);
  const params = new URLSearchParams(location.search);
  if (GRADES.includes(+params.get('sinif'))) grade = +params.get('sinif');
  let week = +params.get('hafta') || currentWeek(grade);

  const done = () => new Set(store.get(K.done(grade), []));
  const title = s => s.toLocaleLowerCase('tr').replace(/(^|[\s(])(\S)/g, (a, b, c) => b + c.toLocaleUpperCase('tr'));
  const temaName = (g, t) => siteUnit(g, t) || title(t).replace(/ Ve /g, ' ve ');

  // Hipotenüs içerikleriyle eşleştirme: tema adı → site temaları (5–7. sınıf, Maarif)
  function siteUnit(g, tema) {
    const u = (UNITS[g] || []).find(x => x.toLocaleUpperCase('tr') === tema);
    return u || null;
  }

  function render() {
    const P = plan(grade), ws = weeks(grade), d = done();
    if (!ws.some(w => w.no === week)) week = ws[0].no;
    const w = ws.find(x => x.no === week);
    const now = currentWeek(grade);
    const pct = Math.round(d.size / ws.length * 100);
    const maarif = P.program === 'maarif';
    const i = ws.indexOf(w);

    // Bu haftadan önceki özel satır (tatil / okul temelli planlama)
    const idx = P.items.indexOf(w), before = P.items[idx - 1];
    const special = before && before.ozel ? `<div class="kz-banner ${before.ozel}">${before.ozel === 'tatil' ? '🏖️' : '🏫'} ${esc(before.ozel === 'tatil' ? before.metin : 'Bu haftadan önce: Okul Temelli Planlama haftası')}</div>` : '';

    const temas = (w.tema || []).map(t => `<span class="kz-tema">${esc(maarif ? temaName(grade, t) : t)}</span>`).join('');
    const units = [...new Set((w.tema || []).map(t => siteUnit(grade, t)).filter(Boolean))];
    const sheets = (typeof WORKSHEETS !== 'undefined' ? WORKSHEETS : []).filter(s => s.grade === grade && units.includes(s.unit));
    const tools = [
      ...units.map(u => `<a class="kz-tool" href="oyunlar.html?sinif=${grade}&amp;tema=${encodeURIComponent(u)}">🎲 <span>Bu temanın oyunları</span></a>`),
      ...sheets.map(s => `<a class="kz-tool" href="${s.pdf}" target="_blank" rel="noopener">📄 <span>${esc(s.title)}</span></a>`)
    ].join('');

    const outs = (w.ciktilar || []).map(c => `<li>${c.kod ? `<code>${esc(c.kod)}</code>` : ''}<span>${esc(c.metin)}</span></li>`).join('');

    // Süreç bileşenleri: "a) …" ile başlamayan satırlar öncekinin devamı; ilk 3 adım görünür
    const stepList = [];
    for (const line of String(w.surec || '').split('\n').map(x => x.trim()).filter(Boolean)) {
      if (!stepList.length || /^[a-zçğıöşü]\s?\)/i.test(line) || /^(MAT|M)\.\d/.test(line)) stepList.push(line); else stepList[stepList.length - 1] += ' ' + line;
    }
    const stepsHtml = stepList.map(x => {
      const m = x.match(/^([a-zçğıöşü])\s?\)\s*(.*)$/i);
      return m ? `<li><b class="kz-harf">${esc(m[1])})</b><span>${esc(m[2])}</span></li>` : `<li><span>${esc(x)}</span></li>`;
    }).join('');
    const konular = String(w.konu || '').split('\n').map(x => x.trim()).filter(Boolean);
    const kisalt = (s, n = 60) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);
    // Başlıklar: kapalıyken tek satırlık önizleme; Öğrenme Çıktıları açık başlar (tercih bu cihazda hatırlanır)
    const acik = store.get('hip_kz_acik', { cikti: true });
    const bolum = (id, cls, ic, baslik, onizleme, icerik) => `<details class="kz-acc kz-block ${cls}" data-b="${id}"${acik[id] ? ' open' : ''}>
        <summary><span class="kz-ic" aria-hidden="true">${ic}</span><span class="kz-acc-bas"><h3>${baslik}</h3>${onizleme ? `<small class="kz-onizleme">${esc(kisalt(onizleme))}</small>` : ''}</span><svg class="kz-ok" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></summary>
        <div class="kz-acc-ic">${icerik}</div>
      </details>`;



    const ders = (typeof DERSLER !== 'undefined' ? DERSLER : []).filter(x => x.sinif === grade && x.haftalar.includes(week));
    root.innerHTML = `
      <div class="kz-grades kz-grades-ust" role="tablist" aria-label="Sınıf">${GRADES.map(g => `<button class="chip" role="tab" data-g="${g}" aria-pressed="${g === grade}">${g}. Sınıf</button>`).join('')}</div>
      <section class="kz-panel kz-nokta">
        <h2 class="kz-nb">${w.no}. Hafta · ${esc(w.tarih || '')}${w.no === now ? ' <span class="kz-bu">Bu hafta</span>' : ''}${d.has(w.no) ? ' <span class="kz-ok-r">✓ İşlendi</span>' : ''}</h2>
        <div class="kz-nrow">
          <button class="kz-nav" id="kzPrev" aria-label="Önceki hafta"${i <= 0 ? ' disabled' : ''}>‹</button>
          <div class="kz-noktalar" id="kzNoktalar" role="group" aria-label="Haftalar">${ws.map(x => `<button class="kz-n${x.no === week ? ' on' : ''}${x.no === now ? ' simdi' : ''}${d.has(x.no) ? ' bitti' : ''}" data-w="${x.no}" title="${x.no}. Hafta · ${esc(x.tarih || '')}" aria-label="${x.no}. Hafta"${x.no === week ? ' aria-current="true"' : ''}>${x.no}</button>`).join('')}</div>
          <button class="kz-nav" id="kzNext" aria-label="Sonraki hafta"${i >= ws.length - 1 ? ' disabled' : ''}>›</button>
        </div>
        <small class="kz-nalt">${d.size}/${ws.length} hafta işlendi · noktalara dokunarak haftaya git</small>
      </section>
      ${week !== now ? `<div class="kz-jump"><button class="kz-mini" id="kzNow">📍 Bu haftaya dön (${now}. hafta)</button></div>` : ''}
      ${special}
      ${grade > 4 ? `<a class="dm-davet" href="sinif-modu.html?sinif=${grade}&hafta=${week}"><span>🏫</span><span><b>Sınıf Modu</b><small>Bu haftanın dersi tahtada tek ekranda</small></span></a>` : ''}
      ${ders.map(x => `<a class="dm-davet" href="ders-modu.html?ders=${x.id}"><span>▶</span><span><b>Dersi başlat: ${esc(x.ad)}</b><small>${esc(x.konu)} · 40 dakika hazır akış</small></span></a>`).join('')}
      <article class="kz-card" id="kzCard">
        <p class="kz-print-title">${grade}. Sınıf Matematik · ${w.no}. Hafta (${esc(w.tarih || '')})</p>
        ${bolum('tema', 'y', '📘', 'Ünite/Tema', (w.tema || []).map(t => maarif ? temaName(grade, t) : t).join(', '),
          `<div class="kz-temas">${temas}</div>${w.saat ? `<p class="kz-day">⏱ ${esc(w.saat)} ders saati</p>` : ''}${w.gunler ? `<p class="kz-day">📅 ${esc(w.gunler).replace(/\n/g, ' · ')}</p>` : ''}`)}
        ${konular.length ? bolum('konu', 'k', '🧭', 'Konu/İçerik Çerçevesi', konular.join(', '), `<ul class="kz-outs">${konular.map(k => `<li>${esc(k)}</li>`).join('')}</ul>`) : ''}
        ${outs ? bolum('cikti', 'm', '🎯', 'Öğrenme Çıktıları', (w.ciktilar || []).map(x => `${x.kod || ''} ${x.metin}`.trim()).join(' · '), `<ul class="kz-outs">${outs}</ul>`) : ''}
        ${stepsHtml ? bolum('surec', 'l', '⏳', 'Süreç Becerileri', stepList[0].replace(/^[a-zçğıöşü]\s?\)\s*/i, ''), `<ol class="kz-steps kz-harfli">${stepsHtml}</ol>`) : ''}
        ${tools ? `<div class="kz-block w">
          <div class="kz-bh"><span class="kz-ic">🧰</span><h3>Hipotenüs’te bu hafta</h3></div>
          <div class="kz-tools">${tools}</div>
        </div>` : ''}
        <div class="kz-actions">
          <button class="kz-done${d.has(w.no) ? ' on' : ''}" id="kzDone">${d.has(w.no) ? '✓ İşlendi' : '☐ İşlendi olarak işaretle'}</button>
          <button class="kz-mini" id="kzCopy">📋 Kopyala</button>
          <button class="kz-mini web-only" id="kzPrint">🖨️ Yazdır</button>
        </div>
      </article>
      <p class="kz-src">Kaynak: MEB, 2026-2027 ${grade}. Sınıf Matematik Taslak Çerçeve Yıllık Planı (<a href="https://tymm.meb.gov.tr/taslak-cerceve-planlari/temel-egitim" target="_blank" rel="noopener">tymm.meb.gov.tr</a>) · ${maarif ? 'Türkiye Yüzyılı Maarif Modeli' : '2018 Öğretim Programı'}. Zümre kararıyla haftalar değişebilir.</p>`;

    bind();
    try { history.replaceState(null, '', `?sinif=${grade}&hafta=${week}`); } catch {}
  }

  function weekText() {
    const P = plan(grade), w = weeks(grade).find(x => x.no === week);
    const L = [`${grade}. Sınıf Matematik · ${w.no}. Hafta (${w.tarih})`];
    if (w.tema) L.push(`Ünite/Tema: ${w.tema.join(', ')}`);
    if (w.konu) L.push(`Konu/İçerik Çerçevesi: ${w.konu.replace(/\n/g, ', ')}`);
    if ((w.ciktilar || []).length) { L.push('Öğrenme Çıktıları:'); w.ciktilar.forEach(x => L.push(`${x.kod || ''} ${x.metin}`.trim())); }
    if (w.surec) L.push('Süreç Becerileri:\n' + w.surec);
    return L.join('\n');
  }

  function bind() {
    const go = n => { week = n; render(); };
    root.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => {
      grade = +b.dataset.g; store.set(K.grade, grade); week = currentWeek(grade); render();
    }));
    const ws = weeks(grade).map(w => w.no), i = ws.indexOf(week);
    root.querySelector('#kzPrev').addEventListener('click', () => { if (i > 0) go(ws[i - 1]); });
    root.querySelector('#kzNext').addEventListener('click', () => { if (i < ws.length - 1) go(ws[i + 1]); });
    root.querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => go(+b.dataset.w)));
    const on = root.querySelector('.kz-n.on'), kap = root.querySelector('#kzNoktalar');
    if (on && kap) requestAnimationFrame(() => { const r = on.getBoundingClientRect(), k = kap.getBoundingClientRect(); kap.style.scrollBehavior = 'auto'; kap.scrollLeft += (r.left + r.width / 2) - (k.left + k.width / 2); kap.style.scrollBehavior = ''; });
    const nowBtn = root.querySelector('#kzNow');
    if (nowBtn) nowBtn.addEventListener('click', () => go(currentWeek(grade)));
    root.querySelectorAll('.kz-acc').forEach(d => d.addEventListener('toggle', () => {
      const a = store.get('hip_kz_acik', { cikti: true }); a[d.dataset.b] = d.open; store.set('hip_kz_acik', a);
    }));
    root.querySelector('#kzDone').addEventListener('click', () => {
      const d = done(); d.has(week) ? d.delete(week) : d.add(week);
      store.set(K.done(grade), [...d]); render();
    });
    root.querySelector('#kzCopy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(weekText()); toast('Haftanın planı kopyalandı 📋'); }
      catch { toast('Kopyalanamadı; metni seçip kopyalayabilirsin.'); }
    });
    root.querySelector('#kzPrint').addEventListener('click', () => belgeAc());
  }

  document.addEventListener('keydown', e => {
    if (pencere || e.target.matches('input, textarea')) return;
    if (e.key === 'ArrowLeft') root.querySelector('#kzPrev')?.click();
    if (e.key === 'ArrowRight') root.querySelector('#kzNext')?.click();
  });

  // ---- 🖨️ Yazdır: resmî tablo biçiminde haftalık plan (önce önizleme, sonra yazdırma) ----
  function belgeHtml() {
    const P = plan(grade), w = weeks(grade).find(x => x.no === week), maarif = P.program === 'maarif';
    // Okul, öğretmen ve müdür adı Öğretmen Dosyası'nda yazıldıysa oradan gelir (yalnızca bu cihazda saklanır)
    const f = (store.get('hp-ogretmen-dosyasi-v1', null) || {}).f || {};
    const satirlar = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
    const liste = t => satirlar(t).map(x => esc(x.replace(/^([A-ZÇĞİÖŞÜ]+[\d.]*\d\.)(?=[^\d\s])/, '$1 '))).join(', ');
    const surec = [];
    for (const x of satirlar(w.surec)) {
      if (!surec.length || /^[a-zçğıöşü]\s?\)/i.test(x) || /^(MAT|M)\.\d/.test(x)) surec.push(x); else surec[surec.length - 1] += ' ' + x;
    }
    // Altında açıklaması olmayan kazanım kodu ("M.8.1.2.4.") tek başına yazılmasın
    const yalnizKod = x => /^(MAT|M)\.[\d.]+$/.test(x);
    const adimlar = surec.filter((x, i) => !yalnizKod(x) || (surec[i + 1] && !/^(MAT|M)\.\d/.test(surec[i + 1])));
    const rows = [
      ['Hafta / Tarih', `${w.no}. hafta · ${esc(w.tarih || '')}`],
      ['Ders saati', esc(w.saat || '')],
      ['Ünite / Tema', (w.tema || []).map(t => esc(maarif ? temaName(grade, t) : t)).join(', ')],
      ['Konu / İçerik çerçevesi', satirlar(w.konu).map(esc).join('<br>')],
      [maarif ? 'Öğrenme çıktıları' : 'Kazanımlar', (w.ciktilar || []).map(c => `${c.kod ? `<b>${esc(c.kod)}</b> ` : ''}${esc(c.metin)}`).join('<br>')],
      [maarif ? 'Süreç becerileri' : 'Kazanım açıklamaları', adimlar.map(x => esc(x.replace(/^([a-zçğıöşü])\s?\)\s*/i, '$1) '))).join('<br>')],
      ['Ölçme ve değerlendirme', liste(w.olcme)],
      ['Sosyal-duygusal öğrenme becerileri', liste(w.sdb)],
      ['Değerler', liste(w.degerler)],
      ['Okuryazarlık becerileri', liste(w.okuryazarlik)],
      ['Belirli gün ve haftalar', liste(w.gunler)],
    ].filter(x => x[1]);
    const ad = v => (v ? esc(v) : '…………………………');
    return `<p class="zt-ust">2026-2027 EĞİTİM-ÖĞRETİM YILI${f.okul ? `<br>${esc(String(f.okul).toLocaleUpperCase('tr'))}` : ''}<br>${grade}. SINIF MATEMATİK DERSİ HAFTALIK KAZANIM PLANI</p>
      <table class="zt-bilgi">${rows.map(x => `<tr><th>${x[0]}</th><td>${x[1]}</td></tr>`).join('')}</table>
      <div class="kz-imzalar"><div>Ders Öğretmeni<br>${ad(f.ogretmen)}<br><span class="zt-imza">İmza</span></div><div>Okul Müdürü<br>${ad(f.mudur)}<br><span class="zt-imza">İmza</span></div></div>`;
  }
  let pencere = null;
  function belgeKapat() {
    if (!pencere) return;
    pencere.remove(); pencere = null;
    document.documentElement.classList.remove('kz-yaz-acik');
    root.querySelector('#kzPrint')?.focus();
  }
  function belgeAc() {
    if (pencere) return;
    pencere = document.createElement('div');
    pencere.className = 'kz-yaz'; pencere.setAttribute('role', 'dialog'); pencere.setAttribute('aria-modal', 'true'); pencere.setAttribute('aria-label', 'Yazdırma önizlemesi');
    pencere.innerHTML = `<div class="kz-yaz-ic">
        <div class="kz-yaz-ust"><button class="btn btn-yellow" type="button" data-yazdir>🖨️ Yazdır / PDF</button><button class="kz-mini" type="button" data-kapat>✕ Kapat</button>
          <small>✏️ Belgeye tıklayıp istediğin yeri değiştirebilirsin.</small></div>
        <article class="zt-belge kz-belge" contenteditable="true" spellcheck="false">${belgeHtml()}</article>
      </div>`;
    document.body.append(pencere);
    document.documentElement.classList.add('kz-yaz-acik');
    // Uzun haftalarda yazı biraz küçülür ki plan tek sayfaya sığsın
    const belge = pencere.querySelector('.kz-belge'), uzun = belge.textContent.length;
    if (uzun > 2300) belge.classList.add('sik2'); else if (uzun > 1500) belge.classList.add('sik');
    pencere.querySelector('[data-yazdir]').addEventListener('click', () => { try { window.print(); } catch (e) { toast('Yazdırma bu cihazda desteklenmiyor.'); } });
    pencere.querySelector('[data-kapat]').addEventListener('click', belgeKapat);
    pencere.addEventListener('click', e => { if (e.target === pencere) belgeKapat(); });
    pencere.querySelector('[data-yazdir]').focus();
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') belgeKapat(); });
  // Ctrl+P ile de aynı belge çıksın
  let gecici = false;
  addEventListener('beforeprint', () => { if (!pencere) { gecici = true; belgeAc(); } });
  addEventListener('afterprint', () => { if (gecici) { gecici = false; belgeKapat(); } });

  render();
})();
