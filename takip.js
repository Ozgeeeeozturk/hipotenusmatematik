/* Öğrenci Takibi: öğretmen sınıf oluşturur, öğrenciler kodla katılır; hangi oyunu kimin oynadığı burada görünür */
(function () {
  initPage();
  const app = document.getElementById('app');
  const fmtDate = d => new Date(d).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const BUILTIN = Object.fromEntries([...BUILTIN_GAMES, ...(typeof KALDIRILAN_OYUNLAR !== 'undefined' ? KALDIRILAN_OYUNLAR : [])].map(g => [g.href.replace(/\.html$/, ''), g]));
  const STATUS = {
    bitirdi: { ic: '✓', txt: 'Bitirdi', cls: 'ok' },
    acti: { ic: '◐', txt: 'Açtı, bitirmedi', cls: 'mid' },
    yok: { ic: '✗', txt: 'Oynamadı', cls: 'no' },
  };

  let classes = [], selId = null, members = [], plays = [], view = 'oyun', detail = null, creating = false;
  let odevler = [], odevFormu = false; // odevler === null: odevler.sql henüz çalıştırılmamış
  let duellolar = [], duelloFormu = false;
  let avatarlar = {}; // öğrenci id → paylaşılan avatar // duellolar === null: duellolar.sql henüz çalıştırılmamış

  const empty = (title, text, btn = '') => `<div class="empty"><b>${title}</b><p>${text}</p>${btn}</div>`;

  async function start() {
    const u = await Auth.refresh().catch(() => Auth.current());
    if (!u) { app.innerHTML = empty('Önce giriş yap', 'Öğrenci takibi için öğretmen hesabınla giriş yapmalısın.', '<a class="btn btn-yellow" href="giris.html">Giriş Yap</a>'); return; }
    if (u.role === 'ogretmen' && !isTeacher(u)) { app.innerHTML = empty('Hesabın onay bekliyor', 'Öğretmen hesapları yönetici onayından geçiyor. Onaylandığında buradan sınıf oluşturup öğrencilerini takip edebileceksin.'); return; }
    if (u.role !== 'ogretmen') { app.innerHTML = empty('Bu sayfa öğretmenler için', 'Öğrenciysen sağ üstteki adına dokunup <b>Sınıfa Katıl</b>’ı seçerek öğretmeninin kodunu yazabilirsin.', '<a class="btn btn-yellow" href="oyunlar.html">Oyunlara Git</a>'); return; }
    try {
      classes = await Classes.mine();
    } catch {
      app.innerHTML = empty('Sınıflar yüklenemedi', 'İnternet bağlantını kontrol edip sayfayı yenile. Sorun sürerse Supabase’de <b>siniflar.sql</b> dosyasının çalıştırıldığından emin ol.');
      return;
    }
    if (!classes.length) creating = true;
    await select(selId && classes.some(c => c.id === selId) ? selId : classes[0] && classes[0].id);
  }

  async function select(id) {
    selId = id || null; detail = null; members = []; plays = []; odevler = []; odevFormu = false; duellolar = []; duelloFormu = false;
    render(true);
    if (!selId) return;
    try {
      members = await Classes.members(selId);
      plays = await Classes.plays(members.map(m => m.student_id));
      avatarlar = await Avatarlar.getir(members.map(m => m.student_id));
    } catch { toast('Öğrenci bilgileri yüklenemedi. İnternet bağlantını kontrol et.'); }
    try { odevler = await Odev.ofClass(selId); } catch { odevler = null; }
    try { duellolar = await Duello.ofClass(selId); } catch { duellolar = null; }
    render();
  }

  // Öğrenci × oyun özeti: durum, kaç kez bitirdi, en iyi puan, son tarih
  function summary() {
    const by = {};
    for (const p of plays) {
      const k = `${p.user_id}|${p.game}`;
      const s = by[k] || (by[k] = { status: 'acti', times: 0, best: null, last: p.created_at, title: p.title, yanlis: [] });
      if (p.created_at > s.last) s.last = p.created_at;
      yanlisEkle(s.yanlis, p);
      if (p.event === 'bitirdi') {
        s.status = 'bitirdi'; s.times++;
        if (p.total && (!s.best || p.score / p.total > s.best.score / s.best.total)) s.best = { score: p.score, total: p.total };
      }
    }
    return by;
  }
  // Kayıtlar yeniden eskiye gelir: aynı soru tekrar ise deneme sayısı birikir, cevap en yenisi kalır
  function yanlisEkle(liste, p) {
    if (!Array.isArray(p.detay)) return;
    for (const y of p.detay) {
      if (!y || !y.s) continue;
      const e = liste.find(x => x.s === y.s);
      if (e) { e.n += y.n || 1; if (!e.d && y.d) e.d = y.d; }
      else liste.push({ s: String(y.s), v: String(y.v || ''), d: String(y.d || ''), n: y.n || 1, at: p.created_at });
    }
  }
  // Günlük seri: arka arkaya oyun bitirilen gün sayısı (bugün ya da dün biterek)
  const gunAd = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-');
  function seriBul(uid) {
    const gunler = new Set(plays.filter(p => p.user_id === uid && p.event === 'bitirdi').map(p => gunAd(new Date(p.created_at))));
    const d = new Date(); if (!gunler.has(gunAd(d))) d.setDate(d.getDate() - 1);
    let n = 0; while (gunler.has(gunAd(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const cell = (by, uid, game) => by[`${uid}|${game}`] || { status: 'yok' };
  const scoreTxt = s => (s.best ? `${s.best.score}/${s.best.total}` : '');
  const yanlisSay = s => (s.yanlis ? s.yanlis.length : 0);
  // Öğrencinin bu oyunda yanlış yaptığı sorular (açılır liste)
  function yanlisListe(s) {
    if (!yanlisSay(s)) return '';
    return `<details class="tk-yl"><summary>❌ ${s.yanlis.length} soruda yanlış</summary><ol>${s.yanlis.map(y => `
      <li><span class="tk-yl-s">${esc(y.s)}</span><span class="tk-yl-c"><em class="no">✗ ${y.v ? esc(y.v) : 'cevap okunamadı'}</em>${y.d ? `<em class="ok">✓ ${esc(y.d)}</em>` : ''}${y.n > 1 ? `<em>${y.n} deneme</em>` : ''}</span></li>`).join('')}</ol></details>`;
  }

  function gameList(cls) {
    const titles = {};
    for (const p of plays) if (!titles[p.game] && p.title) titles[p.game] = p.title;
    const ids = new Set([...BUILTIN_GAMES.filter(g => !cls.grade || g.grades.includes(cls.grade)).map(g => g.href.replace(/\.html$/, '')), ...plays.map(p => p.game)]);
    return [...ids].map(id => ({ id, title: BUILTIN[id] ? BUILTIN[id].title : (titles[id] || id), icon: BUILTIN[id] ? BUILTIN[id].icon : '📝' }));
  }

  function render(loading) {
    const cls = classes.find(c => c.id === selId);
    const chips = classes.map(c => `<button class="chip" data-cls="${c.id}" aria-pressed="${c.id === selId}">🏫 ${esc(c.name)}</button>`).join('');
    const form = creating ? `
      <form class="tk-new card" id="newForm">
        <h3>Yeni sınıf</h3>
        <div class="tk-new-row">
          <div class="field"><label for="newName">Sınıf adı</label><input class="input" id="newName" maxlength="40" placeholder="Örn: 6-A" required></div>
          <div class="field"><label for="newGrade">Sınıf düzeyi</label>
            <select class="input" id="newGrade"><option value="">Seç</option>${[5, 6, 7, 8].map(g => `<option value="${g}">${g}. Sınıf</option>`).join('')}</select></div>
        </div>
        <div class="btns"><button class="btn btn-yellow" type="submit">Oluştur</button>${classes.length ? '<button class="btn btn-plain" type="button" id="newCancel">Vazgeç</button>' : ''}</div>
      </form>` : '';
    let body = '';
    if (cls) body = loading ? '<div class="skeleton" style="height:260px"></div>' : panel(cls);
    else if (!creating) body = empty('Henüz sınıfın yok', 'İlk sınıfını oluştur; site sana öğrencilerinle paylaşacağın bir kod verecek.');
    app.innerHTML = `<div class="filters tk-classes">${chips}<button class="chip" id="newChip">＋ Yeni Sınıf</button></div>${form}${body}`;
    bind(cls);
  }

  function panel(cls) {
    const howTo = `<p class="tk-how">Öğrenciler kendi hesaplarıyla giriş yapar, sağ üstteki adlarına dokunur, <b>🏫 Sınıfa Katıl</b>’ı seçip bu kodu yazar.</p>`;
    const head = `<div class="tk-head">
        <div><h2>${esc(cls.name)}</h2><p>${cls.grade ? `${cls.grade}. Sınıf · ` : ''}${members.length} öğrenci</p></div>
        <div class="tk-code"><small>Sınıf kodu</small><b>${cls.code}</b><button class="btn btn-mint" id="copyCode">📋 Kopyala</button></div>
      </div>${howTo}`;
    if (!members.length) return `<section class="card tk-panel">${head}${empty('Henüz katılan öğrenci yok', 'Kodu tahtaya yaz ya da öğrencilerinle paylaş. Katılan öğrenciler burada görünecek.')}${danger()}</section>`;
    const tabs = `<div class="filters" role="group" aria-label="Görünüm">
        <button class="chip" data-view="oyun" aria-pressed="${view === 'oyun'}">🎲 Oyunlara göre</button>
        <button class="chip" data-view="ogrenci" aria-pressed="${view === 'ogrenci'}">👥 Öğrencilere göre</button>
        <button class="chip" data-view="odev" aria-pressed="${view === 'odev'}">📚 Ödevler${odevler && odevler.length ? ` (${odevler.length})` : ''}</button>
        <button class="chip" data-view="duello" aria-pressed="${view === 'duello'}">⚔️ Düellolar${duelloUyari()}</button>
      </div>`;
    const by = summary();
    let content;
    if (view === 'odev') content = detail ? odevDetay(cls, by) : odevListe(cls);
    else if (view === 'duello') content = detail ? duelloDetay(cls) : duelloListe(cls);
    else if (view === 'oyun' && detail) content = gameDetail(cls, by);
    else if (view === 'oyun') content = gameTable(cls, by);
    else if (detail) content = studentDetail(cls, by);
    else content = studentTable(cls, by);
    return `<section class="card tk-panel">${head}${tabs}${content}${danger()}</section>`;
  }

  // ---- 📚 Ödevler ----
  const oyunBilgi = id => (BUILTIN[id] ? { title: BUILTIN[id].title, icon: BUILTIN[id].icon } : { title: id, icon: '📝' });
  const hedefler = o => (o.ogrenci_id ? members.filter(m => m.student_id === o.ogrenci_id) : members);
  const ogrPlays = uid => plays.filter(p => p.user_id === uid);
  const ODURUM = {
    tamam: { ic: '✓', txt: 'Tamamladı', cls: 'ok' },
    basladi: { ic: '◐', txt: 'Başladı', cls: 'mid' },
    yok: { ic: '✗', txt: 'Yapmadı', cls: 'no' },
  };
  const odevDurumu = d => (d.tamam ? 'tamam' : d.basladi ? 'basladi' : 'yok');
  const bugun = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
  const gunSonra = n => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };

  function odevListe(cls) {
    if (odevler === null) return empty('Ödevler henüz açılmadı', 'Supabase’de <b>odevler.sql</b> dosyası çalıştırılınca buradan ödev verebileceksin.');
    const ust = `<div class="tk-odev-ust"><p class="tk-note">Oyun seç, son tarihi koy. Öğrenciler ödevi <b>📚 Ödevlerim</b> sayfasında görür; oyunu bitirince ödev kendiliğinden işaretlenir.</p>
      ${odevFormu ? '' : '<button class="btn btn-yellow" id="odevYeni">＋ Yeni Ödev</button>'}</div>`;
    const satirlar = odevler.map(o => {
      const h = hedefler(o), d = h.map(m => odevIlerleme(o, ogrPlays(m.student_id)));
      const tamam = d.filter(x => x.tamam).length, gecti = new Date(o.son_tarih + 'T23:59:59') < new Date();
      const kime = o.ogrenci_id ? `👤 ${esc((h[0] || {}).student_name || 'Sınıftan ayrılmış öğrenci')}` : '👥 Tüm sınıf';
      return `<button class="tk-row" data-odev="${o.id}">
          <span class="tk-ic" aria-hidden="true">📚</span>
          <span class="tk-main"><b>${esc(o.baslik)}</b>
            <span class="tk-bar" aria-hidden="true"><i class="ok" style="width:${h.length ? tamam / h.length * 100 : 0}%"></i></span>
            <small><span class="tk-s ok">✓ ${tamam}/${h.length} tamamladı</span><span>${kime}</span><span${gecti ? ' class="tk-s no"' : ''}>📅 ${tarihKisa(o.son_tarih)}${gecti ? ' · süre doldu' : ''}</span><span>🎲 ${o.oyunlar.length} oyun · ${odevOlcut(o)}</span></small>
          </span>
          <span class="tk-go" aria-hidden="true">›</span>
        </button>`;
    }).join('');
    return `${ust}${odevFormu ? odevFormHtml(cls) : ''}${odevler.length ? `<div class="tk-list">${satirlar}</div>` : (odevFormu ? '' : empty('Henüz ödev yok', 'İlk ödevini ver: bir ya da birkaç oyun seç, son tarihi koy.'))}`;
  }

  function odevFormHtml(cls) {
    const oyunlar = BUILTIN_GAMES.filter(g => !cls.grade || g.grades.includes(cls.grade));
    return `<form class="tk-odev-form" id="odevForm">
        <h3 class="tk-h3">📚 Yeni ödev</h3>
        <div class="field"><label>Oyunlar <small>(en fazla 10)</small></label>
          <input class="input" id="odevAra" placeholder="🔎 Oyun ara…" autocomplete="off">
          <div class="tk-oyun-sec" id="odevOyunlar">${oyunlar.map(g => { const id = g.href.replace(/\.html$/, ''); return `<label data-ad="${esc((g.title + ' ' + (g.unit || '')).toLocaleLowerCase('tr'))}"><input type="checkbox" name="oy" value="${id}"><span>${g.icon} ${esc(g.title)}${g.unit ? `<small>${esc(g.unit)}</small>` : ''}</span></label>`; }).join('')}</div>
          <small class="tk-sec-say" id="odevSay">Henüz oyun seçmedin.</small>
        </div>
        <div class="tk-new-row">
          <div class="field"><label for="odevBaslik">Ödev adı</label><input class="input" id="odevBaslik" maxlength="80" placeholder="Seçtiğin ilk oyunun adı kullanılır"></div>
          <div class="field"><label for="odevTarih">Son tarih</label><input class="input" type="date" id="odevTarih" min="${bugun()}" value="${gunSonra(7)}" required></div>
        </div>
        <div class="tk-new-row">
          <div class="field"><label for="odevKime">Kime</label><select class="input" id="odevKime"><option value="">👥 Tüm sınıf</option>${members.map(m => `<option value="${m.student_id}">👤 ${esc(m.student_name)}</option>`).join('')}</select></div>
          <div class="field"><label for="odevOlcut">Ne zaman tamamlanmış sayılsın?</label><select class="input" id="odevOlcut">
            <option value="0">Oyunu bitirince</option><option value="2">En az ⭐⭐ ile bitirince</option><option value="3">⭐⭐⭐ ile bitirince</option></select></div>
        </div>
        <div class="field"><label for="odevNot">Not <small>(isteğe bağlı)</small></label><textarea class="input" id="odevNot" maxlength="300" rows="2" placeholder="Örn: Hafta sonuna kadar bitir, takıldığın soruyu derste konuşalım."></textarea></div>
        <div class="form-error" id="odevHata" role="alert" hidden></div>
        <div class="btns"><button class="btn btn-yellow" type="submit">📚 Ödevi Ver</button><button class="btn btn-plain" type="button" id="odevVazgec">Vazgeç</button></div>
      </form>`;
  }

  function odevDetay(cls) {
    const o = (odevler || []).find(x => x.id === detail);
    if (!o) { detail = null; return odevListe(cls); }
    const order = { tamam: 0, basladi: 1, yok: 2 };
    const satirlar = hedefler(o).map(m => {
      const pl = ogrPlays(m.student_id), d = odevIlerleme(o, pl), du = odevDurumu(d);
      const yanlis = []; pl.filter(p => o.oyunlar.includes(p.game) && p.created_at >= o.created_at).forEach(p => yanlisEkle(yanlis, p));
      return { m, d, du, yanlis };
    }).sort((a, b) => order[a.du] - order[b.du] || a.m.student_name.localeCompare(b.m.student_name, 'tr'));
    const yildiz = n => '★'.repeat(n) + '☆'.repeat(3 - n);
    return `<button class="link-btn" id="back">‹ Tüm ödevler</button>
      <div class="tk-odev-bas">
        <h3 class="tk-h3">📚 ${esc(o.baslik)}</h3>
        <p class="tk-note">📅 Son tarih: <b>${tarihKisa(o.son_tarih)}</b> · ${o.ogrenci_id ? '👤 Tek öğrenci' : '👥 Tüm sınıf'} · Ölçüt: ${odevOlcut(o)} · Verildi: ${fmtDate(o.created_at)}</p>
        ${o.aciklama ? `<p class="tk-how">📝 ${esc(o.aciklama)}</p>` : ''}
        <div class="tk-og-liste">${o.oyunlar.map(g => { const b = oyunBilgi(g); return `<a class="tk-og" href="${g}.html" target="_blank" rel="noopener">${b.icon} ${esc(b.title)}</a>`; }).join('')}</div>
      </div>
      <div class="tk-list">${satirlar.map(({ m, d, du, yanlis }) => `
        <div class="tk-row static">
          <span class="tk-badge ${ODURUM[du].cls}" aria-hidden="true">${ODURUM[du].ic}</span>
          <span class="tk-main"><b>${esc(m.student_name)}</b>
            <small>${ODURUM[du].txt}${d.tamam ? ` · ${fmtDate(d.tamamAt)}` : ` · ${d.biten}/${d.toplam} oyun`}${d.gec ? ` · <span class="tk-s no">⏰ ${d.tamam ? 'geç teslim' : 'gecikti'}</span>` : ''}</small>
            <span class="tk-og-liste">${o.oyunlar.map(g => { const s = d.oyun[g], b = oyunBilgi(g); return `<span class="tk-og ${s.bitti ? 'ok' : s.acti ? 'mid' : ''}" title="${esc(b.title)}">${b.icon} ${s.enIyi ? `<b>${yildiz(s.enIyi.yildiz)}</b>${s.enIyi.total ? ` ${s.enIyi.score}/${s.enIyi.total}` : ''}` : s.acti ? 'açtı' : '—'}</span>`; }).join('')}</span>
            ${yanlisListe({ yanlis })}
          </span>
        </div>`).join('')}</div>
      <div class="tk-danger"><button class="link-btn danger" id="odevSil">Ödevi sil</button></div>`;
  }

  // ---- ⚔️ Düellolar ----
  // Sekmede rozet: onay bekleyen elle skor ya da rövanş isteği sayısı
  const duelloIsler = d => (d.duello_skorlari || []).filter(s => !s.onay).length + ((d.rovans_istek || []).length ? 1 : 0);
  function duelloUyari() {
    if (!duellolar || !duellolar.length) return '';
    const is = duellolar.reduce((t, d) => t + duelloIsler(d), 0);
    return is ? ` <span class="dl-rozet">${is}</span>` : ` (${duellolar.length})`;
  }
  const duelloSonucYazi = du => (du.sonuc === 'davet' ? '📨 Davet yanıt bekliyor' : du.sonuc === 'reddedildi' ? '🚫 Davet reddedildi' : du.sonuc === 'yanitsiz' ? '⌛ Davet yanıtlanmadı' : du.sonuc === 'bitti' ? `🏆 ${esc(du.kazanan.ad)} kazandı` : du.sonuc === 'berabere' ? '🤝 Berabere' : du.sonuc === 'oynanmadi' ? '⌛ Oynanmadı' : '⏳ Devam ediyor');

  function duelloListe(cls) {
    if (duellolar === null) return empty('Düellolar henüz açılmadı', 'Supabase’de <b>duellolar.sql</b> dosyası çalıştırılınca buradan düello kurabileceksin.');
    if (members.length < 2) return empty('Düello için en az 2 öğrenci gerek', 'Sınıfına iki öğrenci katılınca onları bir oyunda karşılaştırabilirsin.');
    const ust = `<div class="tk-odev-ust"><p class="tk-note">İki öğrenci seç, bir oyun ata. Öğrenciler de birbirine düello daveti gönderebilir; davetler burada “🙋 öğrenci daveti” etiketiyle görünür. Öğrenciler aynı anda oynamak zorunda değil; son tarihe kadar <b>tek deneme</b> hakları var. İkisine aynı sorular gelir, beraberlikte hızlı olan kazanır.</p>
      ${duelloFormu ? '' : '<button class="btn btn-yellow" id="duelloYeni">＋ Yeni Düello</button>'}</div>`;
    const satirlar = duellolar.map(d => {
      const du = duelloDurum(d, null), b = oyunBilgi(d.oyun), is = duelloIsler(d);
      return `<button class="tk-row" data-duello="${d.id}">
          <span class="tk-ic" aria-hidden="true">⚔️</span>
          <span class="tk-main"><b>${esc(d.ad_a)} <span class="dl-vs-k">vs</span> ${esc(d.ad_b)}</b>
            <small><span>${b.icon} ${esc(b.title)}</span><span>${skorYaz(du.A.s)} – ${skorYaz(du.B.s)}</span><span class="tk-s ${du.sonuc === 'bekliyor' || du.sonuc === 'davet' ? 'mid' : du.davet ? 'no' : 'ok'}">${duelloSonucYazi(du)}</span>${d.davet_eden ? '<span>🙋 öğrenci daveti</span>' : ''}<span>📅 ${tarihKisa(d.son_tarih)}</span>${is ? `<span class="tk-s no">🔔 ${is} işlem bekliyor</span>` : ''}</small>
          </span>
          <span class="tk-go" aria-hidden="true">›</span>
        </button>`;
    }).join('');
    return `${ust}${duelloFormu ? duelloFormHtml(cls) : ''}${duellolar.length ? `<div class="tk-list">${satirlar}</div>` : (duelloFormu ? '' : empty('Henüz düello yok', 'İlk düelloyu kur: iki öğrenci ve bir oyun seç.'))}`;
  }

  function duelloFormHtml(cls) {
    const oyunlar = BUILTIN_GAMES.filter(g => !cls.grade || g.grades.includes(cls.grade));
    const secim = id => `<select class="input" id="${id}" required><option value="">Öğrenci seç</option>${members.map(m => `<option value="${m.student_id}">👤 ${esc(m.student_name)}</option>`).join('')}</select>`;
    return `<form class="tk-odev-form" id="duelloForm">
        <h3 class="tk-h3">⚔️ Yeni düello</h3>
        <div class="tk-new-row">
          <div class="field"><label for="dlA">1. öğrenci</label>${secim('dlA')}</div>
          <div class="field"><label for="dlB">2. öğrenci</label>${secim('dlB')}</div>
        </div>
        <div class="field"><label>Oyun</label>
          <input class="input" id="dlAra" placeholder="🔎 Oyun ara…" autocomplete="off">
          <div class="tk-oyun-sec" id="dlOyunlar">${oyunlar.map(g => { const id = g.href.replace(/\.html$/, ''); return `<label data-ad="${esc((g.title + ' ' + (g.unit || '')).toLocaleLowerCase('tr'))}"><input type="radio" name="dloy" value="${id}"><span>${g.icon} ${esc(g.title)}${g.unit ? `<small>${esc(g.unit)}</small>` : ''}</span></label>`; }).join('')}</div>
        </div>
        <div class="field"><label for="dlTarih">Son tarih</label><input class="input" type="date" id="dlTarih" min="${bugun()}" value="${gunSonra(3)}" required></div>
        <div class="form-error" id="dlHata" role="alert" hidden></div>
        <div class="btns"><button class="btn btn-yellow" type="submit">⚔️ Düelloyu Başlat</button><button class="btn btn-plain" type="button" id="dlVazgec">Vazgeç</button></div>
      </form>`;
  }

  function duelloDetay(cls) {
    const d = (duellolar || []).find(x => x.id === detail);
    if (!d) { detail = null; return duelloListe(cls); }
    const du = duelloDurum(d, null), b = oyunBilgi(d.oyun);
    const oyuncu = x => `<div class="dl-oyuncu${du.kazanan && du.kazanan.id === x.id ? ' kazan' : ''}">
        ${avatarKisi(x.ad, avatarlar[x.id], 'avatar dl-av')}<span>${du.kazanan && du.kazanan.id === x.id ? '🏆 ' : ''}${esc(x.ad)}</span>
        ${x.s ? `<b>${skorYaz(x.s)}</b>${x.s.sure_ms != null ? `<small>⏱ ${sureYaz(x.s.sure_ms)}</small>` : ''}<small>${x.s.kaynak === 'elle' ? '✍️ elle girdi' : '🤖 oyundan otomatik'} · ${fmtDate(x.s.created_at)}</small>
          ${x.s.onay ? '' : `<span class="dl-onay"><small class="dl-bekle">⏳ Onayını bekliyor</small><button class="btn btn-mint" data-onay="${x.id}">✓ Onayla</button><button class="btn btn-plain" data-red="${x.id}">✗ Reddet</button></span>`}`
          : `<small>${du.bitti ? 'Oynamadı' : 'Henüz oynamadı'}</small>`}
      </div>`;
    const rovansIsteyen = (d.rovans_istek || []).map(id => (id === d.ogrenci_a ? d.ad_a : id === d.ogrenci_b ? d.ad_b : null)).filter(Boolean);
    return `<button class="link-btn" id="back">‹ Tüm düellolar</button>
      <div class="tk-odev-bas">
        <h3 class="tk-h3">⚔️ ${esc(d.ad_a)} vs ${esc(d.ad_b)}</h3>
        <p class="tk-note">${b.icon} <b>${esc(b.title)}</b> · 📅 Son tarih: <b>${tarihKisa(d.son_tarih)}</b> · Kuruldu: ${fmtDate(d.created_at)}</p>
      </div>
      <div class="dl-vs">${oyuncu(du.A)}<div class="dl-vs-ik" aria-hidden="true">⚔️</div>${oyuncu(du.B)}</div>
      <div class="dl-sonuc${du.sonuc === 'bitti' || du.sonuc === 'berabere' ? ' kazan' : ''}">${duelloSonucYazi(du)}</div>
      ${rovansIsteyen.length ? `<p class="tk-how">🔁 <b>${rovansIsteyen.map(esc).join(' ve ')}</b> rövanş istedi.</p>` : ''}
      ${d.davet_eden ? `<p class="tk-how">🙋 Bu düelloyu <b>${esc(d.ad_a)}</b> davet göndererek başlattı.</p>` : ''}
      <div class="btns">${du.davet ? '' : du.sonuc !== 'bekliyor' || rovansIsteyen.length ? '<button class="btn btn-yellow" id="dlRovans">🔁 Rövanş ver (yeni düello)</button>' : ''}</div>
      <div class="tk-danger"><button class="link-btn danger" id="dlSil">Düelloyu sil</button></div>`;
  }

  const danger = () => `<div class="tk-danger"><button class="link-btn danger" id="delClass">Sınıfı sil</button></div>`;

  function gameTable(cls, by) {
    const n = members.length;
    const rows = gameList(cls).map(g => {
      const c = { bitirdi: 0, acti: 0, yok: 0 };
      let yl = 0;
      members.forEach(m => { const x = cell(by, m.student_id, g.id); c[x.status]++; yl += yanlisSay(x); });
      return { ...g, c, yl };
    }).sort((a, b) => (b.c.bitirdi + b.c.acti) - (a.c.bitirdi + a.c.acti) || a.title.localeCompare(b.title, 'tr'));
    return `<p class="tk-note">Bir oyuna dokun: kimin oynadığını, kimin oynamadığını ve hangi soruda yanlış yaptığını gör.</p>
      <div class="tk-list">${rows.map(g => `
        <button class="tk-row" data-game="${esc(g.id)}">
          <span class="tk-ic" aria-hidden="true">${g.icon}</span>
          <span class="tk-main"><b>${esc(g.title)}</b>
            <span class="tk-bar" aria-hidden="true"><i class="ok" style="width:${g.c.bitirdi / n * 100}%"></i><i class="mid" style="width:${g.c.acti / n * 100}%"></i></span>
            <small><span class="tk-s ok">✓ ${g.c.bitirdi} bitirdi</span><span class="tk-s mid">◐ ${g.c.acti} açtı</span><span class="tk-s no">✗ ${g.c.yok} oynamadı</span>${g.yl ? `<span class="tk-s yl">❌ ${g.yl} yanlış cevap</span>` : ''}</small>
          </span>
          <span class="tk-go" aria-hidden="true">›</span>
        </button>`).join('')}</div>`;
  }

  function gameDetail(cls, by) {
    const g = gameList(cls).find(x => x.id === detail) || { title: detail, icon: '📝' };
    const order = { bitirdi: 0, acti: 1, yok: 2 };
    const rows = members.map(m => ({ m, s: cell(by, m.student_id, detail) }))
      .sort((a, b) => order[a.s.status] - order[b.s.status] || a.m.student_name.localeCompare(b.m.student_name, 'tr'));
    // Aynı soruda birden çok öğrenci yanıldıysa sınıfça zorlanılan soru olarak öne çıkar
    const ortak = {};
    rows.forEach(({ m, s }) => (s.yanlis || []).forEach(y => { (ortak[y.s] || (ortak[y.s] = { s: y.s, d: y.d, kim: [] })).kim.push(m.student_name); }));
    const zor = Object.values(ortak).filter(x => x.kim.length > 1).sort((a, b) => b.kim.length - a.kim.length).slice(0, 5);
    const zorHtml = zor.length ? `<div class="tk-zor"><h4>🔎 Sınıfın en çok zorlandığı sorular</h4><ol>${zor.map(x => `
        <li><span class="tk-yl-s">${esc(x.s)}</span><span class="tk-yl-c"><em class="no">${x.kim.length} öğrenci yanıldı</em>${x.d ? `<em class="ok">✓ ${esc(x.d)}</em>` : ''}<em>${x.kim.map(esc).join(', ')}</em></span></li>`).join('')}</ol></div>` : '';
    return `<button class="link-btn" id="back">‹ Tüm oyunlar</button>
      <h3 class="tk-h3">${g.icon} ${esc(g.title)}</h3>${zorHtml}
      <div class="tk-list">${rows.map(({ m, s }) => `
        <div class="tk-row static">
          <span class="tk-badge ${STATUS[s.status].cls}" aria-hidden="true">${STATUS[s.status].ic}</span>
          <span class="tk-main"><b>${esc(m.student_name)}</b>
            <small>${STATUS[s.status].txt}${s.times > 1 ? ` · ${s.times} kez` : ''}${s.last ? ` · ${fmtDate(s.last)}` : ''}</small>${yanlisListe(s)}</span>
          ${s.best ? `<span class="tk-score">${scoreTxt(s)}</span>` : ''}
        </div>`).join('')}</div>`;
  }

  function studentTable(cls, by) {
    const games = gameList(cls);
    const rows = members.map(m => {
      const mine = plays.filter(p => p.user_id === m.student_id);
      const done = games.filter(g => cell(by, m.student_id, g.id).status === 'bitirdi').length;
      const yl = games.reduce((t, g) => t + yanlisSay(cell(by, m.student_id, g.id)), 0);
      const acik = (odevler || []).filter(o => (!o.ogrenci_id || o.ogrenci_id === m.student_id) && !odevIlerleme(o, mine).tamam).length;
      return { m, done, yl, acik, seri: seriBul(m.student_id), last: mine.length ? mine[0].created_at : null };
    }).sort((a, b) => a.m.student_name.localeCompare(b.m.student_name, 'tr'));
    return `<p class="tk-note">Bir öğrenciye dokun: hangi oyunları oynadığını, puanlarını ve yanlış yaptığı soruları gör.</p>
      <div class="tk-list">${rows.map(r => `
        <button class="tk-row" data-student="${r.m.student_id}">
          ${avatarKisi(r.m.student_name, avatarlar[r.m.student_id])}
          <span class="tk-main"><b>${esc(r.m.student_name)}</b>
            <small>${r.done ? `✓ ${r.done} oyun bitirdi` : 'Henüz oyun bitirmedi'} · ${r.last ? `son: ${fmtDate(r.last)}` : 'hiç oynamadı'}${r.seri ? ` · <span class="tk-s seri">🔥 ${r.seri} gün seri</span>` : ''}${r.acik ? ` · <span class="tk-s mid">📚 ${r.acik} ödev bekliyor</span>` : ''}${r.yl ? ` · <span class="tk-s yl">❌ ${r.yl} yanlış cevap</span>` : ''}</small></span>
          <span class="tk-go" aria-hidden="true">›</span>
        </button>`).join('')}</div>`;
  }

  function studentDetail(cls, by) {
    const m = members.find(x => x.student_id === detail);
    if (!m) { detail = null; return studentTable(cls, by); }
    const order = { bitirdi: 0, acti: 1, yok: 2 };
    const rows = gameList(cls).map(g => ({ g, s: cell(by, m.student_id, g.id) }))
      .sort((a, b) => order[a.s.status] - order[b.s.status] || (b.s.last || '').localeCompare(a.s.last || ''));
    return `<button class="link-btn" id="back">‹ Tüm öğrenciler</button>
      <h3 class="tk-h3">${esc(m.student_name)}</h3>
      <p class="tk-note">Sınıfa katılma: ${fmtDate(m.joined_at)}. Bu tarihten önceki oyunları görünmez.</p>
      ${(() => {
        const mine = ogrPlays(m.student_id), seri = seriBul(m.student_id), son = mine.length ? mine[0].created_at : null;
        const od = (odevler || []).filter(o => !o.ogrenci_id || o.ogrenci_id === m.student_id);
        return `<div class="tk-ogr-ozet"><span>🔥 <b>${seri}</b> gün seri</span><span>🕒 Son oynama: <b>${son ? fmtDate(son) : '—'}</b></span></div>
          ${od.length ? `<div class="tk-list tk-ogr-odev">${od.map(o => { const d = odevIlerleme(o, mine), du = odevDurumu(d); return `<button class="tk-row" data-odevgit="${o.id}"><span class="tk-badge ${ODURUM[du].cls}" aria-hidden="true">${ODURUM[du].ic}</span><span class="tk-main"><b>📚 ${esc(o.baslik)}</b><small>${ODURUM[du].txt} · ${d.biten}/${d.toplam} oyun · 📅 ${tarihKisa(o.son_tarih)}${d.gec ? ` · <span class="tk-s no">⏰ ${d.tamam ? 'geç teslim' : 'gecikti'}</span>` : ''}</small></span><span class="tk-go" aria-hidden="true">›</span></button>`; }).join('')}</div>` : ''}`;
      })()}
      <div class="tk-list">${rows.map(({ g, s }) => `
        <div class="tk-row static">
          <span class="tk-badge ${STATUS[s.status].cls}" aria-hidden="true">${STATUS[s.status].ic}</span>
          <span class="tk-main"><b>${g.icon} ${esc(g.title)}</b>
            <small>${STATUS[s.status].txt}${s.times > 1 ? ` · ${s.times} kez` : ''}${s.last ? ` · ${fmtDate(s.last)}` : ''}</small>${yanlisListe(s)}</span>
          ${s.best ? `<span class="tk-score">${scoreTxt(s)}</span>` : ''}
        </div>`).join('')}</div>
      <div class="tk-danger"><button class="link-btn danger" id="kick">Öğrenciyi sınıftan çıkar</button></div>`;
  }

  const showDetail = () => { const h = app.querySelector('#back'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  function bind(cls) {
    const $ = s => app.querySelector(s);
    app.querySelectorAll('[data-cls]').forEach(b => b.addEventListener('click', () => { creating = false; select(b.dataset.cls); }));
    $('#newChip').addEventListener('click', () => { creating = true; render(); $('#newName').focus(); });
    const form = $('#newForm');
    if (form) {
      if ($('#newCancel')) $('#newCancel').addEventListener('click', () => { creating = false; render(); });
      form.addEventListener('submit', async e => {
        e.preventDefault();
        const name = $('#newName').value.trim(), grade = Number($('#newGrade').value) || null;
        if (!name) return;
        const btn = form.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Oluşturuluyor…';
        try {
          const c = await Classes.create(name, grade);
          classes.push(c); creating = false; view = 'oyun';
          toast(`<b>${esc(c.name)}</b> oluşturuldu. Kodun: <b>${c.code}</b>`, 5000);
          select(c.id);
        } catch { toast('Sınıf oluşturulamadı. İnternet bağlantını kontrol et.'); btn.disabled = false; btn.textContent = 'Oluştur'; }
      });
    }
    if (!cls) return;
    const copy = $('#copyCode');
    if (copy) copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(cls.code); toast(`Kod kopyalandı: <b>${cls.code}</b>`); }
      catch { toast(`Sınıf kodu: <b>${cls.code}</b>`, 6000); }
    });
    app.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => { view = b.dataset.view; detail = null; render(); }));
    app.querySelectorAll('[data-game]').forEach(b => b.addEventListener('click', () => { detail = b.dataset.game; render(); showDetail(); }));
    app.querySelectorAll('[data-student]').forEach(b => b.addEventListener('click', () => { detail = b.dataset.student; render(); showDetail(); }));
    if ($('#back')) $('#back').addEventListener('click', () => { detail = null; render(); });
    // Ödevler
    app.querySelectorAll('[data-odev]').forEach(b => b.addEventListener('click', () => { detail = b.dataset.odev; render(); showDetail(); }));
    app.querySelectorAll('[data-odevgit]').forEach(b => b.addEventListener('click', () => { view = 'odev'; detail = b.dataset.odevgit; render(); showDetail(); }));
    if ($('#odevYeni')) $('#odevYeni').addEventListener('click', () => { odevFormu = true; render(); $('#odevAra').focus(); });
    const of = $('#odevForm');
    if (of) {
      const say = () => {
        const n = of.querySelectorAll('input[name=oy]:checked').length;
        $('#odevSay').textContent = n ? `${n} oyun seçildi${n > 10 ? ' · en fazla 10 seçebilirsin' : ''}` : 'Henüz oyun seçmedin.';
        $('#odevSay').classList.toggle('hata', n > 10);
      };
      of.addEventListener('change', say);
      $('#odevAra').addEventListener('input', e => {
        const q = e.target.value.trim().toLocaleLowerCase('tr');
        of.querySelectorAll('#odevOyunlar label').forEach(l => { l.hidden = q && !l.dataset.ad.includes(q) && !l.querySelector('input').checked; });
      });
      $('#odevVazgec').addEventListener('click', () => { odevFormu = false; render(); });
      of.addEventListener('submit', async e => {
        e.preventDefault();
        const hata = t => { $('#odevHata').textContent = t; $('#odevHata').hidden = false; };
        const oyunlar = [...of.querySelectorAll('input[name=oy]:checked')].map(x => x.value);
        if (!oyunlar.length) return hata('En az bir oyun seç.');
        if (oyunlar.length > 10) return hata('Bir ödevde en fazla 10 oyun olabilir.');
        const son = $('#odevTarih').value;
        if (!son || son < bugun()) return hata('Son tarih bugün ya da sonrası olmalı.');
        const row = {
          class_id: cls.id, oyunlar, son_tarih: son,
          baslik: ($('#odevBaslik').value.trim() || oyunBilgi(oyunlar[0]).title + (oyunlar.length > 1 ? ` + ${oyunlar.length - 1} oyun` : '')).slice(0, 80),
          aciklama: $('#odevNot').value.trim().slice(0, 300),
          min_yildiz: Number($('#odevOlcut').value) || 0,
          ogrenci_id: $('#odevKime').value || null,
        };
        const btn = of.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Veriliyor…';
        try {
          const o = await Odev.create(row);
          odevler.unshift(o); odevFormu = false; render();
          toast(`📚 <b>${esc(o.baslik)}</b> ödevi verildi. Öğrenciler “Ödevlerim” sayfasında görecek.`, 4500);
        } catch { hata('Ödev verilemedi. İnternet bağlantını kontrol et.'); btn.disabled = false; btn.textContent = '📚 Ödevi Ver'; }
      });
    }
    // Düellolar
    app.querySelectorAll('[data-duello]').forEach(b => b.addEventListener('click', () => { detail = b.dataset.duello; render(); showDetail(); }));
    if ($('#duelloYeni')) $('#duelloYeni').addEventListener('click', () => { duelloFormu = true; render(); $('#dlA').focus(); });
    const df = $('#duelloForm');
    if (df) {
      $('#dlAra').addEventListener('input', e => {
        const q = e.target.value.trim().toLocaleLowerCase('tr');
        df.querySelectorAll('#dlOyunlar label').forEach(l => { l.hidden = q && !l.dataset.ad.includes(q) && !l.querySelector('input').checked; });
      });
      $('#dlVazgec').addEventListener('click', () => { duelloFormu = false; render(); });
      df.addEventListener('submit', async e => {
        e.preventDefault();
        const hata = t => { $('#dlHata').textContent = t; $('#dlHata').hidden = false; };
        const a = $('#dlA').value, bb = $('#dlB').value, oy = (df.querySelector('input[name=dloy]:checked') || {}).value, son = $('#dlTarih').value;
        if (!a || !bb) return hata('İki öğrenciyi de seç.');
        if (a === bb) return hata('İki farklı öğrenci seçmelisin.');
        if (!oy) return hata('Bir oyun seç.');
        if (!son || son < bugun()) return hata('Son tarih bugün ya da sonrası olmalı.');
        const ad = id => members.find(m => m.student_id === id).student_name;
        const btn = df.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Kuruluyor…';
        try {
          const d = await Duello.create({ class_id: cls.id, oyun: oy, oyun_adi: oyunBilgi(oy).title.slice(0, 120), ogrenci_a: a, ogrenci_b: bb, ad_a: ad(a), ad_b: ad(bb), son_tarih: son });
          duellolar.unshift(d); duelloFormu = false; render();
          toast(`⚔️ <b>${esc(d.ad_a)} – ${esc(d.ad_b)}</b> düellosu kuruldu. Öğrenciler “Ödevlerim” sayfasında görecek.`, 4500);
        } catch { hata('Düello kurulamadı. İnternet bağlantını kontrol et.'); btn.disabled = false; btn.textContent = '⚔️ Düelloyu Başlat'; }
      });
    }
    const dAktif = () => (duellolar || []).find(x => x.id === detail);
    app.querySelectorAll('[data-onay]').forEach(b => b.addEventListener('click', async () => {
      const d = dAktif(); if (!d) return; b.disabled = true;
      try { await Duello.onayla(d.id, b.dataset.onay); (d.duello_skorlari.find(s => s.ogrenci_id === b.dataset.onay) || {}).onay = true; render(); toast('✓ Skor onaylandı.'); }
      catch { b.disabled = false; toast('Onaylanamadı. İnternet bağlantını kontrol et.'); }
    }));
    app.querySelectorAll('[data-red]').forEach(b => b.addEventListener('click', async () => {
      const d = dAktif(); if (!d || !confirm('Bu skor reddedilsin mi? Öğrenci skorunu yeniden girebilir ya da oyunu oynayabilir.')) return;
      try { await Duello.reddet(d.id, b.dataset.red); d.duello_skorlari = d.duello_skorlari.filter(s => s.ogrenci_id !== b.dataset.red); render(); toast('Skor reddedildi.'); }
      catch { toast('İşlem yapılamadı. İnternet bağlantını kontrol et.'); }
    }));
    if ($('#dlRovans')) $('#dlRovans').addEventListener('click', async () => {
      const d = dAktif(); if (!d) return;
      const btn = $('#dlRovans'); btn.disabled = true;
      try {
        const y = await Duello.create({ class_id: d.class_id, oyun: d.oyun, oyun_adi: d.oyun_adi, ogrenci_a: d.ogrenci_a, ogrenci_b: d.ogrenci_b, ad_a: d.ad_a, ad_b: d.ad_b, son_tarih: gunSonra(3) });
        duellolar.unshift(y); detail = y.id; render(); toast('🔁 Rövanş düellosu kuruldu (3 gün süre).', 4000);
      } catch { btn.disabled = false; toast('Rövanş kurulamadı. Öğrenciler hâlâ sınıfta mı? İnternet bağlantını kontrol et.'); }
    });
    if ($('#dlSil')) $('#dlSil').addEventListener('click', async () => {
      const d = dAktif();
      if (!d || !confirm(`${d.ad_a} – ${d.ad_b} düellosu silinsin mi? Skorları da silinir.`)) return;
      try { await Duello.remove(d.id); duellolar = duellolar.filter(x => x.id !== d.id); detail = null; render(); toast('Düello silindi.'); }
      catch { toast('Düello silinemedi. İnternet bağlantını kontrol et.'); }
    });
    if ($('#odevSil')) $('#odevSil').addEventListener('click', async () => {
      const o = odevler.find(x => x.id === detail);
      if (!o || !confirm(`"${o.baslik}" ödevi silinsin mi? Öğrencilerin listesinden de kalkar. (Oyun kayıtları silinmez.)`)) return;
      try { await Odev.remove(o.id); odevler = odevler.filter(x => x.id !== o.id); detail = null; render(); toast('Ödev silindi.'); }
      catch { toast('Ödev silinemedi. İnternet bağlantını kontrol et.'); }
    });
    if ($('#kick')) $('#kick').addEventListener('click', async () => {
      const m = members.find(x => x.student_id === detail);
      if (!confirm(`${m.student_name} sınıftan çıkarılsın mı? Oyun kayıtlarını artık göremezsin.`)) return;
      try { await Classes.kick(cls.id, m.student_id); toast('Öğrenci sınıftan çıkarıldı.'); select(cls.id); } catch { toast('İşlem yapılamadı. İnternet bağlantını kontrol et.'); }
    });
    if ($('#delClass')) $('#delClass').addEventListener('click', async () => {
      if (!confirm(`"${cls.name}" sınıfı silinsin mi? Öğrenciler sınıftan çıkar ve kod artık çalışmaz. Bu işlem geri alınamaz.`)) return;
      try { await Classes.remove(cls.id); classes = classes.filter(c => c.id !== cls.id); toast('Sınıf silindi.'); if (!classes.length) creating = true; select(classes[0] && classes[0].id); }
      catch { toast('Sınıf silinemedi. İnternet bağlantını kontrol et.'); }
    });
  }

  Auth.refresh().then(start).catch(start);
})();
