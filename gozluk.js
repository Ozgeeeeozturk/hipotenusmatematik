/* Matematik Gözlüğü: ana sayfadaki play tuşuyla açılan, yukarı kaydırılan kısa video akışı.
   Akış aynı sayfada açılır; böylece dokunuş videonun sesli başlamasına izin verir (iPhone ayrı sayfada izin vermez).
   Yeni video: videolar/gozluk/ içine <id>.mp4 ve <id>.jpg koy, VIDEO listesine ekle. cevap: true ise <id>-cevap.jpg de gerekir. */
(function () {
  const ac = document.getElementById('gozlukAc'); if (!ac) return;
  const VIDEO = [
    { id: 'katla-ve-bul', ad: 'Katla ve Bul' }, // çözüm videonun içinde
    { id: 'uc-dilim', ad: 'Üç Dilim', cevap: true },
    { id: 'blok-evi', ad: 'Blok Evi', cevap: true },
  ];
  const YOL = 'videolar/gozluk/';

  // ---------- Play tuşu: halkanın her parçası bir video, sonuna kadar izlenince soluyor ----------
  const KEY = 'hip_gozluk', izlenen = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const RENK = ['#FF8FB1', '#8FDDC6', '#8EC5FF'];
  function tusCiz() {
    const iz = izlenen(), n = VIDEO.length, dilim = 100 / n, bos = n > 1 ? 9 : 0;
    ac.innerHTML = `<svg viewBox="0 0 80 80" aria-hidden="true"><g fill="none" stroke-width="6" stroke-linecap="round">${VIDEO.map((v, i) => `<circle cx="40" cy="40" r="35" pathLength="100" stroke="${iz.includes(v.id) ? 'rgba(255,255,255,.28)' : RENK[i % 3]}" stroke-dasharray="${dilim - bos} ${100 - dilim + bos}" stroke-dashoffset="${-(i * dilim + bos / 2)}" transform="rotate(-90 40 40)"/>`).join('')}</g><circle cx="40" cy="40" r="26" fill="#FFD453"/><path d="M33 28.5L52 40L33 51.5z" fill="#2D2440" stroke="#2D2440" stroke-width="3" stroke-linejoin="round"/></svg>`;
    ac.classList.toggle('yeni', VIDEO.some(v => !iz.includes(v.id)));
  }
  const izlendi = id => { const l = izlenen(); if (!l.includes(id)) { try { localStorage.setItem(KEY, JSON.stringify([...l, id])); } catch (e) {} } tusCiz(); };
  tusCiz();

  // ---------- Yorumlar (kurallar: supabase/gozluk-yorumlar.sql) ----------
  const cagir = async (ad, p) => { if (!sb) throw new Error('BAGLANTI'); const { data, error } = await sb.rpc(ad, p); if (error) throw error; return data; };
  const VERI = window.GOZLUK_VERI || {
    kisi: () => Auth.current(),
    liste: v => cagir('gozluk_yorumlari', { p_video: v }),
    yaz: (v, m) => cagir('gozluk_yorum_yaz', { p_video: v, p_metin: m }),
    tepki: (id, t) => cagir('gozluk_tepki', { p_yorum: id, p_tur: t }),
    sil: id => cagir('gozluk_yorum_sil', { p_yorum: id }),
    goster: id => cagir('gozluk_yorum_goster', { p_yorum: id }),
  };
  const HATA = [[/KISISEL/, 'Telefon, e-posta ya da internet adresi yazma. Bunlar sana özel kalsın.'], [/KABA/, 'Bu yorumda kaba bir söz var. Başka türlü yazar mısın?'], [/COK_YORUM/, 'Bu video için yeterince yorum yazdın. Sıradaki videoya geçebilirsin.'], [/OGRENCI_DEGIL/, 'Yorumları yalnızca öğrenciler yazabilir.']];
  const hataYaz = e => (HATA.find(([r]) => r.test(e && e.message || '')) || [0, 'Olmadı. İnternetini kontrol edip tekrar dene.'])[1];
  const zaman = t => { const d = Math.floor((Date.now() - new Date(t)) / 60000); return d < 1 ? 'şimdi' : d < 60 ? d + ' dk önce' : d < 1440 ? Math.floor(d / 60) + ' saat önce' : Math.floor(d / 1440) + ' gün önce'; };
  function yorumHtml(y, k) {
    return `<li data-id="${esc(y.id)}"${y.gizli ? ' class="gizli"' : ''}>${avatarKisi(y.ad, y.avatar)}<div><p class="gz-kim"><b>${esc(y.ad)}</b> <small>${y.gizli ? 'bildirildi, gizli' : zaman(y.created_at)}</small></p><p class="gz-metin">${esc(y.metin)}</p></div>
      <div class="gz-is">${y.gizli ? '<button type="button" data-y="goster">Göster</button>' : y.benim ? (y.alkis ? `<span>👏 ${y.alkis}</span>` : '') : `<button type="button" data-y="alkis" aria-pressed="${!!y.alkisladim}" aria-label="Alkışla">👏 ${y.alkis || ''}</button>`}${y.benim || k.yonetici ? '<button type="button" data-y="sil">Sil</button>' : y.bildirdim ? '<small>Bildirildi</small>' : '<button type="button" data-y="bildir">Bildir</button>'}</div></li>`;
  }
  async function yorumlarAc(i) {
    const oynuyordu = !video(i).paused; video(i).pause();
    const v = VIDEO[i], k = VERI.kisi(), p = document.createElement('div'), once = document.activeElement;
    p.className = 'gz-yorum'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', v.ad + ' yorumları');
    p.innerHTML = `<div class="gz-y-ust"><b>Sen nasıl düşündün?</b><button type="button" class="gz-dugme" data-y="kapat" aria-label="Yorumları kapat">✕</button></div>
      ${!k ? '<p class="gz-y-bilgi">Yorumları görmek ve yazmak için giriş yapmalısın.</p><a class="btn btn-yellow" href="giris.html">Giriş yap</a>'
        : (k.role === 'ogrenci' ? '<form><textarea maxlength="200" rows="2" aria-label="Yorumun" placeholder="Cevabını ya da nasıl düşündüğünü yaz"></textarea><div><small>0 / 200</small><button type="submit" class="btn btn-yellow">Gönder</button></div></form>' : '') + '<p class="gz-y-hata" role="alert"></p><ul></ul>'}`;
    el.append(p);
    const kapat = () => { p.remove(); if (oynuyordu && el && simdi === i) oynat(i); // video kaldığı yerden sürer
      if (once && once.isConnected) once.focus({ preventScroll: true }); };
    p.kapat = kapat;
    const hata = p.querySelector('.gz-y-hata'), ul = p.querySelector('ul'), f = p.querySelector('form');
    async function doldur() {
      try { const l = await VERI.liste(v.id); if (!p.isConnected) return; ul.innerHTML = l.length ? l.map(y => yorumHtml(y, k)).join('') : '<li class="bos">Henüz yorum yok. İlk yazan sen ol!</li>'; }
      catch (e) { ul.innerHTML = '<li class="bos">Yorumlar açılamadı. İnternetini kontrol edip tekrar dene.</li>'; }
    }
    p.addEventListener('click', async e => {
      const b = e.target.closest('[data-y]'); if (!b) return;
      const is = b.dataset.y, li = b.closest('li'), id = li && li.dataset.id;
      if (is === 'kapat') return kapat();
      if (is === 'sil' && b.textContent === 'Sil') { b.textContent = 'Silinsin mi?'; return; }
      if (is === 'bildir' && b.textContent === 'Bildir') { b.textContent = 'Kötü bir yorum mu?'; return; }
      b.disabled = true; hata.textContent = '';
      try { await (is === 'sil' ? VERI.sil(id) : is === 'goster' ? VERI.goster(id) : VERI.tepki(id, is)); await doldur(); }
      catch (x) { b.disabled = false; hata.textContent = hataYaz(x); }
    });
    if (f) {
      const t = f.querySelector('textarea'), g = f.querySelector('button');
      t.addEventListener('input', () => { f.querySelector('small').textContent = t.value.length + ' / 200'; hata.textContent = ''; });
      f.addEventListener('submit', async e => {
        e.preventDefault(); const m = t.value.trim();
        if (!m) { hata.textContent = 'Önce bir şey yaz.'; return t.focus(); }
        g.disabled = true; hata.textContent = '';
        try { await VERI.yaz(v.id, m); t.value = ''; f.querySelector('small').textContent = '0 / 200'; await doldur(); }
        catch (x) { hata.textContent = hataYaz(x); }
        g.disabled = false;
      });
    }
    if (ul) { ul.innerHTML = '<li class="bos">Yükleniyor…</li>'; doldur(); }
    p.querySelector('[data-y="kapat"]').focus({ preventScroll: true });
  }

  let el = null, simdi = -1, sessiz = false, gozcu = null;

  const sayfaHtml = (v, i) => `<section class="gz-sayfa" data-i="${i}" aria-label="${i + 1}. video: ${v.ad}">
    <div class="gz-kutu">
      <video playsinline preload="none" poster="${YOL}${v.id}.jpg" data-src="${YOL}${v.id}.mp4"></video>
      <button type="button" class="gz-dokun" aria-label="Oynat veya durdur"><span class="gz-play" aria-hidden="true"></span></button>
      <button type="button" class="gz-balon" data-is="yorum" aria-label="Yorumlar">💬</button>
      <div class="gz-son" hidden><b>${v.cevap ? 'Cevabını buldun mu?' : i === VIDEO.length - 1 ? 'Hepsini izledin!' : 'Nasıldı?'}</b>
        <button type="button" class="btn btn-yellow" data-is="yorum">💬 Yorum yaz</button>
        ${v.cevap ? '<button type="button" class="btn btn-lilac" data-is="cevap">Cevabı gör</button>' : ''}
        ${i < VIDEO.length - 1 ? `<button type="button" class="btn btn-lilac" data-is="sonraki">Sıradaki video ↓</button>` : '<button type="button" class="btn btn-lilac" data-is="kapat">Ana sayfaya dön</button>'}
        <button type="button" class="gz-yazi" data-is="tekrar">↻ Tekrar izle</button></div>
      <div class="gz-cevap" hidden></div>
      <i class="gz-sure"><i></i></i>
    </div></section>`;

  const sayfa = i => el.querySelector(`.gz-sayfa[data-i="${i}"]`), video = i => sayfa(i).querySelector('video');
  const yukle = i => { if (i >= VIDEO.length) return; const v = video(i); if (!v.src) { v.src = v.dataset.src; v.preload = 'auto'; } };
  function oynat(i) {
    yukle(i); const v = video(i); v.muted = sessiz;
    const s = v.play(); if (s) s.catch(() => {}); // izin yoksa ortadaki ▶ görünür kalır
  }
  function gec(i) {
    if (i === simdi) return; simdi = i;
    VIDEO.forEach((_, j) => { if (j !== i) video(j).pause(); });
    if (sayfa(i).querySelector('.gz-son').hidden) oynat(i);
    yukle(i + 1);
    el.querySelectorAll('.gz-nokta i').forEach((n, j) => n.classList.toggle('acik', j === i));
    el.querySelector('.gz-ad').textContent = VIDEO[i].ad;
    el.querySelector('[data-is="onceki"]').disabled = i === 0; el.querySelector('.gz-alt [data-is="sonraki"]').disabled = i === VIDEO.length - 1;
  }
  const git = i => { if (i >= 0 && i < VIDEO.length) sayfa(i).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth', block: 'start' }); };
  function durdurOynat() { const v = video(simdi); v.paused ? oynat(simdi) : v.pause(); }
  function sesYaz() { const b = el.querySelector('[data-is="ses"]'); b.textContent = sessiz ? '🔇' : '🔊'; b.setAttribute('aria-label', sessiz ? 'Sesi aç' : 'Sesi kapat'); }
  function cevapAc(i, acik) {
    const c = sayfa(i).querySelector('.gz-cevap'); c.hidden = !acik;
    if (acik) { c.innerHTML = `<img src="${YOL}${VIDEO[i].id}-cevap.jpg" alt="${VIDEO[i].ad} sorusunun cevap anahtarı"><button type="button" class="btn btn-yellow" data-is="cevapKapat">Kapat</button>`; c.querySelector('button').focus(); }
  }

  function kur() {
    el = document.createElement('div'); el.className = 'gz'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Matematik Gözlüğü videoları');
    el.innerHTML = `<div class="gz-ust"><button type="button" class="gz-dugme" data-is="kapat" aria-label="Kapat">✕</button><b class="gz-ad"></b><button type="button" class="gz-dugme" data-is="ses"></button></div>
      <div class="gz-akis" tabindex="-1">${VIDEO.map(sayfaHtml).join('')}</div>
      <div class="gz-alt"><button type="button" class="gz-dugme" data-is="onceki" aria-label="Önceki video">↑</button><span class="gz-nokta" aria-hidden="true">${VIDEO.map(() => '<i></i>').join('')}</span><button type="button" class="gz-dugme" data-is="sonraki" aria-label="Sıradaki video">↓</button></div>`;
    document.body.append(el);
    sesYaz();
    VIDEO.forEach((_, i) => {
      const s = sayfa(i), v = video(i), son = s.querySelector('.gz-son'), cubuk = s.querySelector('.gz-sure i');
      v.addEventListener('play', () => { s.classList.add('oynuyor'); son.hidden = true; });
      v.addEventListener('pause', () => s.classList.remove('oynuyor'));
      v.addEventListener('ended', () => { son.hidden = false; izlendi(VIDEO[i].id); });
      v.addEventListener('timeupdate', () => { cubuk.style.width = (v.duration ? v.currentTime / v.duration * 100 : 0) + '%'; });
      v.addEventListener('error', () => { son.hidden = false; son.innerHTML = '<b>Video açılamadı</b><p>İnternet bağlantını kontrol edip tekrar dene.</p><button type="button" class="btn btn-yellow" data-is="yenile">Tekrar dene</button>'; });
      s.querySelector('.gz-dokun').addEventListener('click', durdurOynat);
    });
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-is]'); if (!b) return;
      const is = b.dataset.is;
      if (is === 'kapat') history.back();
      if (is === 'ses') { sessiz = !sessiz; VIDEO.forEach((_, i) => { video(i).muted = sessiz; }); sesYaz(); }
      if (is === 'onceki') git(simdi - 1);
      if (is === 'sonraki') git(simdi + 1);
      if (is === 'tekrar') { video(simdi).currentTime = 0; oynat(simdi); }
      if (is === 'yorum') yorumlarAc(simdi);
      if (is === 'cevap') cevapAc(simdi, true);
      if (is === 'cevapKapat') cevapAc(simdi, false);
      if (is === 'yenile') { const i = simdi; sok(); kur(); el.querySelector('.gz-akis').scrollTop = sayfa(i).offsetTop; gec(i); }
    });
    gozcu = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) gec(+x.target.dataset.i); }), { root: el.querySelector('.gz-akis'), threshold: .6 });
    el.querySelectorAll('.gz-sayfa').forEach(s => gozcu.observe(s));
    // Kısa ama hızlı kaydırma da sıradaki videoya geçirir
    const akis = el.querySelector('.gz-akis'); let bas = null;
    akis.addEventListener('touchstart', e => { bas = e.touches.length === 1 ? { y: e.touches[0].clientY, t: Date.now(), i: simdi } : null; }, { passive: true });
    akis.addEventListener('touchend', e => { if (!bas) return; const f = bas.y - e.changedTouches[0].clientY, b = bas; bas = null; if (Math.abs(f) > 45 && Date.now() - b.t < 400) git(b.i + Math.sign(f)); }, { passive: true });
    document.documentElement.classList.add('gz-acik');
  }
  function sok() { if (!el) return; gozcu.disconnect(); el.querySelectorAll('video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); }); el.remove(); el = null; simdi = -1; document.documentElement.classList.remove('gz-acik'); }

  ac.addEventListener('click', () => {
    if (el) return;
    kur(); history.pushState({ gozluk: 1 }, ''); // geri tuşu akışı kapatır
    // iPhone her videoya ayrı izin ister: ilk dokunuşta hepsi hazırlanır
    VIDEO.forEach((_, i) => { if (i) { const v = video(i); yukle(i); v.muted = true; const p = v.play(); v.pause(); if (p) p.catch(() => {}); } });
    gec(0); el.querySelector('.gz-akis').focus({ preventScroll: true });
  });
  addEventListener('popstate', () => { if (el) { sok(); ac.focus({ preventScroll: true }); } });
  document.addEventListener('visibilitychange', () => { if (el && document.hidden) video(simdi).pause(); });
  document.addEventListener('keydown', e => {
    if (!el) return;
    const y = el.querySelector('.gz-yorum');
    if (y && e.key === 'Escape') return y.kapat();
    if (y && e.key !== 'Tab') return; // yazarken boşluk ve ok tuşları kutuda kalsın
    if (e.key === 'Escape') { const c = sayfa(simdi).querySelector('.gz-cevap'); c.hidden ? history.back() : cevapAc(simdi, false); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); git(simdi + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); git(simdi - 1); }
    else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); durdurOynat(); }
    else if (e.key === 'Tab') { // odak akışın içinde kalsın
      const b = [...(y || el).querySelectorAll('button, textarea, a')].filter(x => !x.disabled && x.offsetParent && (!x.closest('.gz-sayfa') || x.closest('.gz-sayfa') === sayfa(simdi)));
      const k = b.indexOf(document.activeElement); e.preventDefault(); b[(k + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus({ preventScroll: true });
    }
  });
})();
