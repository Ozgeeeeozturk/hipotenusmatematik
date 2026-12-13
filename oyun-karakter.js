/* Oyun Adası: oyunların sevimli karakter logoları. window.oyunKarakter(slug, mutlu) → SVG ya da null */
(function () {
  const I = '#2D2440';
  const st = (w = 3) => `stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  function yuz(x, y, k, m, agiz) {
    k = k || 1; const d = 8 * k; let s = '';
    if (m) s += `<path d="M${x - d - 3.5 * k} ${y + k} q${3.5 * k} ${-5 * k} ${7 * k} 0 M${x + d - 3.5 * k} ${y + k} q${3.5 * k} ${-5 * k} ${7 * k} 0" fill="none" ${st(2.6 * k)}/>`;
    else s += `<circle cx="${x - d}" cy="${y}" r="${4.2 * k}" fill="${I}"/><circle cx="${x + d}" cy="${y}" r="${4.2 * k}" fill="${I}"/><circle cx="${x - d + 1.5 * k}" cy="${y - 1.6 * k}" r="${1.5 * k}" fill="#fff"/><circle cx="${x + d + 1.5 * k}" cy="${y - 1.6 * k}" r="${1.5 * k}" fill="#fff"/>`;
    s += `<ellipse cx="${x - d - 5 * k}" cy="${y + 8 * k}" rx="${4.5 * k}" ry="${2.8 * k}" fill="#F48FA8" opacity=".85"/><ellipse cx="${x + d + 5 * k}" cy="${y + 8 * k}" rx="${4.5 * k}" ry="${2.8 * k}" fill="#F48FA8" opacity=".85"/>`;
    const a = m ? 'ac' : (agiz || 'gul');
    if (a === 'ac') s += `<path d="M${x - 6 * k} ${y + 7 * k} Q${x} ${y + 17 * k} ${x + 6 * k} ${y + 7 * k} Z" fill="#8A3B2E" ${st(2 * k)}/>`;
    else if (a === 'o') s += `<ellipse cx="${x}" cy="${y + 10 * k}" rx="${3.4 * k}" ry="${4 * k}" fill="#8A3B2E"/>`;
    else s += `<path d="M${x - 5 * k} ${y + 7 * k} Q${x} ${y + 13 * k} ${x + 5 * k} ${y + 7 * k}" fill="none" ${st(2.6 * k)}/>`;
    return s;
  }
  function yildiz(cx, cy, R) { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? R * .48 : R, a = -Math.PI / 2 + i * Math.PI / 5; p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); } return p.join(' '); }
  const q = (x, y, c) => `<rect x="${x}" y="${y}" width="22" height="22" fill="${c}" ${st(2.5)}/>`;
  const C = {
    'aci-ustasi': m => `<path d="M16 68 A34 34 0 0 1 84 68 Z" fill="#FFD84D" ${st()}/><path d="M50 34 V40 M26 44 l4 4 M74 44 l-4 4" ${st(2.5)}/><line x1="8" y1="68" x2="92" y2="68" ${st(4)}/><circle cx="50" cy="68" r="3" fill="${I}"/>` + yuz(50, 50, .9, m),
    'aci-boyama': m => `<path d="M50 52 L79.4 35 A34 34 0 0 0 20.6 35 Z" fill="#C9B8F0"/><path d="M50 52 L20.6 69 A34 34 0 0 0 79.4 69 Z" fill="#C9B8F0"/><path d="M50 52 L79.4 69 A34 34 0 0 0 79.4 35 Z" fill="#9EE6C9"/><path d="M50 52 L20.6 35 A34 34 0 0 0 20.6 69 Z" fill="#9EE6C9"/><path d="M20.6 35 L79.4 69 M79.4 35 L20.6 69" ${st()}/><circle cx="50" cy="52" r="34" fill="none" ${st()}/><circle cx="50" cy="54" r="17" fill="#fff" ${st(2.5)}/>` + yuz(50, 51, .7, m),
    'saat-aci': m => `<path d="M32 86 l-6 8 M68 86 l6 8" ${st(4)}/><circle cx="27" cy="22" r="10" fill="#FF8A80" ${st()}/><circle cx="73" cy="22" r="10" fill="#FF8A80" ${st()}/><circle cx="50" cy="56" r="34" fill="#9EE6C9" ${st()}/><circle cx="50" cy="56" r="26" fill="#fff"/><path d="M50 56 V34" ${st(3.5)}/><path d="M50 56 L69 46" stroke="#E5484D" stroke-width="3.5" stroke-linecap="round"/><circle cx="50" cy="56" r="3" fill="${I}"/>` + yuz(50, 63, .75, m, 'ac'),
    'es-dogru': m => `<path d="M14 18 H44 M56 18 H86 M29 12 V24 M71 12 V24" ${st()}/><path d="M34 74 v12 M66 74 v12" ${st(4)}/><rect x="12" y="34" width="76" height="40" rx="7" fill="#FFD84D" ${st()}/><path d="M22 34 v9 M30 34 v6 M38 34 v9 M46 34 v6 M54 34 v9 M62 34 v6 M70 34 v9 M78 34 v6" ${st(2.2)}/>` + yuz(50, 55, .8, m),
    'pergel': m => `<path d="M18 90 Q50 100 82 90" fill="none" stroke="#7B4FA8" stroke-width="3" stroke-dasharray="5 5" stroke-linecap="round"/><path d="M43 44 L26 88 M57 44 L71 82" ${st(5)}/><path d="M67 79 L76 80 L75 93 Z" fill="#FFD84D" ${st(2.5)}/><rect x="46" y="4" width="8" height="12" rx="3" fill="#C9B8F0" ${st(2.5)}/><circle cx="50" cy="32" r="18" fill="#C9B8F0" ${st()}/>` + yuz(50, 29, .75, m),
    'cember-ucgen': m => `<circle cx="50" cy="56" r="42" fill="none" stroke="#C9B8F0" stroke-width="3" stroke-dasharray="6 5"/><path d="M50 16 L86 78 L14 78 Z" fill="#9EE6C9" ${st()}/><path d="M28.5 45 l7 4 M64.5 49 l7 -4 M50 74 v8" ${st(2.5)}/>` + yuz(50, 56, .8, m),
    'parkur': m => `<path d="M50 24 L84 48 L71 88 L29 88 L16 48 Z" fill="#C9B8F0" ${st()}/><path d="M36 26 Q50 4 64 26 Z" fill="#FFD84D" ${st(2.5)}/><path d="M30 26 H70" ${st()}/>` + yuz(50, 56, .9, m),
    'yaricap-tasi': m => `<circle cx="50" cy="54" r="36" fill="#FFB27A" ${st()}/><path d="M50 54 H86" ${st()}/><circle cx="50" cy="54" r="3.2" fill="${I}"/><text x="69" y="49" font-size="14" font-weight="800" fill="${I}" text-anchor="middle" font-family="Nunito,sans-serif">r</text>` + yuz(33, 42, .75, m),
    'katla-kes': m => `<path d="M22 14 H66 L84 32 V88 H22 Z" fill="#fff" ${st()}/><path d="M66 14 V32 H84 Z" fill="#FFD84D" ${st(2.5)}/><path d="M22 68 H84" stroke="#7B4FA8" stroke-width="2.5" stroke-dasharray="5 4"/>` + yuz(52, 44, .85, m, 'o'),
    'alan-atolyesi': m => `<path d="M28 24 H90 L72 80 H10 Z" fill="#A9D8FF"/><path d="M23.5 38 H85.5 M19 52 H81 M14.5 66 H76.5 M48.7 24 L30.7 80 M69.3 24 L51.3 80" stroke="#6FAEDF" stroke-width="2"/><ellipse cx="50" cy="55" rx="18" ry="14" fill="#DDEFFF"/><path d="M28 24 H90 L72 80 H10 Z" fill="none" ${st()}/>` + yuz(50, 51, .8, m),
    'acinim': m => q(39, 6, '#9EE6C9') + q(17, 28, '#C9B8F0') + q(61, 28, '#C9B8F0') + q(39, 50, '#9EE6C9') + q(39, 72, '#C9B8F0') + q(39, 28, '#FFD84D') + yuz(50, 36, .55, m),
    'prizmalar': m => `<path d="M16 86 L44 68 L84 68 M44 68 L64 30" fill="none" stroke="${I}" stroke-width="2" stroke-dasharray="4 4"/><path d="M56 86 L84 68 L64 30 L36 48 Z" fill="#B9A3EE" ${st()}/><path d="M16 86 L56 86 L36 48 Z" fill="#E9DDF7" ${st()}/>` + yuz(60, 55, .65, m),
    'kup-gorunum': m => `<path d="M18 40 L40 20 H84 L62 40 Z" fill="#FFF1B8" ${st()}/><path d="M62 40 L84 20 V64 L62 84 Z" fill="#F2C94C" ${st()}/><rect x="18" y="40" width="44" height="44" fill="#FFD84D" ${st()}/>` + yuz(40, 58, .8, m),
    'ucgen-elemanlari': m => `<path d="M16 86 H86 L16 22 Z" fill="#FFC4A3" ${st()}/><path d="M16 74 H28 V86" fill="none" ${st(2.5)}/><text x="58" y="48" font-size="14" font-weight="800" fill="${I}" font-family="Nunito,sans-serif">c</text>` + yuz(35, 64, .75, m),
    'donusum': m => `<path d="M50 4 V96" stroke="#7B4FA8" stroke-width="2.5" stroke-dasharray="5 4"/><ellipse cx="31" cy="46" rx="19" ry="17" fill="#F7B6D2" ${st()}/><ellipse cx="69" cy="46" rx="19" ry="17" fill="#F7B6D2" ${st()}/><ellipse cx="34" cy="74" rx="13" ry="12" fill="#C9B8F0" ${st()}/><ellipse cx="66" cy="74" rx="13" ry="12" fill="#C9B8F0" ${st()}/><circle cx="29" cy="46" r="5" fill="#fff"/><circle cx="71" cy="46" r="5" fill="#fff"/><rect x="44" y="34" width="12" height="54" rx="6" fill="#7B4FA8" ${st(2.5)}/><path d="M45 16 Q40 4 33 7 M55 16 Q60 4 67 7" fill="none" ${st(2.5)}/><circle cx="50" cy="26" r="14" fill="#FFD84D" ${st()}/>` + yuz(50, 24, .6, m),
    'benzerlik': m => `<polygon points="${yildiz(40, 58, 36)}" fill="#FFD84D" ${st()}/><polygon points="${yildiz(80, 24, 17)}" fill="#FFB27A" ${st(2.5)}/>` + yuz(40, 59, .7, m) + yuz(80, 25, .35, m)
  };
  window.oyunKarakter = (slug, mutlu) => C[slug] ? `<svg class="oa-kar" viewBox="0 0 100 100" aria-hidden="true">${C[slug](!!mutlu)}</svg>` : null;
})();
