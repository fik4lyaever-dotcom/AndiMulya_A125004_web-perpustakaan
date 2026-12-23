/* ============================================================
   LIBRARY READING — buku-fisik.js
   Koleksi buku fisik, stok per eksemplar, antrean, permohonan.
   ============================================================ */
(function () {
  'use strict';
  const DENDA_PER_HARI = 2000;
  const DURASI_PINJAM = 7;

  function stokInfo(bf) {
    let tersedia = 0, dipinjam = 0, rusak = 0, hilang = 0;
    bf.eksemplar.forEach(function (e) {
      if (e.status === 'tersedia') tersedia++;
      else if (e.status === 'dipinjam') dipinjam++;
      else if (e.status === 'rusak') rusak++;
      else hilang++;
    });
    return { tersedia: tersedia, dipinjam: dipinjam, rusak: rusak, hilang: hilang, total: bf.eksemplar.length };
  }

  function estimasi(bf) {
    // estimasi dari tanggal kembali terdekat di antara eksemplar yang dipinjam
    const dates = bf.eksemplar.filter(function (e) { return e.status === 'dipinjam' && e.dueDate; })
      .map(function (e) { return e.dueDate; }).sort();
    return dates.length ? fmtDate(dates[0]) : null;
  }

  function posisiAntrean(bookId, uid) {
    const q = (RB.get('antrean', {})[bookId] || []);
    const i = q.findIndex(function (x) { return x.userId === uid; });
    return i === -1 ? 0 : i + 1;
  }

  function permohonanAktifUser(uid) {
    const all = RB.get('permohonan', []);
    return all.find(function (p) { return p.userId === uid && p.status === 'dipinjam'; });
  }
  function dendaBelumBayar(uid) {
    return RB.get('permohonan', []).filter(function (p) {
      return p.userId === uid && p.status === 'kembali' && p.denda > 0 && !p.dendaLunas;
    });
  }
  function sudahAntre(bookId, uid) {
    return (RB.get('antrean', {})[bookId] || []).some(function (x) { return x.userId === uid; });
  }
  function sudahMengajukan(bookId, uid) {
    return RB.get('permohonan', []).some(function (p) {
      return p.bookId === bookId && p.userId === uid && (p.status === 'pending' || p.status === 'dipinjam');
    });
  }

  function openModal(html) {
    closeModal();
    const m = document.createElement('div');
    m.className = 'rb-modal';
    m.id = 'rbModal';
    m.innerHTML = '<div class="rb-modal-box">' + html + '</div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) { if (e.target === m) closeModal(); });
  }
  function closeModal() {
    const m = document.getElementById('rbModal');
    if (m) m.remove();
  }

  function showRules(bf, stok) {
    const user = RBApp.currentUser();
    if (!user) {
      window.location.href = 'login.html';
      return;
    }
    const punyaPinjaman = !!permohonanAktifUser(user.id);
    const punyaDenda = dendaBelumBayar(user.id).length > 0;
    const mengajukan = sudahMengajukan(bf.id, user.id);
    const antre = sudahAntre(bf.id, user.id);
    const pos = posisiAntrean(bf.id, user.id);

    let statusMsg = '';
    if (mengajukan) statusMsg = '<p class="notice">Kamu sudah memiliki permohonan aktif untuk buku ini.</p>';
    else if (antre) statusMsg = '<p class="notice">Kamu sudah dalam antrean (posisi #' + pos + ').</p>';
    else if (punyaPinjaman) statusMsg = '<p class="notice">Kamu memiliki pinjaman aktif lain. Kamu tidak bisa mengajukan peminjaman baru, tetapi masih boleh <strong>mengantre</strong>.</p>';
    else if (punyaDenda) statusMsg = '<p class="notice">Kamu memiliki denda yang belum dibayar. Selesaikan denda dulu untuk meminjam; mengantre tetap diperbolehkan.</p>';

    openModal(
      '<h3>Aturan Peminjaman — ' + esc(bf.judul) + '</h3>' +
      '<ul class="rules-list">' +
        '<li>Durasi peminjaman <strong>' + DURASI_PINJAM + ' hari</strong> sejak buku diambil.</li>' +
        '<li>Denda keterlambatan <strong>Rp ' + DENDA_PER_HARI.toLocaleString('id-ID') + '/hari</strong>.</li>' +
        '<li>Kehilangan buku: ganti rugi sesuai harga buku. Kerusakan: sesuai tingkat kerusakan.</li>' +
        '<li>Satu pengguna hanya boleh memiliki satu pinjaman aktif.</li>' +
        '<li>Pengguna dengan denda belum dibayar tidak dapat meminjam (mengantre tetap boleh).</li>' +
        '<li>Permohonan ditinjau oleh admin; penolakan wajib disertai alasan.</li>' +
      '</ul>' +
      (stok.tersedia > 0
        ? '<p class="stock-ok">Stok tersedia: <strong>' + stok.tersedia + '</strong> dari ' + stok.total + ' eksemplar.</p>'
        : '<p class="stock-warn">Stok habis — kamu bisa masuk antrean. Estimasi tersedia: ' + (estimasi(bf) || 'menunggu pengembalian') + '.</p>') +
      statusMsg +
      '<div class="modal-actions">' +
        ((!mengajukan && !antre && !punyaPinjaman && !punyaDenda)
          ? '<button class="btn btn-primary" data-ajukan="' + bf.id + '">Ajukan Permohonan</button>' : '') +
        ((!antre && !mengajukan)
          ? '<button class="btn btn-ghost" data-antre="' + bf.id + '">Gabung Antrean</button>' : '') +
        '<button class="btn btn-ghost" data-closemodal>Tutup</button>' +
      '</div>'
    );
  }

  function ajukan(bookId) {
    const user = RBApp.currentUser();
    if (!user) return;
    const all = RB.get('permohonan', []);
    if (permohonanAktifUser(user.id) || dendaBelumBayar(user.id).length) {
      RBApp.toast('Tidak bisa mengajukan: pinjaman aktif / denda belum dibayar.', 'info');
      return;
    }
    all.push({
      id: 'p_' + Math.random().toString(36).slice(2, 9),
      bookId: bookId, userId: user.id, nama: user.nama,
      status: 'pending', alasanTolak: null,
      tanggalPinjam: null, tanggalKembali: null, tanggalSelesai: null,
      copyId: null, denda: 0, dendaLunas: true, kondisi: null
    });
    RB.set('permohonan', all);
    rbActivity(user.nama + ' mengajukan peminjaman "' + getBukuFisik(bookId).judul + '".');
    closeModal();
    RBApp.toast('Permohonan terkirim. Tunggu persetujuan admin.', 'ok');
    render();
  }

  function gabungAntre(bookId) {
    const user = RBApp.currentUser();
    if (!user) return;
    const q = RB.get('antrean', {});
    q[bookId] = q[bookId] || [];
    if (!q[bookId].some(function (x) { return x.userId === user.id; })) {
      q[bookId].push({ userId: user.id, waktu: todayISO() });
      RB.set('antrean', q);
      rbActivity(user.nama + ' masuk antrean "' + getBukuFisik(bookId).judul + '".');
      RBApp.toast('Kamu masuk antrean.', 'ok');
    } else {
      RBApp.toast('Kamu sudah dalam antrean.', 'info');
    }
    closeModal();
    render();
  }

  function keluarAntrean(bookId) {
    const user = RBApp.currentUser();
    if (!user || !ubahBatalAntrean(bookId, user.id, 'menunggu')) return;
    rbActivity(user.nama + ' mengajukan pembatalan antrean "' + getBukuFisik(bookId).judul + '".');
    RBApp.toast('Pembatalan diajukan. Tunggu persetujuan admin.', 'info');
    render();
  }

  function render() {
    const grid = document.getElementById('fisikGrid');
    if (!grid) return;
    const user = RBApp.currentUser();
    const cari = document.getElementById('cariFisik').value.trim().toLowerCase();
    const books = getBukuFisik().filter(function (b) { return b.judul.toLowerCase().indexOf(cari) !== -1; });
    document.getElementById('fisikKosong').hidden = books.length > 0;
    grid.innerHTML = books.map(function (bf) {
      const s = stokInfo(bf);
      const q = RB.get('antrean', {})[bf.id] || [];
      const pos = user ? posisiAntrean(bf.id, user.id) : 0;
      const est = estimasi(bf);
      const disetujui = user && RB.get('permohonan', []).find(function (p) {
        return p.bookId === bf.id && p.userId === user.id && p.status === 'dipinjam';
      });
      return '<article class="book-card physical reveal visible">' +
        '<div class="book-cover-link">' + coverHTML({ judul: bf.judul, kategori: 'Fisik', cover: bf.cover }) + '</div>' +
        '<div class="book-meta">' +
          '<span class="chip chip-cat">Buku Fisik</span>' +
          '<h3>' + esc(bf.judul) + '</h3>' +
          '<p class="book-desc">' + esc(bf.deskripsi) + '</p>' +
          '<div class="stock-grid">' +
            '<div class="stock-box"><strong>' + s.total + '</strong><span>Eksemplar</span></div>' +
            '<div class="stock-box ok"><strong>' + s.tersedia + '</strong><span>Tersedia</span></div>' +
            '<div class="stock-box"><strong>' + s.dipinjam + '</strong><span>Dipinjam</span></div>' +
            '<div class="stock-box"><strong>' + q.length + '</strong><span>Antrean</span></div>' +
          '</div>' +
          '<p class="availability ' + (s.tersedia ? 'ok' : 'warn') + '">' +
            (s.tersedia ? '✓ Tersedia sekarang' : 'Stok habis — estimasi tersedia: ' + (est || 'menunggu pengembalian')) +
          '</p>' +
          (pos ? '<p class="queue-pos">Posisi antreanmu: #' + pos + ' — ' + tombolBatalHTML(bf.id, user.id) + '</p>' : '') +
          (disetujui ? panduanAmbilHTML(disetujui) : '') +
          '<button class="btn btn-small" data-rules="' + bf.id + '">Lihat Aturan & Ajukan</button>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  document.addEventListener('click', function (e) {
    const t = e.target;
    const rules = t.closest('[data-rules]');
    const ajukanBtn = t.closest('[data-ajukan]');
    const antreBtn = t.closest('[data-antre]');
    const leave = t.closest('[data-leavequeue]');
    const close = t.closest('[data-closemodal]');
    if (rules) {
      const bf = getBukuFisik(rules.getAttribute('data-rules'));
      showRules(bf, stokInfo(bf));
    }
    if (ajukanBtn) ajukan(ajukanBtn.getAttribute('data-ajukan'));
    if (antreBtn) gabungAntre(antreBtn.getAttribute('data-antre'));
    if (leave) {
      if (confirm('Ajukan pembatalan antrean buku ini? Admin yang akan memutuskan.')) keluarAntrean(leave.getAttribute('data-leavequeue'));
    }
    if (close) closeModal();
  });

  document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('cariFisik').addEventListener('input', render);
    render();
  });
})();
