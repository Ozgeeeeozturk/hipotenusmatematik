/* ================= Hipotenüs oyun şablonları ================= */

const TEMPLATES = {
  quiz: {
    name: 'Çoktan Seçmeli Test', short: 'Test', icon: '📝', color: 'm',
    desc: 'Her soruda şıklardan doğru olanı seç.',
    min: 1, max: 30, unitWord: 'soru',
  },
  match: {
    name: 'Eşleştirme', short: 'Eşleştirme', icon: '🔗', color: 'l',
    desc: 'Soldaki her kartı sağdaki eşiyle buluştur.',
    min: 3, max: 12, unitWord: 'çift',
  },
  truefalse: {
    name: 'Doğru mu Yanlış mı?', short: 'Doğru/Yanlış', icon: '⚡', color: 'y',
    desc: 'Süre bitmeden ifadenin doğru mu yanlış mı olduğuna karar ver.',
    min: 3, max: 30, unitWord: 'ifade', seconds: 10,
  },
};

// ---- Matematik gösterimi: {3/4} → kesir, 2^5 → üs, kok(9) → √9 ----
function mathFmt(text) {
  let s = esc(text == null ? '' : String(text));
  s = s.replace(/\{\s*([^{}\/]+?)\s*\/\s*([^{}\/]+?)\s*\}/g,
    '<span class="frac"><span class="fn">$1</span><span class="fd">$2</span></span>');
  s = s.replace(/\^\(([^()]+)\)/g, '<sup>$1</sup>');
  s = s.replace(/\^(-?[0-9a-zA-Z]+)/g, '<sup>$1</sup>');
  s = s.replace(/\bkok\(([^()]+)\)/gi, '<span class="sqrt">√<span class="rad">$1</span></span>');
  s = s.replace(/\n/g, '<br>');
  return s;
}

// Açı adı: harflerin üstünde çatı şeklinde şapka (ders kitaplarındaki gösterim), ör. aciSapka('SEB')
const aciSapka = s => `<span class="aci-sapka">${s}</span>`;
const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmtTime = ms => { const s = Math.round(ms / 1000); return s < 60 ? `${s} sn` : `${Math.floor(s / 60)} dk ${s % 60} sn`; };
const shortName = name => { const p = String(name || '').trim().split(/\s+/); return p.length > 1 ? `${p[0]} ${p[p.length - 1][0].toLocaleUpperCase('tr')}.` : (p[0] || 'Oyuncu'); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---- İçerik doğrulama (editör ve oynatıcı ortak kullanır) ----
function validateContent(template, content) {
  const t = TEMPLATES[template];
  if (!t) return 'Geçersiz şablon.';
  const items = (content && content.items) || [];
  if (items.length < t.min) return `En az ${t.min} ${t.unitWord} eklemelisin.`;
  if (items.length > t.max) return `En fazla ${t.max} ${t.unitWord} ekleyebilirsin.`;
  for (let i = 0; i < items.length; i++) {
    const it = items[i], n = i + 1;
    if (template === 'quiz') {
      if (!String(it.q || '').trim()) return `${n}. sorunun metni boş.`;
      const opts = (it.options || []).map(o => String(o || '').trim());
      if (opts.filter(Boolean).length < 2) return `${n}. soruda en az 2 şık olmalı.`;
      if (opts.some(o => !o)) return `${n}. sorudaki boş şıkları doldur ya da sil.`;
      if (!(it.correct >= 0 && it.correct < opts.length)) return `${n}. soruda doğru şıkkı işaretle.`;
    } else if (template === 'match') {
      if (!String(it.left || '').trim() || !String(it.right || '').trim()) return `${n}. çiftin iki tarafını da doldur.`;
    } else if (template === 'truefalse') {
      if (!String(it.text || '').trim()) return `${n}. ifade boş.`;
      if (typeof it.answer !== 'boolean') return `${n}. ifadenin doğru mu yanlış mı olduğunu seç.`;
    }
  }
  return null;
}

// ---- Veri işlemleri (Supabase) ----
const DB = {
  ok() { return !!sb; },
  async list({ grade, template, unit, mine, limit = 60 } = {}) {
    let q = sb.from('activities').select('id,title,template,grade,unit,owner_name,owner_id,play_count,is_public,created_at').order('created_at', { ascending: false }).limit(limit);
    if (grade) q = q.eq('grade', grade);
    if (template) q = q.eq('template', template);
    if (unit) q = q.eq('unit', unit);
    if (mine) q = q.eq('owner_id', mine); else q = q.eq('is_public', true);
    const { data, error } = await q;
    if (error) throw error;
    return data;
  },
  async get(id) {
    const { data, error } = await sb.from('activities').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data;
  },
  async save(act) {
    const row = { title: act.title, template: act.template, grade: act.grade, unit: act.unit || null, content: act.content, is_public: act.is_public };
    if (act.id) {
      row.updated_at = new Date().toISOString();
      const { data, error } = await sb.from('activities').update(row).eq('id', act.id).select('id').single();
      if (error) throw error;
      return data.id;
    }
    row.owner_name = act.owner_name || '';
    const { data, error } = await sb.from('activities').insert(row).select('id').single();
    if (error) throw error;
    return data.id;
  },
  async remove(id) { const { error } = await sb.from('activities').delete().eq('id', id); if (error) throw error; },
  async played(id) { try { await sb.rpc('increment_play', { aid: id }); } catch {} },
  async board(id) {
    const { data, error } = await sb.from('scores').select('player_name,score,total,time_ms,user_id').eq('activity_id', id).order('score', { ascending: false }).order('time_ms', { ascending: true }).limit(10);
    if (error) throw error;
    return data;
  },
  async addScore(id, name, score, total, time_ms) {
    const { error } = await sb.from('scores').insert({ activity_id: id, player_name: name, score, total, time_ms });
    if (error) throw error;
  },
};

// ============ OYUNCU (tüm şablonlar) ============
// root: oyunun çizileceği eleman, act: {template, title, content}, opts: {onFinish(result), preview}
function playActivity(root, act, opts = {}) {
  const engine = { quiz: playQuiz, match: playMatch, truefalse: playTrueFalse }[act.template];
  root.innerHTML = '';
  root.className = 'game-stage';
  const started = performance.now();
  const done = (score, total) => {
    const result = { score, total, time_ms: Math.round(performance.now() - started) };
    showResult(root, act, result, opts);
    if (opts.onFinish) opts.onFinish(result);
  };
  engine(root, act.content, done);
}

function progressBar(i, n) {
  return `<div class="g-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${i}">
    <div class="g-progress-fill" style="width:${(i / n) * 100}%"></div><span>${i} / ${n}</span></div>`;
}

// ---- Çoktan seçmeli test ----
function playQuiz(root, content, done) {
  const items = shuffle(content.items);
  let i = 0, score = 0;
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const show = () => {
    const it = items[i];
    const order = shuffle(it.options.map((o, k) => k));
    root.innerHTML = `${progressBar(i, items.length)}
      <div class="g-card g-question">${mathFmt(it.q)}</div>
      <div class="g-options">${order.map((k, n) => `<button class="g-opt c${n % 4}" data-k="${k}"><b>${letters[n]}</b><span>${mathFmt(it.options[k])}</span></button>`).join('')}</div>`;
    const btns = [...root.querySelectorAll('.g-opt')];
    btns[0].focus({ preventScroll: true });
    btns.forEach(b => b.addEventListener('click', async () => {
      btns.forEach(x => x.disabled = true);
      const ok = Number(b.dataset.k) === it.correct;
      if (ok) score++;
      b.classList.add(ok ? 'right' : 'wrong');
      if (!ok) btns.find(x => Number(x.dataset.k) === it.correct).classList.add('right');
      await sleep(ok ? 700 : 1400);
      i++; i < items.length ? show() : done(score, items.length);
    }));
  };
  show();
}

// ---- Eşleştirme ----
function playMatch(root, content, done) {
  const pairs = content.items.map((p, k) => ({ ...p, k }));
  const left = shuffle(pairs), right = shuffle(pairs);
  let sel = null, matched = 0, firstTry = 0;
  const missed = new Set();
  root.innerHTML = `${progressBar(0, pairs.length)}
    <p class="g-hint">Soldan bir kart seç, sonra sağdan eşini seç.</p>    <div class="g-match">
      <div class="g-col">${left.map(p => `<button class="g-tile L" data-k="${p.k}">${mathFmt(p.left)}</button>`).join('')}</div>
      <div class="g-col">${right.map(p => `<button class="g-tile R" data-k="${p.k}">${mathFmt(p.right)}</button>`).join('')}</div>
    </div>`;
  const bar = () => { root.querySelector('.g-progress').outerHTML = progressBar(matched, pairs.length); };
  root.querySelectorAll('.g-tile').forEach(t => t.addEventListener('click', async () => {
    if (t.classList.contains('done')) return;
    if (!sel || sel.classList.contains(t.classList.contains('L') ? 'L' : 'R')) {
      root.querySelectorAll('.g-tile.sel').forEach(x => x.classList.remove('sel'));
      sel = t; t.classList.add('sel'); return;
    }
    const a = sel, b = t; sel = null;
    a.classList.remove('sel');
    if (a.dataset.k === b.dataset.k) {
      a.classList.add('done'); b.classList.add('done'); a.disabled = b.disabled = true;
      matched++; if (!missed.has(a.dataset.k)) firstTry++;
      bar();
      if (matched === pairs.length) { await sleep(500); done(firstTry, pairs.length); }
    } else {
      const lk = (a.classList.contains('L') ? a : b).dataset.k;
      missed.add(lk);
      a.classList.add('shake', 'wrong'); b.classList.add('shake', 'wrong');
      await sleep(900); a.classList.remove('shake', 'wrong'); b.classList.remove('shake', 'wrong');
    }
  }));
}

// ---- Doğru mu yanlış mı (süreli) ----
function playTrueFalse(root, content, done) {
  const items = shuffle(content.items);
  const secs = TEMPLATES.truefalse.seconds;
  let i = 0, score = 0, timer = null, locked = false;
  const show = () => {
    locked = false;
    const it = items[i];
    root.innerHTML = `${progressBar(i, items.length)}
      <div class="g-timer"><div class="g-timer-fill" style="animation-duration:${secs}s"></div></div>
      <div class="g-card g-question tf">${mathFmt(it.text)}</div>
      <div class="g-tf">
        <button class="g-opt tf-yes" data-v="1"><b>✓</b><span>Doğru</span></button>
        <button class="g-opt tf-no" data-v="0"><b>✗</b><span>Yanlış</span></button>
      </div>`;
    const btns = [...root.querySelectorAll('.g-opt')];
    const answer = async (v, btn) => {
      if (locked) return; locked = true; clearTimeout(timer);
      root.querySelector('.g-timer-fill').style.animationPlayState = 'paused';
      btns.forEach(x => x.disabled = true);
      const ok = v === it.answer;
      if (ok) score++;
      if (btn) btn.classList.add(ok ? 'right' : 'wrong');
      btns.find(x => (x.dataset.v === '1') === it.answer).classList.add('right');
      if (!btn) root.querySelector('.g-question').insertAdjacentHTML('beforeend', '<div class="g-timeout">⏰ Süre doldu!</div>');
      await sleep(ok ? 700 : 1400);
      i++; i < items.length ? show() : (document.removeEventListener('keydown', onKey), done(score, items.length));
    };
    btns.forEach(b => b.addEventListener('click', () => answer(b.dataset.v === '1', b)));
    timer = setTimeout(() => answer(null, null), secs * 1000);
  };
  const onKey = e => {
    if (!root.isConnected) return document.removeEventListener('keydown', onKey);
    const k = e.key.toLocaleLowerCase('tr');
    if (k === 'd' || k === 'arrowleft') root.querySelector('.tf-yes:not(:disabled)')?.click();
    if (k === 'y' || k === 'arrowright') root.querySelector('.tf-no:not(:disabled)')?.click();
  };
  document.addEventListener('keydown', onKey);
  show();
}

// ---- Bitiş ekranı ----
function showResult(root, act, r, opts) {
  const pct = r.score / r.total;
  const stars = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : pct > 0 ? 1 : 0;
  const msg = stars === 3 ? 'Harika iş çıkardın!' : stars === 2 ? 'Çok iyi gidiyorsun!' : stars === 1 ? 'Güzel başlangıç, bir daha dene!' : 'Pes etmek yok, tekrar dene!';
  root.innerHTML = `
    <div class="g-result">
      <div class="g-stars" aria-label="${stars} yıldız">${[1, 2, 3].map(n => `<span class="${n <= stars ? 'on' : ''}">★</span>`).join('')}</div>
      <h2>${msg}</h2>
      <div class="g-score"><b>${r.score}</b><span>/ ${r.total}</span></div>
      <p class="g-time">⏱ ${fmtTime(r.time_ms)}</p>
      <div class="g-save" id="gSave"></div>
      <div class="btns g-result-btns">
        <button class="btn btn-yellow" id="gAgain">↻ Tekrar Oyna</button>
        ${opts.preview ? '' : '<a class="btn btn-lilac" href="oyunlar.html">🎲 Diğer Oyunlar</a>'}
      </div>
    </div>`;
  root.querySelector('#gAgain').addEventListener('click', () => playActivity(root, act, opts));
  if (stars >= 2) confetti();
}

function confetti() {
  const Math = Object.assign(Object.create(globalThis.Math), { random: window.gercekRastgele || globalThis.Math.random }); // düelloda soru sırası bozulmasın
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  const colors = ['#9EE6C9', '#C8A2E8', '#FFD84D', '#2E9E78', '#7B4FA8'];
  for (let n = 0; n < 70; n++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + '%';
    p.style.background = colors[n % colors.length];
    p.style.animationDelay = (Math.random() * 0.6) + 's';
    p.style.animationDuration = (1.8 + Math.random() * 1.4) + 's';
    p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3800);
}

// ---- Hazır etkileşimli oyunlar ----
const BUILTIN_GAMES = [
  // Yeni oyunlar listenin başında ve "YENİ" etiketiyle görünür
  { href: 'iki-kare-farki.html', icon: '🟨', type: 'Keşif Oyunu', title: 'İki Kare Farkı', text: 'Köşeyi çıkar, kalanı dikdörtgene çevir; sonra 9 karoluk kareyi tamamla: a² − b² = (a − b)(a + b)', grades: [8], unit: 'Cebirsel İfadeler ve Özdeşlikler', color: 'm', yeni: true },
  { href: 'tam-kare.html', icon: '🔲', type: 'Keşif Oyunu', title: 'Tam Kare Toplamı ve Farkı', text: 'Kareyi parçalarından kur, sonra 9 karoluk kareyi tamamla: (a + b)² ve (a − b)²', grades: [8], unit: 'Cebirsel İfadeler ve Özdeşlikler', color: 'm', yeni: true },
  { href: 'balonlama.html', icon: '🎈', type: 'Adım Adım Çözüm', title: 'İç İçe Kesirli Denklemler', text: 'Bilinmeyenli kısmı balonla kapat, adım adım x’i bul; ipucu ve çözüm yolu', grades: [7, 8], unit: 'İşlemlerle Cebirsel Düşünme ve Değişimler', units: {'7':'İşlemlerle Cebirsel Düşünme ve Değişimler','8':'Doğrusal Denklemler'}, color: 'l', yeni: true },
  { href: 'katlama-ozdeslik.html', icon: '✂️', type: 'Uygulamalı Etkinlik', title: 'Katlama ve Kesme: Özdeşlikler', text: 'Kâğıdı katla, kes, aç; kalan alanı iki kare farkıyla yaz', grades: [8], unit: 'Cebirsel İfadeler ve Özdeşlikler', color: 'm', yeni: true },
  { href: 'karekokten-kacis.html', icon: '🏃', type: 'Keşif Oyunu', title: 'Karekökten Çıkma', text: 'Sayıyı çarpanlarına ayır, aynı iki çarpanı eşleştirip kökün dışına çıkar: √72 = 6√2', grades: [8], unit: 'Kareköklü İfadeler', color: 'l', yeni: true },
  { href: 'kareler-sovu.html', icon: '🟩', type: 'Yarışma', title: 'Tam Kare Sayılar ve Karekökler', text: 'Tam kare sayıları ve karekökleri ezberle: süreli turlar, jokerler, sürpriz kutular', grades: [8], unit: 'Kareköklü İfadeler', color: 'm', yeni: true },
  { href: 'kare-esles.html', icon: '🟩', type: 'Yarışma', title: 'Kare Eşleştirme Yarışı', text: '1’den 31’e kadar sayıları kareleriyle eşleştir: tek oyuncu zamana karşı ya da iki oyuncu karşı karşıya', grades: [8], unit: 'Kareköklü İfadeler', color: 'y', yeni: true },
  { href: 'geometri-sovu.html', icon: '🎤', type: 'Yarışma', title: 'Doğru, Işın, Doğru Parçası ve Açılar', text: 'Süreli turlar, jokerler, sürpriz kutular: ışın, doğru, açı ve açıölçer', grades: [5], unit: 'Geometrik Şekiller', color: 'l', yeni: true },
  { href: 'sinif-yarisi.html', icon: '🏁', type: 'Yarışma', title: 'Sınıfça Yarış: Çevre ve Alan', text: 'Bütün sınıf aynı anda: takımlar tahtada yarışsın ya da öğrenciler kodla Hipotenüs uygulamasından katılsın', grades: [5], unit: 'Geometrik Nicelikler', color: 'y', yeni: true },
  { href: 'alan-kapmaca.html', icon: '🗺️', type: 'Yarışma', title: 'Alan Kapmaca: 10, 100, 1000', text: 'İki takım, tek harita: 10, 100 ve 1000 ile kısa yoldan çarp, böl, kare kap, en büyük alan senin olsun!', grades: [5], unit: 'Sayılar ve Nicelikler (1)', color: 'm', yeni: true },
  { href: 'sayi-basamak.html', icon: '🟰', type: 'Etkinlik + Oyun', title: 'Sayı Değeri ve Basamak Değeri', text: 'Rakamlara dokunup kuralı bul, sonra sorularla sayı değeri ile basamak değerini ayırt et', grades: [5], unit: 'Sayılar ve Nicelikler (1)', color: 'm' },
  { href: 'basamak-degeri.html', icon: '🔢', type: 'Etkinlik + Oyun', title: 'Basamak Değeri ve Çözümleme', text: 'Basamak tablosu, kartlarla çözümleme ve süreli sorular', grades: [5], unit: 'Sayılar ve Nicelikler (1)', color: 'y' },
  { href: 'zihinden-toplama.html', icon: '➕', type: 'Etkinlik + Oyun', title: 'Zihinden Toplama Yöntemleri', text: 'Yöntemin adını ve uygulanışını eşleştir: onluk-birlik, üzerine sayma, 10’u referans alma, kolay toplanan sayılar', grades: [5], unit: 'Sayılar ve Nicelikler (1)', color: 'm', yeni: true },
  { href: 'zihinden-cikarma.html', icon: '➖', type: 'Etkinlik + Oyun', title: 'Zihinden Çıkarma Yöntemleri', text: 'Yöntemin adını ve uygulanışını eşleştir: onluk-birlik, onar onar eksiltme, 10’u referans alma', grades: [5], unit: 'Sayılar ve Nicelikler (1)', color: 'p', yeni: true },
  { href: 'yuvarlama.html', icon: '⛰️', type: 'Etkinlik + Oyun', title: 'Doğal Sayılarda Yuvarlama', text: 'Basamağı bul, sağdaki rakamı tepede yerleştir, topu doğru vadiye yuvarla; hata dedektifi turları', grades: [5], unit: 'Sayılar ve Nicelikler (1)', color: 'y', yeni: true },
  { href: 'aci-ustasi.html', icon: '📐', type: 'Sürükle-Bırak', title: 'Doğru Açı ve Tam Açı', text: 'Doğru açı ve tam açıda renkli parçalarla', grades: [5], unit: 'Geometrik Şekiller', color: 'y' },
  { href: 'aci-boyama.html', icon: '🎨', type: 'Sürükle-Bırak', title: 'Ters, Komşu ve Eş Açılar', text: 'Paralel doğrularda açıları yerleştir, ters açılar aynı renkte', grades: [5], unit: 'Geometrik Şekiller', color: 'l' },
  { href: 'bahce-mimari.html', icon: '🏡', type: 'Etkinlik + Oyun', title: 'Bahçe Mimarı: Dikdörtgende Çevre ve Alan', text: 'Çiti çek, çimi ser: çevre ile alanı sınıfça keşfet, sonra bahçe siparişlerini çöz', grades: [5], unit: 'Geometrik Nicelikler', color: 'm', yeni: true },
  { href: 'kayip-hazine.html', icon: '🗺️', type: 'Keşif Oyunu', title: 'Kayıp Hazine: Çember Nedir?', text: 'Kediye 5 adım uzaktaki yerleri bul, noktalar birleşip çember olsun, tanımı sen yaz', grades: [5], unit: 'Geometrik Şekiller', color: 'y', yeni: true },
  { href: 'pergel.html', icon: '⭕', type: 'Sürükle-Bırak', title: 'Çemberde Yarıçap ve Çap', text: 'Pergeli döndür, yarıçap ve çapı keşfet', grades: [5], unit: 'Geometrik Şekiller', color: 'm' },
  { href: 'yaricap-tasi.html', icon: '📏', type: 'Sürükle-Bırak', title: 'Yarıçap ile Kenar Uzunluğu ve Çevre', text: 'Yarıçapları kenarlara taşı, çevreyi bul', grades: [5], unit: 'Geometrik Şekiller', color: 'l' },
  { href: 'es-dogru.html', icon: '📐', type: 'Sürükle-Bırak', title: 'Eş Doğru Parçaları', text: 'Kareli kâğıtta eş doğru parçalarını bul ve çiz', grades: [5], unit: 'Geometrik Şekiller', color: 'y' },
  { href: 'saat-aci.html', icon: '⏰', type: 'Görsel Soru', title: 'Saatte Açı Çeşitleri', text: 'Akrep ile yelkovan arasındaki açının çeşidini bul', grades: [5], unit: 'Geometrik Şekiller', color: 'm' },
  { href: 'parkur.html', icon: '🧱', type: 'Parkur Oyunu', title: 'Çokgen Parkuru', text: 'Lavın üstünden zıpla, çokgen sorusunun doğru cevap bloğuna kafa at, kilitli kapıları aç!', grades: [5], unit: 'Geometrik Şekiller', color: 'l' },
  { href: 'cember-ucgen.html', icon: '⭕', type: 'Keşif Oyunu', title: 'Kenarlarına Göre Üçgenler', text: 'Yarıçapları ayarla, eşkenar–ikizkenar–çeşitkenar üçgen kur', grades: [5], unit: 'Geometrik Şekiller', color: 'y' },
  { href: 'kazi.html', icon: '🪄', type: 'Kazı Oyunu', title: 'Blok Kazısı: Tam Sayılar ve Rasyonel Sayılar', text: 'Sihirli değneğinle yer altına in: her blok bir tam sayı ya da rasyonel sayı sorusu, kristaller ilk denemede', grades: [7], unit: 'Sayılar ve Nicelikler (1)', color: 'l', yeni: true },
  { href: 'ikizkenar.html', icon: '🔺', type: 'Keşif Oyunu', title: 'İkizkenar Üçgende Açılar', text: 'Döndürülmüş ikizkenar üçgenlerde ikiz açıyı işaretle, tepeyi bul ve değerini yaz', grades: [5], unit: 'Geometrik Şekiller', color: 'y', yeni: true },
  { href: 'acinim-katla.html', icon: '🕵️', type: '3B Etkinlik', title: 'Açınım Dedektifi: Karşılıklı Yüzler ve Çakışan Ayrıtlar', text: 'Açınım kapanınca karşı karşıya gelen yüzleri, üst üste gelen ayrıtları ve buluşan köşeleri bul; 3B katlayıp gör', grades: [7, 8], unit: 'Geometrik Nicelikler (1)', units: { 8: 'Geometrik Cisimler' }, color: 'm', yeni: true },
  { href: 'acinim.html', icon: '🧊', type: '3B Etkinlik', title: 'Küp ve Prizma Açınımı', text: 'Cismi aç, kapat ve her yönden döndür', grades: [7, 8], unit: 'Geometrik Nicelikler (1)', units: { 8: 'Geometrik Cisimler' }, color: 'l' },
  { href: 'kup-gorunum.html', icon: '🧊', type: '3B Etkinlik', title: 'Küp Yapılarının Farklı Yönlerden Görünümü', text: 'Yapıyı döndür, önden-üstten-yanlardan bak; görünümü çiz, yapıyı bul', grades: [7], unit: 'Geometrik Nicelikler (1)', color: 'm' },
  { href: 'prizmalar.html', icon: '🔺', type: '3B Etkinlik', title: 'Prizmalar: Yüz, Ayrıt, Köşe', text: 'Küp, kare, dikdörtgenler ve üçgen prizma: yüz-ayrıt-köşe say, önden-sağdan-üstten bak, açınımı katla, sınavla pekiştir', grades: [7, 8], unit: 'Geometrik Nicelikler (1)', units: { 8: 'Geometrik Cisimler' }, color: 'y' },
  { href: 'katla-kes.html', icon: '✂️', type: 'Uygulamalı Etkinlik', title: 'Kâğıt Katlama ve Kesme', text: 'Kâğıdı iki kez katla, köşesinden kes, tahmin et, sonra aç ve gör: kesik yeri şekli nasıl değiştiriyor?', grades: [5, 6], unit: 'Geometrik Şekiller', color: 'm' },
  { href: 'cekirge.html', icon: '🦗', type: 'Sayı Doğrusu', title: 'Sayı Doğrusunda Uzaklık ve Eşit Aralık', text: 'Yolu ölç, sıçrayışı bul, noktaları yerleştir', grades: [7], unit: 'Sayılar ve Nicelikler (1)', color: 'm' },
  { href: 'termometre.html', icon: '🌡️', type: 'Görsel Soru', title: 'Negatif Sayılar ve Sıcaklık', text: 'Negatif sıcaklıkları oku, ayarla, karşılaştır', grades: [7], unit: 'Sayılar ve Nicelikler (1)', color: 'y' },
  { href: 'parkur-carpan.html', icon: '🔢', type: 'Parkur Oyunu', title: 'Çarpan Parkuru', text: 'Lavın üstünden zıpla; çarpan, kat, bölünebilme ve asal sayı sorularının doğru cevap bloğuna kafa at!', grades: [6], unit: 'Sayılar ve Nicelikler (1)', color: 'm' },
  { href: 'esit-aralik.html', icon: '💡', type: 'Keşif Oyunu', title: 'EBOB ile Eşit Aralık Problemleri', text: 'Aralığı dene, ortak böleni ve EBOB’u bul', grades: [6, 8], unit: 'Sayılar ve Nicelikler (1)', units: { 8: 'Çarpanlar ve Katlar' }, color: 'm' },
  { href: 'ekok-hizala.html', icon: '🚂', type: 'Keşif Oyunu', title: 'EKOK ile Hizalama Problemleri', text: 'Nesne ve boşluk tekrarlarını ekle, iki sırayı aynı hizada bitir; uzunluğu, yarıçapı bul', grades: [8], unit: 'Çarpanlar ve Katlar', color: 'l', yeni: true },
  { href: 'fayans.html', icon: '🧱', type: 'Keşif Oyunu', title: 'EBOB ve EKOK Problemleri', text: 'Fayansları kendin yerleştir, en büyük fayansı ve en küçük kare zemini bul', grades: [6, 8], unit: 'Sayılar ve Nicelikler (1)', units: { 8: 'Çarpanlar ve Katlar' }, color: 'm' },
  { href: 'cay-bardagi.html', icon: '🍵', type: 'Keşif Oyunu', title: 'Kesirleri Karşılaştırma ve Sıralama', text: '5/6 mı büyük 10/11 mi? Boş kalan dudak payına bakarak bütüne bir dilim kalan kesirleri karşılaştır ve sırala', grades: [7], unit: 'Sayılar ve Nicelikler (2)', color: 'm' },
  { href: 'serit-modeli.html', icon: '🍫', type: 'Keşif Oyunu', title: 'Şerit Modeli ile Kesir Problemleri', text: 'Bütünü böl, bir parçayı bul, pay kadar boya; kalanın kesrini modelle', grades: [5, 6, 7], unit: 'Sayılar ve Nicelikler (2)', color: 'y' },
  { href: 'alan-atolyesi.html', icon: '📐', type: 'Kes-Taşı Oyunu', title: 'Alan Hesaplama: Paralelkenar, Üçgen, Yamuk, Daire', text: 'Paralelkenarı kesip dikdörtgene çevir; üçgen, yamuk, eşkenar dörtgen ve daire alanı', grades: [7], unit: 'Geometrik Nicelikler', units: {'7':'Geometrik Nicelikler (2)'}, color: 'y' },
  { href: 'limonata-orani.html', icon: '🍋', type: 'Tarif Oyunu', title: 'Oran ve Doğru Orantı', text: 'Tarifi büyüt, birim fiyatı bul, doğru orantılı tabloyu seç', grades: [7], unit: 'Sayılar ve Nicelikler (2)', color: 'y' },
  { href: 'ters-cevir-eksisi.html', icon: '🔄', type: 'Keşif Oyunu', title: 'Ters Çevir Eksisi: Negatif Üs', text: 'Üsteki eksi ile sayının eksisini ayırt et; parantezli ve parantezsiz halleri karşılaştır', grades: [8], unit: 'Üslü İfadeler', color: 'l', yeni: true },
  { href: 'us-kulesi.html', icon: '🗼', type: 'Kule Oyunu', title: 'Üslü İfadeler', text: 'Kuvvet kulesi kur; negatif üs, üslü ifade kuralları, bilimsel gösterim', grades: [8], unit: 'Üslü İfadeler', color: 'y' },
  { href: 'kare-bahce.html', icon: '🌳', type: 'Kur-Keşfet', title: 'Kareköklü İfadeler', text: 'Karolarla kare kur; tam kare, karekök tahmini, a√b ve kareköklü işlemler', grades: [8], unit: 'Kareköklü İfadeler', color: 'm' },
  { href: 'yeni-nesil-carpanlar.html', icon: '🧩', type: 'Adım Adım Problem', title: 'Çarpanlar ve Katlar MEB Örnek Soruları', text: 'MEB örnek sorularını adım adım çöz; takılınca 💬 yol gösterici baloncuğu aç', grades: [8], unit: 'Çarpanlar ve Katlar', color: 'y' },
  { href: 'yeni-nesil-veri.html', icon: '📈', type: 'Adım Adım Problem', title: 'Veri Analizi: Yeni Nesil Sorular', text: 'Daire ve sütun grafiklerini birlikte yorumla; takılınca 💬 yol gösterici baloncuğu aç', grades: [8], unit: 'Veri Analizi', color: 'l' },
  { href: 'ondalik-cark.html', icon: '🎡', type: 'Çark Oyunu', title: 'Ondalık Gösterimlerde Toplama ve Çıkarma', text: 'Çarkı çevir, sayıları kaydırıp virgülleri alt alta getir, sonucu basamak basamak yaz', grades: [6], unit: 'Sayılar ve Nicelikler (2)', color: 'y' },
  { href: 'ondalik-market.html', icon: '🛒', type: 'Market Oyunu', title: 'Ondalık Gösterimlerle Alışveriş Problemleri', text: 'Virgülleri hizala, kasada topla, para üstü ver, hedef sepeti tuttur', grades: [6], unit: 'Sayılar ve Nicelikler (2)', color: 'm' },
  { href: 'ondalik-bolme.html', icon: '➗', type: 'Adım Adım Oyun', title: 'Ondalık Gösterimlerde Bölme', text: 'Önce tahmin et, basamakları sıfırla eşitle, iki virgülü birlikte sil, tam sayılarla böl; hata dedektifi turları', grades: [6], unit: 'Sayılar ve Nicelikler (2)', color: 'm', yeni: true },
  { href: 'ondalik-yilan.html', icon: '🐍', type: 'Yılan Oyunu', title: 'Ondalık Yılan', text: 'Yılanını yönlendir, kurala uyan ondalık sayıları ye ve uza: karşılaştırma, basamak, kesir eşitliği, yuvarlama, işlem', grades: [6], unit: 'Sayılar ve Nicelikler (2)', color: 'y', yeni: true },
  { href: 'carpim-merdiveni.html', icon: '✖️', type: 'Hız Oyunu', title: 'Çarpım Tablosu ve Zihinden Çarpma', text: '10 seviye zihinden çarpma, 100 puana ulaş', grades: [5, 6, 7, 8], color: 'y' },
];
// Listelerden kaldırılan oyunlar (18 Aralık): sayfaları duruyor; eski ödev ve oyun kayıtlarında adları görünsün diye burada tutulur
const KALDIRILAN_OYUNLAR = [
  { href: 'ondalik-bolge.html', icon: '🟪', type: 'Alan Kapma', title: 'Ondalık Bölge', text: 'Kurala uyan ondalık sayıları çizgiyle çevrele, rakiplerden önce bölgeni büyüt: karşılaştırma, basamak, kesir eşitliği, yuvarlama, işlem', grades: [6], unit: 'Sayılar ve Nicelikler (2)', color: 'y' },
  { href: 'veri-dedektifi.html', icon: '📊', type: 'Grafik Oyunu', title: 'Veri Analizi ve Grafikler', text: 'Çetele ve sütun grafiğinden çizgi ve daire grafiğine; ortalama, açıklık, ortanca, tepe değer', grades: [7,8], unit: 'İstatistiksel Araştırma Süreci', units: {'8':'Veri Analizi'}, color: 'l' },
  { href: 'olasilik-carki.html', icon: '🎡', type: 'Deney Oyunu', title: 'Olasılık', text: 'Çark çevir, torbadan top çek, zar at; imkânsızdan kesine olasılığı hesapla', grades: [7,8], unit: 'Veriden Olasılığa', units: {'8':'Basit Olayların Olasılığı'}, color: 'y' },
  { href: 'terazi.html', icon: '⚖️', type: 'Sürükle-Çöz', title: 'Denklem Çözme', text: 'Kefelerden aynı şeyi çıkar, dengeyi koru, x’i yalnız bırak', grades: [7,8], unit: 'İşlemlerle Cebirsel Düşünme', units: {'6':'İşlemlerle Cebirsel Düşünme ve Değişimler','7':'İşlemlerle Cebirsel Düşünme ve Değişimler','8':'Doğrusal Denklemler'}, color: 'm' },
  { href: 'donusum.html', icon: '🪞', type: 'Dokun-İşaretle', title: 'Yansıma ve Öteleme', text: 'Kareli zeminde yansıma, koordinat düzleminde öteleme ve eksenlere göre yansıma', grades: [7,8], unit: 'Dönüşüm', units: {'8':'Dönüşüm Geometrisi'}, color: 'l' },
  { href: 'ucgen-elemanlari.html', icon: '🔺', type: 'Görsel Soru', title: 'Üçgenin Elemanları ve Pisagor Bağıntısı', text: 'Kenarortay, açıortay, yükseklik; üçgen eşitsizliği ve Pisagor bağıntısı', grades: [7,8], unit: 'Geometrik Şekiller', units: {'8':'Üçgenler'}, color: 'm' },
  { href: 'cebir-karolari.html', icon: '🟪', type: 'Model Oyunu', title: 'Cebirsel İfadeler ve Özdeşlikler', text: 'Karolarla ifade kur, alan modeliyle çarp; tam kare ve iki kare farkı', grades: [8], unit: 'Cebirsel İfadeler ve Özdeşlikler', color: 'l' },
  { href: 'esitsizlik.html', icon: '↔️', type: 'Dokun-Göster', title: 'Doğrusal Eşitsizlikler', text: 'Eşitsizliği sayı doğrusunda göster, oku ve çöz; negatife bölünce yön değişir', grades: [8], unit: 'Eşitsizlikler', color: 'm' },
  { href: 'benzerlik.html', icon: '🔍', type: 'Büyüteç Oyunu', title: 'Eşlik ve Benzerlik', text: 'Şekli oranla büyüt; eş mi benzer mi, benzerlik oranı ve eksik kenar', grades: [8], unit: 'Eşlik ve Benzerlik', color: 'y' },
];
const gRange = gs => (gs.length < 2 ? `${gs[0]}` : gs.every((x, i) => !i || x === gs[i - 1] + 1) ? `${gs[0]}–${gs[gs.length - 1]}` : gs.join(', '));
const gameUnit = (x, gr) => (gr && x.units && x.units[gr]) || x.unit;
// Sınıf renkleri (5 yeşil, 6 lila, 7 sarı, 8 pembe): birden çok sınıfta ilk sınıftan son sınıfa geçiş
const sinifRenk = gs => `sr sr${gs[0]}${gs.length > 1 ? ` srs${gs[gs.length - 1]}` : ''}`;
function builtinCard(g, gr) {
  // Sınıf sayfası: ana sayfadaki kare oyun kutularıyla aynı görünüm; yalnızca ad (ünite adı yazılmaz)
  if (typeof gr !== 'number' || !g.grades.includes(gr)) gr = null;
  return `<a class="card kare-oyun ${sinifRenk(gr ? [gr] : g.grades)}" href="${g.href}">
    <span class="sinif-kose" aria-label="${gr || gRange(g.grades)}. sınıf"><b>${gr || gRange(g.grades)}.</b>Sınıf</span>
    <span class="kare-ic" aria-hidden="true">${(window.oyunKarakter && oyunKarakter(g.href.replace('.html', ''))) || g.icon}</span>
    <h3>${g.title}</h3>
  </a>`;
}

// ---- Etkinlik kartı (listeler için) ----
function activityCard(a) {
  const t = TEMPLATES[a.template] || TEMPLATES.quiz;
  return `<a class="card act-card ${a.grade ? 'has-grade ' : ''}${t.color}" href="oyun.html?id=${encodeURIComponent(a.id)}">
    <div class="act-top"><span class="act-ic" aria-hidden="true">${t.icon}</span><span class="act-type">${t.short}</span>${a.grade ? `<span class="sinif-kose" aria-label="${a.grade}. sınıf"><b>${a.grade}.</b>Sınıf</span>` : ''}</div>
    <h3>${esc(a.title)}</h3>
    <p>${a.unit ? esc(a.unit) : 'Genel'}${a.owner_name ? ` · ${esc(shortName(a.owner_name))}` : ''}</p>
    <div class="act-meta"><span class="plays">▶ ${a.play_count || 0}</span>${a.is_public === false ? '<span class="tag priv">Gizli</span>' : ''}</div>
  </a>`;
}

// ---- Alt sayfalar için ortak başlatma ----
function initPage() {
  let flash = null;
  try { flash = sessionStorage.getItem('hip_flash'); sessionStorage.removeItem('hip_flash'); } catch {}
  if (flash) setTimeout(() => toast(flash), 300);
  renderUserArea();
  Auth.refresh().then(renderUserArea).catch(() => {});
  Auth.onChange(() => renderUserArea());
  trackPlays();
}

// ---- Tam ekran: üst menü ve başlık gizlenir, tarayıcı destekliyorsa ekranın tamamı kullanılır ----
function tamEkranKur() {
  // Başlıktaki sınıf rozeti sınıfın rengiyle (yazısı oyun başlayınca değişebilir)
  const rozet = document.querySelector('.play-head .sinif-rozet');
  if (rozet && !rozet.classList.contains('sr')) {
    const boya = () => { const s = rozet.textContent.match(/[5-8]/g); rozet.className = `sinif-rozet big ${s ? sinifRenk(s) : ''}`; };
    boya(); new MutationObserver(boya).observe(rozet, { childList: true, characterData: true, subtree: true });
  }
  const bas = document.querySelector('.play-head');
  if (!bas || bas.querySelector('.te-btn')) return;
  const d = document, kok = d.documentElement;
  const destek = !!(kok.requestFullscreen || kok.webkitRequestFullscreen);
  const tamMi = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const btn = d.createElement('button');
  btn.type = 'button'; btn.className = 'te-btn'; btn.setAttribute('aria-label', 'Tam ekran');
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Tam ekran</span>';
  bas.appendChild(btn);
  const cik = d.createElement('button');
  cik.type = 'button'; cik.className = 'te-cik'; cik.setAttribute('aria-label', 'Tam ekrandan çık');
  cik.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  d.body.appendChild(cik);
  const ac = () => {
    d.body.classList.add('oyun-tam'); scrollTo(0, 0);
    if (destek && !tamMi()) { try { const p = (kok.requestFullscreen || kok.webkitRequestFullscreen).call(kok); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  };
  const kapat = () => {
    d.body.classList.remove('oyun-tam');
    if (tamMi()) { try { const p = (d.exitFullscreen || d.webkitExitFullscreen).call(d); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  };
  btn.addEventListener('click', ac);
  cik.addEventListener('click', kapat);
  // Esc ile tarayıcının tam ekranından çıkılınca sayfa da normale dönsün
  const degisti = () => { if (!tamMi()) d.body.classList.remove('oyun-tam'); };
  d.addEventListener('fullscreenchange', degisti); d.addEventListener('webkitfullscreenchange', degisti);
}

// ---- Oyun başlamadan önce koyu lila ekranda 3, 2, 1 ----
function geriSayim() {
  if (document.querySelector('.gs-perde')) return;
  const p = document.createElement('div'); p.className = 'gs-perde'; p.setAttribute('aria-hidden', 'true');
  p.innerHTML = '<b></b>';
  document.body.appendChild(p);
  const b = p.firstChild;
  const sayilar = [3, 2, 1];
  const goster = i => {
    if (i >= sayilar.length) { p.classList.add('bitti'); setTimeout(() => p.remove(), 350); return; }
    b.textContent = sayilar[i];
    b.classList.remove('vur'); void b.offsetWidth; b.classList.add('vur');
    setTimeout(() => goster(i + 1), 800);
  };
  goster(0);
}

// ---- Oyun kaydı (öğretmen takibi için): açılışı ve her bitiş ekranını puanıyla kaydeder ----
// Tüm oyunlar bitişte .g-result içinde ".g-score <b>puan</b><span>/ toplam</span>" gösterir; puan oradan okunur.
function trackPlays() {
  const stage = document.getElementById('stage');
  if (!stage || !document.querySelector('.play-head')) return;
  const page = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  const aid = new URLSearchParams(location.search).get('id');
  const game = page === 'oyun' ? (aid ? `oyun:${aid}` : null) : page;
  if (!game) return;
  const title = () => (document.querySelector('.play-head h1') || {}).textContent || document.title.split('|')[0];
  // geriSayim(); — kullanıcı isteğiyle kapatıldı (17 Aralık)
  tamEkranKur();
  const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = '#7B4FA8';
  let opened = false;
  const open = () => { if (!opened && Auth.current()) { opened = true; Classes.track(game, title(), 'acti'); } };
  // Öğretmen etkinliklerinde başlık sunucudan gelince yazılır; kısa bir gecikmeyle kaydet
  setTimeout(open, 1500);
  const seen = new WeakSet();
  const yanlis = Yanlislar(stage);
  const duello = duelloOyunu(stage);
  // Oyun bitmeden sayfadan çıkılırsa o ana kadarki yanlışlar da öğretmene ulaşsın
  const yarimKaydet = () => { if (!Auth.current()) return; const d = yanlis.al(); if (d.length) Classes.track(game, title(), 'acti', NaN, NaN, d); };
  addEventListener('pagehide', yarimKaydet);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') yarimKaydet(); });
  new MutationObserver(() => {
    stage.querySelectorAll('.g-result').forEach(r => {
      if (seen.has(r)) return;
      seen.add(r);
      const b = r.querySelector('.g-score b'), s = r.querySelector('.g-score span');
      const score = b ? Number(b.textContent.replace(/\D/g, '')) : NaN;
      const total = s ? Number((s.textContent.match(/\d+/) || [])[0]) : NaN;
      open();
      const yildiz = r.querySelectorAll('.g-stars .on').length || (total ? Math.min(3, Math.round(3 * score / total)) : 1);
      const kayit = Classes.track(game, title(), 'bitirdi', score, total, yanlis.al(), yildiz);
      Seri.kaydet(game, yildiz);
      duello.bitti(score, total);
      if (kayit) kayit.then(() => odevKontrol(game));
      kupaKur(r, game, score, total, yildiz);
      bitisSusle(r, game, score, total, yildiz);
      // 🏆 Skor tablosu (Bilgi Şovu kendi ekranında kurar; öğretmen etkinliklerinde ve 100'den büyük toplamlarda yok)
      if (!r.querySelector('.sk-alan') && /^[a-z0-9-]{1,40}$/.test(game) && Number.isFinite(score) && total >= 1 && total <= 100 && score <= total) {
        const alan = document.createElement('div'); alan.className = 'sk-alan';
        const btns = r.querySelector('.g-result-btns');
        btns ? btns.insertAdjacentElement('beforebegin', alan) : r.appendChild(alan);
        skorTablosuKur(alan, { oyun: game, puan: Math.round(score / total * 100), dogru: score, toplam: total, yuzde: true }); // farklı soru sayılı bölümler adil karşılaşsın: başarı yüzdesine göre sıralanır
      }
    });
  }).observe(stage, { childList: true, subtree: true });
}

// ---- Günlük yıldız hedefi: 5 seviye, her seviye 5 yıldız (bir oyun en çok 3 yıldız) ----
const GUNLUK_HEDEF = { seviye: 5, adim: 5 };
function gunlukHedef(y) {
  const { seviye, adim } = GUNLUK_HEDEF, tam = seviye * adim;
  y = Math.max(0, Math.min(tam, y || 0));
  const biten = Math.floor(y / adim);
  return { y, biten, aktif: Math.min(seviye, biten + 1), icinde: biten >= seviye ? adim : y - biten * adim, adim, seviye, kalanOyun: Math.ceil((tam - y) / 3), bitti: y >= tam };
}
const hediyeSvg = acik => `<svg viewBox="0 0 120 120" class="gh-hediye${acik ? ' acik' : ''}" aria-hidden="true">
  <g class="gh-govde"><rect x="22" y="56" width="76" height="52" rx="8" fill="#F06AAE"/><rect x="22" y="56" width="76" height="52" rx="8" fill="url(#ghCizgi)" opacity=".35"/>
  <rect x="53" y="56" width="14" height="52" fill="#7FB8F0"/></g>
  <g class="gh-kapak"><rect x="16" y="42" width="88" height="18" rx="6" fill="#FF8DC0"/><rect x="53" y="42" width="14" height="18" fill="#9FCBF5"/>
  <path d="M60 42 C44 20 26 26 34 38 C38 44 52 43 60 42 Z M60 42 C76 20 94 26 86 38 C82 44 68 43 60 42 Z" fill="#7FB8F0" stroke="#5A93D6" stroke-width="2"/>
  <path d="M60 64 l5 10 11 1.6 -8 7.8 1.9 11 -9.9 -5.2 -9.9 5.2 1.9 -11 -8 -7.8 11 -1.6 Z" fill="#FFC83D" stroke="#E0A000" stroke-width="2" transform="translate(0 -16)"/></g>
  <defs><pattern id="ghCizgi" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="5" height="10" fill="#fff"/></pattern></defs>
</svg>`;
function gunlukHedefGoster(onceki, simdi) {
  if (simdi <= onceki || document.querySelector('.gh-perde')) return;
  const a = gunlukHedef(onceki), b = gunlukHedef(simdi), atladi = b.biten > a.biten;
  const perde = document.createElement('div'); perde.className = 'gh-perde'; perde.setAttribute('role', 'dialog'); perde.setAttribute('aria-label', 'Günlük yıldız hedefi');
  const yuzde = h => Math.round(h.icinde / h.adim * 100);
  perde.innerHTML = `<div class="gh-kutu">
    <div class="gh-daire">${hediyeSvg(atladi)}${atladi ? '<span class="gh-isik"></span>' : ''}</div>
    <div class="gh-cubuk"><span class="gh-yildiz">★</span><span class="gh-dolgu" style="width:${atladi ? 100 : yuzde(a)}%"></span><b>${atladi ? b.adim : b.icinde}/${b.adim}</b></div>
    <div class="gh-seviyeler">${[...Array(b.seviye)].map((_, i) => `<i class="${i < b.biten ? 'tam' : i === b.biten ? 'su' : ''}">${i + 1}</i>`).join('')}</div>
    <p class="gh-yazi">${atladi ? `🎉 <b>${b.biten}. seviye</b> tamamlandı!` : `Bugün <b>${b.aktif}. seviyedesin</b>`}<br>
      <span>${b.bitti ? '🏆 Bugünün 5 seviyesi de tamam! Yarın yeni hedef seni bekliyor.' : `5. seviyeye ulaşmak için en az <b>${b.kalanOyun} oyun</b> daha oyna`}</span></p>
    ${b.bitti && !a.bitti ? `<a class="gh-odul" href="avatarim.html"><span class="gh-odul-av">${avatarSvg(Object.assign({}, avatarOf(Auth.current()) || {}, { aks: 'anten', agiz: 'kahkaha' }))}</span><span><b>🎁 Yeni aksesuar açıldı!</b><br>Yıldız anteni avatarını bekliyor. Takmak için dokun.</span></a>` : ''}
    <button class="gh-ok" aria-label="Devam et">➜</button>
  </div>`;
  document.body.appendChild(perde);
  const dolgu = perde.querySelector('.gh-dolgu');
  requestAnimationFrame(() => setTimeout(() => { dolgu.style.width = (atladi ? 100 : yuzde(b)) + '%'; }, 250));
  if (atladi) setTimeout(() => { try { konfetiPatlat(perde.querySelector('.gh-daire')); } catch (e) {} }, 500);
  const kapat = () => { perde.classList.add('kapan'); setTimeout(() => perde.remove(), 250); };
  perde.querySelector('.gh-ok').addEventListener('click', kapat);
  perde.addEventListener('click', e => { if (e.target === perde) kapat(); });
  perde.querySelector('.gh-ok').focus({ preventScroll: true });
}

// ---- Ortak bitiş ekranı: doğru/yanlış sayısı, sevinen avatar ve "Sıradaki oyun" düğmesi ----
function siradakiOyun(game) {
  let sinif = 0;
  try { sinif = +(localStorage.getItem('hp-ada-sinif') || 0); } catch (e) {}
  if (!sinif) { const u = Auth.current(); sinif = (u && +u.grade) || 0; }
  const sira = ADA_LISTESI.flatMap(A => adaGorunen(A, sinif)).filter(o => !o.etkinlik);
  if (!sira.length) return null;
  const i = sira.findIndex(o => o.slug === game);
  const o = sira[(i + 1) % sira.length];
  return o && o.slug !== game ? { o, gorev: false } : null;
}
function bitisSusle(r, game, score, total, yildiz) {
  if (r.classList.contains('g-v2') || game.includes(':')) return;
  r.classList.add('g-v2');
  if (yildiz > 0) { const s = Seri.hesap().bugunYildiz; setTimeout(() => gunlukHedefGoster(s - yildiz, s), 1700); }
  // Doğru / yanlış sayısı (puan bir soru sayısıysa)
  if (Number.isFinite(score) && Number.isFinite(total) && total >= 1 && total <= 100 && score <= total && !r.querySelector('.g-dy')) {
    const dy = document.createElement('div'); dy.className = 'g-dy';
    dy.innerHTML = `<span class="d">✔ <b>${score}</b></span><span class="y">✖ <b>${total - score}</b></span>`;
    const st = r.querySelector('.g-stars');
    st ? st.insertAdjacentElement('afterend', dy) : r.prepend(dy);
  }
  // Öğrencinin avatarı sevinir (avatarı yoksa neşeli yüz)
  if (!r.querySelector('.g-av')) {
    const av = document.createElement('div'); av.className = 'g-av y' + yildiz; av.setAttribute('aria-hidden', 'true');
    let ciz = '';
    try { const a = avatarOf(Auth.current()); if (a) ciz = avatarSvg(Object.assign({}, a, { agiz: yildiz >= 2 ? 'kahkaha' : 'gulumse', goz: yildiz >= 3 ? 'mutlu' : a.goz })); } catch (e) {}
    av.innerHTML = (ciz || `<span class="g-av-yuz">${yildiz >= 3 ? '🥳' : yildiz >= 2 ? '😄' : '🙂'}</span>`) + '<i class="p1">✦</i><i class="p2">✦</i><i class="p3">✦</i>';
    const h2 = r.querySelector('h2');
    h2 ? h2.insertAdjacentElement('afterend', av) : r.querySelector('.g-dy, .g-stars') ? (r.querySelector('.g-dy') || r.querySelector('.g-stars')).insertAdjacentElement('afterend', av) : r.prepend(av);
  }
  // Sıradaki oyun düğmesi
  const btns = r.querySelector('.g-result-btns');
  const s = siradakiOyun(game);
  if (btns && s && !btns.querySelector('.g-sonraki')) {
    const a = document.createElement('a');
    a.className = 'btn g-sonraki'; a.href = s.o.href;
    a.innerHTML = `<span>${s.gorev ? '🎯 Görevdeki oyun' : 'Sıradaki oyun'}</span><b>${esc(s.o.title)} ➜</b>`;
    a.addEventListener('click', () => { try { sessionStorage.setItem('hp-geri', JSON.stringify({ sayfa: s.o.href, url: 'oyun-adasi.html' })); } catch (e) {} });
    btns.appendChild(a);
  }
}

// Kupanın içinden her yöne konfeti patlaması
function konfetiPatlat(kaynak) {
  if (!kaynak || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const R = window.gercekRastgele || Math.random, r = kaynak.getBoundingClientRect();
  const kutu = document.createElement('div'); kutu.className = 'sv-patla'; kutu.setAttribute('aria-hidden', 'true');
  kutu.style.left = r.left + r.width / 2 + 'px'; kutu.style.top = r.top + r.height / 2 + 'px';
  const renk = ['#FFD84D', '#C8A2E8', '#9EE6C9', '#FF8FAB', '#7B4FA8', '#3D8FD1'];
  for (let n = 0; n < 80; n++) {
    const p = document.createElement('i'), a = R() * Math.PI * 2, d = 120 + R() * 260;
    p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', Math.sin(a) * d - 80 + 'px');
    p.style.setProperty('--r', (R() * 900 - 450) + 'deg');
    p.style.background = renk[n % renk.length];
    p.style.animationDelay = R() * 0.15 + 's';
    if (n % 3 === 0) p.style.borderRadius = '50%';
    kutu.appendChild(p);
  }
  document.body.appendChild(kutu);
  kaynak.classList.add('zipla');
  setTimeout(() => kutu.remove(), 2200);
}


// 🏆 Bitiş ekranı kupası: puan kupanın üstünde büyük yazılır; skor tablosu ortalamasının üstündeyse kupadan konfeti patlar
function kupaKur(r, game, score, total, yildiz) {
  if (r.classList.contains('sv-son') || r.querySelector('.g-kupa')) return; // Bilgi Şovu'nun kendi kupa gösterisi var
  const sk = r.querySelector('.g-score'); if (!sk) return;
  r.classList.add('g-kupali');
  const kupa = document.createElement('div');
  kupa.className = 'sv-kupa g-kupa'; kupa.setAttribute('aria-hidden', 'true'); kupa.textContent = '🏆';
  sk.insertAdjacentElement('afterend', kupa);
  (async () => {
    let iyi = yildiz >= 2;
    const oran = total ? Math.round(score / total * 100) : NaN;
    if (typeof sb !== 'undefined' && sb && /^[a-z0-9-]{1,40}$/.test(game) && Number.isFinite(oran)) {
      try {
        const { data } = await sb.rpc('sov_ortalama', { p_oyun: game });
        const o = data && data[0];
        if (o && Number(o.adet) >= 3) iyi = oran > Number(o.ortalama);
      } catch (e) {}
    }
    if (!iyi || !document.contains(kupa)) return;
    setTimeout(() => { const av = r.querySelector(".g-av"); konfetiPatlat(av && av.offsetParent ? av : kupa); if (yildiz < 2) confetti(); }, 700);
  })();
}

// 🏆 Herkese açık skor tablosu (skor-tablosu.sql): öğrenci adını yazıp skorunu kaydeder, ilk 10 görünür
const skorAdTemizle = s => String(s || '').replace(/[^A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû ]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20).trim();
function skorTablosuKur(alan, o) {
  if (!alan || typeof sb === 'undefined' || !sb) return;
  const u = typeof Auth !== 'undefined' && Auth.current ? Auth.current() : null;
  let adIlk = '';
  try { adIlk = u && u.name ? skorAdTemizle(u.name.split(' ')[0]) : (localStorage.getItem('hp-sov-ad') || ''); } catch (e) {}
  const fmt = n => Number(n).toLocaleString('tr-TR');
  alan.innerHTML = `<form class="sv-kaydet" autocomplete="off">
      <label>Skorunu adınla kaydet, skor tablosuna gir!</label>
      <div class="sv-kaydet-satir">
        <input class="input" maxlength="20" placeholder="Adın" aria-label="Adın" value="${esc(adIlk)}" required>
        <button class="btn btn-yellow" type="submit">💾 Kaydet</button>
      </div>
      <small>Skor tablosunu herkes görür; yalnızca <b>ilk adını</b> yaz.</small>
      <p class="form-error" role="alert" hidden></p>
    </form>
    <div class="sv-tablo"></div>`;
  const form = alan.querySelector('form'), inp = form.querySelector('input'), hata = form.querySelector('.form-error'), kutu = alan.querySelector('.sv-tablo');
  let benimId = null;
  const ciz = async () => {
    try {
      const { data, error } = await sb.from('sov_skorlar').select('id,ad,puan,dogru,toplam').eq('oyun', o.oyun).order('puan', { ascending: false }).order('created_at').limit(10);
      if (error) throw error;
      let sira = '';
      // Apple 1.2: kullanıcı içeriği için bildirme yolu (uygunsuz adlar yönetici tarafından silinir)
      const bildir = typeof CFG !== 'undefined' && CFG.contactEmail ? `<p class="sv-bildir"><a href="mailto:${CFG.contactEmail}?subject=${encodeURIComponent('Skor tablosu bildirimi')}&body=${encodeURIComponent('Oyun: ' + o.oyun + '\nUygunsuz bulduğum ad: ')}">🚩 Uygunsuz bir ad mı gördün? Bildir</a></p>` : '';
      if (benimId && !data.some(x => x.id === benimId)) {
        const { count } = await sb.from('sov_skorlar').select('id', { count: 'exact', head: true }).eq('oyun', o.oyun).gt('puan', o.puan);
        if (count != null) sira = `<p class="sv-sira">Sen <b>${count + 1}.</b> sıradasın. İlk 10'a girmek için bir daha dene!</p>`;
      }
      kutu.innerHTML = data.length ? `<h3>🏆 Skor Tablosu</h3><ol class="sv-liste">${data.map((x, j) => `<li class="${x.id === benimId ? 'ben' : ''}"><span class="sv-no">${['🥇', '🥈', '🥉'][j] || j + 1}</span><span class="sv-ad">${esc(x.ad)}</span><span class="sv-dogru">${x.dogru}/${x.toplam}</span><b>${o.yuzde ? '%' + x.puan : fmt(x.puan)}</b></li>`).join('')}</ol>${sira}${bildir}`
        : '<p class="sv-sira">Skor tablosu henüz boş. İlk sen kaydet! 🚀</p>';
    } catch (e) { alan.hidden = true; } // tablo yoksa ya da internet yoksa hiç gösterme
  };
  ciz();
  inp.addEventListener('input', () => { const v = inp.value.replace(/[^A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû ]/g, '').replace(/ {2,}/g, ' '); if (v !== inp.value) inp.value = v; hata.hidden = true; });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const ad = skorAdTemizle(inp.value);
    if (ad.length < 2) { hata.textContent = 'Adın en az 2 harf olmalı.'; hata.hidden = false; inp.focus(); return; }
    const btn = form.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Kaydediliyor…';
    try {
      const { data, error } = await sb.from('sov_skorlar').insert({ oyun: o.oyun, ad, puan: o.puan, dogru: o.dogru, toplam: o.toplam }).select('id').single();
      if (error) throw error;
      benimId = data.id;
      try { localStorage.setItem('hp-sov-ad', ad); } catch (x) {}
      form.innerHTML = `<p class="sv-kaydedildi">✅ <b>${esc(ad)}</b>, skorun kaydedildi!</p>`;
      ciz();
    } catch (err) {
      btn.disabled = false; btn.textContent = '💾 Kaydet';
      hata.textContent = err && /bekle/i.test(err.message || '') ? 'Biraz bekle, sonra tekrar kaydet.' : 'Kaydedilemedi. İnternet bağlantını kontrol et.';
      hata.hidden = false;
    }
  });
}

// ⚔️ Düello oyunu (?duello=…): üstte rakip bandı; ilk bitişte skor ve süre otomatik kaydedilir (tek deneme)
function duelloOyunu(stage) {
  const id = new URLSearchParams(location.search).get('duello');
  const bos = { bitti() {} };
  if (!id || typeof Duello === 'undefined') return bos;
  let d = null, hazir = false, yazildi = false, basla = null;
  stage.addEventListener('pointerdown', () => { if (basla == null) basla = performance.now(); }, true);
  const bant = document.createElement('div');
  bant.className = 'dl-oyun-bant'; bant.setAttribute('role', 'status');
  bant.innerHTML = '⚔️ Düello yükleniyor…';
  stage.insertAdjacentElement('beforebegin', bant);
  const yaz = html => { bant.innerHTML = html; };
  (async () => {
    const u = await Auth.refresh().catch(() => Auth.current());
    if (!u) return yaz('⚔️ Düello skorunun kaydedilmesi için <a href="giris.html">giriş yap</a>.');
    try { d = await Duello.get(id); } catch (e) { d = null; }
    if (!d) return yaz('⚔️ Bu düello bulunamadı. Oyunu yine de oynayabilirsin ama skor düelloya yazılmaz.');
    const du = duelloDurum(d, u.id);
    if (!du.ben || ![d.ogrenci_a, d.ogrenci_b].includes(u.id)) return yaz('⚔️ Bu düello senin değil; skorun yazılmaz.');
    if (du.ben.s) return yaz(`⚔️ Bu düelloyu zaten oynadın (skorun <b>${skorYaz(du.ben.s)}</b>). Tek deneme hakkın vardı; bu oyun düelloya sayılmaz. <a href="odevlerim.html#duellolar">Sonuca bak ›</a>`);
    if (du.davet) return yaz(du.sonuc === 'davet' ? '⚔️ Bu düello daveti henüz kabul edilmedi; skor yazılmaz. <a href="odevlerim.html#duellolar">Düellolarım ›</a>' : '⚔️ Bu düello daveti kabul edilmedi; skor yazılmaz.');
    if (du.bitti) return yaz('⚔️ Bu düellonun süresi doldu; skor yazılmaz.');
    hazir = true;
    yaz(`⚔️ <b>Düello:</b> ${esc(du.rakip.ad)} ile · <b>tek deneme</b> · bitirince skorun ve süren otomatik kaydedilir. Beraberlikte hızlı olan kazanır!`);
  })();
  return {
    async bitti(score, total) {
      if (!hazir || yazildi) return;
      yazildi = true;
      if (!Number.isFinite(score)) { yaz('⚔️ Bu oyunun skoru okunamadı. Skorunu <a href="odevlerim.html#duellolar">Ödevlerim › Düellolar</a> bölümünden elle girebilirsin.'); return; }
      const row = { duello_id: d.id, skor: Math.max(0, Math.round(score)), toplam: Number.isFinite(total) && total > 0 ? Math.round(total) : null, sure_ms: basla == null ? null : Math.round(performance.now() - basla), kaynak: 'oto', onay: true };
      try {
        await Duello.skorYaz(row);
        yaz(`⚔️ Düello skorun kaydedildi: <b>${skorYaz(row)}</b>${row.sure_ms != null ? ' · ' + sureYaz(row.sure_ms) : ''}. <a href="odevlerim.html#duellolar">Sonuca bak ›</a>`);
        toast('⚔️ <b>Düello skorun kaydedildi!</b> Rakibin oynayınca sonucu Ödevlerim sayfasında göreceksin.', 5000);
      } catch (e) { yaz('⚔️ Skor kaydedilemedi (zaten kayıtlı olabilir ya da internet yok). <a href="odevlerim.html#duellolar">Düellolarım ›</a>'); }
    },
  };
}

// Öğrenci bir oyunu bitirince: bu oyun bir ödevdeyse ilerlemeyi bildir
async function odevKontrol(game) {
  const u = Auth.current();
  if (!u || u.role === 'ogretmen' || typeof Odev === 'undefined') return;
  try {
    const odevler = (await Odev.mine()).filter(o => o.oyunlar.includes(game));
    if (!odevler.length) return;
    const ilk = odevler.reduce((m, o) => (o.created_at < m ? o.created_at : m), odevler[0].created_at);
    const plays = (await Odev.myPlays(ilk)).map(p => ({ ...p, event: 'bitirdi' }));
    for (const o of odevler) {
      const d = odevIlerleme(o, plays), s = d.oyun[game];
      if (!s.bitti || Date.now() - new Date(s.at) > 120000) continue; // bu oyun şimdi tamamlanmadıysa geç
      if (d.tamam) { toast(`📚 <b>Ödev tamamlandı!</b> ${esc(o.baslik)} 🎉`, 5000); confetti(); }
      else toast(`📚 Ödevden bir oyun tamam: <b>${d.biten}/${d.toplam}</b> · ${esc(o.baslik)}`, 4500);
      return;
    }
    // Bitirdi ama yıldız ölçütü tutmadıysa haber ver
    const eksik = odevler.find(o => o.min_yildiz && !odevIlerleme(o, plays).oyun[game].bitti);
    if (eksik) toast(`📚 Bu oyun ödevinde: <b>en az ${eksik.min_yildiz} yıldız</b> gerekiyor. Bir daha dene!`, 4500);
  } catch (e) { /* ödev kontrolü oyunu bölmesin */ }
}

// ---- Yanlış cevap toplayıcı (öğretmen takibi) ----
// Oyunlar yanlışı .wrong / .pg-fb.no / .bad / .g-timeout ile gösterir. Hangi soruda, öğrencinin ne cevap verdiği
// ve (ekranda görünüyorsa) doğru cevap kaydedilir. Aynı soruda tekrar yanlış → deneme sayısı (n) artar.
function Yanlislar(stage) {
  const SORU = '.yn-adim, .qbox, .fy-qbox, .g-question, .g-q, .pg-step, .cb-soru, .pz-soru';
  const YANLIS = '.wrong, .pg-fb.no, .bad, .g-timeout';
  const MAX = 20, UZ = 140;
  let liste = [], bu = new Set();
  const temiz = (t, n = UZ) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, n);
  // Şık düğmelerindeki "A", "B" harf etiketlerini at
  const yazi = el => (el ? temiz(el.innerText || el.textContent).replace(/^[A-F]\s(?=\S)/, el.matches('.g-opt, .yn-opt') ? '' : '$&') : '');
  // Yanlış öğesinden yukarı çıkıp soru metnini içeren en yakın kapsayıcıyı bul
  function kapsam(el) {
    const adim = el.closest('.yn-adim');
    if (adim) return { kap: adim, soru: adim };
    for (let x = el; x && x !== stage.parentElement; x = x.parentElement) {
      if (x.matches(SORU)) return { kap: x.parentElement || x, soru: x };
      const q = x.querySelector(SORU);
      if (q) return { kap: x, soru: q };
    }
    return null;
  }
  function soruMetni(soru) {
    if (!soru.classList.contains('yn-adim')) return temiz(yazi(soru).replace(/^\d+\. ?Soru\s*/, ''), 200);
    // "3. Soru · Başlık → Adım 2: adım sorusu"
    const bas = stage.querySelector('.yn-soru-bas'), no = soru.querySelector('.yn-adim-no');
    return temiz(`${bas ? yazi(bas) + ' → ' : ''}${no ? `Adım ${yazi(no)}: ` : ''}${yazi(soru.querySelector('.yn-adim-s') || soru)}`, 200);
  }
  const dogruCevap = fb => { const m = yazi(fb).match(/doğru(?:su)?(?: cevap)?\s*[:：]?\s*(.+)$/i); return m ? temiz(m[1].split(/\.\s+/)[0].replace(/\.$/, '')) : ''; };
  function ekle(s, v, d) {
    const e = liste.find(x => x.s === s);
    if (bu.has(s)) { if (e) { if (!e.v && v) e.v = v; if (!e.d && d) e.d = d; } return; }
    bu.add(s);
    if (e) { e.n++; if (v) e.v = v; if (d) e.d = d; return; }
    if (liste.length < MAX) liste.push({ s, v, d, n: 1 });
  }
  function kaydet(el) {
    if (el.closest('.g-result')) return; // bitiş ekranındaki özetler yeni hata değildir
    // Aynı tıklamadaki geri bildirim, az önce kaydedilen hataya aittir: yalnızca doğru cevabı tamamla
    if (el.classList.contains('pg-fb') && bu.size) {
      const e = liste.find(x => bu.has(x.s));
      if (e && !e.d) e.d = dogruCevap(el);
      return;
    }
    // Eşleştirme: soldaki kart soru, sağdaki yanlış kart öğrencinin seçimi
    if (el.classList.contains('g-tile')) {
      if (!el.classList.contains('L')) return;
      const kol = el.closest('.g-match');
      return ekle(temiz('Eşleştir: ' + yazi(el), 200), yazi(kol.querySelector('.g-tile.R.wrong')), yazi(kol.querySelector(`.g-tile.R[data-k="${el.dataset.k}"]`)));
    }
    const k = kapsam(el);
    if (!k) return;
    const s = soruMetni(k.soru);
    if (!s) return;
    let v = '';
    if (el.matches('input, select, textarea')) v = el.value;
    else if (el.classList.contains('g-timeout')) v = '⏰ Süre doldu';
    else if (!el.classList.contains('pg-fb')) v = yazi(el);
    if (!v) {
      const btn = k.kap.querySelector('.wrong:not(.pg-fb)'), inp = k.kap.querySelector('input.bad, input:not([type=hidden]), select');
      v = btn ? yazi(btn) : inp ? inp.value : '';
    }
    const sag = k.kap.querySelector('.right:not(.wrong)'), fb = k.kap.querySelector('.pg-fb.no');
    ekle(s, temiz(v), sag ? yazi(sag) : fb ? dogruCevap(fb) : '');
  }
  new MutationObserver(ms => {
    bu = new Set();
    const adaylar = new Set();
    for (const m of ms) {
      if (m.type === 'attributes') {
        const el = m.target, once = (m.oldValue || '').split(/\s+/);
        if (el.matches(YANLIS) && !once.some(c => c === 'wrong' || c === 'no' || c === 'bad')) adaylar.add(el);
      } else m.addedNodes.forEach(n => {
        if (n.nodeType !== 1) return;
        if (n.matches(YANLIS)) adaylar.add(n);
        n.querySelectorAll(YANLIS).forEach(x => adaylar.add(x));
      });
    }
    // Önce düğmeler (öğrencinin cevabı), sonra geri bildirim (doğru cevabı tamamlar)
    [...adaylar].sort((a, b) => a.classList.contains('pg-fb') - b.classList.contains('pg-fb')).forEach(el => { try { kaydet(el); } catch (e) {} });
  }).observe(stage, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  return { al() { const d = liste; liste = []; return d; } };
}

// ---- 🔥 Seri ve ⭐ yıldızlar (yalnızca bu cihazda tutulur) ----
// Günde en az 1 oyun bitirmek seriyi sürdürür. Her hafta (Pzt-Paz) kaçırılan 1 gün “seri koruyucu” ile köprülenir.
const Seri = (() => {
  const KEY = 'hp-seri-v1';
  const gunAd = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const oku = () => { try { return Object.assign({ gunler: [], oyun: {}, enUzun: 0 }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { gunler: [], oyun: {}, enUzun: 0 }; } };
  const yaz = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  const hafta = d => { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return gunAd(x); };
  function hesap(v = oku()) {
    const set = new Set(v.gunler), bugun = new Date();
    const d = new Date(bugun); if (!set.has(gunAd(d))) d.setDate(d.getDate() - 1);
    let seri = 0; const korunan = new Set(); let kullanilanKoruyucu = null;
    for (let i = 0; i < 400; i++) {
      const g = gunAd(d);
      if (set.has(g)) { seri++; d.setDate(d.getDate() - 1); continue; }
      const once = new Date(d); once.setDate(once.getDate() - 1);
      const h = hafta(d);
      if ((seri > 0 || i === 0) && set.has(gunAd(once)) && !korunan.has(h)) { korunan.add(h); if (!kullanilanKoruyucu) kullanilanKoruyucu = g; d.setDate(d.getDate() - 1); continue; }
      break;
    }
    const bugunTamam = set.has(gunAd(bugun));
    const koruyucuVar = !korunan.has(hafta(bugun));
    const yildiz = Object.values(v.oyun).reduce((a, b) => a + b, 0);
    return { seri, bugunTamam, koruyucuVar, yildiz, enUzun: Math.max(v.enUzun || 0, seri), oyun: v.oyun, bugunOyunlar: v.bugun && v.bugun.g === gunAd(bugun) ? v.bugun.liste : [], bugunYildiz: v.bugun && v.bugun.g === gunAd(bugun) ? (v.bugun.yildiz || 0) : 0, gunlukTam: v.gunlukTam || 0 };
  }
  function kaydet(oyun, yildiz) {
    const v = oku(), g = gunAd(new Date()), ilk = !v.gunler.includes(g);
    if (ilk) v.gunler = [...v.gunler, g].slice(-120);
    v.oyun[oyun] = Math.max(v.oyun[oyun] || 0, yildiz || 0);
    if (!v.bugun || v.bugun.g !== g) v.bugun = { g, liste: [], yildiz: 0 };
    if (!v.bugun.liste.includes(oyun)) v.bugun.liste.push(oyun);
    const oncekiY = v.bugun.yildiz || 0;
    v.bugun.yildiz = oncekiY + Math.max(0, Math.min(3, yildiz || 0));
    if (oncekiY < 25 && v.bugun.yildiz >= 25) v.gunlukTam = (v.gunlukTam || 0) + 1; // 5 seviye × 5 yıldız
    const h = hesap(v); v.enUzun = h.enUzun;
    yaz(v);
    if (ilk) setTimeout(() => toast(h.seri > 1 ? `🔥 Serin <b>${h.seri} gün</b> oldu! Yarın da gel, seriyi sürdür.` : '🔥 Bugünün hedefi tamam! Serin başladı.', 4200), 900);
  }
  return { hesap, kaydet };
})();

// ---- Oyun Adası: adalar ve oyun sırası (Oyun Adası sayfası ve bitiş ekranındaki "Sıradaki oyun" kullanır) ----
const ADA_EK = { 'yanilgi-negatif-kesir.html': { icon: '🐸', title: '0’dan Zıpla: Negatif Kesirler', text: 'Negatif kesirleri sayı doğrusunda doğru uçtan say', grades: [7], unit: 'Sayılar ve Nicelikler (1)', etkinlik: true } };
const ADA_LISTESI = [
  { id: 'sayilar', ad: 'Sayılar Adası', renk: '#9EE6C9', koyu: '#2E9E78', x: 10, y: 72, oyunlar: ['basamak-degeri', 'zihinden-toplama', 'zihinden-cikarma', 'yuvarlama', 'parkur-carpan', 'carpim-merdiveni', 'cekirge', 'termometre', 'kazi', 'us-kulesi', 'ters-cevir-eksisi', 'karekokten-kacis', 'kare-bahce', 'tam-kare', 'iki-kare-farki'] },
  { id: 'yarisma', ad: 'Yarışma Adası', renk: '#FFD3E0', koyu: '#C2577D', x: 26, y: 30, oyunlar: ['kareler-sovu', 'kare-esles', 'geometri-sovu', 'alan-kapmaca', 'sinif-yarisi'] },
  { id: 'kesirler', ad: 'Kesirler Adası', renk: '#FFE07A', koyu: '#C99A12', x: 42, y: 70, oyunlar: ['cay-bardagi', 'serit-modeli', 'ondalik-market', 'ondalik-cark', 'ondalik-bolme', 'ondalik-yilan', 'yanilgi-negatif-kesir', 'limonata-orani'] },
  { id: 'geometri', ad: 'Geometri Adası', renk: '#D9BDF2', koyu: '#7B4FA8', x: 58, y: 28, oyunlar: ['aci-ustasi', 'ikizkenar', 'aci-boyama', 'saat-aci', 'es-dogru', 'kayip-hazine', 'pergel', 'bahce-mimari', 'cember-ucgen', 'parkur', 'yaricap-tasi', 'katla-kes', 'alan-atolyesi', 'acinim', 'acinim-katla', 'prizmalar', 'kup-gorunum'] },
  { id: 'yeninesil', ad: 'Yeni Nesil Problem Çözme Adası', kisa: 'Yeni Nesil Adası', renk: '#FFC2A3', koyu: '#D2622D', x: 90, y: 30, oyunlar: ['yeni-nesil-carpanlar', 'yeni-nesil-veri', 'esit-aralik', 'fayans', 'ekok-hizala', 'katlama-ozdeslik'] },
];
function adaOyunu(slug) {
const h = slug + '.html', b = BUILTIN_GAMES.find(g => g.href === h);
return b ? { slug, href: h, icon: b.icon, title: b.title, text: b.text, grades: b.grades, unit: b.unit, units: b.units } : ADA_EK[h] ? Object.assign({ slug, href: h }, ADA_EK[h]) : null;
}
const adaGorunen = (A, sinif) => A.oyunlar.map(adaOyunu).filter(o => o && (!sinif || o.grades.includes(sinif)));
// Günün görevi: her gün, seçili sınıfa göre farklı adalardan 3 oyun
function gunGoreviListe(sinif) {
  const gun = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const adalar = ADA_LISTESI.map(A => adaGorunen(A, sinif)).filter(l => l.length);
  const secilen = [];
  for (let i = 0; secilen.length < 3 && i < 12 && adalar.length; i++) {
    const l = adalar[(gun + i) % adalar.length], o = l[(gun * 7 + i * 3) % l.length];
    if (!secilen.some(s => s.slug === o.slug)) secilen.push(o);
  }
  return secilen;
}

// ---- Çalışma kâğıtları (PDF) ----
const WORKSHEETS = [
  { pdf: 'materyal/nokta-dogru-parcasi-isin-dogru.pdf', cevapId: 'nokta-dogru', thumb: 'materyal/nokta-dogru-parcasi-isin-dogru.png', title: 'Nokta, Doğru Parçası, Işın, Doğru', text: 'Keşif, Kavrayış, Meydan Okuma ve Zirve aşamalarıyla 24 özgün soru.', grade: 5, unit: 'Geometrik Şekiller', info: '4 sayfa · 24 soru', color: 'l' },
  { pdf: 'materyal/aci-olcme.pdf', cevapId: 'aci-olcme', thumb: 'materyal/aci-olcme.png', title: 'Açı Ölçme', text: 'Keşif ve Kavrayış aşamalarıyla 12 özgün soru: açının sembolle gösterimi ve açıölçerle ölçme.', grade: 5, unit: 'Geometrik Şekiller', info: '2 sayfa · 12 soru', color: 'y' },
  { pdf: 'materyal/cemberin-temel-elemanlari.pdf', cevapId: 'cember-elemanlari', thumb: 'materyal/cemberin-temel-elemanlari.png', title: 'Çemberin Temel Elemanları', text: 'Keşif, Kavrayış, Meydan Okuma ve Zirve aşamalarıyla 24 özgün soru: merkez, yarıçap ve çap.', grade: 5, unit: 'Geometrik Şekiller', info: '4 sayfa · 24 soru', color: 'm' },
  { pdf: 'materyal/dikme-cizme.pdf', cevapId: 'dikme-cizme', thumb: 'materyal/dikme-cizme.png', title: 'Dikme Çizme', text: 'Keşif ve Kavrayış aşamalarıyla 12 özgün soru: gönye kullanma, dikme çizme ve en kısa uzaklık.', grade: 5, unit: 'Geometrik Şekiller', info: '2 sayfa · 12 soru', color: 'l' },
  { pdf: 'materyal/es-dogru-paralellik.pdf', cevapId: 'es-dogru-paralellik', thumb: 'materyal/es-dogru-paralellik.png', title: 'Eş Doğru Parçaları ve Paralellik', text: 'Keşif ve Kavrayış aşamalarıyla 12 özgün soru: kareli zeminde eş doğru parçaları, eşit uzaklık ve paralel doğrular.', grade: 5, unit: 'Geometrik Şekiller', info: '2 sayfa · 12 soru', color: 'm' },
  { pdf: 'materyal/aci-cesitleri-es-acilar.pdf', cevapId: 'aci-cesitleri-es-acilar', thumb: 'materyal/aci-cesitleri-es-acilar.png', title: 'Açı Çeşitleri ve Eş Açılar', text: 'Keşif ve Kavrayış aşamalarıyla 12 özgün soru: dar, dik, geniş ve doğru açılar, eş açılar, gönye ve kareli zemin.', grade: 5, unit: 'Geometrik Şekiller', info: '2 sayfa · 12 soru', color: 'm' },
  { pdf: 'materyal/dogrularin-durumlari.pdf', cevapId: 'dogrularin-durumlari', thumb: 'materyal/dogrularin-durumlari.png', title: 'Doğruların Birbirine Göre Durumları', text: 'Keşif ve Kavrayış aşamalarıyla 12 özgün soru: paralel, kesişen, dik kesişen ve çakışık doğrular, kareli zemin.', grade: 5, unit: 'Geometrik Şekiller', info: '2 sayfa · 12 soru', color: 'm' },
  { pdf: 'materyal/dikdortgen-cevre.pdf', cevapId: 'dikdortgen-cevre', thumb: 'materyal/dikdortgen-cevre.png', title: 'Dikdörtgenin Çevre Uzunluğu', text: 'Çevresi verilen dikdörtgenin kenarları: Keşif aşamasında 6 özgün soru. Ders Modu ile birlikte kullanılabilir.', grade: 5, unit: 'Geometrik Nicelikler', info: '1 sayfa · 6 soru', color: 'm' },
  { pdf: 'materyal/nokta-dogru-isin.pdf', thumb: 'materyal/nokta-dogru-isin.png', title: 'Nokta, Doğru, Işın ve Doğru Parçası', text: 'Sembol gösterimleri, modeller, doğru parçası sayma, çizim ve doğru-yanlış soruları.', grade: 5, unit: 'Geometrik Şekiller', info: '12 soru · 2 sayfa', color: 'l' },
  { pdf: 'materyal/cevre-alan-kes-yapistir.pdf', thumb: 'materyal/cevre-alan-kes-yapistir.png', tur: 'set', title: 'Çevre ve Alan · Kes Yapıştır', text: 'Bahçeleri çitle çevir, dikdörtgenleri birim karelerle kapla, sonra aynı uzunluktaki çitle farklı bahçeler kur. Yazdırırken Gerçek boyut (%100) seçin.', grade: 5, unit: 'Geometrik Nicelikler', info: '3 sayfa · A, B ve C etkinliği', color: 'm' },
  { pdf: 'materyal/basamak-degeri-paketi.pdf', thumb: 'materyal/basamak-degeri-paketi.png', tur: 'set', title: 'Basamak Değeri ve Çözümleme · Öğretmen Paketi', text: 'Öğretmen rehberi, rakam ve basamak kartları, oyun parası ile banka görevleri, Sayı Dedektifi, Hata Avcısı, boş basamak tablosu, çıkış kartları ve cevap anahtarı.', grade: 5, unit: 'Sayılar ve Nicelikler (1)', info: '11 sayfa · kartlar + çalışma kâğıdı', color: 'y' },
  { pdf: 'materyal/carpan-agaci-paketi.pdf', thumb: 'materyal/carpan-agaci-paketi.png', tur: 'set', title: 'Çarpan Ağacı · Kes-Yapıştır Öğretmen Paketi', text: 'Asal sayılar ağacın meyveleri! Yaprak (bileşik) ve elma (asal) kartlarıyla çarpan ağaçları, Aynı Sayı Farklı Ağaç, Sepet Ayıklama, çıkış kartları ve cevap anahtarı.', grade: 6, unit: 'Sayılar ve Nicelikler (1)', info: '8 sayfa · kes-yapıştır kartlar', color: 'm' },
  { pdf: 'materyal/carpim-carki-paketi.pdf', thumb: 'materyal/carpim-carki-paketi.png', tur: 'set', title: 'Çarpım ve Kuvvet Çarkları · Kes-Birleştir Seti', text: 'Döndürülebilir 6 çark: 7 ×, 8 ×, (−4) ×, 2ⁿ, kare sayılar ve boş şablon. Çevir, söyle, kapağı kaldırıp kontrol et! Çark görevleri, cevap anahtarı ve öğretmen rehberiyle.', grade: 5, grades: [5, 6, 7, 8], unit: 'Sayılar ve Nicelikler (1)', info: '9 sayfa · 6 çark + görev kâğıdı', color: 'y' },
  { pdf: 'materyal/aci-turleri-testi.pdf', cevapId: 'aci-turleri', thumb: 'materyal/aci-turleri-testi.png', tur: 'test', title: 'Açı Türleri · 4 Aşamalı Test', text: 'Keşif, Kavrayış, Meydan Okuma ve Zirve aşamalarıyla 23 özgün soru: açıölçer okuma, dar-dik-geniş-doğru açı, eş açılar, tümler-bütünler ve gerçek yaşam bağlamları. Cevap anahtarı ve kısa çözümler öğretmen hesabıyla görünür.', grade: 5, unit: 'Geometrik Şekiller', info: '4 sayfa · 23 soru', color: 'l' },
];

// ---- Ortak çarpan algoritması (fayans, eşit aralık): öğrenci bölen merdivenini ekrandaki klavyeyle kendisi doldurur ----
const asalMi_ = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
function carpanAlgoritmasi(kutu, sayilar, tur, bitince) {
  const ad = tur === 'ebob' ? 'EBOB' : 'EKOK';
  const satirlar = [sayilar.slice()], bolenler = [], daire = new Set();
  let asama = 'bol', p = null, yeni = [], yaz = '', klavye = false, mesaj = '', hata = false;
  const son = () => satirlar[satirlar.length - 1];
  const ortakMi = i => satirlar[i].every(n => n % bolenler[i] === 0);
  const carpanlar = () => (tur === 'ebob' ? bolenler.filter((x, i) => ortakMi(i)) : bolenler);
  const sonucDeger = () => carpanlar().reduce((a, b) => a * b, 1);
  const hucre = () => `<button class="fy-al-h aktif${hata ? ' hata' : ''}" data-ac="1" aria-label="Sayı yaz">${yaz || '?'}</button>`;
  function ciz() {
    let rows = satirlar.map((r, i) => {
      let sag = '';
      if (i < bolenler.length) sag = tur === 'ebob' && asama !== 'bol'
        ? `<button class="fy-al-p${daire.has(i) ? ' daire' : ''}" data-i="${i}" ${asama === 'daire' ? '' : 'disabled'}>${bolenler[i]}</button>`
        : `<span class="fy-al-p">${bolenler[i]}</span>`;
      else if (asama === 'bol' && i === satirlar.length - 1) sag = p === null ? hucre() : `<span class="fy-al-p">${p}</span>`;
      return `<tr>${r.map(n => `<td>${n}</td>`).join('')}<td class="fy-al-bol">${sag}</td></tr>`;
    }).join('');
    if (asama === 'bol' && p !== null) {
      const j = yeni.length;
      rows += `<tr>${son().map((n, k) => `<td>${k < j ? yeni[k] : k === j ? hucre() : '<span class="fy-al-h bos"></span>'}</td>`).join('')}<td class="fy-al-bol"></td></tr>`;
    }
    const yon = asama === 'bol' ? 'Sayılardan en az birini bölen bir <b>asal sayı</b> yaz. Hepsi <b>1</b> olunca dur.'
      : asama === 'daire' ? 'Hepsini birden bölen <b>ortak asal çarpanlara</b> dokunup <b>yuvarlak içine al</b>.'
      : asama === 'sonuc' ? (tur === 'ebob' ? 'Yuvarlak içindekileri çarp: <b>EBOB</b> kaç?' : 'Sağdaki <b>bütün</b> bölenleri çarp: <b>EKOK</b> kaç?') : '';
    const sonucSatir = asama === 'sonuc' ? `<p class="fy-al-son">${ad}(${sayilar.join(', ')}) = ${hucre()}</p>`
      : asama === 'bitti' ? `<p class="fy-al-son ok">${ad}(${sayilar.join(', ')}) = ${carpanlar().join(' × ')} = <b>${sonucDeger()}</b></p>` : '';
    const tuslar = klavye && (asama === 'bol' || asama === 'sonuc')
      ? `<div class="fy-al-kl">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(d => `<button data-k="${d}">${d}</button>`).join('')}<button data-k="sil" aria-label="Sil">⌫</button><button data-k="ok" class="tamam" aria-label="Tamam">✓</button></div>` : '';
    kutu.innerHTML = `<h3>🧮 Çarpan algoritması</h3>${yon ? `<p class="fy-al-yon">${yon}</p>` : ''}
      <table class="fy-al-tablo"><tbody>${rows}</tbody></table>
      ${asama === 'daire' ? '<div class="fy-al-ort"><button class="btn btn-yellow fy-al-kontrol">Kontrol Et</button></div>' : ''}
      ${sonucSatir}${tuslar}
      <p class="fy-al-fb${mesaj.startsWith('✗') ? ' no' : ''}" aria-live="polite">${mesaj}</p>`;
    const ac = kutu.querySelector('[data-ac]');
    if (ac) ac.addEventListener('click', () => { klavye = true; ciz(); });
    kutu.querySelectorAll('.fy-al-kl [data-k]').forEach(b => b.addEventListener('click', () => tus(b.dataset.k)));
    kutu.querySelectorAll('.fy-al-p[data-i]').forEach(b => b.addEventListener('click', () => {
      if (asama !== 'daire') return; const i = +b.dataset.i; daire.has(i) ? daire.delete(i) : daire.add(i); mesaj = ''; ciz();
    }));
    const k = kutu.querySelector('.fy-al-kontrol');
    if (k) k.addEventListener('click', () => {
      const yanlis = bolenler.map((x, i) => i).filter(i => ortakMi(i) !== daire.has(i));
      if (!yanlis.length) { asama = 'sonuc'; yaz = ''; mesaj = '✓ Doğru! Ortak asal çarpanları buldun.'; }
      else { const f = yanlis.find(i => daire.has(i)); mesaj = f !== undefined ? `✗ ${bolenler[f]} o satırdaki sayıların hepsini bölmedi.` : '✗ Hepsini birden bölen bir asal çarpan daha var.'; }
      ciz();
    });
  }
  function tus(t) {
    hata = false;
    if (t === 'sil') { yaz = yaz.slice(0, -1); ciz(); return; }
    if (t !== 'ok') { if (yaz.length < 5) yaz += t; ciz(); return; }
    if (!yaz) return;
    const v = +yaz; yaz = '';
    if (asama === 'sonuc') {
      if (v === sonucDeger()) { asama = 'bitti'; mesaj = `✓ Harika! ${ad} = ${v}`; ciz(); if (bitince) bitince(kutu); return; }
      else { hata = true; mesaj = `✗ Tekrar çarp: ${carpanlar().join(' × ')} = ?`; }
      ciz(); return;
    }
    if (p === null) {
      if (!asalMi_(v)) { hata = true; mesaj = `✗ ${v} asal sayı değil.`; }
      else if (!son().some(n => n % v === 0)) { hata = true; mesaj = `✗ ${v}, sayıların hiçbirini tam bölmüyor.`; }
      else {
        // bölen doğruysa alt satırı oyun kendisi yazar: bölünen sayı bölünür, bölünmeyen aynen iner
        bolenler.push(v); satirlar.push(son().map(n => (n % v === 0 ? n / v : n)));
        mesaj = son().every(x => x === 1) ? '✓ Hepsi 1 oldu!' : `✓ ${v} ile böldük.`;
        if (son().every(x => x === 1)) asama = tur === 'ebob' ? 'daire' : 'sonuc';
      }
      ciz(); return;
    }
    const n = son()[yeni.length], beklenen = n % p === 0 ? n / p : n;
    if (v !== beklenen) { hata = true; mesaj = n % p === 0 ? `✗ ${n} ÷ ${p} = ? Tekrar dene.` : `✗ ${n}, ${p}’ye bölünmüyor; aynen aşağı yaz.`; ciz(); return; }
    yeni.push(v); mesaj = '';
    if (yeni.length === sayilar.length) {
      bolenler.push(p); satirlar.push(yeni); p = null; yeni = [];
      if (son().every(x => x === 1)) { asama = tur === 'ebob' ? 'daire' : 'sonuc'; mesaj = '✓ Hepsi 1 oldu!'; }
    }
    ciz();
  }
  const tustakim = e => {
    if (!kutu.isConnected) { document.removeEventListener('keydown', tustakim); return; }
    if (!klavye || !(asama === 'bol' || asama === 'sonuc') || (e.target.closest && e.target.closest('input,textarea'))) return;
    if (/^[0-9]$/.test(e.key)) tus(e.key); else if (e.key === 'Backspace') tus('sil'); else if (e.key === 'Enter') tus('ok'); else return;
    e.preventDefault();
  };
  document.addEventListener('keydown', tustakim);
  ciz();
}


// ---- Ortak ondalık işlem paneli (ondalık çark, alışveriş problemleri) ----
// o = { a: {v, b}, b: {v, b}, op: '+' | '−', s }: v yüzde bir cinsinden tam sayı, b gösterilen ondalık basamak sayısı
const ondalikPanel = (() => {
  const N = 9;
  const sec = a => a[Math.floor(Math.random() * a.length)];
  const yaz = x => { const t = Math.floor(x.v / 100), o = x.v % 100; return x.b === 0 ? String(t) : x.b === 1 ? `${t},${o / 10}` : `${t},${String(o).padStart(2, '0')}`; };
  const parca = x => { const [t, o = ''] = yaz(x).split(','); return { t, o }; };
  const duz = v => { const t = Math.floor(v / 100), o = v % 100; return o === 0 ? String(t) : o % 10 === 0 ? `${t},${o / 10}` : `${t},${String(o).padStart(2, '0')}`; };
const kutla = () => { try { Ses.cal('parilti'); } catch (e) {} };

// ---- Sağ panel: iki sayıyı kaydırıp virgülleri hizala, sonucu basamak basamak yaz ----
const panel = (yer, o, bitir, ilkMesaj) => {
  const A = parca(o.a), B = parca(o.b);
  const D = Math.max(A.o.length, B.o.length), S = parca({ v: o.s, b: D });
  // Başlangıç: iki sayı da sağa yaslı (sık yapılan hata); virgüller zaten hizalıysa alttakini biraz kaydır
  const sag = N - 3; // sayılar tahtanın ortasına yakın başlasın (sağa taşmasın)
  const vk = p => sag - p.o.length; // sağa yaslıyken virgülün sütunu
  let ka = vk(A), kb = vk(B);
  if (ka === kb) kb += sec([-2, -1, 1]);
  const sinir = (p, k) => Math.max(p.t.length, Math.min(N - 1 - p.o.length, k));
  ka = sinir(A, ka); kb = sinir(B, kb);
  let hizali = false, bitti = false;

  yer.innerHTML = `
    <div class="oc-tahta" style="--n:${N}">
      <div class="oc-izgara">${Array.from({ length: N }, (_, i) => `<span data-c="${i}"></span>`).join('')}</div>
      <div class="oc-satir" data-r="a"></div>
      <div class="oc-satir" data-r="b"><span class="oc-isaret">${o.op}</span></div>
      <div class="oc-cizgi"></div>
      <div class="oc-sonuc" hidden></div>
    </div>
    <div class="oc-kaydir">
      <div><small>Üstteki</small><button type="button" class="btn-ghost-dark" data-r="a" data-k="-1" aria-label="Üstteki sayıyı sola kaydır">◀</button><button type="button" class="btn-ghost-dark" data-r="a" data-k="1" aria-label="Üstteki sayıyı sağa kaydır">▶</button></div>
      <div><small>Alttaki</small><button type="button" class="btn-ghost-dark" data-r="b" data-k="-1" aria-label="Alttaki sayıyı sola kaydır">◀</button><button type="button" class="btn-ghost-dark" data-r="b" data-k="1" aria-label="Alttaki sayıyı sağa kaydır">▶</button></div>
    </div>
    <p class="oc-durum" aria-live="polite"></p>
    <div class="aci-actions oc-kontrol" hidden><button type="button" class="btn btn-yellow">✓ Kontrol Et</button></div>`;

  const satirA = yer.querySelector('[data-r="a"].oc-satir'), satirB = yer.querySelector('[data-r="b"].oc-satir');
  const hucreler = (p, k, sifir) => {
    const h = [];
    [...p.t].forEach((d, i) => h.push({ c: k - p.t.length + i, d }));
    if (p.o || sifir) h.push({ c: k, d: ',', vir: 1, hayalet: !p.o });
    [...p.o].forEach((d, i) => h.push({ c: k + 1 + i, d }));
    if (sifir) for (let i = p.o.length; i < D; i++) h.push({ c: k + 1 + i, d: '0', hayalet: 1 });
    return h;
  };
  const ciz = () => {
    [[satirA, A, ka], [satirB, B, kb]].forEach(([s, p, k]) => {
      s.querySelectorAll('.oc-r').forEach(x => x.remove());
      s.classList.toggle('hz', hizali);
      s.insertAdjacentHTML('beforeend', hucreler(p, k, hizali).map((x, i, h) => `<span class="oc-r${i === 0 ? ' ilk' : ''}${i === h.length - 1 ? ' son' : ''}${x.vir ? ' vir' : ''}${x.hayalet ? ' hayalet' : ''}" style="--c:${x.c}">${x.d}</span>`).join(''));
      s.style.setProperty('--k', k);
    });
    yer.querySelector('.oc-tahta').classList.toggle('hizali', hizali);
    yer.querySelector('.oc-durum').innerHTML = hizali
      ? '✅ Virgüller alt alta! Boş basamaklara <b>0</b> yazılmış gibi düşün. Şimdi sonucu <b>sağdan sola</b> kutulara yaz.'
      : (ilkMesaj || '👆 Sayıları <b>sürükle</b> ya da oklarla kaydır: <b>virgül virgülün altına</b> gelsin.');
  };
  const kontrolEt = () => {
    if (hizali || bitti) return;
    if (ka === kb) { hizali = true; ciz(); sonucKur(); kutla(); }
  };
  const kaydir = (r, k) => {
    if (hizali || bitti) return;
    if (r === 'a') ka = sinir(A, k); else kb = sinir(B, k);
    ciz(); kontrolEt();
  };
  yer.querySelectorAll('.oc-kaydir [data-k]').forEach(b => b.addEventListener('click', () => kaydir(b.dataset.r, (b.dataset.r === 'a' ? ka : kb) + +b.dataset.k)));

  // Sürükleme: satırı tut, sütun genişliği kadar kaydırınca yerine oturur
  [[satirA, 'a'], [satirB, 'b']].forEach(([s, r]) => {
    let x0 = null, k0 = 0, gen = 1;
    s.addEventListener('pointerdown', e => {
      if (hizali || bitti) return;
      x0 = e.clientX; k0 = r === 'a' ? ka : kb;
      gen = yer.querySelector('.oc-izgara span').getBoundingClientRect().width || 30;
      s.classList.add('tutuldu'); try { s.setPointerCapture(e.pointerId); } catch (er) {}
      e.preventDefault();
    });
    s.addEventListener('pointermove', e => {
      if (x0 === null) return;
      const dx = e.clientX - x0, k = sinir(r === 'a' ? A : B, k0 + Math.round(dx / gen));
      s.style.setProperty('--surukle', `${dx - (k - k0) * gen}px`);
      if (k !== (r === 'a' ? ka : kb)) { if (r === 'a') ka = k; else kb = k; ciz(); }
    });
    const birak = () => { if (x0 === null) return; x0 = null; s.classList.remove('tutuldu'); s.style.setProperty('--surukle', '0px'); kontrolEt(); };
    s.addEventListener('pointerup', birak); s.addEventListener('pointercancel', birak);
  });

  // Sonuç kutuları: virgül aynı sütunda sabit, rakamlar kutulara
  const sonucKur = () => {
    yer.querySelector('.oc-kaydir').hidden = true;
    const k = ka, enSol = Math.min(k - A.t.length, k - B.t.length, k - S.t.length);
    const so = yer.querySelector('.oc-sonuc'); so.hidden = false;
    let h = '';
    for (let c = Math.max(0, enSol - (o.op === '+' ? 1 : 0)); c < k; c++) h += `<input class="oc-k" style="--c:${c}" data-c="${c}" inputmode="numeric" autocomplete="off" aria-label="Sonucun ${k - c}. tam basamağı">`;
    if (D) h += `<span class="oc-r vir" style="--c:${k}">,</span>`;
    for (let i = 0; i < D; i++) h += `<input class="oc-k" style="--c:${k + 1 + i}" data-c="${k + 1 + i}" inputmode="numeric" autocomplete="off" aria-label="Sonucun virgülden sonraki ${i + 1}. basamağı">`;
    so.innerHTML = h;
    const kutular = [...so.querySelectorAll('.oc-k')];
    const odak = i => { const x = kutular[i]; if (x) try { x.focus({ preventScroll: true }); x.select(); } catch (e) {} };
    kutular.forEach((x, i) => {
      x.addEventListener('input', () => {
        x.value = x.value.replace(/\D/g, '').slice(-1);
        if (x.value) odak(i - 1); // işlem sağdan sola yapılır
      });
      x.addEventListener('keydown', e => {
        if (e.key === 'Backspace' && !x.value) { e.preventDefault(); odak(i + 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); odak(i - 1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); odak(i + 1); }
        else if (e.key === 'Enter') { e.preventDefault(); denetle(); }
      });
    });
    yer.querySelector('.oc-kontrol').hidden = false;
    yer.querySelector('.oc-kontrol button').addEventListener('click', denetle);
    setTimeout(() => odak(kutular.length - 1), 60);

    function denetle() {
      if (bitti) return;
      const tam = kutular.slice(0, kutular.length - D), ond = kutular.slice(kutular.length - D);
      const tamYazi = tam.map(x => x.value).join('');
      const eksik = ond.some(x => !x.value) || !tam[tam.length - 1].value || tam.some((x, i) => !x.value && tam.slice(0, i).some(y => y.value));
      if (eksik) {
        yer.querySelector('.oc-durum').innerHTML = '✏️ Önce tüm kutuları doldur: virgülün iki yanındaki her basamağa bir rakam yaz.';
        so.classList.add('shake'); setTimeout(() => so.classList.remove('shake'), 400); return;
      }
      const deger0 = Number(tamYazi || '0') * 100 + (D ? Number(ond.map(x => x.value).join('').padEnd(2, '0')) : 0);
      if (deger0 !== o.s) { // yanlışsa soru başa döner; doğru yapılana kadar sonraki soruya geçilmez
        try { Ses.cal('yanlis'); } catch (e) {}
        kutular.forEach(x => { x.disabled = true; }); so.classList.add('bad');
        yer.querySelector('.oc-kontrol').hidden = true;
        yer.querySelector('.oc-durum').innerHTML = '❌ Sonuç doğru değil. Soru baştan başlıyor, tekrar dene!';
        setTimeout(() => { if (yer.isConnected) panel(yer, o, bitir, '🔁 Tekrar dene: önce <b>virgülleri alt alta</b> getir, sonra işlemi dikkatle yap.'); }, 1800);
        return;
      }
      bitti = true;
      const deger = Number(tamYazi || '0') * 100 + (D ? Number(ond.map(x => x.value).join('').padEnd(2, '0')) : 0);
      const ok = deger === o.s;
      kutular.forEach(x => { x.disabled = true; });
      so.classList.add(ok ? 'ok' : 'bad');
      yer.querySelector('.oc-kontrol').hidden = true;
      yer.querySelector('.oc-durum').innerHTML = '';
      const tamYaz = v => { const t = Math.floor(v / 100), r = v % 100; return D === 0 ? String(t) : D === 1 ? `${t},${r / 10}` : `${t},${String(r).padStart(2, '0')}`; };
      if (ok) kutla();
      bitir(ok, `${ok ? '' : `Doğru sonuç <b>${duz(o.s)}</b>. `}<span class="to-aciklama">${tamYaz(o.a.v)} ${o.op} ${tamYaz(o.b.v)} = ${tamYaz(o.s)}</span>`);
    }
  };
  ciz();
};
  return panel;
})();
