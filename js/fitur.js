/* Library Reading — lanjutkan membaca, kartu anggota, animasi pembuka */
function kodeAnggota(uid) { return 'LR-' + rbHash('kartu:' + uid).slice(1).toUpperCase(); }

(function () {
  /* Animasi pembuka: sekali per sesi, di beranda */
  const intro = document.getElementById('intro');
  if (intro) {
    if (sessionStorage.getItem('rb_intro')) intro.remove();
    else {
      sessionStorage.setItem('rb_intro', '1');
      intro.addEventListener('click', function () { intro.remove(); });
      setTimeout(function () { intro.remove(); }, 2600);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    const user = RBApp.currentUser();

    const rak = document.getElementById('lanjutBaca');
    if (rak) {
      const m = RB.get('progresBaca', {})[user ? user.id : guestId()] || {};
      const list = Object.keys(m).map(function (id) { return { b: getBukuDigital(id), hal: m[id].hal }; })
        .filter(function (x) { return x.b && x.hal < x.b.halaman; });
      rak.hidden = !list.length;
      rak.querySelector('.lanjut-list').innerHTML = list.map(function (x) {
        return '<a class="lanjut-item" href="baca-buku.html?id=' + x.b.id + '"><strong>' + esc(x.b.judul) + '</strong>' +
          '<span>Halaman ' + x.hal + ' dari ' + x.b.halaman + '</span>' +
          '<progress max="' + x.b.halaman + '" value="' + x.hal + '"></progress></a>';
      }).join('');
    }

    const profil = document.getElementById('profilWrap');
    if (profil && user) {
      profil.insertAdjacentHTML('afterbegin', '<section class="kartu"><span>Kartu Anggota Library Reading</span>' +
        '<h2>' + esc(user.nama) + '</h2><strong>' + kodeAnggota(user.id) + '</strong>' +
        '<small>Tunjukkan kode ini saat mengambil buku.</small></section>');
    }

    /* Admin: cocokkan kode kartu */
    const loan = document.getElementById('adminLoanWrap');
    if (loan) {
      loan.insertAdjacentHTML('beforebegin', '<div class="cek-kartu"><label for="cekKode">Cocokkan kartu anggota</label>' +
        '<input id="cekKode" placeholder="Contoh: LR-AB12CD" autocomplete="off"><p id="hasilKode" role="status"></p></div>');
      document.getElementById('cekKode').addEventListener('input', function (e) {
        const kode = e.target.value.trim().toUpperCase(), out = document.getElementById('hasilKode');
        const u = RB.get('pengguna', []).find(function (x) { return x.role === 'user' && kodeAnggota(x.id) === kode; });
        if (!u) { out.textContent = kode.length > 5 ? 'Kode tidak cocok dengan anggota mana pun.' : ''; return; }
        const ambil = RB.get('permohonan', []).filter(function (p) { return p.userId === u.id && p.status === 'dipinjam' && p.menungguAmbil; });
        out.textContent = '✓ ' + u.nama + (u.status === 'aktif' ? '' : ' (akun nonaktif)') + ' — ' + (ambil.length
          ? 'siap ambil: ' + ambil.map(function (p) { return getBukuFisik(p.bookId).judul + ' (' + p.copyId + ')'; }).join(', ')
          : 'tidak ada buku yang menunggu diambil.');
      });
    }
  });
})();
