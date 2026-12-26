/* Kâğıt cevap kartları: kamera ekranı ve telefon–tahta bağlantısı (Canlı Sınıf ile Ders Modu ortak kullanır).
   Görüntü yalnızca bu cihazda işlenir; kaydedilmez, gönderilmez. Tahtaya yalnızca kart numarası ve harf gider. */
const KartKamera = (() => {
  // Okuma ayrı iş parçacığında yürür, ekran takılmaz
  function okuyucu() {
    try {
      const w = new Worker('kart-okur.js'); let bekleyen = null;
      w.onmessage = e => { const b = bekleyen; bekleyen = null; if (b) b(e.data); };
      w.onerror = () => { const b = bekleyen; bekleyen = null; if (b) b([]); };
      return { oku: (im, p) => new Promise(r => { bekleyen = r; w.postMessage({ d: im.data.buffer, w: im.width, h: im.height, p }, [im.data.buffer]); }), kapat: () => w.terminate() };
    } catch (e) { return { oku: async (im, p) => KartOkur.oku(im.data, im.width, im.height, p), kapat() {} }; }
  }
  const hata = e => (e && e.name === 'NotAllowedError' ? 'Kamera izni verilmedi. Tarayıcının adres çubuğundan kameraya izin verip yeniden deneyin.'
    : e && (e.name === 'NotFoundError' || e.name === 'OverconstrainedError') ? 'Bu cihazda kamera bulunamadı. Telefonunuzla okutabilirsiniz.'
    : 'Kamera açılamadı. Başka bir uygulama kullanıyor olabilir.');

  // kutu: kameranın yerleşeceği öğe; degis(cevaplar): { kartNo: 'A'..'D' } her değişiklikte
  async function ac(kutu, degis) {
    kutu.innerHTML = '<div class="kk-kutu"><video playsinline muted></video><canvas></canvas><p class="kk-mesaj">Kamera açılıyor…</p></div>';
    const v = kutu.querySelector('video'), c = kutu.querySelector('canvas'), msj = kutu.querySelector('.kk-mesaj');
    let akis = null, acik = true, cevap = {}, aday = {}, kare = 0;
    const kapat = () => { acik = false; if (akis) akis.getTracks().forEach(t => t.stop()); if (is) is.kapat(); kutu.innerHTML = ''; };
    const sifirla = () => { cevap = {}; aday = {}; degis({ ...cevap }); };
    let is = null; const kol = { kapat, sifirla, get cevap() { return { ...cevap }; } };
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('yok');
      akis = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
      if (!acik) { akis.getTracks().forEach(t => t.stop()); return kol; }
      v.srcObject = akis; await v.play();
    } catch (e) { if (acik) msj.textContent = hata(e); return kol; }
    is = okuyucu(); msj.textContent = 'Kartlara tutun, telefonu yavaşça gezdirin';
    const im = document.createElement('canvas'), ig = im.getContext('2d', { willReadFrequently: true });
    (async function dongu() {
      while (acik) {
        const w = v.videoWidth, h = v.videoHeight;
        if (!w || document.hidden) { await new Promise(r => setTimeout(r, 200)); continue; }
        if (im.width !== w || im.height !== h) { im.width = c.width = w; im.height = c.height = h; }
        ig.drawImage(v, 0, 0);
        const L = await is.oku(ig.getImageData(0, 0, w, h), Math.round(Math.max(w, h) / (kare++ % 2 ? 16 : 32)));
        if (!acik) break;
        let yeni = false;
        for (const k of L) {
          // aynı harf art arda 2 kez görülünce kabul; kabul edilmiş cevabı değiştirmek için 3 kez
          const a = aday[k.no]; aday[k.no] = a && a.h === k.harf ? { h: k.harf, n: a.n + 1 } : { h: k.harf, n: 1 };
          if (cevap[k.no] !== k.harf && aday[k.no].n >= (cevap[k.no] ? 3 : 2)) { cevap[k.no] = k.harf; yeni = true; }
        }
        ciz(L, w, h);
        if (yeni) { msj.hidden = true; degis({ ...cevap }); }
        await new Promise(r => setTimeout(r, 60));
      }
    })();
    // Harf ekranda gösterilmez (öğrenciler görmesin): okunan kartın üstüne yeşil im ve numarası konur
    function ciz(L, w, h) {
      const g = c.getContext('2d'); g.clearRect(0, 0, w, h); const b = Math.max(w, h) / 55;
      for (const k of L) {
        g.beginPath(); k.k.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
        const t = cevap[k.no]; g.fillStyle = t ? 'rgba(46,158,120,.45)' : 'rgba(255,216,77,.35)'; g.fill(); g.lineWidth = b / 6; g.strokeStyle = t ? '#9EE6C9' : '#FFD84D'; g.stroke();
        const mx = k.k.reduce((s, q) => s + q[0], 0) / 4, my = k.k.reduce((s, q) => s + q[1], 0) / 4;
        g.font = `800 ${b * 1.5}px 'Baloo 2',sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = b / 3; g.strokeStyle = '#2D2440'; g.strokeText(k.no, mx, my); g.fillStyle = '#fff'; g.fillText(k.no, mx, my);
      }
    }
    return kol;
  }

  // ---------- Telefon ↔ tahta: 6 haneli kodla geçici kanal; hiçbir şey veri tabanına yazılmaz ----------
  function kanal(kod, gelen, durum) {
    if (typeof sb === 'undefined' || !sb) { durum('hata'); return { gonder() {}, kapat() {} }; }
    const ch = sb.channel('canli-' + kod, { config: { broadcast: { self: false } } });
    ch.on('broadcast', { event: 'm' }, x => gelen(x.payload || {})).subscribe(s => durum(s === 'SUBSCRIBED' ? 'bagli' : s === 'CLOSED' ? 'kapali' : 'hata'));
    return { gonder: p => { try { ch.send({ type: 'broadcast', event: 'm', payload: p }); } catch (e) {} }, kapat: () => { try { sb.removeChannel(ch); } catch (e) {} } };
  }
  const kodUret = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return String(100000 + a[0] % 900000); };
  // Dışarıdan gelen cevapları süz: yalnızca 1–40 ve A–D
  const temiz = o => { const r = {}; if (o && typeof o === 'object') for (const k of Object.keys(o).slice(0, 60)) if (+k >= 1 && +k <= 40 && /^[ABCD]$/.test(o[k])) r[+k] = o[k]; return r; };
  const dagilim = o => 'ABCD'.split('').map(h => Object.values(o).filter(x => x === h).length);
  return { ac, kanal, kodUret, temiz, dagilim };
})();
