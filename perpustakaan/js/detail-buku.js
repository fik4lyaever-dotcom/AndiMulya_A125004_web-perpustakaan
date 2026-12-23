/* ============================================================
   LIBRARY READING — detail-buku.js
   Halaman detail buku digital + komentar (CRUD aman)
   ============================================================ */
(function () {
  'use strict';
  let book = null;

  function renderDetail() {
    const wrap = document.getElementById('detailWrap');
    const bookId = new URLSearchParams(location.search).get('id');
    book = getBukuDigital(bookId);
    if (!wrap) return;
    if (!book) {
      wrap.innerHTML = '<div class="empty-state"><h2>Buku tidak ditemukan</h2><p><a class="btn" href="katalog.html">Kembali ke Katalog</a></p></div>';
      return;
    }
    document.title = book.judul + ' — LIBRARY READING';
    const liked = sudahSuka(book.id, likeUID());
    wrap.innerHTML =
      '<div class="detail-layout">' +
        '<div class="detail-cover reveal visible">' +
          coverHTML(book) +
          '<button class="like-btn like-big' + (liked ? ' liked' : '') + '" data-like="' + book.id + '">' +
            '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>' +
            '<span>' + jumlahSuka(book) + '</span>' +
          '</button>' +
        '</div>' +
        '<div class="detail-info reveal visible">' +
          '<span class="chip chip-cat">' + esc(book.kategori) + '</span>' +
          '<h1>' + esc(book.judul) + '</h1>' +
          '<p class="detail-desc">' + esc(book.deskripsi) + '</p>' +
          '<div class="stat-row">' +
            '<div class="stat-box"><strong>' + book.halaman + '</strong><span>Halaman</span></div>' +
            '<div class="stat-box"><strong>' + jumlahSuka(book) + '</strong><span>Suka</span></div>' +
            '<div class="stat-box"><strong>' + jumlahSelesai(book) + '</strong><span>Selesai dibaca</span></div>' +
          '</div>' +
          '<div class="detail-actions">' +
            '<a class="btn btn-primary" href="baca-buku.html?id=' + book.id + '">Mulai Membaca</a>' +
            '<a class="btn btn-ghost" href="katalog.html">Kembali ke Katalog</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<section class="comments-section" id="komentar">' +
        '<div class="section-head"><h2>Komentar Pembaca</h2><span id="jumlahKomentar"></span></div>' +
        '<div id="commentList"></div>' +
        '<div id="commentFormWrap"></div>' +
      '</section>';
    renderComments();
    renderForm();
  }

  function getComments() {
    const all = RB.get('komentar', {});
    return all[book.id] || [];
  }
  function saveComments(arr) {
    const all = RB.get('komentar', {});
    all[book.id] = arr;
    RB.set('komentar', all);
  }

  function renderComments() {
    const list = document.getElementById('commentList');
    if (!list || !book) return;
    const comments = getComments().slice().sort(function (a, b) { return new Date(b.waktu) - new Date(a.waktu); });
    document.getElementById('jumlahKomentar').textContent = comments.length + ' ulasan · ' + labelNilai(new URLSearchParams(location.search).get('id'));
    if (!comments.length) {
      list.innerHTML = '<p class="empty-state">Belum ada komentar. Jadilah yang pertama berdiskusi.</p>';
      return;
    }
    const user = RBApp.currentUser();
    list.innerHTML = comments.map(function (c) {
      const own = user && c.userId === user.id;
      return '<div class="comment" data-cid="' + c.id + '">' +
        '<div class="comment-avatar">' + esc(c.nama.trim().charAt(0).toUpperCase()) + '</div>' +
        '<div class="comment-body">' +
          '<div class="comment-head"><strong>' + esc(c.nama) + '</strong><time>' + timeAgo(c.waktu) + '</time></div>' +
          (c.bintang ? '<div class="bintang" aria-label="' + c.bintang + ' dari 5 bintang">' + '★'.repeat(c.bintang) + '☆'.repeat(5 - c.bintang) + '</div>' : '') +
          '<p class="comment-text">' + esc(c.teks) + '</p>' +
          (own ? '<div class="comment-actions">' +
            '<button class="link-btn" data-edit="' + c.id + '">Edit</button>' +
            '<button class="link-btn danger" data-del="' + c.id + '">Hapus</button>' +
          '</div>' : '') +
        '</div>' +
      '</div>';
    }).join('');
  }

  function renderForm() {
    const wrap = document.getElementById('commentFormWrap');
    if (!wrap || !book) return;
    const user = RBApp.currentUser();
    if (!user) {
      wrap.innerHTML = '<p class="login-hint">Kamu perlu <a href="login.html">masuk</a> untuk menulis komentar.</p>';
      return;
    }
    wrap.innerHTML =
      '<form id="formComment" class="comment-form" novalidate>' +
        '<label for="commentText">Tulis komentar sebagai <strong>' + esc(user.nama) + '</strong></label>' +
        '<textarea id="commentText" rows="3" maxlength="500" placeholder="Bagaimana pendapatmu tentang buku ini?"></textarea>' +
        '<label for="commentStar">Nilai buku ini</label>' +
        '<select id="commentStar" class="input"><option value="">Pilih bintang</option>' +
          [5, 4, 3, 2, 1].map(function (n) { return '<option value="' + n + '">' + '★'.repeat(n) + ' (' + n + ')</option>'; }).join('') +
        '</select>' +
        '<p class="form-error" id="errComment"></p>' +
        '<button class="btn btn-primary" type="submit">Kirim Komentar</button>' +
      '</form>';
    document.getElementById('formComment').addEventListener('submit', function (e) {
      e.preventDefault();
      const ta = document.getElementById('commentText');
      const err = document.getElementById('errComment');
      const teks = ta.value.trim();
      if (teks.length < 3) { err.textContent = 'Komentar minimal 3 karakter.'; return; }
      const bintang = Number(document.getElementById('commentStar').value);
      if (!bintang) { err.textContent = 'Pilih jumlah bintang dulu.'; return; }
      err.textContent = '';
      const comments = getComments();
      comments.push({
        id: 'c_' + Math.random().toString(36).slice(2, 9),
        userId: user.id, nama: user.nama, teks: teks, bintang: bintang, waktu: todayISO()
      });
      saveComments(comments);
      ta.value = '';
      rbActivity(user.nama + ' mengomentari "' + book.judul + '".');
      RBApp.toast('Komentar terkirim.', 'ok');
      renderComments();
    });
  }

  /* Edit / hapus komentar sendiri */
  document.addEventListener('click', function (e) {
    if (!book) return;
    const del = e.target.closest('[data-del]');
    const edit = e.target.closest('[data-edit]');
    const user = RBApp.currentUser();
    if (del && user) {
      const id = del.getAttribute('data-del');
      const comments = getComments().filter(function (c) { return !(c.id === id && c.userId === user.id); });
      saveComments(comments);
      RBApp.toast('Komentar dihapus.', 'info');
      renderComments();
    }
    if (edit && user) {
      const id = edit.getAttribute('data-edit');
      const c = getComments().find(function (x) { return x.id === id && x.userId === user.id; });
      if (!c) return;
      const p = c.teks.replace(/"/g, '&quot;');
      const box = document.querySelector('.comment[data-cid="' + id + '"] .comment-body');
      box.innerHTML =
        '<form class="comment-form" data-editform="' + id + '">' +
          '<textarea rows="3" maxlength="500">' + esc(c.teks) + '</textarea>' +
          '<div class="comment-actions">' +
            '<button class="btn btn-small" type="submit">Simpan</button>' +
            '<button class="btn btn-small btn-ghost" type="button" data-canceledit>Batal</button>' +
          '</div>' +
        '</form>';
    }
    if (e.target.closest('[data-canceledit]')) renderComments();
  });

  document.addEventListener('submit', function (e) {
    const f = e.target.closest('[data-editform]');
    if (!f || !book) return;
    e.preventDefault();
    const id = f.getAttribute('data-editform');
    const user = RBApp.currentUser();
    const teks = f.querySelector('textarea').value.trim();
    if (teks.length < 3) { RBApp.toast('Komentar minimal 3 karakter.', 'info'); return; }
    const comments = getComments();
    const c = comments.find(function (x) { return x.id === id && user && x.userId === user.id; });
    if (c) { c.teks = teks; c.waktu = todayISO(); saveComments(comments); }
    renderComments();
    RBApp.toast('Komentar diperbarui.', 'ok');
  });

  document.addEventListener('DOMContentLoaded', renderDetail);
})();
