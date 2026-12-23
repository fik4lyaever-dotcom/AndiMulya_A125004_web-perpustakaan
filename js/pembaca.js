/* ============================================================
   LIBRARY READING — pembaca.js
   Pembaca buku digital: navigasi, progres lokal, penghitungan
   pembaca selesai (sekali per pengguna per buku).
   ============================================================ */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const stage = document.getElementById('readerStage');
    if (!stage) return;
    const bookId = new URLSearchParams(location.search).get('id');
    const book = getBukuDigital(bookId);
    if (!book) {
      stage.innerHTML = '<div class="empty-state"><h2>Buku tidak ditemukan</h2><p><a class="btn" href="katalog.html">Ke Katalog</a></p></div>';
      return;
    }
    document.title = 'Membaca: ' + book.judul + ' — LIBRARY READING';
    document.getElementById('readerTitle').textContent = book.judul;
    document.getElementById('backToDetail').href = 'detail-buku.html?id=' + book.id;

    const user = RBApp.currentUser();
    const uid = user ? user.id : guestId();
    const progresMap = RB.get('progresBaca', {});
    const state = (progresMap[uid] && progresMap[uid][book.id]) || { hal: 1 };
    let hal = Math.min(Math.max(1, state.hal || 1), book.halaman);
    let justFinished = false;

    function save() {
      progresMap[uid] = progresMap[uid] || {};
      progresMap[uid][book.id] = { hal: hal };
      RB.set('progresBaca', progresMap);
    }

    function maybeFinish() {
      // Hanya dihitung SETELAH halaman terakhir dibaca; satu kali per pengguna.
      if (hal === book.halaman && !sudahSelesai(book.id, uid) && !justFinished) {
        justFinished = true;
        tandaiSelesai(book.id, uid);
        rbActivity((user ? user.nama : 'Seorang pembaca') + ' menyelesaikan "' + book.judul + '".');
        RBApp.toast('Selamat! Kamu menyelesaikan buku ini. 🎉', 'ok');
      }
    }

    function render() {
      const page = book.konten[hal - 1];
      stage.innerHTML =
        '<div class="reader-page">' +
          '<span class="reader-page-no">Halaman ' + hal + '</span>' +
          '<h2>' + esc(page.t) + '</h2>' +
          page.p.map(function (par) { return '<p>' + esc(par) + '</p>'; }).join('') +
        '</div>';
      document.getElementById('pageIndicator').textContent = 'Halaman ' + hal + ' dari ' + book.halaman;
      document.getElementById('progressBar').style.width = ((hal / book.halaman) * 100) + '%';
      document.getElementById('btnPrev').disabled = hal === 1;
      document.getElementById('btnNext').textContent = hal === book.halaman ? 'Selesai ✓' : 'Berikutnya →';
      save();
      maybeFinish();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    document.getElementById('btnPrev').addEventListener('click', function () {
      if (hal > 1) { hal--; render(); }
    });
    document.getElementById('btnNext').addEventListener('click', function () {
      if (hal < book.halaman) { hal++; render(); }
      else RBApp.toast('Kamu sudah di halaman terakhir.', 'info');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' && hal > 1) { hal--; render(); }
      if (e.key === 'ArrowRight' && hal < book.halaman) { hal++; render(); }
    });

    render();
  });
})();
