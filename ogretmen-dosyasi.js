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
    { id: 'takvim', ad: 'Çalışma takvimi' },
    { id: 'gunler', ad: 'Belirli gün ve haftalar' },
    { id: 'olcme', ad: 'Ölçme ve değerlendirme planı' },
    { id: 'takip', ad: 'Öğrenme çıktısı takip çizelgesi', kapali: true },
    { id: 'veli', ad: 'Veli görüşme kayıt formu', kapali: true },
    { id: 'kontrol', ad: 'Dosya kontrol listesi' },
  ];

  let D = { f: {}, program: {}, bolum: {} };
  try { D = Object.assign(D, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };
  const acik = id => (D.bolum[id] != null ? D.bolum[id] : !(BOLUM.find(b => b.id === id) || {}).kapali);

  // Form: ders programı ızgarası ve bölüm seçimi
  $('odProgram').innerHTML = `<table><thead><tr><th></th>${GUNLER.map(g => `<th>${g.slice(0, 3)}</th>`).join('')}</tr></thead><tbody>${
    Array.from({ length: SAAT }, (_, s) => `<tr><th>${s + 1}</th>${GUNLER.map((g, d) => `<td><input data-p="${d}-${s}" maxlength="8" aria-label="${g} ${s + 1}. ders"></td>`).join('')}</tr>`).join('')}</tbody></table>`;
  $('odBolum').innerHTML = BOLUM.map(b => `<label><input type="checkbox" data-b="${b.id}"> ${b.ad}</label>`).join('');
  [...form.elements].forEach(el => {
    if (el.name && D.f[el.name] != null) { if (el.type === 'checkbox') el.checked = D.f[el.name] === '1'; else el.value = D.f[el.name]; }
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

  // Çalışma takvimi: MEB çerçeve planındaki haftalar, tatil ve okul temelli planlama satırlarından
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  function takvim() {
    const p = KAZANIM_PLAN.find(x => x.sinif === 5), basYil = Number(String(D.f.yil || '2026').slice(0, 4)) || 2026;
    const yilOf = ay => (AYLAR.indexOf(ay) >= 8 ? basYil : basYil + 1);
    // "14-18 Eylül" → { bas: '14 Eylül 2026', son: '18 Eylül 2026' }; "29 Mart-02 Nisan" de olur
    const gun = t => {
      const m = String(t).match(/^(\d+)\s*([A-Za-zÇĞİÖŞÜçğıöşü]*)\s*-\s*(\d+)\s*([A-Za-zÇĞİÖŞÜçğıöşü]+)$/);
      if (!m) return { bas: t, son: t };
      const ay2 = m[4], ay1 = m[2] || ay2;
      return { bas: `${Number(m[1])} ${ay1} ${yilOf(ay1)}`, son: `${Number(m[3])} ${ay2} ${yilOf(ay2)}` };
    };
    const haftalar = p.items.filter(i => !i.ozel), satir = [];
    satir.push(['Ders yılının başlaması', gun(haftalar[0].tarih).bas]);
    p.items.forEach((it, i) => {
      if (!it.ozel) return;
      const once = p.items.slice(0, i).reverse().find(x => !x.ozel);
      if (it.ozel === 'tatil') {
        // "AD: tarih" ya da iki nokta yoksa ilk rakamdan böl ("KURBAN BAYRAMI TATİLİ 15-16-17-18 MAYIS ...")
        const ik = it.metin.indexOf(':'), rk = it.metin.search(/\d/);
        const kes = ik > -1 ? ik : rk > -1 ? rk : it.metin.length;
        const ad = it.metin.slice(0, kes).trim(), tarih = it.metin.slice(ik > -1 ? kes + 1 : kes).trim();
        const temiz = s => s.toLocaleLowerCase('tr').replace(/(^|[\s(-])(\S)/g, (a, b, c) => b + c.toLocaleUpperCase('tr')).replace(/ Ve /g, ' ve ');
        satir.push([temiz(ad), tarih ? (/[a-zçğıöşü]/.test(tarih) ? tarih : temiz(tarih)) : '']);
        if (/YARIYIL/i.test(it.metin) && once) satir.push(['Birinci dönemin sona ermesi', gun(once.tarih).son]);
      } else if (once) satir.push(['Okul temelli planlama', `${once.tarih} haftasının ardından`]);
    });
    satir.push(['Ders yılının sona ermesi', gun(haftalar[haftalar.length - 1].tarih).son]);
    // Yarıyıl tatili satırı birinci dönem sonundan önce gelsin
    const yi = satir.findIndex(s => /Yarıyıl/i.test(s[0])), di = satir.findIndex(s => /Birinci dönem/.test(s[0]));
    if (yi > -1 && di > yi) satir.splice(yi, 0, satir.splice(di, 1)[0]);
    return { satir, hafta: haftalar.length };
  }

  // Kontrol listesi: [belge, ne zaman gerekir, Hipotenüs bağlantısı, görev koşulu]
  const KONTROL = [
    ['Genel bilgiler', [
      ['Dosya kapağı ve içindekiler', 'Her dosyada', ''],
      ['Haftalık ders programı', 'Ders görevi olan herkes', ''],
      ['Girilen sınıf ve şubeler, ders saatleri', 'Her dosyada', ''],
      ['Eğitim-öğretim yılı çalışma takvimi', 'Her dosyada', ''],
      ['Nöbet görev çizelgesi', 'Nöbet görevi varsa', '', 'nobet'],
    ]],
    ['Planlar', [
      ['Yıllık planlar (girilen tüm sınıf düzeyleri)', 'Her dosyada', 'yillik-plan.html'],
      ['Günlük ders planları', 'Okul ve mevzuat uygulamasına göre', ''],
      ['Güncel öğretim programı (başvuru kaynağı)', 'Her dosyada', 'kazanimlar.html'],
      ['Öğrenme çıktısı / kazanım takip çizelgesi', 'Önerilir', ''],
    ]],
    ['Zümre çalışmaları', [
      ['Sene başı zümre öğretmenler kurulu tutanağı', 'Eylül', 'zumre-tutanaklari.html'],
      ['1. dönem sonu zümre tutanağı', 'Ocak', 'zumre-tutanaklari.html'],
      ['2. dönem başı zümre tutanağı', 'Şubat', 'zumre-tutanaklari.html'],
      ['Sene sonu zümre tutanağı', 'Haziran', 'zumre-tutanaklari.html'],
      ['Zümre kararlarının uygulanma takibi', 'Yıl boyunca', ''],
    ]],
    ['Ölçme ve değerlendirme', [
      ['Sınav takvimi ve ölçme-değerlendirme planı', 'Her dosyada', ''],
      ['Sınav soruları, cevap anahtarları, konu-soru dağılım tabloları', 'Her sınavdan sonra', ''],
      ['Ortak sınav belgeleri', 'Ortak sınav yapılıyorsa', ''],
      ['Sonuç analizleri', 'Her sınavdan sonra', ''],
      ['Performans görevi / proje değerlendirme formları ve dereceli puanlama anahtarları', 'Uygulandıkça', ''],
    ]],
    ['Rehberlik ve veli iletişimi', [
      ['Sınıf rehberlik planı ve etkinlik kayıtları', 'Sınıf rehber öğretmeniysen', '', 'rehber'],
      ['Veli toplantısı tutanakları', 'Toplantı yapıldıkça', 'veli-toplantisi.html'],
      ['Veli görüşme kayıtları', 'Görüşme yapıldıkça', ''],
    ]],
    ['Sosyal kulüp', [
      ['Kulüp yıllık çalışma planı, toplantı tutanakları, etkinlik kayıtları, yıl sonu değerlendirmesi', 'Kulüp danışmanıysan', '', 'kulup'],
    ]],
    ['Özel eğitim (BEP)', [
      ['BEP belgeleri, gelişim izleme formları, BEP birimi toplantı kayıtları', 'BEP hazırlanan öğrenci varsa', '', 'bep'],
    ]],
    ['Kurullar ve diğer görevler', [
      ['Şube öğretmenler kurulu (ŞÖK) tutanakları', 'Her dönem', 'sok-raporu.html'],
      ['Öğretmenler kurulu belgeleri', 'Toplantı yapıldıkça', ''],
      ['Komisyon görevlendirmeleri ve çalışma belgeleri', 'Görev varsa', '', 'komisyon'],
      ['Belirli gün ve haftalar çalışmaları', 'Yıl boyunca', ''],
      ['Destekleme ve yetiştirme kursu belgeleri', 'Kurs görevi varsa', ''],
    ]],
  ];
  // Göreve bağlı maddeler: görev yazılmamışsa "görev yok" diye işaretlenir
  const gorevVar = k => !k || (k === 'nobet' ? !!(D.f.nobetGun || D.f.nobetYer) : k === 'bep' ? D.f.bep === '1' : !!String(D.f[k] || '').trim());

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
          <tr><th>Kulüp Danışmanlığı</th><td>${f.kulup ? h(f.kulup) : '—'}</td></tr>
          <tr><th>Kurul ve Komisyon Görevleri</th><td>${String(f.komisyon || '').trim() ? String(f.komisyon).split('\n').map(s => s.trim()).filter(Boolean).map(h).join('<br>') : '—'}</td></tr>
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
      takvim: () => {
        const t = takvim();
        return sayfa('takvim', `${baslik('takvim', 'ÇALIŞMA TAKVİMİ')}
          <table class="zt-bilgi od-takvim"><thead><tr><th>Sıra</th><th>Konu</th><th>Tarih</th></tr></thead><tbody>${
            t.satir.map((s, i) => `<tr><td>${i + 1}</td><td>${h(s[0])}</td><td>${h(s[1])}</td></tr>`).join('')
          }</tbody></table>
          <p class="od-alt">Ders yılı ${t.hafta} haftadır. Tarihler MEB ${yil} çerçeve yıllık planından alınmıştır; il ve ilçe kararlarına göre değişiklikleri işle.</p>`);
      },
      olcme: () => sayfa('olcme', `${baslik('olcme', 'ÖLÇME VE DEĞERLENDİRME PLANI')}
        <table class="zt-bilgi od-olcme"><thead><tr><th rowspan="2">Şube</th><th colspan="2">1. Dönem</th><th colspan="2">2. Dönem</th><th rowspan="2">Performans Görevi</th><th rowspan="2">Proje</th></tr>
          <tr><th>1. Sınav</th><th>2. Sınav</th><th>1. Sınav</th><th>2. Sınav</th></tr></thead><tbody>${
          (sb.length ? sb : [{ sube: '' }, { sube: '' }, { sube: '' }]).map(s => `<tr><td>${s.sube ? h(s.sube) : ''}</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')
        }</tbody></table>
        <p class="od-alt">Sınav tarihlerini zümre ve okul kararlarına göre yaz. Sınav sayısı ve türü ölçme-değerlendirme yönetmeliğine ve dersin haftalık saatine göre değişebilir. Her sınavdan sonra soru-konu dağılım tablosu ve sonuç analizini dosyaya ekle.</p>`),
      takip: () => {
        const sec = [...new Set(sb.map(s => s.sinif).filter(Boolean))].sort();
        const planlar = KAZANIM_PLAN.filter(p => (sec.length ? sec : [5, 6, 7, 8]).includes(p.sinif));
        return sayfa('takip', `${baslik('takip', 'ÖĞRENME ÇIKTISI TAKİP ÇİZELGESİ')}${planlar.map(p => {
          const ciktilar = []; const gor = new Set();
          p.items.forEach(it => (it.ciktilar || []).forEach(c => { if (!gor.has(c.kod)) { gor.add(c.kod); ciktilar.push({ ...c, tarih: it.tarih }); } }));
          return `<h4>${p.sinif}. Sınıf</h4><table class="zt-bilgi od-takip"><thead><tr><th>Kod</th><th>Öğrenme Çıktısı / Kazanım</th><th>Planlanan</th><th>İşlendiği Tarih</th><th>Not</th></tr></thead><tbody>${
            ciktilar.map(c => `<tr><td>${h(c.kod)}</td><td>${h(c.metin)}</td><td>${h(c.tarih)}</td><td></td><td></td></tr>`).join('')}</tbody></table>`;
        }).join('')}`);
      },
      veli: () => sayfa('veli', `${baslik('veli', 'VELİ GÖRÜŞME KAYIT FORMU')}
        <table class="zt-bilgi od-veli"><thead><tr><th>Tarih</th><th>Öğrenci / Şube</th><th>Görüşülen Veli</th><th>Görüşme Konusu</th><th>Alınan Karar / Sonuç</th></tr></thead><tbody>${
          Array.from({ length: 12 }, () => '<tr><td></td><td></td><td></td><td></td><td></td></tr>').join('')
        }</tbody></table>
        <p class="od-alt">🔒 Öğrenci ve velilere ait bilgiler kişisel veridir. Bu formu yalnızca yetkili kişilerin erişebileceği şekilde sakla.</p>`),
      kontrol: () => sayfa('kontrol', `${baslik('kontrol', 'DOSYA KONTROL LİSTESİ')}
        <table class="zt-bilgi od-kontrol"><thead><tr><th>✓</th><th>Belge</th><th>Ne Zaman / Kimde</th><th>Hipotenüs’te hazırla</th></tr></thead><tbody>${
          KONTROL.map(([grup, maddeler]) => `<tr class="od-grup"><td colspan="4">${grup}</td></tr>${maddeler.map(([ad, ne, url, kosul]) => {
            const yok = !gorevVar(kosul);
            return `<tr${yok ? ' class="od-yok"' : ''}><td class="od-kutu">${yok ? '–' : '☐'}</td><td>${ad}</td><td>${yok ? `${ne} · <i>görev yok</i>` : ne}</td><td>${url ? `<a href="${url}">hipotenusmatematik.com/${url}</a>` : ''}</td></tr>`;
          }).join('')}`).join('')
        }</tbody></table>
        <p class="od-alt">Dosya içeriği okul türüne, branşa ve görevlere göre değişebilir; okulunun uygulamasına ve güncel mevzuata göre uyarla. Belgelerin bir kısmı yıl içinde eklenir.</p>
        <div class="zt-imzalar zt-iki-imza"><div>${ogr}<br><span class="zt-imza">${brans} Öğretmeni</span></div><div>${f.mudur ? h(f.mudur) : B('Ad Soyad')}<br><span class="zt-imza">Okul Müdürü</span></div></div>`),
    };
    belge.innerHTML = bolumler.map(b => parca[b.id]()).join('') || '<p>En az bir bölüm seç.</p>';
  }

  form.addEventListener('input', e => {
    const el = e.target;
    if (el.name) D.f[el.name] = el.type === 'checkbox' ? (el.checked ? '1' : '') : el.value;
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
