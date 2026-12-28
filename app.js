/* ================= Hipotenüs ortak betik ================= */

// Ders Modu içinde açılan etkinlik: üst çubuk ve başlık gizlenir (games.css: .gomulu)
if (window.self !== window.top && /[?&]gomulu=1\b/.test(location.search)) document.documentElement.classList.add('gomulu');

// ---- ⚔️ Düello: iki öğrenciye aynı sorular gelsin diye oyun sayfası ?duello=…&tohum=… ile açılınca
// Math.random tohumlu (mulberry32) olur. Süs efektleri (konfeti) gerçek rastgeleyi kullanır.
(function () {
  try {
    const p = new URLSearchParams(location.search), t = Number(p.get('tohum'));
    if (!p.get('duello') || !Number.isFinite(t)) return;
    window.gercekRastgele = Math.random;
    let a = t >>> 0;
    Math.random = function () { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  } catch (e) {}
})();

// ---- Ünite / tema listeleri (tek kaynak: menü, sınıf kartları ve editör buradan oluşur) ----
// 5, 6 ve 7. sınıflar: Türkiye Yüzyılı Maarif Modeli temaları, MEB'in resmi sırasıyla (tymm.meb.gov.tr, 2026-2027)
// 8. sınıf: 2018 öğretim programı üniteleri
const UNITS = {
  // 5, 6 ve 7. sınıf: MEB 2026-2027 ders kitaplarındaki tema sırası (tymm.meb.gov.tr ders kitapları)
  5: ['Geometrik Şekiller','Sayılar ve Nicelikler (1)','Geometrik Nicelikler','Sayılar ve Nicelikler (2)',
      'İstatistiksel Araştırma Süreci','İşlemlerle Cebirsel Düşünme','Veriden Olasılığa'],
  6: ['Sayılar ve Nicelikler (1)','Veriden Olasılığa','Sayılar ve Nicelikler (2)','İstatistiksel Araştırma Süreci',
      'Geometrik Şekiller','İşlemlerle Cebirsel Düşünme ve Değişimler','Geometrik Nicelikler'],
  7: ['Sayılar ve Nicelikler (1)','Geometrik Nicelikler (1)','İstatistiksel Araştırma Süreci','Dönüşüm',
      'Geometrik Şekiller','Sayılar ve Nicelikler (2)','Veriden Olasılığa','İşlemlerle Cebirsel Düşünme ve Değişimler',
      'Geometrik Nicelikler (2)'],
  8: ['Çarpanlar ve Katlar','Üslü İfadeler','Kareköklü İfadeler','Veri Analizi','Basit Olayların Olasılığı',
      'Cebirsel İfadeler ve Özdeşlikler','Doğrusal Denklemler','Eşitsizlikler','Üçgenler','Eşlik ve Benzerlik',
      'Dönüşüm Geometrisi','Geometrik Cisimler'],
};
// Resmi tema numaraları: Maarif Modeli'nde bazı temalar iki bölüm hâlinde aynı numarayı taşır
const UNIT_NO = {
  5: ['1', '2', '3', '4', '5', '6', '7'],
  6: ['1', '2', '3', '4', '5', '6', '7'],
  7: ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
};
const UNIT_WORD = g => (UNIT_NO[g] ? 'tema' : 'ünite');
const UNIT_TITLE = g => (UNIT_NO[g] ? 'Temaları' : 'Üniteleri');
const unitCount = g => (UNIT_NO[g] ? new Set(UNIT_NO[g]).size : UNITS[g].length);
const GRADE_TEXT = {
  5: 'Geometrik şekiller, doğal sayılar, kesirler, istatistik ve olasılık',
  6: 'Sayılar, cebirsel düşünme ve değişimler, geometri',
  7: 'Sayılar, cebir, dönüşüm ve geometrik nicelikler',
  8: 'Üslü, kareköklü ifadeler ve LGS hazırlığı',
};

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Ders kitabındaki alt başlıklar (yalnızca gösterim; kayıtlı etkinlikler kısa adı kullanır)
const UNIT_SUB = { 5: { 'Sayılar ve Nicelikler (1)': 'Doğal Sayılar ve İşlemler', 'Sayılar ve Nicelikler (2)': 'Kesirler' } };
const unitLabel = (g, u) => (UNIT_SUB[g] && UNIT_SUB[g][u] ? `${u}: ${UNIT_SUB[g][u]}` : u);
const unitListHTML = g => `<ol class="unit-list">${UNITS[g].map((u, i) =>
  `<li><a href="sinif.html?s=${g}&amp;tema=${encodeURIComponent(u)}"${UNIT_NO[g] ? ` data-no="${UNIT_NO[g][i]}"` : ''} title="${esc(u)}: oyunlar ve kâğıtlar">${esc(unitLabel(g, u))}</a></li>`).join('')}</ol>`;

// ---- Güvenli depolama (gizli pencerede hata vermesin) ----
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};

// ---- Üyelik: Supabase (her cihazda çalışan gerçek hesaplar) ----
const CFG = window.HIP_CONFIG || {};
const sb = (window.supabase && CFG.supabaseUrl && CFG.supabaseKey)
  ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null;

// Supabase'in İngilizce hata mesajlarını Türkçeye çevir
function trError(err) {
  const m = (err && (err.message || err.error_description || String(err))) || '';
  if (/invalid login credentials/i.test(m)) return 'E-posta ya da şifre hatalı.';
  if (/email not confirmed/i.test(m)) return 'Önce e-postana gelen onay bağlantısına tıklaman gerekiyor.';
  if (/already registered|already been registered|user already exists/i.test(m)) return 'Bu e-posta ile zaten bir hesap var. Giriş yapmayı dene.';
  if (/password should be at least|weak password/i.test(m)) return 'Şifren en az 6 karakter olmalı.';
  if (/rate limit|too many|security purposes/i.test(m)) return 'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar dene.';
  if (/invalid.*email|unable to validate email/i.test(m)) return 'Geçerli bir e-posta adresi yaz.';
  if (/failed to fetch|network/i.test(m)) return 'İnternet bağlantısı yok gibi görünüyor. Bağlantını kontrol edip tekrar dene.';
  if (/same.*password|different from the old/i.test(m)) return 'Yeni şifren eskisinden farklı olmalı.';
  return 'Bir sorun oluştu, lütfen tekrar dene.';
}

// Uygulama (iOS/Android) içinde adres "capacitor://localhost" olur; e-posta bağlantıları her zaman gerçek siteye gitmeli
const SITE_URL = /^https?:$/.test(location.protocol) && !/localhost|127\.0\.0\.1/.test(location.hostname)
  ? location.origin : (CFG.siteUrl || location.origin);
const IS_APP = !/^https?:$/.test(location.protocol) || !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
// App Store rozeti yalnızca web sitesinde görünsün (uygulamanın içinde gizli)
if (IS_APP) document.documentElement.classList.add('uygulamada');
// Uygulama bu cihazda ilk kez açıldıysa isimsiz tek bir kayıt (rastgele kimlik + platform): öğretmene günlük "yeni cihaz" özeti için.
// Ad, e-posta ya da cihaz kimliği gönderilmez; site (tarayıcı) ziyaretleri sayılmaz.
(function ilkAcilis() {
  const C = window.Capacitor;
  if (!sb || !C || !C.isNativePlatform || !C.isNativePlatform()) return;
  try {
    if (localStorage.getItem('hp-ilk-acilis')) return;
    const platform = C.getPlatform && C.getPlatform();
    if (platform !== 'ios' && platform !== 'android') return;
    const id = crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
    sb.from('cihazlar').insert({ id, platform, surum: '1.2' }).then(({ error }) => {
      if (!error || error.code === '23505') { try { localStorage.setItem('hp-ilk-acilis', id); } catch (e) {} }
    });
  } catch (e) {}
})();
// Uygulamada yazdırma/indirme desteklenmez: bu düğmeler gizlenir, PDF'ler sitenin canlı adresinden Safari'de açılır (oradan yazdırılıp paylaşılabilir)
if (IS_APP) {
  document.documentElement.classList.add('is-app');
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || !/\.pdf($|[?#])/i.test(a.getAttribute('href'))) return;
    e.preventDefault();
    location.href = new URL(a.getAttribute('href'), (CFG.siteUrl || 'https://hipotenusmatematik.com') + '/').href;
  }, true);
}

const toProfile = user => user ? {
  id: user.id,
  email: user.email,
  name: (user.user_metadata && user.user_metadata.name) || user.email.split('@')[0],
  role: (user.user_metadata && user.user_metadata.role) || 'ogrenci',
  grade: (user.user_metadata && user.user_metadata.grade) || null,
  avatar: (user.user_metadata && user.user_metadata.avatar) || null,
} : null;

// ---- 🎨 Avatar: fotoğraf yerine çocuğun kendi yaptığı çizgi karakter (kişisel veri yok) ----
const AVATAR = {
  arka: ['#C9B8F0', '#9EE6C9', '#FFE07A', '#FFC9D6', '#A7D8F5', '#F6F3FA', '#F5C542'],
  ten: ['#FCE3CF', '#F2C29B', '#E0A97C', '#C68A5E', '#8D5A3B'],
  sacRenk: ['#2B1B12', '#5A3A22', '#A0612E', '#E8C170', '#D2562B', '#6E58BD'],
  kiyafet: ['#6E58BD', '#2E9E78', '#E85A71', '#FFC928', '#3D8FD1', '#333344'],
  sac: ['kisa', 'uzun', 'kahkulsuz', 'kisakahkulsuz', 'kut', 'kivircik', 'topuz', 'atkuyrugu', 'diken', 'kel'],
  goz: ['mutlu', 'normal', 'buyuk', 'kirpma'],
  agiz: ['gulumse', 'kahkaha', 'dil', 'sasirma'],
  aks: ['yok', 'gozluk', 'sapka', 'toka', 'kedi', 'kulaklik', 'tac', 'kask', 'anten'],
  // Kazanılınca açılan parçalar: { yildiz: toplam yıldız, seri: en uzun gün serisi }
  kilit: { 'aks:toka': { yildiz: 10 }, 'aks:kedi': { seri: 3 }, 'aks:kulaklik': { yildiz: 30 }, 'aks:tac': { seri: 7 }, 'aks:kask': { yildiz: 60 }, 'arka:6': { seri: 14 }, 'aks:anten': { gunluk: 1 } },
  // gunluk: günlük yıldız hedefinin 5. seviyesine ulaşılan gün sayısı
  varsayilan: { arka: 0, ten: 1, sac: 'kisa', sacRenk: 0, goz: 'mutlu', agiz: 'gulumse', kiyafet: 0, aks: 'yok' },
};
let avatarNo = 0;
function avatarSvg(a) {
  a = Object.assign({}, AVATAR.varsayilan, a || {});
  const id = 'av' + (++avatarNo), ten = AVATAR.ten[a.ten] || AVATAR.ten[1], sr = AVATAR.sacRenk[a.sacRenk] || AVATAR.sacRenk[0];
  const arka = AVATAR.arka[a.arka] || AVATAR.arka[0], kiy = AVATAR.kiyafet[a.kiyafet] || AVATAR.kiyafet[0];
  const sacArka = { uzun: `<path d="M24,46 Q22,17 50,17 Q78,17 76,46 L79,84 Q50,90 21,84Z" fill="${sr}"/>`, kahkulsuz: `<path d="M24,46 Q22,17 50,17 Q78,17 76,46 L79,86 Q50,92 21,86Z" fill="${sr}"/>`, kisakahkulsuz: `<path d="M23,46 Q22,17 50,17 Q78,17 77,46 L77,63 Q76,67 71,67 L29,67 Q24,67 23,63Z" fill="${sr}"/>`, atkuyrugu: `<path d="M68,30 Q92,44 82,76 Q74,60 70,46Z" fill="${sr}"/>`, topuz: `<circle cx="50" cy="15" r="9" fill="${sr}"/>`, kut: `<path d="M22,46 Q21,15 50,15 Q79,15 78,46 L78,67 Q78,70 75,70 L25,70 Q22,70 22,67Z" fill="${sr}"/>` }[a.sac] || '';
  const sacOn = {
    kisa: `<path d="M27,45 Q25,19 50,18 Q75,19 73,45 Q67,30 50,30 Q33,30 27,45Z" fill="${sr}"/>`,
    uzun: `<path d="M27,44 Q29,21 50,21 Q71,21 73,44 Q61,31 50,32 Q39,31 27,44Z" fill="${sr}"/>`,
    // Kahkülsüz uzun: ortadan ayrılmış, alın açık, yanlardan omuza dökülür
    kahkulsuz: `<path d="M50,21.5 Q29,20 24,40 L23.5,68 Q27,72 32.5,69 L34,45 Q35,33 50,30.5Z" fill="${sr}"/><path d="M50,21.5 Q71,20 76,40 L76.5,68 Q73,72 67.5,69 L66,45 Q65,33 50,30.5Z" fill="${sr}"/>`,
    // Kahkülsüz kısa: ortadan ayrık, çene hizasında biten
    kisakahkulsuz: `<path d="M50,21.5 Q29,20 24,40 L23.5,62 Q25,67 30,66.5 L34,45 Q35,33 50,30.5Z" fill="${sr}"/><path d="M50,21.5 Q71,20 76,40 L76.5,62 Q75,67 70,66.5 L66,45 Q65,33 50,30.5Z" fill="${sr}"/>`,
    // Küt: düz kesilmiş perçem, kulakları örten yanlar, çene hizasında düz uç
    kut: `<path d="M27,40 Q26,18 50,18 Q74,18 73,40 Q73,41.5 71.5,41.5 L28.5,41.5 Q27,41.5 27,40Z" fill="${sr}"/><path d="M22,44 Q22,30 30,27 L32,67 Q32,70 29,70 L25,70 Q22,70 22,67Z" fill="${sr}"/><path d="M78,44 Q78,30 70,27 L68,67 Q68,70 71,70 L75,70 Q78,70 78,67Z" fill="${sr}"/>`,
    kivircik: [[30, 34, 9], [38, 25, 9], [50, 22, 10], [62, 25, 9], [70, 34, 9], [27, 44, 6], [73, 44, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${sr}"/>`).join(''),
    topuz: `<path d="M27,45 Q25,20 50,20 Q75,20 73,45 Q67,31 50,31 Q33,31 27,45Z" fill="${sr}"/>`,
    atkuyrugu: `<path d="M27,45 Q25,19 50,18 Q75,19 73,45 Q67,30 50,30 Q33,30 27,45Z" fill="${sr}"/>`,
    diken: `<path d="M27,43 L29,24 L36,31 L41,16 L47,29 L53,15 L58,29 L64,17 L67,31 L73,24 L73,43 Q50,30 27,43Z" fill="${sr}"/>`,
    kel: '',
  }[a.sac] || '';
  // Gözler: hepsi küçük, yumuşak ve sevimli; yanaklarda hafif pembelik
  const yanak = `<ellipse cx="36" cy="54" rx="4" ry="2.4" fill="#F7A1AE" opacity=".55"/><ellipse cx="64" cy="54" rx="4" ry="2.4" fill="#F7A1AE" opacity=".55"/>`;
  const goz = yanak + ({
    mutlu: `<path d="M37.5,48 Q41,44 44.5,48 M55.5,48 Q59,44 62.5,48" stroke="#2D2440" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    normal: `<ellipse cx="41" cy="47.5" rx="2.4" ry="2.9" fill="#2D2440"/><ellipse cx="59" cy="47.5" rx="2.4" ry="2.9" fill="#2D2440"/><circle cx="41.8" cy="46.5" r=".9" fill="#fff"/><circle cx="59.8" cy="46.5" r=".9" fill="#fff"/>`,
    buyuk: `<ellipse cx="41" cy="47.5" rx="3" ry="3.6" fill="#2D2440"/><ellipse cx="59" cy="47.5" rx="3" ry="3.6" fill="#2D2440"/><circle cx="42" cy="46.2" r="1.2" fill="#fff"/><circle cx="60" cy="46.2" r="1.2" fill="#fff"/><circle cx="40.2" cy="48.8" r=".5" fill="#fff"/><circle cx="58.2" cy="48.8" r=".5" fill="#fff"/>`,
    kirpma: `<path d="M37.5,48 Q41,44 44.5,48" stroke="#2D2440" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M55.5,47 Q59,50 62.5,47" stroke="#2D2440" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  }[a.goz] || '');
  const agiz = {
    gulumse: `<path d="M42,57 Q50,64 58,57" stroke="#8A3B2E" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    kahkaha: `<path d="M40,56 Q50,70 60,56Z" fill="#8A3B2E"/><path d="M45,62 Q50,66 55,62 Q50,60 45,62Z" fill="#F08A9B"/>`,
    dil: `<path d="M42,57 Q50,63 58,57" stroke="#8A3B2E" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="52" cy="62" rx="3.4" ry="3" fill="#F08A9B"/>`,
    sasirma: `<ellipse cx="50" cy="60" rx="3.4" ry="4.2" fill="#8A3B2E"/>`,
  }[a.agiz] || '';
  const aks = {
    gozluk: `<g stroke="#2D2440" stroke-width="2" fill="rgba(255,255,255,.25)"><circle cx="41" cy="47" r="7"/><circle cx="59" cy="47" r="7"/></g><path d="M48,47 L52,47" stroke="#2D2440" stroke-width="2"/>`,
    sapka: `<path d="M26,37 Q27,15 50,15 Q73,15 74,37Z" fill="${kiy}"/><path d="M48,35 L88,37 Q82,42 48,39Z" fill="${kiy}" opacity=".85"/><circle cx="50" cy="16" r="2.5" fill="#fff"/>`,
    toka: `<path d="M68,22 l2.4,5 5.4,.6 -4,3.7 1.1,5.3 -4.9,-2.7 -4.9,2.7 1.1,-5.3 -4,-3.7 5.4,-.6z" fill="#FFD453" stroke="#E2A400" stroke-width="1"/>`,
    kedi: `<path d="M27,32 L30,12 L42,25Z M73,32 L70,12 L58,25Z" fill="${sr}"/><path d="M30,27 L31,17 L37,24Z M70,27 L69,17 L63,24Z" fill="#F7B7C6"/>`,
    kulaklik: `<path d="M24,48 Q24,13 50,13 Q76,13 76,48" stroke="#2D2440" stroke-width="5" fill="none"/><rect x="19" y="42" width="10" height="15" rx="4" fill="#E85A71"/><rect x="71" y="42" width="10" height="15" rx="4" fill="#E85A71"/>`,
    tac: `<path d="M32,25 L35,9 L43,19 L50,5 L57,19 L65,9 L68,25Z" fill="#FFD453" stroke="#E2A400" stroke-width="1.5"/><circle cx="50" cy="15" r="2.2" fill="#E85A71"/>`,
    // Yıldız anteni: bir günde 5. seviyeye ulaşınca açılır
    anten: `<path d="M27,40 Q26,19 50,19 Q74,19 73,40" stroke="#E85A71" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M37,22 Q31,17 33,12 M63,22 Q69,17 67,12" stroke="#2D2440" stroke-width="2" fill="none" stroke-linecap="round"/>${[[33, 12], [67, 12]].map(([x, y]) => `<path d="M${x},${y - 7} l2.1,4.4 4.8,.6 -3.5,3.3 .9,4.7 -4.3,-2.4 -4.3,2.4 .9,-4.7 -3.5,-3.3 4.8,-.6z" fill="#FFD453" stroke="#E2A400" stroke-width="1.2"/>`).join('')}`,
    kask: `<circle cx="50" cy="46" r="31" fill="rgba(190,225,255,.28)" stroke="#E6EEF7" stroke-width="5"/><path d="M33,28 Q40,22 47,22" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`,
  }[a.aks] || '';
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#${id})">
    <rect width="100" height="100" fill="${arka}"/>${sacArka}
    <path d="M12,102 Q14,76 50,73 Q86,76 88,102Z" fill="${kiy}"/><rect x="43" y="62" width="14" height="13" rx="4" fill="${ten}"/>
    <circle cx="28" cy="49" r="5" fill="${ten}"/><circle cx="72" cy="49" r="5" fill="${ten}"/>
    <ellipse cx="50" cy="47" rx="22" ry="24" fill="${ten}"/>${sacOn}${goz}${agiz}
    <circle cx="35" cy="55" r="3.6" fill="#F28B9B" opacity=".35"/><circle cx="65" cy="55" r="3.6" fill="#F28B9B" opacity=".35"/>${aks}</g></svg>`;
}
// Kullanıcının avatarı: hesapta yoksa bu cihazda kayıtlı olan
function avatarOf(u) {
  if (u && u.avatar) return u.avatar;
  try { return JSON.parse(localStorage.getItem('hp-avatar') || 'null'); } catch (e) { return null; }
}
// Avatar varsa çizgi karakter, yoksa baş harf
// Başkasından gelen avatar: yalnızca bilinen parçalar kalsın
function avatarTemiz(a) {
  if (!a || typeof a !== 'object') return null;
  const t = {}, V = AVATAR.varsayilan;
  for (const k of ['arka', 'ten', 'sacRenk', 'kiyafet']) t[k] = Number.isInteger(a[k]) && a[k] >= 0 && a[k] < AVATAR[k].length ? a[k] : V[k];
  for (const k of ['sac', 'goz', 'agiz', 'aks']) t[k] = AVATAR[k].includes(a[k]) ? a[k] : V[k];
  return t;
}
// Başka birinin avatarı (ad + paylaşılan avatar); yoksa baş harf
const avatarKisi = (ad, a, cls = 'avatar') => { a = avatarTemiz(a); return a ? `<span class="${cls} av-svg" title="${esc(ad || '')}">${avatarSvg(a)}</span>` : `<span class="${cls}" title="${esc(ad || '')}">${esc(((ad || '?').trim() || '?')[0].toLocaleUpperCase('tr'))}</span>`; };
// 🎨 Paylaşılan avatarlar (avatarlar.sql): sınıfındakiler birbirinin avatarını görür
const Avatarlar = {
  _c: {},
  async kaydet(a) {
    const u = Auth.current(); if (!u || !sb || !a) return;
    const { error } = await sb.from('avatarlar').upsert({ user_id: u.id, avatar: avatarTemiz(a), updated_at: new Date().toISOString() });
    if (error) throw error;
  },
  // Hesaptaki avatarı oturum başına bir kez paylaşılan tabloya yaz (eski avatarlar da görünür olsun)
  esitle() {
    const u = Auth.current(); if (!u || !u.avatar || !sb) return;
    const k = 'hp-av-esit-' + u.id;
    try { if (sessionStorage.getItem(k) === JSON.stringify(u.avatar)) return; } catch (e) {}
    this.kaydet(u.avatar).then(() => { try { sessionStorage.setItem(k, JSON.stringify(u.avatar)); } catch (e) {} }).catch(() => {});
  },
  async getir(ids) {
    ids = [...new Set(ids.filter(Boolean))];
    const eksik = ids.filter(id => !(id in this._c));
    if (eksik.length && sb) {
      try {
        const { data, error } = await sb.from('avatarlar').select('user_id,avatar').in('user_id', eksik);
        if (error) throw error;
        eksik.forEach(id => { this._c[id] = null; });
        (data || []).forEach(r => { this._c[r.user_id] = r.avatar; });
      } catch (e) { /* tablo yoksa baş harfler gösterilir */ }
    }
    return Object.fromEntries(ids.map(id => [id, this._c[id] || null]));
  },
  async sinifim(cid) { const { data, error } = await sb.rpc('sinifim', { p_class: cid }); if (error) throw error; return data || []; },
};

const avatarHtml = (u, cls = 'avatar') => { const a = avatarOf(u); return a ? `<span class="${cls} av-svg">${avatarSvg(a)}</span>` : `<span class="${cls}">${esc(((u && u.name) || '?')[0].toLocaleUpperCase('tr'))}</span>`; };

// Onaylı öğretmen mi? (Sunucu tarafı kurallar da aynı onaya bakar; bu yalnızca ekranı ayarlar)
const isTeacher = u => !!(u && u.role === 'ogretmen' && u.onay === 'onayli');

const Auth = {
  ready: !!sb,
  // Sayfa hızlı açılsın diye son bilinen profil cihazda tutulur; Supabase oturumu arkada doğrular
  current() { return store.get('hip_profile', null); },
  _save(user) {
    const p = toProfile(user), eski = store.get('hip_profile', null);
    // Onay durumu ayrı sorguyla gelir; aynı kullanıcıysa son bilineni koru
    if (p && eski && eski.id === p.id) { p.onay = eski.onay; p.yonetici = eski.yonetici; }
    p ? store.set('hip_profile', p) : store.del('hip_profile');
    return p;
  },
  // Öğretmen onayı ve yöneticilik veritabanından okunur (supabase/ogretmen-onay.sql)
  async _durum(p) {
    if (!p || !sb) return p;
    try {
      const [o, y] = await Promise.all([
        p.role === 'ogretmen' ? sb.from('ogretmenler').select('durum').eq('user_id', p.id).maybeSingle() : Promise.resolve({ data: null }),
        sb.rpc('is_admin'),
      ]);
      if (!o.error) p.onay = o.data ? o.data.durum : (p.role === 'ogretmen' ? 'bekliyor' : null);
      if (!y.error) p.yonetici = y.data === true;
      const simdi = store.get('hip_profile', null);
      if (simdi && simdi.id === p.id) store.set('hip_profile', p);
    } catch {}
    return p;
  },
  _need() { if (!sb) throw new Error('Üyelik sistemi henüz ayarlanmadı.'); },
  async refresh() {
    if (!sb) { store.del('hip_profile'); return null; }
    const { data } = await sb.auth.getSession();
    return this._durum(this._save(data.session ? data.session.user : null));
  },
  async register({ name, email, password, role, grade }) {
    this._need();
    const { data, error } = await sb.auth.signUp({
      email: email.trim().toLowerCase(), password,
      options: {
        data: { name: name.trim(), role, grade: role === 'ogrenci' ? Number(grade) : null },
        emailRedirectTo: SITE_URL + '/index.html',
      },
    });
    if (error) throw new Error(trError(error));
    // Supabase, kayıtlı bir e-postayı güvenlik için hata vermeden "kimliksiz" döndürür
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0)
      throw new Error('Bu e-posta ile zaten bir hesap var. Giriş yapmayı dene.');
    if (!data.session) return { needsConfirm: true };
    return { profile: await this._durum(this._save(data.user)) };
  },
  async login(email, password) {
    this._need();
    const { data, error } = await sb.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    if (error) throw new Error(trError(error));
    return this._durum(this._save(data.user));
  },
  async resetPassword(email) {
    this._need();
    const { error } = await sb.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: SITE_URL + '/sifre-yenile.html' });
    if (error) throw new Error(trError(error));
  },
  // Hesabı ve tüm bilgileri kalıcı olarak siler (Supabase'deki delete_my_account fonksiyonu)
  async deleteAccount() {
    this._need();
    const { error } = await sb.rpc('delete_my_account');
    if (error) throw new Error(/failed to fetch|network/i.test(error.message || '') ? trError(error) : 'Hesap silinemedi. Lütfen biraz sonra tekrar dene.');
    store.del('hip_profile');
    await sb.auth.signOut({ scope: 'local' }).catch(() => {});
  },
  async updatePassword(password) {
    this._need();
    const { data, error } = await sb.auth.updateUser({ password });
    if (error) throw new Error(trError(error));
    return this._save(data.user);
  },
  async logout() {
    try { await Bildirim.cikis(); } catch (e) {}
    store.del('hip_profile');
    if (sb) await sb.auth.signOut().catch(() => {});
  },
  onChange(fn) {
    if (!sb) return;
    sb.auth.onAuthStateChange((event, session) => {
      const p = this._save(session ? session.user : null); fn(event);
      if (p && event === 'SIGNED_IN') setTimeout(() => this._durum(p).then(() => fn('DURUM')), 0);
    });
  },
};

// ---- Sınıflar ve oyun kayıtları (öğretmenin öğrenci takibi; kurallar: supabase/siniflar.sql) ----
const Classes = {
  async _q(p) { Auth._need(); const { data, error } = await p; if (error) throw error; return data; },
  // Öğretmen
  mine() { return this._q(sb.from('classes').select('id,name,grade,code,created_at').eq('teacher_id', Auth.current().id).order('created_at')); },
  create(name, grade) { return this._q(sb.rpc('create_class', { p_name: name, p_grade: grade || null })); },
  remove(id) { return this._q(sb.from('classes').delete().eq('id', id)); },
  members(classId) { return this._q(sb.from('class_members').select('student_id,student_name,joined_at').eq('class_id', classId).order('student_name')); },
  kick(classId, studentId) { return this._q(sb.from('class_members').delete().eq('class_id', classId).eq('student_id', studentId)); },
  // Kurallar gereği yalnızca öğrencinin sınıfa katıldıktan sonraki kayıtları döner
  plays(userIds) {
    if (!userIds.length) return Promise.resolve([]);
    const q = cols => sb.from('plays').select(cols).in('user_id', userIds).order('created_at', { ascending: false }).limit(5000);
    const base = 'user_id,game,title,event,score,total,created_at';
    // "detay" (oyun-detay.sql) ya da "yildiz" (odevler.sql) sütunu henüz yoksa daha sade sorguya dön
    return this._q(q(base + ',detay,yildiz')).catch(() => this._q(q(base + ',detay'))).catch(() => this._q(q(base)));
  },
  // Öğrenci
  async join(code) {
    Auth._need();
    const { data, error } = await sb.rpc('join_class', { p_code: code });
    if (!error) return data;
    const m = error.message || '';
    if (/KOD_YOK/.test(m)) throw new Error('Bu kodla bir sınıf bulunamadı. Kodu öğretmenine sorup tekrar dene.');
    if (/KENDI_SINIFI/.test(m)) throw new Error('Bu senin kendi sınıfın.');
    throw new Error(trError(error));
  },
  joined() { return this._q(sb.from('class_members').select('class_id,joined_at,classes(name,grade)').eq('student_id', Auth.current().id)); },
  leave(classId) { return this._q(sb.from('class_members').delete().eq('class_id', classId).eq('student_id', Auth.current().id)); },
  // Oyun kaydı: hata olursa oyunu bölmeden sessizce geçer
  // detay: yanlış yapılan sorular [{s, v, d, n}] (öğretmen takibi için)
  // yildiz: bitişte kazanılan yıldız (0-3), ödev ölçütü için
  track(game, title, event, score, total, detay, yildiz) {
    if (!sb || !Auth.current()) return Promise.resolve();
    const row = { game: String(game).slice(0, 80), title: String(title || '').trim().slice(0, 120), event };
    if (event === 'bitirdi' && Number.isFinite(score) && Number.isFinite(total) && total > 0) Object.assign(row, { score: Math.max(0, Math.round(score)), total: Math.round(total) });
    if (Array.isArray(detay) && detay.length) row.detay = detay;
    if (event === 'bitirdi' && Number.isFinite(yildiz)) row.yildiz = Math.max(0, Math.min(3, Math.round(yildiz)));
    return sb.from('plays').insert(row).then(({ error }) => {
      // Yeni sütunlar (detay, yildiz) henüz yoksa kaydı onlarsız yine de yaz
      if (error && (row.detay || row.yildiz != null)) { delete row.detay; delete row.yildiz; return sb.from('plays').insert(row).then(() => {}, () => {}); }
    }, () => {});
  },
};

// ---- Ödevler (kurallar: supabase/odevler.sql). Tamamlanma, öğrencinin oyun kayıtlarından hesaplanır. ----
const Odev = {
  _q(p) { return Classes._q(p); },
  // Öğretmen
  ofClass(classId) { return this._q(sb.from('odevler').select('*').eq('class_id', classId).order('created_at', { ascending: false })); },
  create(row) { return this._q(sb.from('odevler').insert(row).select().single()); },
  remove(id) { return this._q(sb.from('odevler').delete().eq('id', id)); },
  // Öğrenci: kendisine ya da tüm sınıfına verilen ödevler ve kendi bitirdiği oyunlar
  mine() { return this._q(sb.from('odevler').select('*,classes(name)').order('son_tarih')); },
  myPlays(since) {
    const q = cols => sb.from('plays').select(cols).eq('user_id', Auth.current().id).eq('event', 'bitirdi').gte('created_at', since).order('created_at', { ascending: false }).limit(1000);
    return this._q(q('game,score,total,yildiz,created_at')).catch(() => this._q(q('game,score,total,created_at')));
  },
};

// ---- 🔔 Ödev bildirimleri: yalnızca uygulamada (1.3+), öğrenci hesabında ----
// İzin verilince cihaz anahtarı push_kaydet ile saklanır; yeni ödevde ve son günden bir gün önce sunucu (odev-bildirim) bildirim yollar.
const Bildirim = (() => {
  const C = window.Capacitor;
  const P = C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.PushNotifications;
  let dinliyor = false;
  const kaydet = t => { const u = Auth.current(); if (!sb || !u || u.role === 'ogretmen') return; sb.rpc('push_kaydet', { p_token: t, p_platform: C.getPlatform() }).then(() => {}, () => {}); };
  function dinle() {
    if (!P || dinliyor) return; dinliyor = true;
    P.addListener('registration', t => { if (t && t.value) { store.set('hp-push', t.value); kaydet(t.value); } });
    // Bildirime dokununca ilgili sayfayı aç (yalnızca sitenin kendi sayfaları)
    P.addListener('pushNotificationActionPerformed', a => {
      const d = (a && a.notification && a.notification.data) || {}, url = String(d.url || 'odevlerim.html');
      if (/^[a-z0-9-]+\.html$/.test(url) && !location.pathname.endsWith('/' + url)) location.href = url;
    });
  }
  dinle();
  return {
    var: !!P,
    async durum() { if (!P) return 'yok'; try { return (await P.checkPermissions()).receive; } catch (e) { return 'yok'; } },
    async izinIste() { if (!P) return 'yok'; const r = await P.requestPermissions(); if (r.receive === 'granted') await P.register(); return r.receive; },
    // Her açılışta: izin varsa anahtarı tazele (anahtar değişebilir, hesap değişmiş olabilir)
    async basla() { const u = Auth.current(); if (P && u && u.role !== 'ogretmen' && (await this.durum()) === 'granted') { try { await P.register(); } catch (e) {} } },
    async cikis() { const t = store.get('hp-push', null); if (P && t && sb && Auth.current()) { try { await sb.rpc('push_sil', { p_token: t }); } catch (e) {} } store.del('hp-push'); },
  };
})();
// Öğrenciye bir kez sorulan kart: "Yeni ödev gelince haber verelim mi?"
async function bildirimKarti() {
  const u = Auth.current();
  if (!Bildirim.var || !u || u.role === 'ogretmen' || store.get('hp-push-sorma', false)) return null;
  const d = await Bildirim.durum();
  if (d !== 'prompt' && d !== 'prompt-with-rationale') return null;
  const k = document.createElement('div');
  k.className = 'bildirim-kart';
  k.innerHTML = `<span class="bildirim-kart-ik" aria-hidden="true">🔔</span><span><b>Yeni ödev gelince haber verelim mi?</b><small>Öğretmenin ödev verince ve son günden bir gün önce telefonuna bildirim gelir.</small></span>
    <span class="bildirim-kart-btn"><button class="btn btn-yellow" type="button" data-ac>Bildirimleri aç</button><button class="btn-plain" type="button" data-kapat>Şimdi değil</button></span>`;
  k.querySelector('[data-ac]').addEventListener('click', async () => {
    store.set('hp-push-sorma', true);
    const r = await Bildirim.izinIste().catch(() => 'denied');
    k.remove();
    toast(r === 'granted' ? '🔔 Bildirimler açıldı. Yeni ödevde haber vereceğiz!' : 'Bildirimleri istediğin zaman telefonun Ayarlar bölümünden açabilirsin.');
  });
  k.querySelector('[data-kapat]').addEventListener('click', () => { store.set('hp-push-sorma', true); k.remove(); });
  return k;
}
// ---- ⚔️ Düellolar (kurallar: supabase/duellolar.sql) ----
const Duello = {
  _q(p) { return Classes._q(p); },
  // Öğretmen
  ofClass(classId) { return this._q(sb.from('duellolar').select('*,duello_skorlari(*)').eq('class_id', classId).order('created_at', { ascending: false })); },
  create(row) { return this._q(sb.from('duellolar').insert(row).select('*,duello_skorlari(*)').single()); },
  remove(id) { return this._q(sb.from('duellolar').delete().eq('id', id)); },
  onayla(id, uid) { return this._q(sb.from('duello_skorlari').update({ onay: true }).eq('duello_id', id).eq('ogrenci_id', uid)); },
  reddet(id, uid) { return this._q(sb.from('duello_skorlari').delete().eq('duello_id', id).eq('ogrenci_id', uid)); },
  // Öğrenci (rakibin skoru, kurallar gereği ancak kendi skoru varsa gelir)
  mine() { return this._q(sb.from('duellolar').select('*,classes(name),duello_skorlari(*)').order('son_tarih')); },
  get(id) { return this._q(sb.from('duellolar').select('*,duello_skorlari(*)').eq('id', id).maybeSingle()); },
  skorYaz(row) { return this._q(sb.from('duello_skorlari').insert(row)); },
  rovans(id) { return this._q(sb.rpc('duello_rovans', { p_id: id })); },
  // Öğrenciden öğrenciye davet (duello-davet.sql)
  davet(classId, rakipId, oyun, oyunAdi) { return this._q(sb.rpc('duello_davet', { p_class: classId, p_rakip: rakipId, p_oyun: oyun, p_oyun_adi: oyunAdi || '' })); },
  yanit(id, kabul) { return this._q(sb.rpc('duello_davet_yanit', { p_id: id, p_kabul: kabul })); },
  iptal(id) { return this._q(sb.rpc('duello_davet_iptal', { p_id: id })); },
};
// Bir düellonun durumu, bakan kişinin gözünden (uid: öğrenci ya da null = öğretmen)
function duelloDurum(d, uid) {
  const sk = d.duello_skorlari || [];
  const s = id => sk.find(x => x.ogrenci_id === id) || null;
  const A = { id: d.ogrenci_a, ad: d.ad_a, s: s(d.ogrenci_a) }, B = { id: d.ogrenci_b, ad: d.ad_b, s: s(d.ogrenci_b) };
  const gecerli = x => x.s && x.s.onay;
  const bitti = new Date(d.son_tarih + 'T23:59:59') < new Date();
  const ben0 = uid ? (uid === A.id ? A : B) : null, rakip0 = uid ? (uid === A.id ? B : A) : null;
  // Öğrenci daveti: kabul edilmeden düello başlamaz (davet | reddedildi | yanitsiz)
  if (d.durum === 'bekliyor' || d.durum === 'reddedildi') {
    const sonuc = d.durum === 'reddedildi' ? 'reddedildi' : bitti ? 'yanitsiz' : 'davet';
    return { A, B, ben: ben0, rakip: rakip0, kazanan: null, sonuc, bitti: sonuc !== 'davet', rovans: false, davet: true, gelen: sonuc === 'davet' && uid === d.ogrenci_b };
  }
  let kazanan = null, sonuc = 'bekliyor'; // bekliyor | bitti | berabere | oynanmadi
  const oran = x => (x.s.toplam ? x.s.skor / x.s.toplam : x.s.skor);
  if (gecerli(A) && gecerli(B)) {
    const fa = oran(A), fb = oran(B);
    if (fa !== fb) kazanan = fa > fb ? A : B;
    else if (A.s.sure_ms != null && B.s.sure_ms != null && A.s.sure_ms !== B.s.sure_ms) kazanan = A.s.sure_ms < B.s.sure_ms ? A : B;
    sonuc = kazanan ? 'bitti' : 'berabere';
  } else if (bitti) {
    if (gecerli(A) !== gecerli(B)) { kazanan = gecerli(A) ? A : B; sonuc = 'bitti'; }
    else sonuc = 'oynanmadi'; // ikisinin de geçerli skoru yok
  }
  const ben = uid ? (uid === A.id ? A : B) : null, rakip = uid ? (uid === A.id ? B : A) : null;
  return { A, B, ben, rakip, kazanan, sonuc, bitti, rovans: (d.rovans_istek || []).length > 0, davet: false, gelen: false };
}
const sureYaz = ms => (ms == null ? '' : ms < 60000 ? `${Math.round(ms / 1000)} sn` : `${Math.floor(ms / 60000)} dk ${Math.round(ms % 60000 / 1000)} sn`);
const skorYaz = s => (s ? `${s.skor}${s.toplam ? '/' + s.toplam : ''}` : '—');
const oyunHref = (g, d) => (g.startsWith('oyun:') ? `oyun.html?id=${encodeURIComponent(g.slice(5))}&` : `${g}.html?`) + (d ? `duello=${d.id}&tohum=${d.tohum}` : '');

// Yıldız kaydı olmayan eski kayıtlarda puandan tahmin
const oyunYildizi = p => (p.yildiz != null ? p.yildiz : p.total ? Math.min(3, Math.round(3 * p.score / p.total)) : 1);
// Bir öğrencinin bir ödevdeki ilerlemesi (plays: o öğrencinin kayıtları)
function odevIlerleme(o, plays) {
  const oyun = {};
  for (const g of o.oyunlar) oyun[g] = { bitti: false, acti: false, enIyi: null, at: null };
  for (const p of plays) {
    const s = oyun[p.game];
    if (!s || p.created_at < o.created_at) continue;
    if (p.event === 'acti') { s.acti = true; continue; }
    s.acti = true;
    const y = oyunYildizi(p);
    if (!s.enIyi || y > s.enIyi.yildiz || (y === s.enIyi.yildiz && p.total && p.score / p.total > (s.enIyi.score || 0) / (s.enIyi.total || 1))) s.enIyi = { yildiz: y, score: p.score, total: p.total };
    if (y >= o.min_yildiz && (!s.at || p.created_at < s.at)) { s.bitti = true; s.at = p.created_at; }
  }
  const liste = Object.values(oyun), biten = liste.filter(s => s.bitti).length;
  const tamam = biten === liste.length;
  const tamamAt = tamam ? liste.reduce((m, s) => (s.at > m ? s.at : m), '') : null;
  const sonGun = new Date(o.son_tarih + 'T23:59:59');
  return { oyun, biten, toplam: liste.length, tamam, tamamAt, basladi: liste.some(s => s.acti),
    gec: tamam ? new Date(tamamAt) > sonGun : Date.now() > sonGun };
}
const odevOlcut = o => (o.min_yildiz ? `en az ${o.min_yildiz} yıldızla bitir` : 'oyunu bitir');
const tarihKisa = d => new Date(d.length === 10 ? d + 'T12:00:00' : d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });

// ---- Öğrenci: sınıfa katılma penceresi ----
function openJoinClass() {
  const back = document.createElement('div');
  back.className = 'modal-back';
  back.innerHTML = `
    <div class="modal modal-mint" role="dialog" aria-modal="true" aria-labelledby="joinTitle">
      <div class="modal-body">
        <h3 id="joinTitle">🏫 Sınıfa Katıl</h3>
        <p>Öğretmeninin verdiği <b>6 karakterlik kodu</b> yaz. Katıldıktan sonra öğretmenin, bu sınıfta hangi oyunları oynadığını ve puanlarını görebilir.</p>
        <div class="field">
          <label for="joinCode">Sınıf kodu</label>
          <input class="input join-code" id="joinCode" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ÖR: K7M2QX">
        </div>
        <div class="form-error" id="joinErr" role="alert" hidden></div>
        <div class="modal-actions">
          <button class="btn btn-plain" id="joinCancel">Kapat</button>
          <button class="btn btn-yellow" id="joinOk" style="justify-content:center">Katıl</button>
        </div>
        <div id="joinedList"></div>
      </div>
    </div>`;
  document.body.appendChild(back);
  const $ = s => back.querySelector(s), inp = $('#joinCode'), err = $('#joinErr');
  const close = () => { back.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  $('#joinCancel').addEventListener('click', close);
  back.addEventListener('click', e => { if (e.target === back) close(); });
  inp.addEventListener('input', () => { inp.value = inp.value.toLocaleUpperCase('en').replace(/[^A-Z0-9]/g, ''); err.hidden = true; });

  async function list() {
    try {
      const rows = await Classes.joined();
      $('#joinedList').innerHTML = rows.length ? `<p class="joined-h">Katıldığın sınıflar</p>${rows.map(r => `
        <div class="joined-row"><span>🏫 <b>${esc(r.classes ? r.classes.name : 'Sınıf')}</b>${r.classes && r.classes.grade ? ` · ${r.classes.grade}. sınıf` : ''}</span>
        <button class="link-btn" data-leave="${r.class_id}">Ayrıl</button></div>`).join('')}` : '';
      back.querySelectorAll('[data-leave]').forEach(b => b.addEventListener('click', async () => {
        if (!confirm('Bu sınıftan ayrılmak istiyor musun? Öğretmenin artık oyunlarını göremez.')) return;
        try { await Classes.leave(b.dataset.leave); toast('Sınıftan ayrıldın.'); list(); } catch { toast('Ayrılamadın, internet bağlantını kontrol et.'); }
      }));
    } catch { $('#joinedList').innerHTML = ''; }
  }
  async function join() {
    const code = inp.value.trim();
    if (code.length !== 6) { err.textContent = 'Kod 6 karakter olmalı.'; err.hidden = false; inp.focus(); return; }
    const ok = $('#joinOk'); ok.disabled = true; ok.textContent = 'Katılınıyor…';
    try {
      const c = await Classes.join(code);
      inp.value = ''; toast(`<b>${esc(c.name)}</b> sınıfına katıldın! 🎉`); list();
    } catch (e) { err.textContent = e.message; err.hidden = false; }
    ok.disabled = false; ok.textContent = 'Katıl';
  }
  $('#joinOk').addEventListener('click', join);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') join(); });
  inp.focus();
  list();
}

// ---- Bildirim ----
function toast(html, ms = 3200) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.innerHTML = html;
  requestAnimationFrame(() => t.classList.add('show'));
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms);
}

// ---- Yönetici: yeni üye haberi (Üyeler sayfasına son bakıştan sonra kaç kişi kaydoldu) ----
function uyeSonBakis(yeni) {
  try { if (yeni) localStorage.setItem('hp-uye-son-bakis', yeni); return localStorage.getItem('hp-uye-son-bakis'); } catch (e) { return null; }
}
async function yeniUyeRozeti(chip) {
  // Hiç bakılmadıysa son 7 günü say
  const son = uyeSonBakis() || new Date(Date.now() - 7 * 864e5).toISOString();
  try {
    const { data, error } = await sb.rpc('yeni_uye_sayisi', { p_sonra: son });
    if (error || !data) return;
    const s = document.getElementById('uyeSayi');
    if (s) { s.textContent = data; s.hidden = false; }
    if (!chip.querySelector('.uye-nokta')) chip.insertAdjacentHTML('beforeend', `<span class="uye-nokta" title="${data} yeni üye">${data > 9 ? '9+' : data}</span>`);
  } catch (e) { /* uyeler.sql çalışmadıysa sessiz geç */ }
}

// ---- Üst çubuk: kullanıcı alanı ----
function renderUserArea() {
  const box = document.getElementById('userArea');
  if (!box) return;
  const u = Auth.current();
  if (!u) {
    box.innerHTML = `<a class="btn-login" href="giris.html"><span aria-hidden="true">👤</span><span class="lbl">Giriş Yap</span></a>`;
    return;
  }
  const first = u.name.split(' ')[0];
  const roleTxt = u.role === 'ogretmen'
    ? (u.onay === 'onayli' ? 'Öğretmen' : u.onay === 'reddedildi' ? 'Öğretmen · başvuru onaylanmadı' : 'Öğretmen · onay bekliyor')
    : `${u.grade}. Sınıf Öğrencisi`;
  box.innerHTML = `
    <div class="user-menu">
      <button class="user-chip" id="userChip" aria-haspopup="true" aria-expanded="false">
        ${avatarHtml(u)}<span class="lbl">${esc(first)}</span>
      </button>
      <div class="user-pop" id="userPop" hidden>
        <p>${esc(u.name)}</p><small>${roleTxt}</small>
        <a class="pop-link" href="avatarim.html">🎨 Avatarım</a>
        ${isTeacher(u)
          ? '<a class="pop-link" href="takip.html">📊 Öğrenci Takibi</a>'
          : u.role === 'ogretmen'
            ? '<p class="pop-not">⏳ Öğretmen hesabın onaylandığında sınıf açma ve öğretmen araçları burada görünecek.</p>'
            : '<a class="pop-link" href="odevlerim.html">📚 Ödevlerim</a><button class="pop-join" id="joinBtn">🏫 Sınıfa Katıl</button>'}
        ${u.yonetici ? '<a class="pop-link" href="uyeler.html">👥 Üyeler <span class="uye-sayi" id="uyeSayi" hidden></span></a><a class="pop-link" href="ogretmen-onaylari.html">🛡 Öğretmen Onayları</a>' : ''}
        <button id="logoutBtn">↩ Çıkış Yap</button>
        <a class="pop-link" href="gizlilik.html">🔒 Gizlilik Politikası</a>
        <button class="danger" id="deleteBtn">🗑 Hesabımı Sil</button>
      </div>
    </div>`;
  const chip = document.getElementById('userChip'), pop = document.getElementById('userPop');
  chip.addEventListener('click', e => {
    e.stopPropagation();
    pop.hidden = !pop.hidden; chip.setAttribute('aria-expanded', String(!pop.hidden));
  });
  document.addEventListener('click', e => { if (!pop.contains(e.target)) { pop.hidden = true; chip.setAttribute('aria-expanded','false'); } });
  document.getElementById('logoutBtn').addEventListener('click', async () => {
    await Auth.logout(); renderUserArea(); renderPersonal(); toast('Çıkış yapıldı. Görüşmek üzere!');
  });
  document.getElementById('deleteBtn').addEventListener('click', () => { pop.hidden = true; confirmDelete(u); });
  if (u.yonetici) yeniUyeRozeti(chip);
  const joinBtn = document.getElementById('joinBtn');
  if (joinBtn) joinBtn.addEventListener('click', () => { pop.hidden = true; openJoinClass(); });
}

// ---- Hesap silme onayı (uygulama mağazalarının zorunlu tuttuğu özellik) ----
function confirmDelete(u) {
  const back = document.createElement('div');
  back.className = 'modal-back';
  back.innerHTML = `
    <div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="delTitle" aria-describedby="delDesc">
      <div class="modal-body">
        <h3 id="delTitle">Hesabın silinsin mi?</h3>
        <p id="delDesc"><b>${esc(u.email)}</b> hesabın, adın ve sınıf bilgin kalıcı olarak silinecek. Bu işlem geri alınamaz.</p>
        <label class="check" for="delSure"><input type="checkbox" id="delSure"> Evet, hesabımı kalıcı olarak silmek istiyorum.</label>
        <div class="form-error" id="delErr" role="alert" hidden></div>
        <div class="modal-actions">
          <button class="btn btn-plain" id="delCancel">Vazgeç</button>
          <button class="btn btn-danger" id="delOk" disabled>Hesabı Sil</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(back);
  const ok = back.querySelector('#delOk'), sure = back.querySelector('#delSure');
  const close = () => { back.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  sure.addEventListener('change', () => { ok.disabled = !sure.checked; });
  back.querySelector('#delCancel').addEventListener('click', close);
  back.addEventListener('click', e => { if (e.target === back) close(); });
  ok.addEventListener('click', async () => {
    ok.disabled = true; ok.textContent = 'Siliniyor…';
    try {
      await Auth.deleteAccount();
      close(); renderUserArea(); renderPersonal();
      toast('Hesabın ve bilgilerin silindi.');
    } catch (err) {
      const box = back.querySelector('#delErr'); box.textContent = err.message; box.hidden = false;
      ok.disabled = false; ok.textContent = 'Hesabı Sil';
    }
  });
  back.querySelector('#delCancel').focus();
}

// ---- Kişiye özel karşılama ----
function renderPersonal() {
  const w = document.getElementById('welcome');
  const u = Auth.current();
  document.querySelectorAll('.grade-card').forEach(c => c.classList.toggle('mine', !!u && String(u.grade) === c.dataset.grade));
  selamCiz(u);
  if (!w) return;
  w.hidden = true; // eski "Hoş geldin" rozeti yerine karşılama kartı (selamCiz) kullanılıyor
  if (u) { odevBandi(w); duelloBandi(w); Bildirim.basla(); }
  Avatarlar.esitle();
}

// Ana sayfa karşılaması: avatar + "Merhaba, Ela!" + kişiye göre üçüncü kısayol
function selamCiz(u) {
  // Sınıf sayfasındaki "haftanın dersi" kartı: öğretmene ve giriş yapmamış olana görünür (okul tahtasında çoğu zaman giriş yapılmaz), öğrenciye görünmez
  const sm = document.getElementById('sinifModuKart'); if (sm) sm.hidden = !!u && u.role !== 'ogretmen';
  const av = document.getElementById('selamAv'), bas = document.getElementById('selamBaslik'), alt = document.getElementById('selamAlt'), uc = document.getElementById('selamUcuncu');
  if (!av || !bas) return;
  if (!av.dataset.logo) av.dataset.logo = av.innerHTML;
  if (!u) {
    av.innerHTML = av.dataset.logo; av.classList.remove('kisi');
    bas.textContent = 'Merhaba! 👋'; alt.textContent = 'Bugün matematiği oynayarak öğrenelim.';
    uc.href = 'giris.html'; uc.innerHTML = '<span aria-hidden="true">👤</span>Giriş Yap';
    return;
  }
  av.innerHTML = `<a href="avatarim.html" aria-label="Avatarını düzenle">${avatarSvg(avatarOf(u) || AVATAR.varsayilan)}</a>`; av.classList.add('kisi');
  bas.textContent = `Merhaba, ${u.name.split(' ')[0]}! 👋`;
  let seri = 0, bugun = false;
  try { const h = Seri.hesap(); seri = h.seri; bugun = h.bugunTamam; } catch (e) {}
  alt.textContent = u.role === 'ogretmen' ? 'Bugün sınıfın için ne hazırlayalım?'
    : seri && bugun ? `🔥 ${seri} günlük serin var. Harika gidiyorsun!`
      : seri ? `🔥 ${seri} günlük serini korumak için bugün bir oyun bitir!` : 'Bugün ne öğrenmek istersin?';
  if (u.role === 'ogretmen') { uc.href = 'kazanimlar.html'; uc.innerHTML = '<span aria-hidden="true">📋</span>Öğretmen Masası'; }
  else { uc.href = 'odevlerim.html'; uc.innerHTML = '<span aria-hidden="true">📚</span>Ödevlerim'; }
}

// Ana sayfada öğrenciye "Bugünkü görevim": bekleyen ödev sayısı ve en yakın son tarih
async function odevBandi(after) {
  document.querySelectorAll('.odev-bant').forEach(x => x.remove());
  const u = Auth.current();
  if (!u || u.role === 'ogretmen' || !sb) return;
  try {
    const odevler = await Odev.mine();
    if (!odevler.length) {
      // Hiç ödev yoksa ve öğrenci henüz bir sınıfa katılmadıysa ödevlerin neden görünmediğini söyle
      const siniflar = await Classes.joined().catch(() => null);
      if (!siniflar || siniflar.length || (Auth.current() || {}).id !== u.id) return;
      const k = document.createElement('a');
      k.className = 'odev-bant'; k.href = 'odevlerim.html';
      k.innerHTML = '<span class="odev-bant-ik" aria-hidden="true">🏫</span><span><b>Öğretmeninin sınıfına katıl</b><small>Ödevlerin burada görünsün · 6 karakterlik sınıf kodunu gir</small></span><span class="oa-giris-ok" aria-hidden="true">›</span>';
      document.querySelectorAll('.odev-bant').forEach(x => x.remove());
      const ada0 = document.querySelector('.oa-giris');
      if (ada0) ada0.insertAdjacentElement('beforebegin', k); else after.insertAdjacentElement('afterend', k);
      return;
    }
    const ilk = odevler.reduce((m, o) => (o.created_at < m ? o.created_at : m), odevler[0].created_at);
    const plays = (await Odev.myPlays(ilk)).map(p => ({ ...p, event: 'bitirdi' }));
    const bekleyen = odevler.filter(o => !odevIlerleme(o, plays).tamam).sort((a, b) => a.son_tarih.localeCompare(b.son_tarih));
    if (!bekleyen.length || (Auth.current() || {}).id !== u.id) return;
    const o = bekleyen[0], kalan = Math.round((new Date(o.son_tarih + 'T12:00:00') - new Date(new Date().toDateString() + ' 12:00')) / 864e5);
    const ne = kalan < 0 ? 'süresi geçti' : kalan === 0 ? 'bugün son gün!' : kalan === 1 ? 'yarın son gün' : `${kalan} gün kaldı`;
    const a = document.createElement('a');
    a.className = 'odev-bant'; a.href = 'odevlerim.html';
    a.innerHTML = `<span class="odev-bant-ik" aria-hidden="true">📚</span><span><b>Bugünkü görevin: ${bekleyen.length} ödev bekliyor</b><small>${esc(o.baslik)} · ${ne}</small></span><span class="oa-giris-ok" aria-hidden="true">›</span>`;
    document.querySelectorAll('.odev-bant').forEach(x => x.remove());
    const ada = document.querySelector('.oa-giris');
    if (ada) ada.insertAdjacentElement('beforebegin', a); else after.insertAdjacentElement('afterend', a);
    odevRozet(bekleyen.length);
    odevPencere(bekleyen);
    const bk = await bildirimKarti(); if (bk) { document.querySelectorAll('.bildirim-kart').forEach(x => x.remove()); a.insertAdjacentElement('afterend', bk); }
  } catch (e) { /* ödev tablosu yoksa ya da bağlantı yoksa sessizce geç */ }
}

// "📚 Ödevlerim" kısayollarına bekleyen ödev sayısı rozeti
function odevRozet(n) {
  document.querySelectorAll('a[href="odevlerim.html"]').forEach(a => {
    a.querySelectorAll('.odev-rozet').forEach(x => x.remove());
    if (n > 0 && !a.classList.contains('odev-bant') && !a.closest('.odev-pencere')) a.insertAdjacentHTML('beforeend', `<span class="odev-rozet" aria-label="${n} bekleyen ödev">${n}</span>`);
  });
}

// Uygulama/site açılınca "📚 Ödevin var!" penceresi: aynı ödev listesi için oturumda bir kez
function odevPencere(bekleyen) {
  const anahtar = bekleyen.map(o => o.id).sort().join(',');
  try { if (sessionStorage.getItem('hp-odev-pencere') === anahtar) return; sessionStorage.setItem('hp-odev-pencere', anahtar); } catch (e) {}
  if (document.querySelector('.odev-pencere')) return;
  const gun = o => { const k = Math.round((new Date(o.son_tarih + 'T12:00:00') - new Date(new Date().toDateString() + ' 12:00')) / 864e5);
    return k < 0 ? 'süresi geçti' : k === 0 ? 'bugün son gün!' : k === 1 ? 'yarın son gün' : `${k} gün kaldı`; };
  const back = document.createElement('div');
  back.className = 'modal-back odev-pencere';
  back.innerHTML = `
    <div class="modal modal-mint" role="dialog" aria-modal="true" aria-labelledby="opBaslik">
      <div class="modal-body">
        <div class="op-ik" aria-hidden="true">📚</div>
        <h3 id="opBaslik">${bekleyen.length > 1 ? bekleyen.length + ' ödevin var!' : 'Ödevin var!'}</h3>
        <ul class="op-liste">${bekleyen.slice(0, 3).map(o => `<li><b>${esc(o.baslik)}</b><small>${gun(o)}</small></li>`).join('')}</ul>
        ${bekleyen.length > 3 ? `<p>ve ${bekleyen.length - 3} ödev daha…</p>` : ''}
        <div class="modal-actions">
          <button class="btn btn-plain" id="opSonra">Sonra</button>
          <a class="btn btn-yellow" href="odevlerim.html" id="opGit">Ödevlerime git</a>
        </div>
      </div>
    </div>`;
  document.body.appendChild(back);
  const kapat = () => { back.remove(); document.removeEventListener('keydown', tus); };
  const tus = e => { if (e.key === 'Escape') kapat(); };
  document.addEventListener('keydown', tus);
  back.querySelector('#opSonra').addEventListener('click', kapat);
  back.addEventListener('click', e => { if (e.target === back) kapat(); });
  back.querySelector('#opGit').focus();
}

// Ana sayfada öğrenciye "⚔️ Yeni düellon var!": oynamadığı, süresi dolmamış düellolar
async function duelloBandi(after) {
  document.querySelectorAll('.dl-ana-bant').forEach(x => x.remove());
  const u = Auth.current();
  if (!u || u.role === 'ogretmen' || !sb || typeof Duello === 'undefined') return;
  try {
    const hepsi = await Duello.mine();
    const gelen = hepsi.filter(d => duelloDurum(d, u.id).gelen);
    const bekleyen = gelen.concat(hepsi.filter(d => { const du = duelloDurum(d, u.id); return !du.davet && du.ben && !du.ben.s && !du.bitti; })
      .sort((a, b) => a.son_tarih.localeCompare(b.son_tarih)));
    if (!bekleyen.length || (Auth.current() || {}).id !== u.id) return;
    const d = bekleyen[0], du = duelloDurum(d, u.id);
    const a = document.createElement('a');
    a.className = 'dl-ana-bant'; a.href = 'odevlerim.html#duellolar';
    a.innerHTML = `<span class="odev-bant-ik" aria-hidden="true">⚔️</span><span><b>${du.gelen ? `${esc(du.rakip.ad)} seni düelloya çağırdı!` : bekleyen.length > 1 ? bekleyen.length + ' düellon seni bekliyor!' : 'Yeni düellon var!'}</b><small>${du.gelen ? `${esc(d.oyun_adi || d.oyun)} · kabul ediyor musun?` : `${esc(du.rakip.ad)} ile · ${esc(d.oyun_adi || d.oyun)} · son gün ${tarihKisa(d.son_tarih)}`}</small></span><span class="oa-giris-ok" aria-hidden="true">›</span>`;
    document.querySelectorAll('.dl-ana-bant').forEach(x => x.remove());
    const ada = document.querySelector('.oa-giris');
    if (ada) ada.insertAdjacentElement('beforebegin', a); else after.insertAdjacentElement('afterend', a);
  } catch (e) { /* düello tablosu yoksa sessizce geç */ }
}

// ---- 10 Kasım anma görseli ----
// Her yıl 10 Kasım'da ana sayfaya gelen herkese (üye olsun olmasın) oturum başına bir kez gösterilir; sağ üstteki çarpıyla kapanır.
function turkFlagSVG() {
  // Türk bayrağı (oranlar yaklaşık: yükseklik G=200, genişlik 1,5G)
  const cx = 177, cy = 100, R = 25, r = R * 0.382;
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI + i * Math.PI / 5;           // bir köşe hilale (sola) bakar
    const rad = i % 2 ? r : R;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return `<svg class="flag" viewBox="0 0 300 200" aria-hidden="true">
    <rect width="300" height="200" fill="#E30A17"/>
    <circle cx="100" cy="100" r="50" fill="#fff"/>
    <circle cx="112.5" cy="100" r="40" fill="#E30A17"/>
    <polygon points="${pts.join(' ')}" fill="#fff"/>
  </svg>`;
}

function showMemorial(force) {
  const now = new Date();
  const isDay = now.getMonth() === 10 && now.getDate() === 10;
  const u = Auth.current();
  if (!force && !isDay) return;
  const key = `hip_10kasim_${now.getFullYear()}_${u ? u.id : 'misafir'}`;
  if (!force) { try { if (sessionStorage.getItem(key)) return; } catch {} }
  if (document.querySelector('.memorial-back')) return;
  const years = now.getFullYear() - 1938;

  const back = document.createElement('div');
  back.className = 'memorial-back';
  back.innerHTML = `
    <div class="memorial" role="dialog" aria-modal="true" aria-labelledby="memTitle">
      <button class="memorial-close" id="memClose" aria-label="Kapat">✕</button>
      ${turkFlagSVG()}
      <p class="mem-date">10 KASIM 1938 · 09.05</p>
      <h2 id="memTitle">Ulu Önder<br><span>Mustafa Kemal Atatürk</span></h2>
      <p class="mem-text">Aramızdan ayrılışının ${years}. yılında<br>saygı, minnet ve özlemle anıyoruz.</p>
      <blockquote>“Benim naçiz vücudum elbet bir gün toprak olacaktır, fakat Türkiye Cumhuriyeti ilelebet payidar kalacaktır.”</blockquote>
      <p class="mem-sign">Hipotenüs ailesi</p>
    </div>`;
  document.body.appendChild(back);
  document.body.style.overflow = 'hidden';
  const close = () => {
    try { sessionStorage.setItem(key, '1'); } catch {}
    back.remove(); document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
  };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  back.querySelector('#memClose').addEventListener('click', close);
  back.querySelector('#memClose').focus();
}

// ---- Ana sayfa kurulumu ----
function initHome() {
  // Menüdeki ünite listeleri
  document.querySelectorAll('.has-dd').forEach(li => {
    const g = li.dataset.grade;
    li.querySelector('.dropdown').innerHTML = `<div class="dd-links">
        <a href="sinif.html?s=${g}" class="dd-main">📚 ${g}. Sınıf sayfasını aç</a>
        <a href="kazanimlar.html?sinif=${g}">📋 Kazanımlar (öğretmen)</a>
      </div><h4>${g}. Sınıf ${UNIT_TITLE(g)}</h4>${unitListHTML(g)}`;
    li.querySelector(':scope > a').setAttribute('href', `sinif.html?s=${g}`);
  });

  // Sınıflar: 2×2 kartlar; her kart o sınıfın sayfasını açar
  const grid = document.getElementById('gradeGrid');
  if (grid) {
    grid.className = 'grade-board';
    const GRADES = [5, 6, 7, 8];
    const COLORS = { 5: 'g5', 6: 'g6', 7: 'g7', 8: 'g8' };  // her sınıfın kendi rengi
    const nGames = g => (typeof BUILTIN_GAMES !== 'undefined' ? BUILTIN_GAMES.filter(x => x.grades.includes(g)).length : 0);
    grid.innerHTML = GRADES.map(g => `
      <a class="grade-card ${COLORS[g]}" href="sinif.html?s=${g}">
        <span class="num">${g}</span><h3>${g}. Sınıf</h3>
        <span class="more">Sınıfa git →</span>
      </a>`).join('');
  }

  // Hamburger menü
  const menuBtn = document.getElementById('menuBtn'), nav = document.getElementById('nav');
  const setMenu = open => { nav.classList.toggle('show', open); menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.textContent = open ? '✕' : '☰'; };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('show')));

  // Dar ekran / dokunmatik: sınıfa ilk dokunuş ünite listesini açar
  const narrow = () => matchMedia('(max-width:1240px)').matches || matchMedia('(hover:none)').matches;
  document.querySelectorAll('.has-dd > a').forEach(a => a.addEventListener('click', e => {
    if (!narrow()) return;
    e.preventDefault();
    const li = a.parentElement, open = li.classList.contains('open');
    document.querySelectorAll('.has-dd.open').forEach(o => o.classList.remove('open'));
    li.classList.toggle('open', !open);
    a.setAttribute('aria-expanded', String(!open));
  }));
  nav.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (a && !a.parentElement.classList.contains('has-dd')) setMenu(false);
  });


  // Girişten yeni gelindiyse karşıla
  const flash = sessionStorage.getItem('hip_flash');
  if (flash) { sessionStorage.removeItem('hip_flash'); setTimeout(() => toast(flash), 300); }

  renderUserArea();
  renderPersonal();

  // Oturumu Supabase ile doğrula (başka cihazdan çıkış, süresi dolan oturum vb.)
  const rerender = () => { renderUserArea(); renderPersonal(); };
  Auth.refresh().then(() => { rerender(); showMemorial(); }).catch(() => {});
  Auth.onChange(event => {
    rerender();
    if (event === 'SIGNED_IN' && /type=signup|access_token/.test(location.hash)) {
      const u = Auth.current();
      if (u) toast(`E-postan onaylandı. Aramıza hoş geldin, <b>${esc(u.name.split(' ')[0])}</b>! 🎉`);
      try { history.replaceState(null, '', location.pathname); } catch {}
    }
  });
}

// ---- Uygulama olarak yükleme (PWA) ----
let deferredPrompt = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); deferredPrompt = e;
  document.querySelectorAll('.install-btn').forEach(b => b.hidden = false);
});
addEventListener('appinstalled', () => {
  deferredPrompt = null;
  document.querySelectorAll('.install-btn').forEach(b => b.hidden = true);
  toast('<b>Hipotenüs</b> ana ekranına eklendi!');
});
document.addEventListener('click', async e => {
  const b = e.target.closest('.install-btn'); if (!b || !deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice; deferredPrompt = null;
  document.querySelectorAll('.install-btn').forEach(x => x.hidden = true);
});

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

// Bu sayfa Oyun Adası'ndan açıldıysa dönülecek ada adresi (yoksa null)
window.hpGeriAda = function () {
  try {
    const g = JSON.parse(sessionStorage.getItem('hp-geri') || 'null');
    const sayfa = location.pathname.split('/').pop() || 'index.html';
    return g && g.sayfa === sayfa ? g.url : null;
  } catch (e) { return null; }
};

// Oyundan başka bir sayfaya geçilince ada bilgisi unutulur (oyun sonra başka yerden açılırsa adaya gitmesin)
(function () {
  try {
    const g = JSON.parse(sessionStorage.getItem('hp-geri') || 'null');
    const sayfa = location.pathname.split('/').pop() || 'index.html';
    if (g && sayfa !== g.sayfa && sayfa !== 'oyun-adasi.html') sessionStorage.removeItem('hp-geri');
  } catch (e) {}
})();

// Oyun Adası'ndan açılan oyunun sonuç ekranındaki "Diğer Oyunlar" düğmesi adaya döndürür
(function adayaDonDugmesi() {
  const ada = window.hpGeriAda();
  if (!ada) return;
  const degistir = () => document.querySelectorAll('a[href="oyunlar.html"]').forEach(a => {
    if (!/Diğer Oyunlar/.test(a.textContent)) return;
    a.setAttribute('href', ada);
    a.textContent = '🏝️ Oyun Adasına Dön';
  });
  degistir();
  new MutationObserver(degistir).observe(document.body, { childList: true, subtree: true });
})();

// ---- Geri butonu: ana sayfa dışındaki tüm sayfaların üst çubuğunda ----
// Site içinden gelindiyse önceki sayfaya döner; doğrudan açıldıysa (bağlantı, yer imi, uygulama) mantıklı bir üst sayfaya gider.
(function geriButonu() {
  const bar = document.querySelector('.site-header .bar');
  const sayfa = location.pathname.split('/').pop() || 'index.html';
  if (!bar || sayfa === 'index.html' || bar.querySelector('.geri-btn')) return;
  const oyunSayfasi = !!document.querySelector('.play-head');
  const ust = oyunSayfasi ? 'oyunlar.html' : 'index.html';
  // Oyun alanında, öğrencinin tıklamasıyla ekran değiştiyse oyunda ilerlenmiş demektir
  let oyundaIlerledi = /[?&]mod=/.test(location.search), sonTik = 0;
  const sahne = document.getElementById('stage');
  if (sahne) {
    sahne.addEventListener('click', e => { if (!e.target.closest('.kl-arac')) sonTik = Date.now(); }, true);
    new MutationObserver(() => { if (Date.now() - sonTik < 1500) oyundaIlerledi = true; })
      .observe(sahne, { childList: true, subtree: true });
  }
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'geri-btn';
  b.setAttribute('aria-label', 'Geri dön');
  b.title = 'Geri';
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  b.addEventListener('click', () => {
    // Oyunun içindeyken (bir bölüme girilmiş ya da soru çözülmüşse) önce oyunun giriş ekranına dön;
    // giriş ekranındayken geri basılırsa önceki sayfaya gidilir.
    if (oyundaIlerledi) {
      const u = new URL(location.href);
      u.searchParams.delete('mod');
      location.replace(u.href);
      return;
    }
    // Oyun Adası'ndan açılan oyunlar adaya döner
    const ada = window.hpGeriAda && window.hpGeriAda();
    if (ada) { location.href = ada; return; }
    let siteIci = false;
    try { siteIci = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch {}
    if (siteIci && history.length > 1) history.back();
    else location.href = ust;
  });
  bar.classList.add('has-geri');
  bar.prepend(b);
})();

// ---- ☰ Çekmece menü (Anton tarzı): sol üstte düğme, soldan kayan menü; son bakılanlar + tüm bölümler ----
(function cekmece() {
  const bar = document.querySelector('.site-header .bar');
  if (!bar) return;
  const sayfa = location.pathname.split('/').pop() || 'index.html';
  const KEY = 'hp-son-bakilan';
  const oku = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  // Bu sayfayı "son bakılanlar"a yaz (ana sayfa ve giriş sayfaları hariç)
  if (!/^(index|giris|sifre-yenile)\.html$/.test(sayfa)) {
    const h1 = document.querySelector('.play-head h1, .page-head h1, h1');
    const ad = ((h1 && h1.textContent) || document.title.split('|')[0]).replace(/\s+/g, ' ').trim().slice(0, 60);
    const ic = ((document.querySelector('.play-head .act-ic') || {}).textContent || '').trim() || '📄';
    const u = sayfa + location.search;
    try { localStorage.setItem(KEY, JSON.stringify([{ u, ad, ic }, ...oku().filter(x => x.u !== u)].slice(0, 6))); } catch (e) {}
  }
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'geri-btn cekmece-btn'; btn.setAttribute('aria-label', 'Menüyü aç'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  bar.classList.add('has-geri');
  bar.prepend(btn);
  const arka = document.createElement('div'); arka.className = 'cekmece-arka'; arka.hidden = true;
  const panel = document.createElement('aside'); panel.className = 'cekmece'; panel.setAttribute('aria-label', 'Menü'); panel.setAttribute('aria-hidden', 'true');
  document.body.append(arka, panel);
  const satir = (href, ic, ad, ek = '') => `<a class="ck-satir${ek}" href="${href}"><span class="ck-ic" aria-hidden="true">${ic}</span><span>${ad}</span></a>`;
  function ciz() {
    const u = typeof Auth !== 'undefined' ? Auth.current() : null;
    const ogretmen = u && typeof isTeacher === 'function' && isTeacher(u);
    const son = oku().filter(x => x.u !== sayfa + location.search).slice(0, 3);
    panel.innerHTML = `
      <div class="ck-ust">
        <a class="ck-logo" href="index.html"><span>Hipoten<b>ü</b>s</span></a>
        <button type="button" class="ck-kapat" aria-label="Menüyü kapat">✕</button>
      </div>
      ${u ? `<div class="ck-kisi">${avatarHtml(u)}<span><b>${esc(u.name || '')}</b><small>${u.role === 'ogretmen' ? 'Öğretmen' : u.grade ? `${u.grade}. Sınıf Öğrencisi` : 'Öğrenci'}</small></span></div>`
        : `<a class="ck-giris" href="giris.html">👤 Giriş Yap / Üye Ol</a>`}
      ${son.length ? `<p class="ck-baslik">Son bakılanlar</p>${son.map(x => satir(esc(x.u), esc(x.ic), esc(x.ad), ' ck-son')).join('')}<hr>` : ''}
      ${satir('avatarim.html', '🎨', 'Avatarım')}
      ${satir('index.html', '🏠', 'Ana Sayfa')}
      <p class="ck-baslik">Sınıflar</p>
      <div class="ck-siniflar">${[5, 6, 7, 8].map(s => `<a href="sinif.html?s=${s}" class="ck-sinif"><b>${s}.</b>Sınıf</a>`).join('')}</div>
      <hr>
      ${satir('oyun-adasi.html', '🏝️', 'Oyun Adası')}
      ${IS_APP ? satir('katil.html', '🎮', 'Oyuna Katıl') : ''}
      ${satir('oyunlar.html', '🎲', 'Oyunlar')}
      ${satir('materyaller.html', '📐', 'Sınıf İçi Materyaller')}
      ${!u || u.role === 'ogretmen' ? satir('sinif-modu.html', '🏫', 'Sınıf Modu') : ''}
      ${satir('kazanimlar.html', '📋', 'Öğretmen Masası')}
      ${satir('matematik-tarihi.html', '🎬', 'Matematik Tarihi')}
      ${u ? `<hr>${u.role === 'ogretmen'
        ? (ogretmen ? satir('takip.html', '📊', 'Öğrenci Takibi') : '')
        : satir('odevlerim.html', '📚', 'Ödevlerim')}${u.yonetici ? satir('uyeler.html', '👥', 'Üyeler') + satir('ogretmen-onaylari.html', '🛡', 'Öğretmen Onayları') : ''}` : ''}
      <hr>
      ${satir('gizlilik.html', '🔒', 'Gizlilik Politikası', ' ck-kucuk')}
      <p class="ck-alt"><b>Hipotenüs</b> · Matematik her kenarda · © 2026</p>`;
    panel.querySelector('.ck-kapat').addEventListener('click', () => ac(false));
  }
  function ac(acik) {
    if (acik) ciz();
    arka.hidden = false;
    requestAnimationFrame(() => { document.body.classList.toggle('cekmece-acik', acik); });
    panel.setAttribute('aria-hidden', String(!acik)); btn.setAttribute('aria-expanded', String(acik));
    if (!acik) setTimeout(() => { if (!document.body.classList.contains('cekmece-acik')) arka.hidden = true; }, 280);
    else setTimeout(() => { const k = panel.querySelector('.ck-kapat'); if (k) k.focus({ preventScroll: true }); }, 50);
  }
  btn.addEventListener('click', () => ac(true));
  arka.addEventListener('click', () => ac(false));
  panel.addEventListener('click', e => { if (e.target.closest('a')) ac(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('cekmece-acik')) ac(false); });
  // Sola kaydırarak kapatma
  let x0 = null;
  panel.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  panel.addEventListener('touchend', e => { if (x0 != null && e.changedTouches[0].clientX - x0 < -60) ac(false); x0 = null; }, { passive: true });
})();

// ---- 🔢 Oyunlarda ekran klavyesi: rakamlar, − / + işareti, virgül, sil, Tamam ----
// Sayı girilen tüm oyun kutularında (inputmode="numeric" / "decimal") çıkar. Telefon klavyesinde eksi işareti olmadığı için
// dokunmatik cihazlarda telefonun kendi klavyesi kapatılır; bilgisayarda fiziksel klavye de çalışmaya devam eder.
// Bir kutuda istenmiyorsa: data-klavye="yok".
(() => {
  const SECICI = 'input[inputmode="numeric"]:not([data-klavye="yok"]), input[inputmode="decimal"]:not([data-klavye="yok"]), input[data-klavye-im]';
  const dokunmatik = () => matchMedia('(pointer: coarse)').matches;
  let pad = null, hedef = null;

  function hazirla(inp) {
    if (!inp.dataset.klavyeIm) inp.dataset.klavyeIm = inp.getAttribute('inputmode') || 'numeric';
    // type="number" kutularına "-" tek başına yazılamaz: metin kutusuna çevir (oyunlar değeri inp.value ile okuyor)
    if (inp.type === 'number') { inp.type = 'text'; inp.setAttribute('autocomplete', 'off'); }
    if (dokunmatik()) inp.setAttribute('inputmode', 'none');
  }
  const uygun = el => el && el.matches && el.matches(SECICI) && !el.disabled && !el.readOnly;

  function olustur() {
    pad = document.createElement('div');
    pad.className = 'sayi-klavye'; pad.hidden = true;
    pad.setAttribute('role', 'group'); pad.setAttribute('aria-label', 'Sayı klavyesi');
    const t = (k, etiket, sinif = '') => `<button type="button" class="sk-t ${sinif}" data-k="${k}" aria-label="${etiket}">${k === 'sil' ? '⌫' : k === 'tamam' ? '✓ Tamam' : k === '-' ? '−' : k}</button>`;
    pad.innerHTML = `<div class="sk-ust"><span>🔢 Sayı klavyesi</span><button type="button" class="sk-kapat" data-k="kapat" aria-label="Klavyeyi kapat">⌄</button></div>
      <div class="sk-izgara">
        ${t('7', '7')}${t('8', '8')}${t('9', '9')}${t('sil', 'Sil', 'sk-sil')}
        ${t('4', '4')}${t('5', '5')}${t('6', '6')}${t('-', 'Eksi (negatif)', 'sk-isaret sk-eksi')}
        ${t('1', '1')}${t('2', '2')}${t('3', '3')}${t('+', 'Artı (pozitif)', 'sk-isaret sk-arti')}
        ${t(',', 'Virgül', 'sk-virgul')}${t('0', '0')}${t('tamam', 'Tamam', 'sk-tamam')}
      </div>`;
    // Tuşlar odağı kutudan almasın
    pad.addEventListener('pointerdown', e => e.preventDefault());
    pad.addEventListener('mousedown', e => e.preventDefault());
    pad.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) bas(b.dataset.k); });
    document.body.appendChild(pad);
  }

  function ac(inp) {
    if (!pad) olustur();
    hedef = inp;
    pad.querySelector('.sk-virgul').disabled = inp.dataset.klavyeIm !== 'decimal';
    pad.hidden = false; document.body.classList.add('klavye-acik');
    requestAnimationFrame(() => {
      const r = inp.getBoundingClientRect(), alt = innerHeight - pad.offsetHeight - 12;
      if (r.bottom > alt) scrollBy({ top: r.bottom - alt, behavior: 'smooth' });
    });
  }
  function kapat() { if (pad) pad.hidden = true; document.body.classList.remove('klavye-acik'); hedef = null; }

  function yaz(inp, v, imlec) {
    inp.value = v;
    try { inp.setSelectionRange(imlec, imlec); } catch (e) {}
    inp.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function tus(inp, key) { return inp.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); }

  function bas(k) {
    const inp = hedef;
    if (k === 'kapat') { if (inp) inp.blur(); kapat(); return; }
    if (!inp || !document.body.contains(inp)) { kapat(); return; }
    const v = inp.value;
    let a = inp.selectionStart, b = inp.selectionEnd;
    if (a == null) { a = b = v.length; }
    const isaretli = /^[-−+]/.test(v);
    if (k === 'sil') {
      if (!v) { tus(inp, 'Backspace'); return; }
      if (a === b) { if (a === 0) return; a--; }
      yaz(inp, v.slice(0, a) + v.slice(b), a); return;
    }
    if (k === 'tamam') {
      if (!tus(inp, 'Enter')) return; // oyun Enter'ı kendisi işledi
      const f = inp.form;
      if (f) { if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); }
      return;
    }
    if (k === '-') { // negatif yap (zaten negatifse olduğu gibi kalır)
      const govde = isaretli ? v.slice(1) : v;
      yaz(inp, '-' + govde, Math.max(1, a + (isaretli ? 0 : 1))); return;
    }
    if (k === '+') { // pozitif yap: eksiyi kaldır; boşsa "+" yaz
      if (/^[-−]/.test(v)) { yaz(inp, v.slice(1), Math.max(0, a - 1)); return; }
      if (!v) yaz(inp, '+', 1);
      return;
    }
    if (k === ',' && (inp.dataset.klavyeIm !== 'decimal' || /[,.]/.test(v.slice(0, a) + v.slice(b)))) return;
    let yeni = v.slice(0, a) + k + v.slice(b), imlec = a + 1;
    if (inp.maxLength > 0 && yeni.length > inp.maxLength) { yeni = k; imlec = 1; } // tek basamaklı kutular
    yaz(inp, yeni, imlec);
  }

  // Dokunmatikte telefon klavyesi açılmadan önce hazırla
  document.addEventListener('pointerdown', e => { if (uygun(e.target)) hazirla(e.target); }, true);
  document.addEventListener('focusin', e => { if (uygun(e.target)) { hazirla(e.target); ac(e.target); } else if (pad && !pad.contains(e.target)) kapat(); });
  document.addEventListener('focusout', e => {
    if (e.target !== hedef) return;
    setTimeout(() => { const a = document.activeElement; if (!uygun(a) && !(pad && pad.contains(a))) kapat(); }, 0);
  });
})();
