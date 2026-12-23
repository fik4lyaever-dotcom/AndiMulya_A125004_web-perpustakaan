/* ============================================================
   LIBRARY READING — profil.js (diletakkan di app.js? tidak —
   file mandiri untuk halaman profil)
   ============================================================ */
(function () {
  'use strict';

  function pinjamanAktif(uid) {
    return RB.get('permohonan', []).find(function (p) { return p.userId === uid && p.status === 'dipinjam'; });
  }
  function riwayatSelesai(uid) {
    const map = RB.get('selesai', {});
    return getBukuDigital().filter(function (b) {
      return b.selesaiDibaca.indexOf(uid) !== -1 || (map[b.id] || []).indexOf(uid) !== -1;
    });
  }
  function progresUser(uid) {
    const m = RB.get('progresBaca', {})[uid] || {};
    return Object.keys(m).map(function (bid) {
      const b = getBukuDigital(bid);
      return b ? { book: b, hal: m[bid].hal } : null;
    }).filter(Boolean);
  }

  document.addEventListener('DOMContentLoaded', function () {
    const wrap = document.getElementById('profilWrap');
    if (!wrap) return;
    const user = RBApp.currentUser();
    if (!user) return;
    const pinjam = pinjamanAktif(user.id);
    const dendaList = RB.get('permohonan', []).filter(function (p) {
      return p.userId === user.id && p.status === 'kembali' && p.denda > 0 && !p.dendaLunas;
    });
    const selesai = riwayatSelesai(user.id);
    const progres = progresUser(user.id);
    const riwayat = RB.get('permohonan', []).filter(function (p) { return p.userId === user.id; })
      .sort(function (a, b) { return new Date(b.tanggalPinjam || b.id) - new Date(a.tanggalPinjam || a.id); });

    wrap.innerHTML =
      '<div class="profil-head reveal visible">' +
        '<div class="profil-avatar">' + esc(user.nama.charAt(0).toUpperCase()) + '</div>' +
        '<div><h1>' + esc(user.nama) + '</h1><p>' + esc(user.email) + '</p>' +
        '<p class="muted">Anggota sejak ' + fmtDate(user.dibuat) + '</p></div>' +
      '</div>' +

      '<div class="stat-row">' +
        '<div class="stat-box"><strong>' + selesai.length + '</strong><span>Buku selesai</span></div>' +
        '<div class="stat-box"><strong>' + progres.length + '</strong><span>Sedang dibaca</span></div>' +
        '<div class="stat-box"><strong>' + (pinjam ? 1 : 0) + '</strong><span>Pinjaman aktif</span></div>' +
        '<div class="stat-box"><strong>' + dendaList.length + '</strong><span>Denda berjalan</span></div>' +
      '</div>' +

      (pinjam ? (function () {
        const bf = getBukuFisik(pinjam.bookId);
        const late = pinjam.tanggalKembali ? Math.max(0, Math.floor((Date.now() - new Date(pinjam.tanggalKembali)) / 86400000)) : 0;
        return '<section class="panel reveal visible"><h2>Pinjaman Aktif</h2>' +
          '<div class="loan-box">' +
            '<h3>' + esc(bf ? bf.judul : pinjam.bookId) + '</h3>' +
            '<p>Eksemplar: <code>' + esc(pinjam.copyId) + '</code></p>' +
            (pinjam.menungguAmbil ? '' : '<p>Tanggal pinjam: ' + fmtDate(pinjam.tanggalPinjam) + '</p>' +
            '<p>Jatuh tempo: <strong>' + fmtDate(pinjam.tanggalKembali) + '</strong>' +
              (late > 0 ? ' — <span class="danger">terlambat ' + late + ' hari (denda Rp ' + (late * 2000).toLocaleString('id-ID') + ')</span>' : ' — masih dalam masa pinjam') +
            '</p>') +
            panduanAmbilHTML(pinjam) +
          '</div></section>';
      })() : '<section class="panel reveal visible"><h2>Pinjaman Aktif</h2><p class="muted">Tidak ada pinjaman aktif.</p></section>') +

      (dendaList.length ?
        '<section class="panel reveal visible"><h2>Denda Belum Dibayar</h2>' +
        dendaList.map(function (p) {
          const bf = getBukuFisik(p.bookId);
          return '<div class="loan-box"><h3>' + esc(bf ? bf.judul : p.bookId) + '</h3>' +
            '<p>Denda: <strong class="danger">Rp ' + p.denda.toLocaleString('id-ID') + '</strong> (' + esc(p.kondisi || 'terlambat') + ')</p>' +
            '<button class="btn btn-small" data-bayardenda="' + p.id + '">Bayar Denda (Simulasi)</button></div>';
        }).join('') + '</section>' : '') +

      '<section class="panel reveal visible"><h2>Sedang Dibaca</h2>' +
        (progres.length ? progres.map(function (x) {
          return '<div class="reading-row"><span>' + esc(x.book.judul) + '</span>' +
            '<div class="progress-track"><div class="progress-fill" style="width:' + Math.round(x.hal / x.book.halaman * 100) + '%"></div></div>' +
            '<span class="muted">' + x.hal + '/' + x.book.halaman + '</span>' +
            '<a class="btn btn-small" href="baca-buku.html?id=' + x.book.id + '">Lanjutkan</a></div>';
        }).join('') : '<p class="muted">Belum ada buku yang sedang dibaca.</p>') +
      '</section>' +

      '<section class="panel reveal visible"><h2>Riwayat Peminjaman</h2>' +
        (riwayat.length ? '<div class="table-wrap"><table class="rb-table"><thead><tr><th>Buku</th><th>Status</th><th>Tgl Pinjam</th><th>Jatuh Tempo</th><th>Denda</th><th>Kondisi</th></tr></thead><tbody>' +
          riwayat.map(function (p) {
            const bf = getBukuFisik(p.bookId);
            const st = { pending: 'Menunggu persetujuan', dipinjam: p.menungguAmbil ? 'Menunggu diambil' : 'Dipinjam', kembali: 'Selesai', ditolak: 'Ditolak' }[p.status] || p.status;
            return '<tr><td>' + esc(bf ? bf.judul : p.bookId) + '</td><td>' + st +
              (p.status === 'ditolak' && p.alasanTolak ? '<br><small class="muted">alasan: ' + esc(p.alasanTolak) + '</small>' : '') + '</td>' +
              '<td>' + fmtDate(p.tanggalPinjam) + '</td><td>' + fmtDate(p.tanggalKembali) + '</td>' +
              '<td>' + (p.denda ? 'Rp ' + p.denda.toLocaleString('id-ID') + (p.dendaLunas ? ' (lunas)' : '') : '-') + '</td>' +
              '<td>' + esc(p.kondisi || '-') + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : '<p class="muted">Belum ada riwayat peminjaman.</p>') +
      '</section>' +

      '<section class="panel reveal visible"><h2>Antrean Aktif</h2>' +
        (function () {
          const q = RB.get('antrean', {});
          const mine = Object.keys(q).map(function (bid) {
            const i = q[bid].findIndex(function (x) { return x.userId === user.id; });
            if (i === -1) return null;
            const bf = getBukuFisik(bid);
            return { book: bf, pos: i + 1 };
          }).filter(Boolean);
          return mine.length ? mine.map(function (x) {
            return '<p>' + esc(x.book.judul) + ' — posisi <strong>#' + x.pos + '</strong> ' +
              tombolBatalHTML(x.book.id, user.id) + '</p>';
          }).join('') : '<p class="muted">Tidak ada antrean aktif.</p>';
        })() +
      '</section>';

    document.addEventListener('click', function (e) {
      const bayar = e.target.closest('[data-bayardenda]');
      if (bayar) {
        const all = RB.get('permohonan', []);
        const p = all.find(function (x) { return x.id === bayar.getAttribute('data-bayardenda'); });
        if (p) { p.dendaLunas = true; RB.set('permohonan', all); rbActivity(user.nama + ' membayar denda Rp ' + p.denda.toLocaleString('id-ID') + '.'); RBApp.toast('Denda dibayar. Terima kasih!', 'ok'); location.reload(); }
      }
      const leave = e.target.closest('[data-leavequeue]');
      if (leave) {
        const bid = leave.getAttribute('data-leavequeue');
        if (!confirm('Ajukan pembatalan antrean buku ini? Admin yang akan memutuskan.')) return;
        if (!ubahBatalAntrean(bid, user.id, 'menunggu')) return;
        rbActivity(user.nama + ' mengajukan pembatalan antrean "' + getBukuFisik(bid).judul + '".');
        RBApp.toast('Pembatalan diajukan. Tunggu persetujuan admin.', 'info');
        location.reload();
      }
    });
  });
})();
