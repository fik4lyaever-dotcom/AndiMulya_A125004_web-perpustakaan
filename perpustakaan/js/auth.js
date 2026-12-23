/* ============================================================
   LIBRARY READING — auth.js
   Registrasi, login pengguna, login admin, proteksi halaman
   CATATAN: autentikasi localStorage ini HANYA simulasi
   prototipe, bukan keamanan sungguhan untuk website publik.
   ============================================================ */
(function () {
  'use strict';

  function getForm(id) { return document.getElementById(id); }

  function setErr(id, msg) {
    const el = getForm(id);
    if (el) el.textContent = msg || '';
  }

  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }

  /* ---------- REGISTRASI ---------- */
  function initRegister() {
    const form = getForm('formRegister');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const nama = getForm('regNama').value.trim();
      const email = getForm('regEmail').value.trim().toLowerCase();
      const pass = getForm('regPass').value;
      const pass2 = getForm('regPass2').value;
      let ok = true;
      setErr('errNama'); setErr('errEmail'); setErr('errPass'); setErr('errPass2');
      if (nama.length < 3) { setErr('errNama', 'Nama minimal 3 karakter.'); ok = false; }
      if (!validEmail(email)) { setErr('errEmail', 'Format email tidak valid.'); ok = false; }
      if (pass.length < 6) { setErr('errPass', 'Kata sandi minimal 6 karakter.'); ok = false; }
      if (pass !== pass2) { setErr('errPass2', 'Konfirmasi kata sandi tidak sama.'); ok = false; }
      if (!ok) return;

      const users = RB.get('pengguna', []);
      if (users.some(function (u) { return u.email === email; })) {
        setErr('errEmail', 'Email sudah terdaftar. Silakan masuk.');
        return;
      }
      const nu = {
        id: 'u_' + Math.random().toString(36).slice(2, 9),
        nama: nama, email: email,
        pass: rbHash(pass), // hash sederhana; prototipe TIDAK menyimpan kata sandi asli
        role: 'user', status: 'aktif', dibuat: todayISO()
      };
      users.push(nu);
      RB.set('pengguna', users);
      rbActivity('Pengguna baru terdaftar: ' + nama + ' (' + email + ').');
      RBApp.toast('Pendaftaran berhasil! Silakan masuk.', 'ok');
      setTimeout(function () { window.location.href = 'login.html'; }, 700);
    });
  }

  /* ---------- LOGIN PENGGUNA ---------- */
  function initLogin() {
    const form = getForm('formLogin');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const email = getForm('loginEmail').value.trim().toLowerCase();
      const pass = getForm('loginPass').value;
      setErr('errLogin');
      const u = RB.get('pengguna', []).find(function (x) { return x.email === email; });
      if (!u || u.pass !== rbHash(pass)) { setErr('errLogin', 'Email atau kata sandi salah.'); return; }
      if (u.status !== 'aktif') { setErr('errLogin', 'Akun ini dinonaktifkan. Hubungi admin.'); return; }
      if (u.role === 'admin') { setErr('errLogin', 'Akun admin harus masuk lewat halaman khusus admin.'); return; }
      RB.set('sesi', { uid: u.id, role: 'user' });
      rbActivity(u.nama + ' masuk ke perpustakaan.');
      window.location.href = 'profil.html';
    });
  }

  /* ---------- LOGIN ADMIN ---------- */
  function initAdminLogin() {
    const form = getForm('formAdminLogin');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const email = getForm('adminEmail').value.trim().toLowerCase();
      const pass = getForm('adminPass').value;
      setErr('errAdminLogin');
      const u = RB.get('pengguna', []).find(function (x) { return x.email === email && x.role === 'admin'; });
      if (!u || u.pass !== rbHash(pass)) { setErr('errAdminLogin', 'Email atau kata sandi admin salah.'); return; }
      RB.set('sesi', { uid: u.id, role: 'admin' });
      rbActivity('Admin masuk ke dashboard.');
      window.location.href = 'dashboard.html';
    });
  }

  /* ---------- Guard halaman ---------- */
  function guardUserPage() {
    // halaman profil & peminjaman butuh login pengguna
    if (!RBApp.currentUser() && document.body.hasAttribute('data-need-user')) {
      window.location.href = 'login.html';
    }
  }
  function guardAdminPage() {
    if (!RBApp.isAdmin()) {
      window.location.href = 'login.html';
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initRegister(); initLogin(); initAdminLogin(); guardUserPage();
    if (document.body.hasAttribute('data-admin')) guardAdminPage();
    // redirect otomatis jika sudah login
    if (getForm('formLogin') && RBApp.currentUser()) window.location.href = 'profil.html';
  });
})();
