/* ============================================================
   LIBRARY READING — app.js
   Logika bersama: navbar, sesi, suka, toast, footer
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Navbar responsif & sesi ---------- */
  function currentUser() {
    const s = RB.get('sesi', null);
    if (!s) return null;
    const u = RB.get('pengguna', []).find(function (x) { return x.id === s.uid; });
    return (u && u.status === 'aktif') ? u : null;
  }
  function isAdmin() {
    const s = RB.get('sesi', null);
    return !!(s && s.role === 'admin');
  }
  function logout() {
    localStorage.removeItem('rb_sesi');
    window.location.href = 'index.html';
  }

  function initNav() {
    const nav = document.getElementById('mainNav');
    const toggle = document.getElementById('navToggle');
    if (toggle && nav) {
      toggle.addEventListener('click', function () { nav.classList.toggle('open'); });
    }
    const user = currentUser();
    const loginLink = document.getElementById('navLogin');
    const profilLink = document.getElementById('navProfil');
    const logoutBtn = document.getElementById('navLogout');
    if (user && loginLink && profilLink) {
      loginLink.classList.add('hidden');
      profilLink.classList.remove('hidden');
      profilLink.textContent = user.nama.split(' ')[0];
    }
    if (logoutBtn) logoutBtn.addEventListener('click', function (e) { e.preventDefault(); logout(); });
    // Tandai menu aktif
    const path = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.main-nav a').forEach(function (a) {
      const href = a.getAttribute('href');
      if (href === path) a.classList.add('active');
    });
  }

  /* ---------- Toast ---------- */
  function toast(msg, type) {
    let wrap = document.getElementById('rbToast');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'rbToast';
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    el.className = 'toast ' + (type || 'info');
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(function () { el.classList.add('show'); }, 20);
    setTimeout(function () {
      el.classList.remove('show');
      setTimeout(function () { el.remove(); }, 400);
    }, 3200);
  }

  /* ---------- Kartu buku digital ---------- */
  function bookCard(book, showCat) {
    const liked = sudahSuka(book.id, likeUID());
    return '<article class="book-card reveal">' +
      '<a class="book-cover-link" href="detail-buku.html?id=' + book.id + '" aria-label="' + esc(book.judul) + '">' +
        coverHTML(book) +
      '</a>' +
      '<button class="like-btn' + (liked ? ' liked' : '') + '" data-like="' + book.id + '" aria-label="Sukai buku">' +
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>' +
        '<span>' + jumlahSuka(book) + '</span>' +
      '</button>' +
      '<div class="book-meta">' +
        (showCat ? '<span class="chip chip-cat">' + esc(book.kategori) + '</span>' : '') +
        '<h3><a href="detail-buku.html?id=' + book.id + '">' + esc(book.judul) + '</a></h3>' +
        '<p class="book-desc">' + esc(book.deskripsi.slice(0, 110)) + (book.deskripsi.length > 110 ? '…' : '') + '</p>' +
        '<div class="book-stats">' +
          '<span class="bintang">' + labelNilai(book.id) + '</span>' +
          '<span>' + book.halaman + ' hlm</span>' +
          '<span>' + jumlahSelesai(book) + ' selesai</span>' +
        '</div>' +
        '<a class="btn btn-small" href="detail-buku.html?id=' + book.id + '">Detail Buku</a>' +
      '</div>' +
    '</article>';
  }

  /* Delegasi klik tombol suka di seluruh halaman */
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-like]');
    if (!btn) return;
    e.preventDefault();
    const id = btn.getAttribute('data-like');
    const active = toggleSuka(id, likeUID());
    const book = getBukuDigital(id);
    const span = btn.querySelector('span');
    if (span && book) span.textContent = jumlahSuka(book);
    btn.classList.toggle('liked', active);
    toast(active ? 'Ditambahkan ke buku yang kamu sukai.' : 'Suka dibatalkan.', active ? 'ok' : 'info');
  });

  /* Animasi reveal saat scroll */
  function initReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('visible'); }); return; }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNav(); initReveal();
    const y = document.getElementById('footerYear');
    if (y) y.textContent = new Date().getFullYear();
  });

  window.RBApp = { currentUser: currentUser, isAdmin: isAdmin, logout: logout, toast: toast, bookCard: bookCard };
})();
