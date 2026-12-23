/* ============================================================
   LIBRARY READING — admin.js
   Seluruh logika dashboard admin.
   ============================================================ */
(function () {
  'use strict';
  const DENDA_PER_HARI = 2000;

  /* ---------- util ---------- */
  function getBookTitle(bid) {
    const bf = getBukuFisik(bid);
    return bf ? bf.judul : bid;
  }
  function savePermohonan(all) { RB.set('permohonan', all); }
  function saveFisik(all) { RB.set('bukuFisik', all); }
  /* Ubah satu eksemplar lalu simpan dari data yang sama */
  function ubahEksemplar(bookId, copyId, ubah) {
    const all = getBukuFisik();
    const bf = all.find(function (b) { return b.id === bookId; });
    const copy = bf && bf.eksemplar.find(function (e) { return e.copyId === copyId; });
    if (copy) { Object.assign(copy, ubah); saveFisik(all); }
  }

  /* ========== DASHBOARD ========== */
  function pageDashboard() {
    const el = document.getElementById('dashStats');
    if (!el) return;
    const users = RB.get('pengguna', []).filter(function (u) { return u.role === 'user'; });
    const bd = getBukuDigital();
    const bf = getBukuFisik();
    const perm = RB.get('permohonan', []);
    let suka = 0, selesai = 0, komentar = 0;
    bd.forEach(function (b) { suka += jumlahSuka(b); selesai += jumlahSelesai(b); });
    const kom = RB.get('komentar', {});
    Object.keys(kom).forEach(function (k) { komentar += kom[k].length; });
    const eksemplar = bf.reduce(function (n, b) { return n + b.eksemplar.length; }, 0);
    const dipinjam = bf.reduce(function (n, b) { return n + b.eksemplar.filter(function (e) { return e.status === 'dipinjam'; }).length; }, 0);
    const rusakHilang = bf.reduce(function (n, b) { return n + b.eksemplar.filter(function (e) { return e.status !== 'tersedia' && e.status !== 'dipinjam'; }).length; }, 0);
    const pending = perm.filter(function (p) { return p.status === 'pending'; }).length;
    const denda = perm.reduce(function (n, p) { return n + (p.denda && !p.dendaLunas ? p.denda : 0); }, 0);

    el.innerHTML =
      statCard('Pengguna', users.length, '👥') +
      statCard('Buku Digital', bd.length, '📚') +
      statCard('Buku Fisik (eksemplar)', eksemplar, '📖') +
      statCard('Pembaca selesai', selesai, '✅') +
      statCard('Total suka', suka, '❤️') +
      statCard('Komentar', komentar, '💬') +
      statCard('Sedang dipinjam', dipinjam, '🔄') +
      statCard('Permohonan pending', pending, '⏳') +
      statCard('Rusak/hilang', rusakHilang, '⚠️') +
      statCard('Denda berjalan', 'Rp ' + denda.toLocaleString('id-ID'), '💰');

    const act = document.getElementById('dashActivity');
    if (act) {
      const a = RB.get('aktivitas', []).slice(0, 12);
      act.innerHTML = a.length ? a.map(function (x) {
        return '<li><span class="act-dot"></span><div><p>' + esc(x.teks) + '</p><time>' + timeAgo(x.waktu) + '</time></div></li>';
      }).join('') : '<li class="muted">Belum ada aktivitas.</li>';
    }
  }
  function statCard(label, val, icon) {
    return '<div class="stat-card reveal visible"><span class="stat-icon">' + icon + '</span>' +
      '<strong>' + val + '</strong><span>' + label + '</span></div>';
  }

  /* ========== KELOLA BUKU ========== */
  function pageKelolaBuku() {
    const list = document.getElementById('adminBookList');
    if (!list) return;
    renderBookTable();
    const form = document.getElementById('formBuku');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const id = document.getElementById('bukuId').value;
      const judul = document.getElementById('bukuJudul').value.trim();
      const kategori = document.getElementById('bukuKategori').value;
      const deskripsi = document.getElementById('bukuDeskripsi').value.trim();
      const hal = parseInt(document.getElementById('bukuHalaman').value, 10);
      const cover = document.getElementById('bukuCover').value;
      const err = document.getElementById('errBuku');
      err.textContent = '';
      if (judul.length < 3) { err.textContent = 'Judul minimal 3 karakter.'; return; }
      if (!kategori) { err.textContent = 'Pilih kategori.'; return; }
      if (deskripsi.length < 10) { err.textContent = 'Deskripsi minimal 10 karakter.'; return; }
      if (!(hal >= 1)) { err.textContent = 'Jumlah halaman tidak valid.'; return; }

      const all = getBukuDigital();
      if (id) {
        const b = all.find(function (x) { return x.id === id; });
        if (b) { b.judul = judul; b.kategori = kategori; b.deskripsi = deskripsi; b.halaman = Math.min(hal, b.konten.length); b.cover = cover; }
        rbActivity('Admin mengedit buku "' + judul + '".');
        RBApp.toast('Buku diperbarui.', 'ok');
      } else {
        const pages = [];
        for (let i = 0; i < hal; i++) pages.push({ t: 'Halaman ' + (i + 1), p: ['Konten buku ini sedang disiapkan oleh admin perpustakaan.'] });
        all.push({
          id: 'b_' + Math.random().toString(36).slice(2, 9),
          judul: judul, kategori: kategori, deskripsi: deskripsi,
          cover: cover, halaman: pages.length, suka: [], selesaiDibaca: [], konten: pages
        });
        rbActivity('Admin menambah buku "' + judul + '".');
        RBApp.toast('Buku baru ditambahkan.', 'ok');
      }
      saveBukuDigital(all);
      resetBookForm();
      renderBookTable();
    });
    document.getElementById('btnResetBuku').addEventListener('click', resetBookForm);

    function resetBookForm() {
      form.reset();
      document.getElementById('bukuId').value = '';
      document.getElementById('errBuku').textContent = '';
      document.getElementById('formBukuTitle').textContent = 'Tambah Buku Digital';
    }

    function renderBookTable() {
      const all = getBukuDigital();
      list.innerHTML = '<div class="table-wrap"><table class="rb-table"><thead><tr>' +
        '<th>Sampul</th><th>Judul</th><th>Kategori</th><th>Hal</th><th>Suka</th><th>Selesai</th><th>Aksi</th></tr></thead><tbody>' +
        all.map(function (b) {
          return '<tr><td><div class="cover cover-mini ' + b.cover + '"></div></td>' +
            '<td><strong>' + esc(b.judul) + '</strong></td><td>' + esc(b.kategori) + '</td>' +
            '<td>' + b.halaman + '</td><td>' + jumlahSuka(b) + '</td><td>' + jumlahSelesai(b) + '</td>' +
            '<td class="row-actions">' +
              '<button class="btn btn-small" data-editbook="' + b.id + '">Edit</button>' +
              '<button class="btn btn-small btn-danger" data-delbook="' + b.id + '">Hapus</button>' +
            '</td></tr>';
        }).join('') + '</tbody></table></div>';

      list.querySelectorAll('[data-editbook]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const b = all.find(function (x) { return x.id === btn.getAttribute('data-editbook'); });
          if (!b) return;
          document.getElementById('bukuId').value = b.id;
          document.getElementById('bukuJudul').value = b.judul;
          document.getElementById('bukuKategori').value = b.kategori;
          document.getElementById('bukuDeskripsi').value = b.deskripsi;
          document.getElementById('bukuHalaman').value = b.halaman;
          document.getElementById('bukuCover').value = b.cover;
          document.getElementById('formBukuTitle').textContent = 'Edit: ' + b.judul;
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });
      list.querySelectorAll('[data-delbook]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = btn.getAttribute('data-delbook');
          const b = all.find(function (x) { return x.id === id; });
          if (b && confirm('Hapus buku "' + b.judul + '" beserta komentarnya?')) {
            saveBukuDigital(all.filter(function (x) { return x.id !== id; }));
            const kom = RB.get('komentar', {}); delete kom[id]; RB.set('komentar', kom);
            rbActivity('Admin menghapus buku "' + b.judul + '".');
            RBApp.toast('Buku dihapus.', 'info');
            renderBookTable();
          }
        });
      });
    }

    /* --- Kelola buku fisik & eksemplar --- */
    const fisikList = document.getElementById('adminFisikList');
    function renderFisik() {
      const bf = getBukuFisik();
      fisikList.innerHTML = bf.map(function (b) {
        return '<div class="fisik-row panel-sub"><div class="fisik-head"><strong>' + esc(b.judul) + '</strong>' +
          '<button class="btn btn-small" data-addcopy="' + b.id + '">+ Tambah Eksemplar</button></div>' +
          '<div class="copy-list">' + b.eksemplar.map(function (e) {
            const badge = { tersedia: 'ok', dipinjam: 'warn', rusak: 'bad', hilang: 'bad' }[e.status];
            return '<span class="copy-chip ' + badge + '">' + esc(e.copyId) +
              (e.status === 'dipinjam' && e.dueDate ? ' · s.d. ' + fmtDate(e.dueDate) : ' · ' + e.status) + '</span>';
          }).join('') + '</div></div>';
      }).join('');
      fisikList.querySelectorAll('[data-addcopy]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = btn.getAttribute('data-addcopy');
          const all = getBukuFisik();
          const b = all.find(function (x) { return x.id === id; });
          const n = b.eksemplar.length + 1;
          b.eksemplar.push({ copyId: id + '-E' + n, status: 'tersedia', borrowerId: null, dueDate: null });
          saveFisik(all);
          rbActivity('Admin menambah eksemplar ' + id + '-E' + n + '.');
          RBApp.toast('Eksemplar ' + id + '-E' + n + ' ditambahkan.', 'ok');
          renderFisik();
        });
      });
    }
    renderFisik();
  }

  /* ========== KELOLA PENGGUNA ========== */
  function pageKelolaPengguna() {
    const list = document.getElementById('adminUserList');
    if (!list) return;
    function render() {
      const users = RB.get('pengguna', []).filter(function (u) { return u.role === 'user'; });
      list.innerHTML = '<div class="table-wrap"><table class="rb-table"><thead><tr>' +
        '<th>Nama</th><th>Email</th><th>Dibuat</th><th>Selesai Baca</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
        users.map(function (u) {
          const done = getBukuDigital().filter(function (b) { return b.selesaiDibaca.indexOf(u.id) !== -1 || (RB.get('selesai', {})[b.id] || []).indexOf(u.id) !== -1; }).length;
          return '<tr><td><strong>' + esc(u.nama) + '</strong></td><td>' + esc(u.email) + '</td>' +
            '<td>' + fmtDate(u.dibuat) + '</td><td>' + done + ' buku</td>' +
            '<td><span class="badge ' + (u.status === 'aktif' ? 'ok' : 'bad') + '">' + u.status + '</span></td>' +
            '<td class="row-actions">' +
              '<button class="btn btn-small" data-history="' + u.id + '">Riwayat</button>' +
              '<button class="btn btn-small ' + (u.status === 'aktif' ? 'btn-danger' : '') + '" data-toggleuser="' + u.id + '">' + (u.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan') + '</button>' +
            '</td></tr>';
        }).join('') + '</tbody></table></div>';

      list.querySelectorAll('[data-toggleuser]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const all = RB.get('pengguna', []);
          const u = all.find(function (x) { return x.id === btn.getAttribute('data-toggleuser'); });
          if (!u) return;
          u.status = u.status === 'aktif' ? 'nonaktif' : 'aktif';
          RB.set('pengguna', all);
          rbActivity('Admin ' + (u.status === 'aktif' ? 'mengaktifkan' : 'menonaktifkan') + ' akun ' + u.nama + '.');
          render();
        });
      });
      list.querySelectorAll('[data-history]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const uid = btn.getAttribute('data-history');
          const u = RB.get('pengguna', []).find(function (x) { return x.id === uid; });
          const done = getBukuDigital().filter(function (b) { return b.selesaiDibaca.indexOf(uid) !== -1 || (RB.get('selesai', {})[b.id] || []).indexOf(uid) !== -1; });
          const prog = (RB.get('progresBaca', {})[uid]) || {};
          alert('Riwayat ' + u.nama + '\n\nSelesai dibaca (' + done.length + '):\n' +
            (done.length ? done.map(function (b) { return '• ' + b.judul; }).join('\n') : '—') +
            '\n\nSedang dibaca:\n' +
            (Object.keys(prog).length ? Object.keys(prog).map(function (bid) { const b = getBukuDigital(bid); return b ? '• ' + b.judul + ' (hal. ' + prog[bid].hal + ')' : ''; }).join('\n') : '—'));
        });
      });
    }
    render();
  }

  /* ========== KELOLA KOMENTAR ========== */
  function pageKelolaKomentar() {
    const list = document.getElementById('adminCommentList');
    if (!list) return;
    function allComments() {
      const kom = RB.get('komentar', {});
      const out = [];
      Object.keys(kom).forEach(function (bid) {
        kom[bid].forEach(function (c) { out.push({ bookId: bid, c: c }); });
      });
      return out.sort(function (a, b) { return new Date(b.c.waktu) - new Date(a.c.waktu); });
    }
    function render() {
      const rows = allComments();
      list.innerHTML = rows.length ? '<div class="table-wrap"><table class="rb-table"><thead><tr>' +
        '<th>Pengguna</th><th>Buku</th><th>Komentar</th><th>Waktu</th><th>Aksi</th></tr></thead><tbody>' +
        rows.map(function (r) {
          const judul = (getBukuDigital(r.bookId) || {}).judul || r.bookId;
          return '<tr><td><strong>' + esc(r.c.nama) + '</strong></td><td>' + esc(judul) + '</td>' +
            '<td class="comment-cell">' + esc(r.c.teks) + '</td><td>' + timeAgo(r.c.waktu) + '</td>' +
            '<td><button class="btn btn-small btn-danger" data-delcomment="' + r.bookId + '|' + r.c.id + '">Hapus</button></td></tr>';
        }).join('') + '</tbody></table></div>'
        : '<p class="muted">Belum ada komentar.</p>';
      list.querySelectorAll('[data-delcomment]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const parts = btn.getAttribute('data-delcomment').split('|');
          const kom = RB.get('komentar', {});
          kom[parts[0]] = (kom[parts[0]] || []).filter(function (c) { return c.id !== parts[1]; });
          RB.set('komentar', kom);
          rbActivity('Admin menghapus komentar di buku ' + parts[0] + '.');
          RBApp.toast('Komentar dihapus.', 'info');
          render();
        });
      });
    }
    render();
  }

  /* ========== PEMINJAMAN ========== */
  function pagePeminjaman() {
    const root = document.getElementById('adminLoanWrap');
    if (!root) return;

    function render() {
      const perm = RB.get('permohonan', []);
      const antrean = RB.get('antrean', {});
      const pending = perm.filter(function (p) { return p.status === 'pending'; });
      const aktif = perm.filter(function (p) { return p.status === 'dipinjam'; });
      const selesai = perm.filter(function (p) { return p.status === 'kembali' || p.status === 'ditolak'; });

      /* --- Permohonan pending --- */
      let html = '<section class="panel reveal visible"><h2>Permohonan Menunggu Persetujuan (' + pending.length + ')</h2>';
      html += pending.length ? '<div class="table-wrap"><table class="rb-table"><thead><tr><th>Pengguna</th><th>Buku</th><th>Eksemplar Tersedia</th><th>Aksi</th></tr></thead><tbody>' +
        pending.map(function (p) {
          const bf = getBukuFisik(p.bookId);
          const free = bf ? bf.eksemplar.filter(function (e) { return e.status === 'tersedia'; }).length : 0;
          return '<tr><td><strong>' + esc(p.nama) + '</strong></td><td>' + esc(getBookTitle(p.bookId)) + '</td><td>' + free + '</td>' +
            '<td class="row-actions"><button class="btn btn-small" data-approve="' + p.id + '">Setujui</button>' +
            '<button class="btn btn-small btn-danger" data-reject="' + p.id + '">Tolak</button></td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="muted">Tidak ada permohonan pending.</p>';
      html += '</section>';

      /* --- Antrean --- */
      html += '<section class="panel reveal visible"><h2>Antrean per Buku</h2>';
      const keys = Object.keys(antrean).filter(function (k) { return antrean[k].length; });
      html += keys.length ? keys.map(function (bid) {
        const bf = getBukuFisik(bid);
        const free = bf ? bf.eksemplar.filter(function (e) { return e.status === 'tersedia'; }).length : 0;
        const users = RB.get('pengguna', []);
        return '<div class="panel-sub"><strong>' + esc(getBookTitle(bid)) + '</strong> — ' + antrean[bid].length + ' orang mengantre (stok bebas: ' + free + ')' +
          '<ol class="queue-list">' + antrean[bid].map(function (q, i) {
            const u = users.find(function (x) { return x.id === q.userId; });
            return '<li><span>#' + (i + 1) + ' ' + esc(u ? u.nama : q.userId) + ' <time class="muted">' + fmtDate(q.waktu) + '</time></span>' +
              (q.batal === 'menunggu' ? ' <strong>Minta batal</strong> <button class="btn btn-small" data-batal="setuju|' + bid + '|' + q.userId + '">Setujui batal</button> <button class="btn btn-small btn-ghost" data-batal="tolak|' + bid + '|' + q.userId + '">Tolak batal</button>' : '') +
              (i === 0 && free > 0 && q.batal !== 'menunggu' ? ' <button class="btn btn-small" data-approvequeue="' + bid + '|' + q.userId + '">Setujui Kepala Antrean</button>' : '') +
              ' <button class="btn btn-small btn-ghost" data-dequeue="' + bid + '|' + q.userId + '">Keluarkan</button></li>';
          }).join('') + '</ol></div>';
      }).join('') : '<p class="muted">Tidak ada antrean aktif.</p>';
      html += '</section>';

      /* --- Peminjaman aktif --- */
      html += '<section class="panel reveal visible"><h2>Peminjaman Aktif (' + aktif.length + ')</h2>';
      html += aktif.length ? '<div class="table-wrap"><table class="rb-table"><thead><tr><th>Pengguna</th><th>Buku</th><th>Eksemplar</th><th>Tgl Pinjam</th><th>Jatuh Tempo</th><th>Aksi</th></tr></thead><tbody>' +
        aktif.map(function (p) {
          const late = p.tanggalKembali ? Math.max(0, Math.floor((Date.now() - new Date(p.tanggalKembali)) / 86400000)) : 0;
          return '<tr><td><strong>' + esc(p.nama) + '</strong></td><td>' + esc(getBookTitle(p.bookId)) + '</td>' +
            '<td><code>' + esc(p.copyId) + '</code></td><td>' + fmtDate(p.tanggalPinjam) + '</td>' +
            '<td>' + fmtDate(p.tanggalKembali) + (late > 0 ? ' <span class="danger">(' + late + ' hari telat)</span>' : '') + '</td>' +
            '<td>' + (p.menungguAmbil
              ? '<button class="btn btn-small" data-pickup="' + p.id + '">Sudah Diambil</button> <button class="btn btn-small btn-ghost" data-cancelpickup="' + p.id + '">Batalkan</button>'
              : '<button class="btn btn-small" data-return="' + p.id + '">Catat Pengembalian</button>') + '</td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="muted">Tidak ada peminjaman aktif.</p>';
      html += '</section>';

      /* --- Riwayat --- */
      html += '<section class="panel reveal visible"><h2>Riwayat</h2>';
      html += selesai.length ? '<div class="table-wrap"><table class="rb-table"><thead><tr><th>Pengguna</th><th>Buku</th><th>Status</th><th>Detail</th></tr></thead><tbody>' +
        selesai.map(function (p) {
          let det = '';
          if (p.status === 'ditolak') det = 'alasan: ' + (p.alasanTolak || '-');
          else det = (p.kondisi ? 'kondisi: ' + p.kondisi + ', ' : '') + (p.denda ? 'denda Rp ' + p.denda.toLocaleString('id-ID') + (p.dendaLunas ? ' (lunas)' : ' (belum bayar)') : 'tanpa denda');
          return '<tr><td><strong>' + esc(p.nama) + '</strong></td><td>' + esc(getBookTitle(p.bookId)) + '</td>' +
            '<td>' + (p.status === 'kembali' ? 'Selesai' : 'Ditolak') + '</td><td>' + esc(det) + '</td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="muted">Belum ada riwayat.</p>';
      html += '</section>';

      root.innerHTML = html;
      bindActions();
    }

    function findPerm(id) {
      return RB.get('permohonan', []).find(function (p) { return p.id === id; });
    }

    function bindActions() {
      /* Setujui permohonan pending */
      root.querySelectorAll('[data-approve]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const p = findPerm(btn.getAttribute('data-approve'));
          if (!p) return;
          const bf = getBukuFisik(p.bookId);
          const free = bf.eksemplar.find(function (e) { return e.status === 'tersedia'; });
          if (!free) {
            // stok habis → otomatis masuk antrean
            const q = RB.get('antrean', {}); q[p.bookId] = q[p.bookId] || [];
            if (!q[p.bookId].some(function (x) { return x.userId === p.userId; })) q[p.bookId].push({ userId: p.userId, waktu: todayISO() });
            RB.set('antrean', q);
            const all = RB.get('permohonan', []);
            all.splice(all.findIndex(function (x) { return x.id === p.id; }), 1);
            savePermohonan(all);
            rbActivity('Permohonan ' + p.nama + ' otomatis masuk antrean (stok habis).');
            RBApp.toast('Stok habis — pengguna dimasukkan ke antrean.', 'info');
            render(); return;
          }
          approve(p, free);
        });
      });
      /* Tolak permohonan — wajib alasan */
      root.querySelectorAll('[data-reject]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const p = findPerm(btn.getAttribute('data-reject'));
          if (!p) return;
          const alasan = prompt('Alasan penolakan (wajib):');
          if (alasan === null) return;
          if (!alasan.trim()) { RBApp.toast('Alasan penolakan tidak boleh kosong.', 'info'); return; }
          const all = RB.get('permohonan', []);
          Object.assign(all.find(function (x) { return x.id === p.id; }), { status: 'ditolak', alasanTolak: alasan.trim() });
          savePermohonan(all);
          rbActivity('Admin menolak permohonan ' + p.nama + ' (' + getBookTitle(p.bookId) + '). Alasan: ' + alasan.trim());
          RBApp.toast('Permohonan ditolak.', 'info');
          render();
        });
      });
      /* Setujui kepala antrean */
      root.querySelectorAll('[data-approvequeue]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const parts = btn.getAttribute('data-approvequeue').split('|');
          const bid = parts[0], uid = parts[1];
          const bf = getBukuFisik(bid);
          const free = bf.eksemplar.find(function (e) { return e.status === 'tersedia'; });
          if (!free) { RBApp.toast('Tidak ada eksemplar bebas.', 'info'); return; }
          const u = RB.get('pengguna', []).find(function (x) { return x.id === uid; });
          const p = {
            id: 'p_' + Math.random().toString(36).slice(2, 9),
            bookId: bid, userId: uid, nama: u ? u.nama : uid, status: 'pending',
            alasanTolak: null, tanggalPinjam: null, tanggalKembali: null, tanggalSelesai: null,
            copyId: null, denda: 0, dendaLunas: true, kondisi: null
          };
          approve(p, free);
          const q = RB.get('antrean', {});
          q[bid] = (q[bid] || []).filter(function (x) { return x.userId !== uid; });
          RB.set('antrean', q);
        });
      });
      /* Putuskan permintaan pembatalan antrean */
      root.querySelectorAll('[data-batal]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const [aksi, bid, uid] = btn.getAttribute('data-batal').split('|');
          const u = RB.get('pengguna', []).find(function (x) { return x.id === uid; });
          if (aksi === 'setuju') {
            const q = RB.get('antrean', {});
            q[bid] = (q[bid] || []).filter(function (x) { return x.userId !== uid; });
            RB.set('antrean', q);
          } else ubahBatalAntrean(bid, uid, 'ditolak');
          const hasil = aksi === 'setuju' ? 'disetujui' : 'ditolak';
          rbActivity('Pembatalan antrean ' + (u ? u.nama : uid) + ' untuk "' + getBookTitle(bid) + '" ' + hasil + '.');
          RBApp.toast('Pembatalan antrean ' + hasil + '.', 'info');
          render();
        });
      });

      /* Keluarkan dari antrean */
      root.querySelectorAll('[data-dequeue]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const parts = btn.getAttribute('data-dequeue').split('|');
          const q = RB.get('antrean', {});
          q[parts[0]] = (q[parts[0]] || []).filter(function (x) { return x.userId !== parts[1]; });
          RB.set('antrean', q);
          RBApp.toast('Pengguna dikeluarkan dari antrean.', 'info');
          render();
        });
      });
      /* Sudah diambil: mulai hitungan 7 hari */
      root.querySelectorAll('[data-pickup]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const all = RB.get('permohonan', []);
          const p = all.find(function (x) { return x.id === btn.getAttribute('data-pickup'); });
          if (!p || !p.menungguAmbil) return;
          p.menungguAmbil = false;
          p.tanggalPinjam = todayISO();
          p.tanggalKembali = addDays(todayISO(), 7);
          ubahEksemplar(p.bookId, p.copyId, { dueDate: p.tanggalKembali });
          savePermohonan(all);
          rbActivity(p.nama + ' sudah mengambil ' + p.copyId + ' (' + getBookTitle(p.bookId) + ').');
          RBApp.toast('Buku diambil. Masa pinjam 7 hari dimulai.', 'ok');
          render();
        });
      });
      /* Batalkan jika buku tidak diambil */
      root.querySelectorAll('[data-cancelpickup]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const all = RB.get('permohonan', []);
          const p = all.find(function (x) { return x.id === btn.getAttribute('data-cancelpickup'); });
          if (!p || !p.menungguAmbil) return;
          if (!confirm('Batalkan karena buku tidak diambil?')) return;
          p.menungguAmbil = false;
          p.status = 'ditolak';
          p.alasanTolak = 'Buku tidak diambil';
          ubahEksemplar(p.bookId, p.copyId, { status: 'tersedia', borrowerId: null, dueDate: null });
          savePermohonan(all);
          rbActivity('Peminjaman ' + p.nama + ' dibatalkan: buku tidak diambil.');
          RBApp.toast('Dibatalkan. Eksemplar tersedia kembali.', 'info');
          render();
        });
      });
      /* Catat pengembalian */
      root.querySelectorAll('[data-return]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = btn.getAttribute('data-return');
          if (!findPerm(id)) return;
          const kondisi = prompt('Kondisi buku saat kembali? Ketik: baik / rusak / hilang', 'baik');
          if (kondisi === null) return;
          const k = kondisi.trim().toLowerCase();
          if (['baik', 'rusak', 'hilang'].indexOf(k) === -1) { RBApp.toast('Kondisi harus: baik, rusak, atau hilang.', 'info'); return; }
          const all = RB.get('permohonan', []);
          const p = all.find(function (x) { return x.id === id; });
          const late = p.tanggalKembali ? Math.max(0, Math.floor((Date.now() - new Date(p.tanggalKembali)) / 86400000)) : 0;
          p.denda = late * DENDA_PER_HARI;
          if (k === 'rusak') p.denda += 50000;
          if (k === 'hilang') p.denda += 150000;
          p.dendaLunas = p.denda === 0;
          p.kondisi = k;
          p.tanggalSelesai = todayISO();
          p.status = 'kembali';
          ubahEksemplar(p.bookId, p.copyId, { status: k === 'baik' ? 'tersedia' : k, borrowerId: null, dueDate: null });
          savePermohonan(all);
          rbActivity('Pengembalian: ' + p.copyId + ' (' + getBookTitle(p.bookId) + ') — kondisi ' + k + (p.denda ? ', denda Rp ' + p.denda.toLocaleString('id-ID') : '') + '.');
          RBApp.toast('Pengembalian dicatat. Eksemplar ' + p.copyId + ' → ' + k + '.', 'ok');
          render();
        });
      });
    }

    function approve(p, copy) {
      const all = RB.get('permohonan', []);
      const lama = all.findIndex(function (x) { return x.id === p.id; });
      p.status = 'dipinjam';
      p.copyId = copy.copyId;
      p.menungguAmbil = true; // 7 hari dihitung setelah buku diambil
      p.tanggalPinjam = null;
      p.tanggalKembali = null;
      if (lama === -1) all.push(p); else all[lama] = p;
      ubahEksemplar(p.bookId, copy.copyId, { status: 'dipinjam', borrowerId: p.userId, dueDate: null });
      savePermohonan(all);
      rbActivity('Permohonan ' + p.nama + ' disetujui — ' + getBookTitle(p.bookId) + ' (' + copy.copyId + ').');
      RBApp.toast('Disetujui. ' + copy.copyId + ' menunggu diambil.', 'ok');
      render();
    }

    render();
  }

  document.addEventListener('DOMContentLoaded', function () {
    pageDashboard(); pageKelolaBuku(); pageKelolaPengguna(); pageKelolaKomentar(); pagePeminjaman();
  });
})();
