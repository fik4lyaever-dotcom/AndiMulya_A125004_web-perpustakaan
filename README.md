# LIBRARY READING — Website Perpustakaan Digital & Fisik

Prototipe perpustakaan lengkap dengan teknologi murni **HTML5 + CSS3 + JavaScript Vanilla**
(tanpa PHP/MySQL/framework). Gaya desain: *Gen Z Futuristic Editorial Library*.

## Struktur Folder
```
perpustakaan/
├── index.html            Beranda
├── katalog.html          Katalog digital (cari/filter/urut)
├── detail-buku.html      Detail buku + komentar
├── baca-buku.html        Pembaca buku digital
├── buku-fisik.html       Koleksi & aturan peminjaman fisik
├── login.html            Login pengguna
├── register.html         Registrasi
├── profil.html           Profil, progres, pinjaman, denda
├── css/  style.css · responsive.css · admin.css
├── js/   data.js · app.js · auth.js · katalog.js · detail-buku.js
│         pembaca.js · buku-fisik.js · profil.js · admin.js
├── admin/
│   ├── login.html           Login admin
│   ├── dashboard.html       Statistik & aktivitas
│   ├── kelola-buku.html     CRUD buku digital + eksemplar fisik
│   ├── kelola-pengguna.html Daftar & status anggota
│   ├── kelola-komentar.html Moderasi komentar
│   └── peminjaman.html      Setujui/tolak, antrean, pengembalian
├── assets/  images/ · icons/
└── ebooks/  (siap dipakai untuk file buku digital masa depan)
```

## Menjalankan Website
1. Ekstrak folder `perpustakaan` di mana saja.
2. Buka `index.html` langsung di browser (Chrome/Firefox/Edge/Safari) —
   cukup double-click file-nya. Tidak butuh server.
3. Untuk pengalaman terbaik (font Google), sambungkan internet saat pertama kali.

## Akun Demo
| Peran  | Email               | Kata sandi |
|--------|---------------------|------------|
| Admin  | admin@ruangbaca.id  | admin123   |
| User   | demo@ruangbaca.id   | demo123    |

## Cara Menguji (alur lengkap)
### Sebagai Pengguna
1. `register.html` → buat akun baru → otomatis diarahkan login.
2. Login → `profil.html` menampilkan statistik membaca.
3. `katalog.html` → coba cari "awan", filter kategori, urutkan, tekan ❤ suka.
4. `detail-buku.html` → baca komentar, tulis komentar, edit/hapus komentar sendiri.
5. `baca-buku.html` → baca sampai **halaman terakhir**: cek jumlah "Selesai dibaca"
   naik **1 saja**, walau dibaca ulang berkali-kali. Progres tersimpan otomatis.
6. `buku-fisik.html` → buka "Lihat Aturan & Ajukan" → baca aturan (7 hari,
   denda Rp2.000/hari) → Ajukan Permohonan (atau Gabung Antrean jika stok habis).

### Sebagai Admin
1. Buka `admin/login.html` → masuk dengan akun admin.
2. **Dashboard**: lihat 10 kartu statistik + aktivitas terbaru (tercatat otomatis).
3. **Kelola Buku**: tambah buku baru (judul/kategori/deskripsi/sampul), edit,
   hapus; tambah eksemplar fisik baru.
4. **Pengguna**: nonaktifkan/aktifkan akun, lihat riwayat baca per anggota.
5. **Komentar**: lihat semua komentar lintas buku, hapus yang tidak pantas.
6. **Peminjaman**:
   - Permohonan pending → **Setujui** (eksemplar otomatis terkunci & tanggal
     panduan pengambilan tampil ke pengguna) atau **Tolak** (alasan **wajib** diisi).
   - Jika stok habis saat menyetujui, pengguna otomatis masuk antrean.
   - Buku diambil → **Sudah Diambil** (jatuh tempo dibuat +7 hari). Jika tidak
     diambil → **Batalkan** (eksemplar tersedia kembali).
   - Antrean → **Setujui Kepala Antrean** ketika ada eksemplar bebas.
   - Peminjaman aktif → **Catat Pengembalian** → isi kondisi
     `baik / rusak / hilang` → denda dihitung otomatis
     (terlambat Rp2.000/hari + rusak Rp50.000 + hilang Rp150.000).
   - Rusak/hilang → status eksemplar otomatis berubah, antrean tetap terlihat.
7. Kembali ke `profil.html` pengguna → bayar denda (simulasi) → pinjaman baru
   kembali dibuka.

## Fitur yang Masih Berupa Simulasi (karena belum ada backend)
- **Data hanya di localStorage** — tidak tersinkron antar perangkat/browser.
  Hapus data: buka DevTools console → ketik `localStorage.clear()` → reload.
- **Autentikasi bukan keamanan sungguhan** — kata sandi hanya di-hash sederhana
  (djb2) sebagai simulasi; jangan dipakai untuk website publik nyata.
- **Tanpa unggah file** — buku digital ditambah admin lewat form (konten placeholder);
  folder `ebooks/` disiapkan untuk integrasi file asli nanti.
- **Denda & pembayaran** hanya pencatatan lokal, tanpa gerbang pembayaran.

## Catatan Desain
- Palet: cream `#F4EBDD`, navy `#172536`, hitam `#17191D`, abu `#A8A9AC`,
  ice blue `#C8D5D8`.
- Sampul buku digambar murni dengan CSS (gradient + kurva SVG) sehingga proyek
  bebas aset eksternal; nama perpustakaan mudah diganti di logo tiap halaman.
- Aman dari XSS: semua teks pengguna dirender lewat fungsi `esc()`.
