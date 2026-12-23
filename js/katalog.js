/* ============================================================
   LIBRARY READING — katalog.js (Katalog Digital)
   ============================================================ */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const grid = document.getElementById('katalogGrid');
    if (!grid) return;

    const searchInput = document.getElementById('searchBuku');
    const catSelect = document.getElementById('filterKategori');
    const sortSelect = document.getElementById('urutBuku');
    const countEl = document.getElementById('katalogCount');
    const urlCat = new URLSearchParams(location.search).get('kategori');
    if (urlCat && catSelect) catSelect.value = urlCat;

    function render() {
      let books = getBukuDigital().slice();
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      const cat = catSelect ? catSelect.value : '';
      const sort = sortSelect ? sortSelect.value : 'populer';

      if (q) books = books.filter(function (b) {
        return b.judul.toLowerCase().indexOf(q) !== -1 || b.deskripsi.toLowerCase().indexOf(q) !== -1;
      });
      if (cat) books = books.filter(function (b) { return b.kategori === cat; });

      if (sort === 'nilai') books.sort(function (a, b) { return nilaiBuku(b.id).rata - nilaiBuku(a.id).rata || nilaiBuku(b.id).n - nilaiBuku(a.id).n; });
      else if (sort === 'judul') books.sort(function (a, b) { return a.judul.localeCompare(b.judul); });
      else if (sort === 'suka') books.sort(function (a, b) { return jumlahSuka(b) - jumlahSuka(a); });
      else if (sort === 'selesai') books.sort(function (a, b) { return jumlahSelesai(b) - jumlahSelesai(a); });
      else books.sort(function (a, b) { return jumlahSuka(b) + jumlahSelesai(b) - (jumlahSuka(a) + jumlahSelesai(a)); });

      grid.innerHTML = books.length
        ? books.map(function (b) { return RBApp.bookCard(b, true); }).join('')
        : '<p class="empty-state">Tidak ada buku yang cocok dengan pencarianmu.</p>';

      if (countEl) countEl.textContent = books.length + ' buku ditemukan';
      if (window.RBApp) document.querySelectorAll('#katalogGrid .reveal').forEach(function (el) { el.classList.add('visible'); });
    }

    if (searchInput) searchInput.addEventListener('input', render);
    if (catSelect) catSelect.addEventListener('change', render);
    if (sortSelect) sortSelect.addEventListener('change', render);
    render();
  });
})();
