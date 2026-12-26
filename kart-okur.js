/* Kâğıt cevap kartları: desenler ve kamera okuyucusu. Kitaplık kullanmaz, görüntü cihazdan çıkmaz.
   Kart: siyah çerçeve (1 kare) + 5×5 desen. Kartın hangi kenarı yukarıdaysa cevap odur (saat yönünde A, B, C, D).
   Desenler bütün dönüşleriyle birbirinden en az 8 kare farklıdır; okurken en çok 1 kare hata bağışlanır. */
const KartOkur = (() => {
  const KODLAR = [32603460, 8861556, 10051313, 18012124, 27756662, 17979839, 22438310, 31986114, 30747216, 28937143, 21023032, 25812798, 5367196, 31453228, 17080217, 27372842, 25192651, 23342297, 10901928, 1333790, 19918528, 24779096, 33452658, 24293214, 25850794, 16433974, 5300825, 7142753, 32968419, 9466951, 29550216, 33351018, 20916981, 26480606, 7700987, 19953699, 22247217, 216315, 11637575, 12220821];
  const HARF = 'ABCD';
  const don = c => { let o = 0; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (c >> (y * 5 + x) & 1) o |= 1 << (x * 5 + 4 - y); return o; }; // saat yönünde 90°
  const say = v => { let n = 0; while (v) { v &= v - 1; n++; } return n; };

  // Desenin çizimi (7×7 birim)
  function desen(no) {
    const c = KODLAR[no - 1]; let p = 'M0 0H7V7H0ZM1 1V6H6V1Z';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (c >> (y * 5 + x) & 1) p += `M${x + 1} ${y + 1}h1v1h-1z`;
    return `<path d="${p}" fill="#000" shape-rendering="crispEdges"/>`;
  }
  function coz(bit) {
    for (let k = 0, b = bit; k < 4; k++, b = don(b)) for (let i = 0; i < KODLAR.length; i++) if (say(b ^ KODLAR[i]) <= 1) return { no: i + 1, harf: HARF[k] };
    return null;
  }

  let G, I, B, Z, gw = 0, gh = 0;
  // d: RGBA; pencere: uyarlamalı eşik penceresi (piksel)
  function oku(d, w, h, pencere) {
    const N = w * h;
    if (gw !== w || gh !== h) { G = new Uint8Array(N); I = new Uint32Array((w + 1) * (h + 1)); B = new Uint8Array(N); Z = new Uint8Array(N); gw = w; gh = h; }
    for (let i = 0, j = 0; i < N; i++, j += 4) G[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
    const W = w + 1;
    for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += G[y * w + x]; I[(y + 1) * W + x + 1] = I[y * W + x + 1] + s; } }
    const r = (pencere || Math.round(w / 24)) >> 1;
    for (let y = 0; y < h; y++) {
      const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
      for (let x = 0; x < w; x++) {
        const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1), a = (x1 - x0) * (y1 - y0), s = I[y1 * W + x1] - I[y0 * W + x1] - I[y1 * W + x0] + I[y0 * W + x0];
        // gürültüye karşı tek piksel yerine 3×3 ortalaması karşılaştırılır
        const u0 = x > 0 ? x - 1 : 0, u1 = x < w - 1 ? x + 2 : w, v0 = y > 0 ? y - 1 : 0, v1 = y < h - 1 ? y + 2 : h;
        const t = I[v1 * W + u1] - I[v0 * W + u1] - I[v1 * W + u0] + I[v0 * W + u0];
        B[y * w + x] = t * a < (s * .9 - a * 3) * (u1 - u0) * (v1 - v0) ? 1 : 0;
      }
    }
    for (let x = 0; x < w; x++) B[x] = B[N - w + x] = 0;
    for (let y = 0; y < h; y++) B[y * w] = B[y * w + w - 1] = 0;
    Z.fill(0);
    const bulunan = new Map(), yon = [1, w + 1, w, w - 1, -1, -w - 1, -w, -w + 1], px = [], py = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const p0 = y * w + x;
      if (!B[p0] || B[p0 - 1] || Z[p0]) continue;
      // dış sınırı izle (Moore komşuluğu, saat yönünde)
      px.length = py.length = 0; let p = p0, g = 4, adim = 0, ilkG = -1;
      do {
        Z[p] = 1; px.push(p % w); py.push((p / w) | 0);
        let k = 0; for (; k < 8; k++) if (B[p + yon[(g + 1 + k) & 7]]) break;
        if (k === 8) break;
        const yn = (g + 1 + k) & 7; if (ilkG < 0) ilkG = yn; else if (p === p0 && yn === ilkG) break;
        p += yon[yn]; g = (yn + 4) & 7;
      } while (++adim < 6000);
      if (px.length < 44 || adim >= 6000) continue;
      const q = dortgen(px, py); if (!q) continue;
      const s = ornekle(q, w, h); if (!s) continue;
      const eski = bulunan.get(s.no); if (!eski || eski.alan < s.alan) bulunan.set(s.no, s);
    }
    return [...bulunan.values()];
  }

  function dortgen(px, py) {
    const n = px.length; let cx = 0, cy = 0; for (let i = 0; i < n; i++) { cx += px[i]; cy += py[i]; } cx /= n; cy /= n;
    const uzak = (x, y) => { let e = -1, m = 0; for (let i = 0; i < n; i++) { const v = (px[i] - x) ** 2 + (py[i] - y) ** 2; if (v > e) { e = v; m = i; } } return m; };
    const a = uzak(cx, cy), c = uzak(px[a], py[a]), ux = px[c] - px[a], uy = py[c] - py[a]; let b = -1, d = -1, eb = 0, ed = 0;
    for (let i = 0; i < n; i++) { const v = ux * (py[i] - py[a]) - uy * (px[i] - px[a]); if (v > eb) { eb = v; b = i; } if (v < ed) { ed = v; d = i; } }
    if (b < 0 || d < 0) return null;
    const L2 = ux * ux + uy * uy; if (eb < L2 * .15 || -ed < L2 * .15) return null; // dört köşe belirgin olmalı
    const K = [a, b, c, d].sort((m, k) => m - k), dogru = [];
    let enKisa = 1e9;
    for (let e = 0; e < 4; e++) {
      const i0 = K[e], i1 = K[(e + 1) % 4], uz = (i1 - i0 + n) % n, x0 = px[i0], y0 = py[i0], dx = px[i1] - x0, dy = py[i1] - y0, L = Math.hypot(dx, dy);
      if (L < 11 || uz < 8) return null; if (L < enKisa) enKisa = L;
      // kenarın orta bölümünden doğru uydur
      let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, m = 0, tas = 0; const pay = Math.max(1, Math.round(uz * .12)), tol = Math.max(1.6, L * .05);
      for (let t = pay; t <= uz - pay; t++) { const i = (i0 + t) % n, x = px[i], y = py[i]; if (Math.abs(dx * (y - y0) - dy * (x - x0)) / L > tol) tas++; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; m++; }
      if (m < 4 || tas > m * .12) return null;
      sx /= m; sy /= m; const A = sxx / m - sx * sx, C = syy / m - sy * sy, D = sxy / m - sx * sy, ac = .5 * Math.atan2(2 * D, A - C); let ex = Math.cos(ac), ey = Math.sin(ac); if (ex * dx + ey * dy < 0) { ex = -ex; ey = -ey; }
      dogru.push([sx, sy, ex, ey]);
    }
    // sınır pikselinin ortasından geçen doğruyu yarım piksel dışarı al, komşu doğruları kesiştir
    for (const D of dogru) { let nx = D[3], ny = -D[2]; if ((D[0] - cx) * nx + (D[1] - cy) * ny < 0) { nx = -nx; ny = -ny; } D[0] += nx * .5; D[1] += ny * .5; }
    const Q = [];
    for (let e = 0; e < 4; e++) { const u = dogru[(e + 3) % 4], v = dogru[e], det = u[2] * v[3] - u[3] * v[2]; if (Math.abs(det) < .25) return null; const t = ((v[0] - u[0]) * v[3] - (v[1] - u[1]) * v[2]) / det; Q.push([u[0] + u[2] * t, u[1] + u[3] * t]); }
    let alan = 0; for (let e = 0; e < 4; e++) { const [x1, y1] = Q[e], [x2, y2] = Q[(e + 1) % 4]; alan += x1 * y2 - x2 * y1; }
    if (alan < 0) Q.reverse(); alan = Math.abs(alan) / 2; if (alan < 120) return null;
    // ilk kenar "üst" olsun: yönü sağa en yakın kenar
    let en = -2, s = 0; for (let e = 0; e < 4; e++) { const [x1, y1] = Q[e], [x2, y2] = Q[(e + 1) % 4], v = (x2 - x1) / Math.hypot(x2 - x1, y2 - y1); if (v > en) { en = v; s = e; } }
    return { k: [0, 1, 2, 3].map(e => Q[(s + e) % 4]), alan };
  }

  const pik = (x, y, w, h) => { if (x < 0 || y < 0 || x >= w - 1 || y >= h - 1) return -1; const i = x | 0, j = y | 0, a = x - i, b = y - j, p = j * w + i; return (G[p] * (1 - a) + G[p + 1] * a) * (1 - b) + (G[p + w] * (1 - a) + G[p + w + 1] * a) * b; };
  function ornekle(q, w, h) {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q.k, dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, det = dx1 * dy2 - dx2 * dy1;
    if (!det) return null;
    const g = (sx * dy2 - dx2 * sy) / det, i = (dx1 * sy - sx * dy1) / det, a = x1 - x0 + g * x1, b = x3 - x0 + i * x3, d = y1 - y0 + g * y1, e = y3 - y0 + i * y3;
    const V = []; let koyu = 0;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
      let t = 0; for (const [ou, ov] of [[.5, .5], [.32, .32], [.68, .32], [.32, .68], [.68, .68]]) { const u = (c + ou) / 7, v = (r + ov) / 7, z = g * u + i * v + 1, s = pik((a * u + b * v + x0) / z, (d * u + e * v + y0) / z, w, h); if (s < 0) return null; t += s; }
      V.push(t / 5); if (r === 0 || c === 0 || r === 6 || c === 6) koyu += t / 5;
    }
    koyu /= 24; let acik = 0; const ic = []; for (let r = 1; r < 6; r++) for (let c = 1; c < 6; c++) ic.push(V[r * 7 + c]);
    const sirali = ic.slice().sort((m, n) => n - m); acik = (sirali[0] + sirali[1] + sirali[2] + sirali[3] + sirali[4]) / 5;
    if (acik - koyu < 28) return null;
    const esik = (acik + koyu) / 2; let bozuk = 0;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) if ((r === 0 || c === 0 || r === 6 || c === 6) && V[r * 7 + c] > esik) bozuk++;
    if (bozuk > 1) return null;
    let bit = 0; ic.forEach((v, n) => { if (v < esik) bit |= 1 << n; });
    const s = coz(bit); return s && { ...s, k: q.k, alan: q.alan };
  }
  return { KODLAR, HARF, desen, oku, coz, don };
})();
if (typeof module !== 'undefined') module.exports = KartOkur;
if (typeof importScripts === 'function') self.onmessage = e => { const { d, w, h, p } = e.data; self.postMessage(KartOkur.oku(new Uint8ClampedArray(d), w, h, p)); };
