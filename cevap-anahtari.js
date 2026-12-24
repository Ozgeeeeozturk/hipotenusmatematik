/* Cevap anahtarı penceresi: Değerlendirme Testleri ve Çalışma Kâğıtları ortak kullanır.
   Kullanım: <button data-cevap="test-kimliği">; düğme yazısı için cevapDugmeYazi() */
(function () {
  const stil = document.createElement('style');
  stil.textContent = `
  .cevap-back .modal{max-height:calc(100dvh - 32px);overflow:auto}
  .cevap-izgara{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}
  .cevap-izgara section{border:2px solid var(--c);border-radius:14px;padding:10px 12px;display:grid;gap:4px}
  .cevap-izgara section b{font-family:'Baloo 2',cursive;color:var(--c);font-size:1.05rem}
  .cevap-izgara span{display:flex;justify-content:space-between;font-weight:800;border-bottom:1px dashed #E5DFF0;padding:2px 0}
  .cevap-izgara span i{font-style:normal;color:var(--muted)}
  .cevap-cozum summary{cursor:pointer;font-weight:800;color:var(--lilac-dark)}
  .cevap-cozum p{font-size:.9rem;margin-top:6px;color:var(--ink)}
  @media print{
    .cevap-back,.cevap-back *{visibility:visible}
    body > *:not(.cevap-back){display:none !important}
    .cevap-back{position:static;background:none;padding:0}
    .cevap-back .modal{max-width:none !important;max-height:none;box-shadow:none;border:0}
    .cevap-back .modal-actions{display:none}
  }
  `;
  document.head.appendChild(stil);

  // ---- Cevap anahtarı: yalnızca öğretmen hesapları (Supabase RLS: supabase/cevap-anahtarlari.sql) ----
  function ogretmen() { return isTeacher(Auth.current()); }
  function pencere(ic, genis) {
    const back = document.createElement('div');
    back.className = 'modal-back cevap-back';
    back.innerHTML = `<div class="modal modal-mint" role="dialog" aria-modal="true" style="max-width:${genis ? 720 : 400}px;border-top-color:var(--lilac-dark)"><div class="modal-body">${ic}</div></div>`;
    document.body.appendChild(back);
    const close = () => { back.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    back.addEventListener('click', e => { if (e.target === back || e.target.closest('[data-kapat]')) close(); });
    return back;
  }
  async function cevapAc(id, btn) {
    if (!ogretmen()) {
      const girisli = !!Auth.current();
      pencere(`<h3>🔒 Öğretmenlere özel</h3>
        <p>${!girisli ? 'Cevap anahtarını görmek için <b>öğretmen hesabınızla</b> giriş yapın.'
          : Auth.current().role === 'ogretmen' ? 'Öğretmen hesabınız henüz <b>onaylanmadı</b>. Onaylandığında cevap anahtarları burada açılacak.'
          : 'Cevap anahtarları yalnızca <b>öğretmen hesaplarında</b> görünür. Şu an öğrenci hesabıyla giriş yapmışsın.'}</p>
        <div class="modal-actions"><button class="btn btn-plain" data-kapat>Kapat</button>${girisli ? '' : '<a class="btn btn-yellow" href="giris.html" style="justify-content:center">Giriş Yap</a>'}</div>`);
      return;
    }
    btn.disabled = true;
    try {
      const { data, error } = await sb.from('cevap_anahtarlari').select('baslik,cevaplar').eq('test', id).maybeSingle();
      if (error) throw error;
      if (!data) throw new Error('bulunamadi');
      const A = data.cevaplar.asamalar;
      pencere(`<h3>🔑 ${esc(data.baslik)}</h3>
        <div class="cevap-izgara">${A.map(a => `<section style="--c:${a.renk}"><b>${esc(a.ad)}</b>${a.sorular.map(s => `<span><i>${s.no}.</i>${s.c}</span>`).join('')}</section>`).join('')}</div>
        <details class="cevap-cozum"><summary>Kısa çözümleri göster</summary>${A.flatMap(a => a.sorular).map(s => `<p><b>${s.no}. (${s.c})</b> ${esc(s.cz)}</p>`).join('')}</details>
        <div class="modal-actions"><button class="btn btn-plain" data-kapat>Kapat</button><button class="btn btn-yellow web-only" style="justify-content:center" onclick="this.closest('.cevap-back').querySelector('details').open=true;window.print()">🖨 Yazdır</button></div>`, true);
    } catch (e) {
      toast(e && e.message === 'bulunamadi' ? 'Bu testin cevap anahtarı henüz eklenmemiş.' : 'Cevap anahtarı açılamadı, internet bağlantını kontrol et.');
    } finally { btn.disabled = false; }
  }

  document.addEventListener('click', e => { const b = e.target.closest('[data-cevap]'); if (b) cevapAc(b.dataset.cevap, b); });
  window.cevapDugmeYazi = () => `${ogretmen() ? '🔑' : '🔒'} Cevap Anahtarı`;
})();
