/* Yıllık Plan: MEB çerçeve yıllık planından (kazanimlar-veri.js) okul ve öğretmen bilgileriyle yatay A4 yıllık plan.
   Yazdır / PDF ve Word (.doc) çıktısı. Form bilgileri yalnızca bu cihazda (localStorage) saklanır. */
initPage();
(function () {
  const $ = id => document.getElementById(id);
  const form = $('ypForm'), belge = $('ypBelge');
  const KEY = 'hp-yillik-plan-v1';
  const h = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const satir = s => h(s).trim().replace(/\n+/g, '<br>');
  const B = t => `<span class="zt-bos">${t}</span>`;
  const BUYUK = s => String(s).toLocaleUpperCase('tr-TR');

  // Sütunlar: Maarif Modeli (5-7) ve 2018 programı (8) için başlıklar farklı
  const SUTUN = [
    { id: 'ay', ad: 'Ay', hep: true },
    { id: 'tarih', ad: 'Hafta', hep: true },
    { id: 'saat', ad: 'Ders Saati', hep: true },
    { id: 'tema', ad: { maarif: 'Tema', 2018: 'Ünite' } },
    { id: 'konu', ad: { maarif: 'İçerik Çerçevesi', 2018: 'Konu' } },
    { id: 'ciktilar', ad: { maarif: 'Öğrenme Çıktıları', 2018: 'Kazanımlar' } },
    { id: 'surec', ad: { maarif: 'Süreç Bileşenleri', 2018: 'Açıklamalar' } },
    { id: 'olcme', ad: { maarif: 'Ölçme ve Değerlendirme' }, kapali: true },
    { id: 'sdb', ad: { maarif: 'Sosyal-Duygusal Öğrenme Becerileri' }, kapali: true },
    { id: 'degerler', ad: { maarif: 'Değerler' }, kapali: true },
    { id: 'okuryazarlik', ad: { maarif: 'Okuryazarlık Becerileri' }, kapali: true },
    { id: 'gunler', ad: 'Belirli Gün ve Haftalar' },
  ];
  const sutunAd = (s, prog) => (typeof s.ad === 'string' ? s.ad : s.ad[prog]);

  let D = { sinif: '5', f: {}, sutun: {} };
  try { D = Object.assign(D, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };
  const plan = () => KAZANIM_PLAN.find(p => p.sinif === Number(D.sinif));
  const prog = () => (plan().program === 'maarif' ? 'maarif' : 2018);
  const acik = s => s.hep || (D.sutun[s.id] != null ? D.sutun[s.id] : !s.kapali);

  // Formu kayıtlı bilgilerle doldur
  [...form.elements].forEach(el => { if (el.name && D.f[el.name] != null) el.value = D.f[el.name]; });

  function sutunCiz() {
    const p = prog();
    $('ypSutun').innerHTML = SUTUN.filter(s => !s.hep && sutunAd(s, p)).map(s =>
      `<label><input type="checkbox" data-sutun="${s.id}"${acik(s) ? ' checked' : ''}> ${sutunAd(s, p)}</label>`).join('');
  }

  const tarihYaz = v => { if (!v) return B('..../..../........'); const [y, a, g] = v.split('-'); return `${g}.${a}.${y}`; };

  function belgeCiz() {
    const P = plan(), p = prog(), f = D.f;
    const cols = SUTUN.filter(s => acik(s) && sutunAd(s, p));
    const ust = f.ilce ? `${BUYUK(f.ilce)} KAYMAKAMLIĞI` : f.il ? `${BUYUK(f.il)} VALİLİĞİ` : B('İL / İLÇE');
    const okul = f.okul ? BUYUK(h(f.okul)) : B('OKUL ADI');
    const yil = h(f.yil || '2026-2027');
    // Aynı ayın ardışık haftalarını tek "Ay" hücresinde birleştir (özel satırlar zinciri böler)
    const items = P.items, span = new Array(items.length).fill(0);
    for (let i = 0; i < items.length; i++) {
      if (items[i].ozel || (i && !items[i - 1].ozel && items[i - 1].ay === items[i].ay)) continue;
      let n = 1; while (items[i + n] && !items[i + n].ozel && items[i + n].ay === items[i].ay) n++;
      span[i] = n;
    }
    const hucre = (it, c) => {
      if (c.id === 'ciktilar') return (it.ciktilar || []).map(k => `<b>${h(k.kod)}</b> ${h(k.metin)}`).join('<br>');
      if (c.id === 'tema') return (it.tema || []).map(h).join('<br>');
      if (c.id === 'tarih') return `${h(it.no)}. Hafta<br>${h(it.tarih)}`;
      return satir(it[c.id] || '');
    };
    const govde = items.map((it, i) => {
      if (it.ozel) return `<tr class="yp-ozel ${it.ozel}"><td colspan="${cols.length}">${it.ozel === 'tatil' ? '' : '🏫 '}${h(it.metin)}</td></tr>`;
      return `<tr>${cols.map(c => {
        if (c.id === 'ay') return span[i] ? `<td class="yp-ay" rowspan="${span[i]}"><span>${h(it.ay)}</span></td>` : '';
        return `<td class="yp-${c.id}">${hucre(it, c)}</td>`;
      }).join('')}</tr>`;
    }).join('');
    const ogretmenler = String(f.ogretmenler || '').split('\n').map(s => s.trim()).filter(Boolean);
    const imzalar = (ogretmenler.length ? ogretmenler : ['']).map(ad => `<div>${ad ? h(ad) : B('Ad Soyad')}<br><span class="zt-imza">Matematik Öğretmeni</span></div>`).join('');
    belge.innerHTML = `
      <div class="zt-ust">T.C.<br>${ust}<br>${okul} MÜDÜRLÜĞÜ</div>
      <div class="zt-baslik">${yil} EĞİTİM-ÖĞRETİM YILI ${h(D.sinif)}. SINIF MATEMATİK DERSİ YILLIK PLANI</div>
      <table class="yp-tablo">
        <thead><tr>${cols.map(c => `<th class="yp-${c.id}">${sutunAd(c, p)}</th>`).join('')}</tr></thead>
        <tbody>${govde}</tbody>
      </table>
      <p class="yp-not">Bu plan, Millî Eğitim Bakanlığı Talim ve Terbiye Kurulu Başkanlığının ${yil} eğitim-öğretim yılı Matematik Dersi Çerçeve Yıllık Planı ve ${p === 'maarif' ? 'Türkiye Yüzyılı Maarif Modeli Matematik Dersi Öğretim Programı' : '2018 Matematik Dersi Öğretim Programı'} esas alınarak hazırlanmıştır. Okul temelli planlama haftaları okulun kararıyla planlanır.</p>
      <div class="zt-imzalar">${imzalar}</div>
      <div class="zt-onay">UYGUNDUR<br>${tarihYaz(f.onay)}<br><br>${f.mudur ? h(f.mudur) : B('Ad Soyad')}<br>Okul Müdürü</div>`;
  }

  function hepsi() {
    document.querySelectorAll('#ypSinif [data-s]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === D.sinif)));
    sutunCiz(); belgeCiz();
  }

  $('ypSinif').addEventListener('click', e => {
    const b = e.target.closest('[data-s]'); if (!b) return;
    D.sinif = b.dataset.s; kaydet(); hepsi();
  });
  form.addEventListener('input', e => {
    const el = e.target;
    if (el.name) D.f[el.name] = el.value;
    else if (el.dataset.sutun) D.sutun[el.dataset.sutun] = el.checked;
    kaydet(); belgeCiz();
  });
  $('ypTemizle').onclick = () => {
    if (!confirm('Formdaki bilgiler silinsin mi?')) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.reload();
  };

  // --- Çıktılar ---
  const dosyaAdi = () => `Matematik-${D.sinif}-Sinif-Yillik-Plan-${D.f.yil || '2026-2027'}`.replace(/[^\w-]+/g, '-').replace(/-+/g, '-');
  $('ypYazdir').onclick = () => { try { window.print(); } catch (e) { toast('Yazdırma bu cihazda desteklenmiyor. Word olarak indirmeyi dene.'); } };
  $('ypWord').onclick = async () => {
    const icerik = belge.cloneNode(true);
    icerik.querySelectorAll('.zt-bos').forEach(s => s.replaceWith(document.createTextNode(s.textContent)));
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Yıllık Plan</title>
<style>@page Section1{size:841.9pt 595.3pt;mso-page-orientation:landscape;margin:1.4cm 1.2cm}div.Section1{page:Section1}
body{font-family:'Times New Roman',serif;font-size:9pt}.zt-ust,.zt-baslik{text-align:center;font-weight:bold;font-size:11pt}.zt-baslik{margin:6pt 0 8pt}
table{border-collapse:collapse;width:100%}th,td{border:1px solid #000;padding:2pt 3pt;text-align:left;vertical-align:top;font-size:8pt}th{background:#E8E2F2;text-align:center}
td.yp-ay{text-align:center;vertical-align:middle;font-weight:bold}tr.yp-ozel td{text-align:center;font-weight:bold;background:#F2F2F2}
.yp-not{font-size:8pt;margin-top:6pt}.zt-imzalar{margin-top:18pt}.zt-imzalar div{display:inline-block;width:24%;text-align:center;vertical-align:top;margin-bottom:12pt}.zt-imza{color:#555}.zt-onay{text-align:center;margin-top:14pt}</style></head><body><div class="Section1">${icerik.innerHTML}</div></body></html>`;
    const blob = new Blob(['﻿', html], { type: 'application/msword' });
    const ad = dosyaAdi() + '.doc';
    try {
      const file = new File([blob], ad, { type: 'application/msword' });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document) { await navigator.share({ files: [file], title: ad }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ad;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Word dosyası indirildi 📝');
  };

  hepsi();
})();
