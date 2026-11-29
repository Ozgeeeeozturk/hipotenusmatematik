/* Öğretmen Dosyası: kapak, içindekiler, görev bilgileri, haftalık ders programı, belirli gün ve haftalar, kontrol listesi.
   Her bölüm yazdırmada ayrı sayfa. Bilgiler yalnızca bu cihazda (localStorage) saklanır. */
initPage();
(function () {
  const $ = id => document.getElementById(id);
  const form = $('odForm'), belge = $('odBelge');
  const KEY = 'hp-ogretmen-dosyasi-v1';
  const h = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const B = t => `<span class="zt-bos">${t}</span>`;
  const BUYUK = s => String(s).toLocaleUpperCase('tr-TR');
  const GUNLER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'];
  const SAAT = 8;
  const BOLUM = [
    { id: 'kapak', ad: 'Kapak' },
    { id: 'icindekiler', ad: 'İçindekiler' },
    { id: 'bilgi', ad: 'Öğretmen ve görev bilgileri' },
    { id: 'program', ad: 'Haftalık ders programı' },
    { id: 'gunler', ad: 'Belirli gün ve haftalar' },
    { id: 'kontrol', ad: 'Dosya kontrol listesi' },
  ];

  let D = { f: {}, program: {}, bolum: {} };
  try { D = Object.assign(D, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };
  const acik = id => D.bolum[id] !== false;

  // Form: ders programı ızgarası ve bölüm seçimi
  $('odProgram').innerHTML = `<table><thead><tr><th></th>${GUNLER.map(g => `<th>${g.slice(0, 3)}</th>`).join('')}</tr></thead><tbody>${
    Array.from({ length: SAAT }, (_, s) => `<tr><th>${s + 1}</th>${GUNLER.map((g, d) => `<td><input data-p="${d}-${s}" maxlength="8" aria-label="${g} ${s + 1}. ders"></td>`).join('')}</tr>`).join('')}</tbody></table>`;
  $('odBolum').innerHTML = BOLUM.map(b => `<label><input type="checkbox" data-b="${b.id}"> ${b.ad}</label>`).join('');
  [...form.elements].forEach(el => {
    if (el.name && D.f[el.name] != null) el.value = D.f[el.name];
    if (el.dataset.p) el.value = D.program[el.dataset.p] || '';
    if (el.dataset.b) el.checked = acik(el.dataset.b);
  });

  // "6-B 5" → { sube: '6-B', saat: 5, sinif: 6 }
  const subeler = () => String(D.f.subeler || '').split('\n').map(s => s.trim()).filter(Boolean).map(s => {
    const m = s.match(/^(.*?)(?:\s+(\d+)\s*(?:saat)?)?$/i);
    const sube = (m ? m[1] : s).trim(), sinif = Number((sube.match(/[5-8]/) || [])[0]) || null;
    return { sube, saat: m && m[2] ? Number(m[2]) : null, sinif };
  });

  // Belirli gün ve haftalar: seçilen sınıfların (yoksa 5-8) MEB planından, hafta sırasıyla, tekrarsız
  function gunListesi() {
    const sec = [...new Set(subeler().map(s => s.sinif).filter(Boolean))];
    const planlar = KAZANIM_PLAN.filter(p => p.sinif >= 5 && p.sinif <= 8 && (!sec.length || sec.includes(p.sinif)));
    // Planların satır sayıları farklı (tatil satırları): haftaları sıra numarasıyla eşleştir
    const hafta = {};
    for (const p of planlar) for (const it of p.items) {
      if (it.ozel || !it.gunler) continue;
      const w = hafta[it.no] || (hafta[it.no] = { hafta: it.no, tarih: it.tarih, metinler: [] });
      // Kaynakta "(29 Mayıs)" gibi parantezler bazen ayrı satırda: önceki satıra ekle
      String(it.gunler).split('\n').map(s => s.trim()).filter(Boolean).forEach(s => {
        if (/^\(/.test(s) && w.metinler.length) w.metinler[w.metinler.length - 1] += ' ' + s; else w.metinler.push(s);
      });
    }
    // Planlar arasında yazım farkları var ("ve Çocuk" / "Çocuk", boşluk farkları): karşılaştırmada yok say
    const anahtar = m => m.toLocaleLowerCase('tr').replace(/\bve\b/g, '').replace(/[^a-zçğıöşü0-9]/g, '');
    const gorulen = new Set(), liste = [];
    Object.values(hafta).sort((a, b) => a.hafta - b.hafta).forEach(w => {
      const yeni = [];
      w.metinler.map(s => s.replace(/Msyıs/g, 'Mayıs').replace(/\s*\(\s*/g, ' (').replace(/\s+/g, ' ').trim()).forEach(m => {
        const k = anahtar(m);
        if (k && !gorulen.has(k)) { gorulen.add(k); yeni.push(m); }
      });
      if (yeni.length) liste.push({ hafta: w.hafta, tarih: w.tarih, gunler: yeni });
    });
    return liste;
  }

  const KONTROL = [
    ['Yıllık planlar (girilen tüm sınıf düzeyleri)', 'yillik-plan.html'],
    ['Haftalık ders programı', ''],
    ['Sene başı zümre öğretmenler kurulu tutanağı', 'zumre-tutanaklari.html'],
    ['1. dönem sonu zümre tutanağı', 'zumre-tutanaklari.html'],
    ['2. dönem başı zümre tutanağı', 'zumre-tutanaklari.html'],
    ['Sene sonu zümre tutanağı', 'zumre-tutanaklari.html'],
    ['Şube öğretmenler kurulu (ŞÖK) toplantı tutanakları', 'sok-raporu.html'],
    ['Veli toplantısı tutanakları', 'veli-toplantisi.html'],
    ['Belirli gün ve haftalar çalışmaları', ''],
    ['Sınav ve ölçme-değerlendirme sonuçları, analizler', ''],
    ['Kulüp çalışmaları (planı, faaliyetleri)', ''],
    ['Nöbet görev bilgisi', ''],
    ['Destekleme ve yetiştirme kursu belgeleri (varsa)', ''],
    ['Sınıf rehberlik çalışmaları (sınıf rehber öğretmeniysen)', ''],
  ];

  function belgeCiz() {
    const f = D.f, yil = h(f.yil || '2026-2027'), brans = h(f.brans || 'Matematik');
    const ust = f.ilce ? `${BUYUK(h(f.ilce))} KAYMAKAMLIĞI` : f.il ? `${BUYUK(h(f.il))} VALİLİĞİ` : B('İL / İLÇE');
    const okul = f.okul ? BUYUK(h(f.okul)) : B('OKUL ADI');
    const ogr = f.ogretmen ? h(f.ogretmen) : B('Ad Soyad');
    const sb = subeler(), toplam = sb.reduce((t, s) => t + (s.saat || 0), 0);
    const bolumler = BOLUM.filter(b => acik(b.id));
    const no = id => bolumler.filter(b => b.id !== 'kapak' && b.id !== 'icindekiler').findIndex(b => b.id === id) + 1;
    const sayfa = (id, ic) => `<section class="od-sayfa" data-bolum="${id}">${ic}</section>`;
    const baslik = (id, t) => `<h3 class="od-h">${id === 'kapak' || id === 'icindekiler' ? '' : no(id) + '. '}${t}</h3>`;
    const parca = {
      kapak: () => sayfa('kapak', `
        <div class="od-kapak">
          <div class="zt-ust">T.C.<br>${ust}<br>${okul} MÜDÜRLÜĞÜ</div>
          <div class="od-kapak-orta"><div class="od-kapak-yil">${yil}</div><div class="od-kapak-ad">EĞİTİM-ÖĞRETİM YILI</div><div class="od-kapak-baslik">${BUYUK(brans)} ÖĞRETMEN DOSYASI</div></div>
          <table class="zt-bilgi od-kapak-bilgi"><tr><th>Öğretmen</th><td>${ogr}</td></tr><tr><th>Branş</th><td>${brans}</td></tr><tr><th>Okul</th><td>${f.okul ? h(f.okul) : B('Okul adı')}</td></tr></table>
        </div>`),
      icindekiler: () => sayfa('icindekiler', `${baslik('icindekiler', 'İÇİNDEKİLER')}
        <ol class="od-icerik">${bolumler.filter(b => b.id !== 'kapak' && b.id !== 'icindekiler').map(b => `<li>${b.ad}</li>`).join('')}<li>Ekler (yıllık planlar, tutanaklar ve diğer belgeler)</li></ol>`),
      bilgi: () => sayfa('bilgi', `${baslik('bilgi', 'ÖĞRETMEN VE GÖREV BİLGİLERİ')}
        <table class="zt-bilgi">
          <tr><th>Adı Soyadı</th><td>${ogr}</td></tr>
          <tr><th>Branşı</th><td>${brans}</td></tr>
          <tr><th>Görev Yeri</th><td>${f.okul ? h(f.okul) : B('Okul adı')}${f.ilce || f.il ? ` · ${h([f.ilce, f.il].filter(Boolean).join(' / '))}` : ''}</td></tr>
          <tr><th>Sınıf Rehber Öğretmenliği</th><td>${f.rehber ? h(f.rehber) : '—'}</td></tr>
          <tr><th>Nöbet Görevi</th><td>${f.nobetGun || f.nobetYer ? h([f.nobetGun, f.nobetYer].filter(Boolean).join(' · ')) : B('Gün · Yer')}</td></tr>
          <tr><th>Kulüp</th><td>${f.kulup ? h(f.kulup) : '—'}</td></tr>
        </table>
        <h4>Girilen Sınıflar ve Haftalık Ders Saatleri</h4>
        <table class="zt-bilgi od-subeler"><thead><tr><th>Sıra</th><th>Sınıf / Şube</th><th>Ders</th><th>Haftalık Saat</th></tr></thead><tbody>${
          (sb.length ? sb : [{ sube: '', saat: null }]).map((s, i) => `<tr><td>${i + 1}</td><td>${s.sube ? h(s.sube) : B('Şube')}</td><td>${brans}</td><td>${s.saat || (s.sube ? '' : B('Saat'))}</td></tr>`).join('')
        }${toplam ? `<tr class="od-toplam"><td colspan="3">Toplam</td><td>${toplam}</td></tr>` : ''}</tbody></table>`),
      program: () => sayfa('program', `${baslik('program', 'HAFTALIK DERS PROGRAMI')}
        <table class="zt-bilgi od-prog"><thead><tr><th>Ders</th>${GUNLER.map(g => `<th>${g}</th>`).join('')}</tr></thead><tbody>${
          Array.from({ length: SAAT }, (_, s) => `<tr><th>${s + 1}. Ders</th>${GUNLER.map((g, d) => `<td>${h(D.program[`${d}-${s}`] || '')}</td>`).join('')}</tr>`).join('')
        }</tbody></table>
        <p class="od-alt">Haftalık toplam ders saati: <b>${Object.values(D.program).filter(v => String(v).trim()).length || B('...')}</b></p>`),
      gunler: () => {
        const l = gunListesi();
        return sayfa('gunler', `${baslik('gunler', 'BELİRLİ GÜN VE HAFTALAR')}
          <p class="od-alt">Matematik dersi çerçeve yıllık planlarında yer alan belirli gün ve haftalar. Yapılan çalışmalar sütununu yıl içinde doldurabilirsin.</p>
          <table class="zt-bilgi od-gunler"><thead><tr><th>Hafta</th><th>Tarih</th><th>Belirli Gün ve Hafta</th><th>Yapılan Çalışma</th></tr></thead><tbody>${
            l.map(x => `<tr><td>${x.hafta}.</td><td>${h(x.tarih)}</td><td>${x.gunler.map(h).join('<br>')}</td><td></td></tr>`).join('')
          }</tbody></table>`);
      },
      kontrol: () => sayfa('kontrol', `${baslik('kontrol', 'DOSYA KONTROL LİSTESİ')}
        <table class="zt-bilgi od-kontrol"><thead><tr><th>✓</th><th>Belge</th><th>Hipotenüs’te hazırla</th></tr></thead><tbody>${
          KONTROL.map(([ad, url]) => `<tr><td class="od-kutu">☐</td><td>${ad}</td><td>${url ? `<a href="${url}">hipotenusmatematik.com/${url}</a>` : ''}</td></tr>`).join('')
        }</tbody></table>
        <div class="zt-imzalar zt-iki-imza"><div>${ogr}<br><span class="zt-imza">${brans} Öğretmeni</span></div><div>${f.mudur ? h(f.mudur) : B('Ad Soyad')}<br><span class="zt-imza">Okul Müdürü</span></div></div>`),
    };
    belge.innerHTML = bolumler.map(b => parca[b.id]()).join('') || '<p>En az bir bölüm seç.</p>';
  }

  form.addEventListener('input', e => {
    const el = e.target;
    if (el.name) D.f[el.name] = el.value;
    else if (el.dataset.p) D.program[el.dataset.p] = el.value.trim();
    else if (el.dataset.b) D.bolum[el.dataset.b] = el.checked;
    kaydet(); belgeCiz();
  });
  $('odTemizle').onclick = () => {
    if (!confirm('Formdaki bilgiler silinsin mi?')) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.reload();
  };

  // --- Çıktılar ---
  $('odYazdir').onclick = () => { try { window.print(); } catch (e) { toast('Yazdırma bu cihazda desteklenmiyor. Word olarak indirmeyi dene.'); } };
  $('odWord').onclick = async () => {
    const icerik = belge.cloneNode(true);
    icerik.querySelectorAll('.zt-bos').forEach(s => s.replaceWith(document.createTextNode(s.textContent)));
    icerik.querySelectorAll('.od-sayfa').forEach((s, i) => { if (i) s.insertAdjacentHTML('beforebegin', '<br clear="all" style="page-break-before:always">'); });
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Öğretmen Dosyası</title>
<style>@page{size:A4;margin:2cm}body{font-family:'Times New Roman',serif;font-size:12pt;line-height:1.4}.zt-ust{text-align:center;font-weight:bold}
h3{text-align:center;font-size:13pt;margin:0 0 12pt}h4{font-size:12pt;margin:14pt 0 6pt}table{border-collapse:collapse;width:100%}th,td{border:1px solid #000;padding:4pt 6pt;text-align:left;vertical-align:top;font-size:11pt}th{background:#EFE9F8}
.od-kapak-orta{text-align:center;margin:120pt 0 100pt}.od-kapak-yil{font-size:20pt;font-weight:bold}.od-kapak-ad{font-size:14pt}.od-kapak-baslik{font-size:24pt;font-weight:bold;margin-top:18pt}
.od-prog td{height:28pt;text-align:center}.od-kutu{text-align:center;width:22pt}.zt-imzalar{margin-top:30pt}.zt-imzalar div{display:inline-block;width:48%;text-align:center}.zt-imza{color:#555}.od-alt{font-size:10pt}</style></head><body>${icerik.innerHTML}</body></html>`;
    const blob = new Blob(['﻿', html], { type: 'application/msword' });
    const ad = `Ogretmen-Dosyasi-${(D.f.yil || '2026-2027')}`.replace(/[^\w-]+/g, '-') + '.doc';
    try {
      const file = new File([blob], ad, { type: 'application/msword' });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document) { await navigator.share({ files: [file], title: ad }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ad;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Word dosyası indirildi 📝');
  };

  belgeCiz();
})();
