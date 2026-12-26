/* Sınıfça Yarış: tahta ile öğrenci cihazlarının ortak parçaları.
   Hiçbir şey veri tabanına yazılmaz; oyun bitince takma adlar da silinmiş olur.
   İki kanal: tahtadan öğrencilere (yaris-KOD-t) ve öğrencilerden tahtaya (yaris-KOD-o). Öğrenci ikinciyi dinlemez,
   böylece bir cevap bütün cihazlara dağılmaz ve başkasının cevabı görünmez. */
const Yaris = (() => {
  // Öğrenci yalnızca Hipotenüs uygulamasından katılır. Katılım ekranı uygulamaya 1.4 ile geliyor:
  // 1.4 mağazada yayınlanınca SURUM_CIKTI true yapılacak, o zamana kadar sitede yalnızca takımlı oyun açık.
  const SURUM_CIKTI = false, CIHAZLI = SURUM_CIKTI || IS_APP;
  const varMi = () => typeof sb !== 'undefined' && !!sb;
  const ad = (kod, y) => `yaris-${kod}-${y}`;
  function dinle(kod, y, gelen, durum) {
    const ch = sb.channel(ad(kod, y), { config: { broadcast: { self: false } } });
    ch.on('broadcast', { event: 'm' }, x => { if (x.payload && typeof x.payload === 'object') gelen(x.payload); }).subscribe(s => durum && durum(s));
    return { gonder: p => ch.send({ type: 'broadcast', event: 'm', payload: p }).catch(() => 'error'), kapat: () => { try { sb.removeChannel(ch); } catch (e) {} } };
  }
  // Öğrenciden tahtaya: kanala katılmadan tek istek; başarısızsa kısa arayla yeniden dener
  async function ilet(kod, p) {
    for (let i = 0; i < 4; i++) {
      try {
        const r = await fetch(`${CFG.supabaseUrl}/realtime/v1/api/broadcast`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CFG.supabaseKey }, body: JSON.stringify({ messages: [{ topic: ad(kod, 'o'), event: 'm', payload: p, private: false }] }) });
        if (r.ok) return true;
      } catch (e) {}
      await new Promise(r => setTimeout(r, 400 * (i + 1)));
    }
    return false;
  }
  const rasgele = () => { const a = new Uint32Array(2); crypto.getRandomValues(a); return a; };
  const kodUret = () => String(100000 + rasgele()[0] % 900000);
  const kimlik = () => [...rasgele()].map(x => x.toString(36)).join('');
  const temizAd = s => String(s || '').replace(/[^\p{L}\p{N} .\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);
  const karistir = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function sekil(t) {
    if (!t) return '';
    const [w, h, tur] = t, b = 30, W = w * b, H = h * b; let ic = '';
    if (tur === 'kare') { for (let x = 1; x < w; x++) ic += `<path d="M${x * b} 0V${H}"/>`; for (let y = 1; y < h; y++) ic += `<path d="M0 ${y * b}H${W}"/>`; }
    if (tur === 'iki') ic = `<path d="M${W / 2} 0V${H}" stroke-dasharray="6 5"/>`;
    const alt = tur === 'iki' ? `<text x="${W / 4}" y="${H + 26}">4 cm</text><text x="${W * 3 / 4}" y="${H + 26}">4 cm</text>` : tur === 'kare' ? '' : `<text x="${W / 2}" y="${H + 26}">${w} ${tur}</text>`;
    const yan = tur === 'kare' ? '' : `<text x="-10" y="${H / 2 + 7}" text-anchor="end">${h} ${tur === 'iki' ? 'cm' : tur}</text>`;
    const p = tur === 'kare' ? 6 : 62;
    return `<svg class="yr-sekil" viewBox="${-p} -6 ${W + 2 * p} ${H + (tur === 'kare' ? 12 : 42)}" role="img" aria-label="${w} ve ${h} kenarlı dikdörtgen"><rect width="${W}" height="${H}" fill="#DDF6EC"/><g stroke="#2E9E78" stroke-width="1.5" fill="none">${ic}</g><rect width="${W}" height="${H}" fill="none" stroke="#1F6B50" stroke-width="4"/><g font-family="'Baloo 2'" font-weight="800" font-size="22" fill="#2D2440" text-anchor="middle">${alt}${yan}</g></svg>`;
  }

  // ---------- Karekod (sürüm 3, L düzeyi, en çok 53 bayt) ----------
  function kare(metin) {
    const S = 29, DN = 55, EN = 15, by = [...new TextEncoder().encode(metin)]; if (by.length > 53) return null;
    const bit = []; const yaz = (v, n) => { for (let i = n - 1; i >= 0; i--) bit.push(v >> i & 1); };
    yaz(4, 4); yaz(by.length, 8); by.forEach(x => yaz(x, 8)); yaz(0, Math.min(4, DN * 8 - bit.length)); while (bit.length % 8) bit.push(0);
    const D = []; for (let i = 0; i < bit.length; i += 8) D.push(bit.slice(i, i + 8).reduce((a, x) => a * 2 + x, 0)); for (let i = 0; D.length < DN; i++) D.push(i % 2 ? 17 : 236);
    const E = [], L = []; for (let i = 0, x = 1; i < 255; i++) { E[i] = x; L[x] = i; x <<= 1; if (x > 255) x ^= 285; } const carp = (a, b) => (a && b ? E[(L[a] + L[b]) % 255] : 0);
    let g = [1]; for (let i = 0; i < EN; i++) { const y = Array(g.length + 1).fill(0); g.forEach((v, j) => { y[j] ^= v; y[j + 1] ^= carp(v, E[i]); }); g = y; }
    const R = D.concat(Array(EN).fill(0)); for (let i = 0; i < DN; i++) { const k = R[i]; if (k) g.forEach((v, j) => { R[i + j] ^= carp(v, k); }); }
    const veri = D.concat(R.slice(DN)).flatMap(x => [7, 6, 5, 4, 3, 2, 1, 0].map(i => x >> i & 1));
    const M = Array.from({ length: S }, () => Array(S).fill(null)), koy = (y, x, v) => { if (y >= 0 && x >= 0 && y < S && x < S) M[y][x] = v; };
    for (const [y0, x0] of [[0, 0], [0, S - 7], [S - 7, 0]]) for (let y = -1; y < 8; y++) for (let x = -1; x < 8; x++) { const u = Math.max(Math.abs(y - 3), Math.abs(x - 3)); koy(y0 + y, x0 + x, u === 3 || u <= 1 ? 1 : 0); }
    for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) koy(22 + y, 22 + x, Math.max(Math.abs(y), Math.abs(x)) === 1 ? 0 : 1);
    for (let i = 8; i < S - 8; i++) M[6][i] = M[i][6] = i % 2 ? 0 : 1;
    const bicim = m => { let v = (8 | m) << 10; for (let i = 14; i > 9; i--) if (v >> i & 1) v ^= 1335 << (i - 10); return ((8 | m) << 10 | v) ^ 21522; };
    const bas = (A, m) => { const f = bicim(m), b = i => f >> i & 1; for (let i = 0; i < 15; i++) { A[i < 6 ? i : i < 8 ? i + 1 : S - 15 + i][8] = b(i); A[8][i < 8 ? S - 1 - i : i < 9 ? 7 : 14 - i] = b(i); } A[S - 8][8] = 1; };
    bas(M, 0);
    const bos = M.map(r => r.map(v => v === null)); let n = 0;
    for (let x = S - 1, yuk = true; x > 0; x -= 2, yuk = !yuk) { if (x === 6) x--; for (let i = 0; i < S; i++) { const y = yuk ? S - 1 - i : i; for (const c of [x, x - 1]) if (bos[y][c]) M[y][c] = veri[n++] || 0; } }
    const F = [(y, x) => (y + x) % 2, y => y % 2, (y, x) => x % 3, (y, x) => (y + x) % 3, (y, x) => ((y >> 1) + Math.floor(x / 3)) % 2, (y, x) => y * x % 2 + y * x % 3, (y, x) => (y * x % 2 + y * x % 3) % 2, (y, x) => ((y + x) % 2 + y * x % 3) % 2];
    let iyi = null, enAz = 1e9;
    F.forEach((f, m) => {
      const A = M.map((r, y) => r.map((v, x) => (bos[y][x] && f(y, x) === 0 ? v ^ 1 : v))); bas(A, m); let c = 0, koyu = 0;
      for (let y = 0; y < S; y++) for (const al of [i => A[y][i], i => A[i][y]]) { let r = 1; for (let i = 1; i <= S; i++) { if (i < S && al(i) === al(i - 1)) r++; else { if (r > 4) c += r - 2; r = 1; } } }
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { koyu += A[y][x]; if (y && x && A[y][x] === A[y - 1][x] && A[y][x] === A[y][x - 1] && A[y][x] === A[y - 1][x - 1]) c += 3; }
      c += Math.floor(Math.abs(koyu / S / S * 100 - 50) / 5) * 10; if (c < enAz) { enAz = c; iyi = A; }
    });
    return iyi;
  }
  function karekod(metin) {
    const A = kare(metin); if (!A) return ''; let d = ''; A.forEach((r, y) => r.forEach((v, x) => { if (v) d += `M${x} ${y}h1v1h-1z`; }));
    return `<svg class="yr-qr" viewBox="-4 -4 37 37" role="img" aria-label="Katılım karekodu"><rect x="-4" y="-4" width="37" height="37" fill="#fff"/><path d="${d}" fill="#2D2440" shape-rendering="crispEdges"/></svg>`;
  }
  return { CIHAZLI, varMi, dinle, ilet, kodUret, kimlik, temizAd, karistir, sekil, kare, karekod };
})();
