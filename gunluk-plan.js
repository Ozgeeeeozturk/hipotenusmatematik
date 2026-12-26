/* Günlük Plan: MEB çerçeve yıllık planındaki haftaya göre 5 bölümlü matematik günlük planı.
   5-7. sınıf: Türkiye Yüzyılı Maarif Modeli öğretim programı metinleri (gunluk-plan-veri.js, MEB_PROGRAM).
   8. sınıf: 2018 programı (kazanım + açıklama, kazanimlar-veri.js); diğer alanlar genel öneri metinleriyle doldurulur.
   Form bilgileri yalnızca bu cihazda (localStorage) saklanır. */
initPage();
(function () {
  const $ = id => document.getElementById(id);
  const form = $('gpForm'), belge = $('gpBelge'), secim = $('gpHafta');
  const KEY = 'hp-gunluk-plan-v1';
  const h = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const paragraf = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean).map(x => `<p>${h(x)}</p>`).join('') || '<p>—</p>';
  const satir = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean).map(h).join('<br>') || '—';
  const B = t => `<span class="zt-bos">${t}</span>`;
  const BUYUK = s => String(s).toLocaleUpperCase('tr-TR');
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

  let D = { sinif: '5', hafta: {}, f: {} };
  try { D = Object.assign(D, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  // Sınıf Modu içinden: ?sinif=5&hafta=14 (kayıtlı seçimi değiştirmez)
  const Q = new URLSearchParams(location.search);
  if (/^[5-8]$/.test(Q.get('sinif') || '')) { D.sinif = Q.get('sinif'); if (+Q.get('hafta')) D.hafta = Object.assign({}, D.hafta, { [D.sinif]: +Q.get('hafta') }); }
  const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };
  [...form.elements].forEach(el => { if (el.name && el.name !== 'hafta' && D.f[el.name] != null) el.value = D.f[el.name]; });

  const plan = () => KAZANIM_PLAN.find(p => p.sinif === Number(D.sinif));
  const haftalar = () => plan().items.filter(it => !it.ozel && (it.ciktilar || []).some(c => c.kod))
    .map(it => Object.assign({}, it, { tarih: String(it.tarih).replace(/^[:\s]+/, '') }));
  const maarif = () => plan().program === 'maarif';

  // Öğrenme çıktısının temasını kodundan bul (MAT.5.3.1 → 5. sınıf, 3. tema). Bazı haftalarda iki tema birlikte işlenir.
  const temaOf = kod => ((typeof MEB_PROGRAM !== 'undefined' && MEB_PROGRAM[D.sinif]) || []).find(t => t.ciktilar.some(c => c.kod === kod)) || null;
  const temalarOf = it => [...new Set(it.ciktilar.map(c => temaOf(c.kod)).filter(Boolean))];

  // "14-18 Eylül" → haftanın ilk günü (Date)
  function haftaBasi(it) {
    const m = String(it.tarih).match(/^(\d+)\s*([A-Za-zÇĞİÖŞÜçğıöşü]*)\s*-\s*\d+\s*([A-Za-zÇĞİÖŞÜçğıöşü]+)/);
    if (!m) return null;
    const ay = AYLAR.indexOf(m[2] || m[3]), yil = Number(String(D.f.yil || '2026').slice(0, 4)) + (ay < 8 ? 1 : 0);
    return ay < 0 ? null : new Date(yil, ay, Number(m[1]));
  }
  const tarihYaz = d => (d ? `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}` : B('..../..../........'));

  // Hipotenüs'te bu temaya uygun oyunlar (dijital etkinlik önerisi)
  const norm = s => String(s || '').toLocaleLowerCase('tr').replace(/\(\d\)/g, '').replace(/[^a-zçğıöşü]/g, '');
  function oyunlar(temaAd) {
    const n = norm(temaAd);
    return BUILTIN_GAMES.filter(g => g.grades.includes(Number(D.sinif)) && g.unit && (norm(g.unit) === n || n.startsWith(norm(g.unit)) || norm(g.unit).startsWith(n))).slice(0, 4);
  }

  const tablo = satirlar => `<table class="zt-bilgi gp-tablo">${satirlar.filter(Boolean).map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</table>`;

  function planHtml(it) {
    const f = D.f, s = D.sinif, M = maarif(), TS = M ? temalarOf(it) : [], T = TS[0] || null;
    const temaAd = (it.tema || []).join(', ') || TS.map(t => t.ad).join(', ');
    // Tema alanı: tek temada düz, iki temada her temanın adıyla
    const tAlan = (k, bicim = satir) => (TS.length ? TS.map(t => (TS.length > 1 ? `<p><b>${h(t.ad)}:</b></p>` : '') + bicim(t[k])).join('') : '—');
    const okul = f.okul ? BUYUK(h(f.okul)) : B('OKUL ADI');
    const yil = h(f.yil || '2026/2027');
    const kodlar = it.ciktilar.map(c => c.kod);
    const adaylar = [...(it.tema || []), ...TS.map(t => t.ad), ...String(it.konu || '').split('\n')].map(x => x.replace(/^[A-Z]+\.\d+(\.\d+)*\.?\s*/, ''));
    const oy = [...new Set(adaylar.flatMap(oyunlar))].slice(0, 5);
    const oyunSatir = oy.length ? ['DİJİTAL ETKİNLİK ÖNERİSİ', oy.map(g => `${h(g.title)} (hipotenusmatematik.com/${g.href})`).join('<br>')] : null;
    // Öğrenme çıktıları ve süreç bileşenleri
    const ciktiHtml = it.ciktilar.map(c => `<p><b>${h(c.kod)}.</b> ${h(c.metin)}</p>`).join('');
    const surecHtml = M
      ? it.ciktilar.map(c => { const tt = temaOf(c.kod), tc = tt && tt.ciktilar.find(x => x.kod === c.kod); return (tc && tc.surec.length ? tc.surec : String(it.surec || '').split('\n')).map(x => `<p>${h(x)}</p>`).join(''); }).join('')
      : paragraf(it.surec);
    let ust, b2, b3, b4, b5;
    if (M) {
      const uyg = kodlar.map(k => (temaOf(k) && temaOf(k).uyg[k] ? `<p><b>${h(k)}</b></p>${paragraf(temaOf(k).uyg[k])}` : `<p><b>${h(k)}</b></p><p>Bu öğrenme çıktısı için öğretim programında ayrı bir uygulama metni yer almamaktadır. Süreç bileşenleri esas alınarak etkinlikler planlanır.</p>`)).join('');
      ust = tablo([
        ['DERSİN ADI', 'MATEMATİK'], ['SINIF', s],
        ['TEMA ADI / NO', TS.length ? TS.map(t => `${h(t.ad)}${t.no ? ` (${h(t.no)}. Tema)` : ''}`).join('<br>') : h(temaAd)],
        ['TEMA AÇIKLAMASI', tAlan('aciklama', paragraf)],
        ['İÇERİK ÇERÇEVESİ', satir(it.konu)],
        ['ÖNERİLEN SÜRE', `${h(it.saat)} ders saati`],
      ]);
      b2 = tablo([
        ['ALAN BECERİLERİ', tAlan('alan')],
        ['KAVRAMSAL BECERİLER', tAlan('kavramsal')],
        ['EĞİLİMLER', tAlan('egilim')],
        ['PROGRAMLAR ARASI BİLEŞENLER', `<b>Sosyal-Duygusal Öğrenme Becerileri:</b> ${tAlan('sdb')}<br><b>Değerler:</b> ${tAlan('degerler')}<br><b>Okuryazarlık Becerileri:</b> ${tAlan('okuryazarlik')}`],
        ['DİSİPLİNLER ARASI İLİŞKİLER', tAlan('disiplinler')],
        ['BECERİLER ARASI İLİŞKİLER', tAlan('becerilerArasi')],
      ]);
      b3 = tablo([
        ['ÖĞRENME ÇIKTILARI', ciktiHtml],
        ['SÜREÇ BİLEŞENLERİ', surecHtml],
        ['ANAHTAR KAVRAMLAR', tAlan('anahtar', paragraf)],
        ['TEMEL KABULLER', tAlan('temelKabuller', paragraf)],
        ['ÖN DEĞERLENDİRME SÜRECİ', tAlan('onDegerlendirme', paragraf)],
        ['KÖPRÜ KURMA', tAlan('kopru', paragraf)],
        ['ÖĞRENME-ÖĞRETME UYGULAMALARI', uyg],
        oyunSatir,
      ]);
      b4 = tablo([['ZENGİNLEŞTİRME', tAlan('zenginlestirme', paragraf)], ['DESTEKLEME', tAlan('destekleme', paragraf)]]);
      b5 = tablo([['ÖĞRENME KANITLARI (ÖLÇME VE DEĞERLENDİRME)', TS.length ? tAlan('kanitlar', paragraf) : paragraf(it.olcme)]]);
    } else {
      // 8. sınıf (2018 programı): Maarif biçiminde, MEB kazanım ve açıklamalarıyla; genel alanlar öneri niteliğinde
      const kazanimAdi = it.ciktilar.map(c => h(c.metin.replace(/\.$/, '').toLocaleLowerCase('tr'))).join('; ');
      ust = tablo([
        ['DERSİN ADI', 'MATEMATİK'], ['SINIF', s],
        ['ÜNİTE ADI', h(temaAd)],
        ['KONU', satir(it.konu)],
        ['ÖNERİLEN SÜRE', `${h(it.saat)} ders saati`],
      ]);
      b2 = tablo([
        ['MATEMATİKSEL BECERİLER', 'Problem çözme, akıl yürütme, matematiksel iletişim, ilişkilendirme ve matematiksel modelleme'],
        ['ANAHTAR YETKİNLİKLER', 'Matematiksel yetkinlik ve bilim/teknolojide temel yetkinlikler; öğrenmeyi öğrenme; dijital yetkinlik; inisiyatif alma'],
        ['DEĞERLER', 'Sabır, sorumluluk, öz denetim, saygı (2018 öğretim programı kök değerlerinden derse uygun olanlar seçilir)'],
        ['YÖNTEM VE TEKNİKLER', 'Soru-cevap, anlatım, gösterip yaptırma, problem çözme, tartışma, iş birlikli öğrenme'],
        ['ARAÇ-GEREÇ', 'Ders kitabı, akıllı tahta, EBA içerikleri, çalışma kâğıtları, konuya uygun somut materyaller'],
      ]);
      b3 = tablo([
        ['KAZANIMLAR', ciktiHtml],
        ['AÇIKLAMALAR (ÖĞRETİM PROGRAMI)', surecHtml],
        ['HAZIRLIK VE KÖPRÜ KURMA', `<p>Derse, konuyla ilgili önceki bilgiler sorularla hatırlatılarak başlanır. Öğrencilerin günlük hayattan konuyla ilişkili durumlar örneklemeleri istenir ve dersin amacı paylaşılır.</p>`],
        ['ÖĞRENME-ÖĞRETME UYGULAMALARI', `<p>Bu haftanın kazanımı (${kazanimAdi}) örnek durumlar üzerinden keşfettirilerek ele alınır; açıklamalar bölümünde belirtilen sınırlar ve vurgular dikkate alınır.</p><p>Öğrencilerin önce somut ya da görsel modellerle çalışması, ardından sembolik gösterime geçmesi sağlanır. Örnek problemler birlikte çözülür; öğrencilerden çözüm yollarını açıklamaları ve farklı çözümleri karşılaştırmaları istenir.</p><p>Gerçek yaşam bağlamlı, okuduğunu anlamayı gerektiren yeni nesil sorulara yer verilir. Ders sonunda kazanıma yönelik kısa değerlendirme sorularıyla konu özetlenir.</p>`],
        oyunSatir,
      ]);
      b4 = tablo([
        ['ZENGİNLEŞTİRME', 'Konuyu kavrayan öğrencilere farklı bağlamlarda, çok adımlı yeni nesil problemler verilir; öğrencilerden kendi problemlerini kurmaları ve çözümlerini sınıfla paylaşmaları istenir.'],
        ['DESTEKLEME', 'Desteğe ihtiyaç duyan öğrencilerle somut model ve görsellerden yararlanılarak temel örnekler tekrar edilir; adım adım çözülen örneklerden sonra benzer sorular birlikte çözülür.'],
      ]);
      b5 = tablo([['ÖLÇME VE DEĞERLENDİRME', 'Gözlem formu, soru-cevap, çalışma kâğıdı ve kazanıma yönelik kısa sınav ya da izleme testi ile değerlendirilir. Gerektiğinde öz değerlendirme ve akran değerlendirme formları kullanılabilir.']]);
    }
    const tarih = f.tarih ? tarihYaz(new Date(f.tarih + 'T12:00:00')) : tarihYaz(haftaBasi(it));
    return `<section class="gp-plan">
      <div class="zt-baslik">${yil} EĞİTİM-ÖĞRETİM YILI ${okul} ${h(s)}. SINIF MATEMATİK DERSİ GÜNLÜK PLANI<br>${h(it.no)}. HAFTA (${h(it.tarih)})</div>
      <h4 class="gp-b">1. BÖLÜM</h4>${ust}
      <h4 class="gp-b">2. BÖLÜM</h4>${b2}
      <h4 class="gp-b">3. BÖLÜM</h4>${b3}
      <h4 class="gp-b">4. BÖLÜM · FARKLILAŞTIRMA</h4>${b4}
      <h4 class="gp-b">5. BÖLÜM</h4>${b5}
      <div class="zt-imzalar zt-iki-imza"><div>${f.ogretmen ? h(f.ogretmen) : B('Ad Soyad')}<br><span class="zt-imza">Ders Öğretmeni</span><br>${tarih}</div><div>UYGUNDUR<br>${tarih}<br>${f.mudur ? h(f.mudur) : B('Ad Soyad')}<br><span class="zt-imza">Okul Müdürü</span></div></div>
    </section>`;
  }

  function seciliHafta() {
    const l = haftalar(), no = Number(D.hafta[D.sinif]) || l[0].no;
    return l.find(x => x.no === no) || l[0];
  }
  function secimCiz() {
    secim.innerHTML = haftalar().map(it => `<option value="${it.no}">${it.no}. Hafta · ${h(it.tarih)} · ${h((it.tema || []).join(', '))}</option>`).join('');
    secim.value = String(seciliHafta().no);
  }
  function ciz() {
    document.querySelectorAll('#gpSinif [data-s]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === D.sinif)));
    belge.innerHTML = planHtml(seciliHafta());
    $('gpKaynak').innerHTML = maarif()
      ? 'ℹ️ Kaynak: MEB Talim ve Terbiye Kurulu Başkanlığı, Türkiye Yüzyılı Maarif Modeli Ortaokul Matematik Dersi Öğretim Programı (tymm.meb.gov.tr) ve 2026-2027 çerçeve yıllık planı. Metinleri sınıfına göre düzenleyebilirsin.'
      : 'ℹ️ Kazanım ve açıklamalar: MEB 2018 Matematik Dersi Öğretim Programı ve 2026-2027 çerçeve yıllık planı. Yöntem, uygulama, farklılaştırma ve değerlendirme metinleri öneri niteliğindedir; sınıfına göre düzenle.';
  }
  const hepsi = () => { secimCiz(); ciz(); };

  $('gpSinif').addEventListener('click', e => {
    const b = e.target.closest('[data-s]'); if (!b) return;
    D.sinif = b.dataset.s; kaydet(); hepsi();
  });
  secim.addEventListener('change', () => { D.hafta[D.sinif] = Number(secim.value); kaydet(); ciz(); });
  const kaydir = d => { const l = haftalar(), i = l.indexOf(seciliHafta()), j = Math.max(0, Math.min(l.length - 1, i + d)); D.hafta[D.sinif] = l[j].no; kaydet(); secim.value = String(l[j].no); ciz(); };
  $('gpOnceki').onclick = () => kaydir(-1);
  $('gpSonraki').onclick = () => kaydir(1);
  form.addEventListener('input', e => { const el = e.target; if (el.name && el.name !== 'hafta') { D.f[el.name] = el.value; kaydet(); ciz(); } });
  $('gpTemizle').onclick = () => {
    if (!confirm('Formdaki bilgiler silinsin mi?')) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.reload();
  };

  // --- Çıktılar ---
  const WORD_CSS = `@page{size:A4;margin:1.6cm}body{font-family:'Times New Roman',serif;font-size:10.5pt;line-height:1.3}.zt-baslik{text-align:center;font-weight:bold;font-size:11pt;margin-bottom:8pt}
h4{font-size:11pt;margin:10pt 0 4pt;background:#EFE9F8;padding:2pt 4pt}table{border-collapse:collapse;width:100%}th,td{border:1px solid #000;padding:3pt 5pt;text-align:left;vertical-align:top;font-size:10pt}th{width:26%;background:#F6F3FA}
p{margin:0 0 3pt}.zt-imzalar{margin-top:20pt}.zt-imzalar div{display:inline-block;width:48%;text-align:center;vertical-align:top}.zt-imza{color:#555}`;
  async function wordIndir(icHtml, ad) {
    const tmp = document.createElement('div'); tmp.innerHTML = icHtml;
    tmp.querySelectorAll('.zt-bos').forEach(s => s.replaceWith(document.createTextNode(s.textContent)));
    tmp.querySelectorAll('.gp-plan').forEach((p, i) => { if (i) p.insertAdjacentHTML('beforebegin', '<br clear="all" style="page-break-before:always">'); });
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Günlük Plan</title><style>${WORD_CSS}</style></head><body>${tmp.innerHTML}</body></html>`;
    const blob = new Blob(['﻿', html], { type: 'application/msword' });
    try {
      const file = new File([blob], ad, { type: 'application/msword' });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document) { await navigator.share({ files: [file], title: ad }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ad;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Word dosyası indirildi 📝');
  }
  $('gpYazdir').onclick = () => { try { window.print(); } catch (e) { toast('Yazdırma bu cihazda desteklenmiyor. Word olarak indirmeyi dene.'); } };
  $('gpWord').onclick = () => wordIndir(belge.innerHTML, `${D.sinif}-Sinif-Matematik-${seciliHafta().no}-Hafta-Gunluk-Plan.doc`);
  $('gpWordHepsi').onclick = () => wordIndir(haftalar().map(planHtml).join(''), `${D.sinif}-Sinif-Matematik-Gunluk-Planlar-${String(D.f.yil || '2026-2027').replace(/\//g, '-')}.doc`);

  hepsi();
})();
