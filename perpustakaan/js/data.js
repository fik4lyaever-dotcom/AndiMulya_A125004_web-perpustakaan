/* ============================================================
   LIBRARY READING — data.js
   Data contoh, struktur penyimpanan localStorage, dan util dasar
   ============================================================ */

/* ---------- Util dasar ---------- */
const RB = {
  get(k, d) {
    try {
      const v = JSON.parse(localStorage.getItem('rb_' + k));
      return (v === null || v === undefined) ? d : v;
    } catch (e) { return d; }
  },
  set(k, v) { localStorage.setItem('rb_' + k, JSON.stringify(v)); }
};

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function rbHash(s) { // hash sederhana untuk prototipe — BUKAN keamanan sungguhan
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return 'h' + h.toString(36);
}

/* ---------- Lokasi pengambilan buku ----------
   Isi jamBuka jika sudah ada. */
const PERPUSTAKAAN = {
  nama: 'Perpustakaan LIBRARY READING',
  alamat: 'Jalan Hati Nurani Luary, Blok J15',
  telepon: '085196387740',
  jamBuka: '09.30 – 23.00'
};

/* Langkah pengambilan, tampil setelah permohonan disetujui */
function panduanAmbilHTML(p) {
  if (!p.menungguAmbil) return ''; // sudah diambil
  const peta = 'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(PERPUSTAKAAN.nama + ' ' + PERPUSTAKAAN.alamat);
  return '<div class="notice pickup">' +
    '<strong>Disetujui! Silakan ambil bukumu di perpustakaan.</strong>' +
    '<address>' + esc(PERPUSTAKAAN.nama) + '<br>' + esc(PERPUSTAKAAN.alamat) +
      '<br>Telepon: <a href="tel:' + esc(PERPUSTAKAAN.telepon) + '">' + esc(PERPUSTAKAAN.telepon) + '</a>' +
      (PERPUSTAKAAN.jamBuka ? '<br>Jam buka: ' + esc(PERPUSTAKAAN.jamBuka) : '') + '</address>' +
    '<ol>' +
      '<li>Datang ke alamat di atas pada jam buka.</li>' +
      '<li>Tunjukkan halaman ini kepada petugas.</li>' +
      '<li>Sebutkan namamu dan kode eksemplar <code>' + esc(p.copyId) + '</code>.</li>' +
      '<li>Terima bukunya dan periksa kondisinya bersama petugas.</li>' +
      '<li>Masa pinjam 7 hari dimulai saat buku kamu ambil.</li>' +
    '</ol>' +
    '<a class="btn btn-small" href="' + esc(peta) + '" target="_blank" rel="noopener">Buka di Google Maps</a>' +
  '</div>';
}

function fmtDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}
function fmtDateTime(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) +
    ' ' + d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}
function timeAgo(iso) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'baru saja';
  if (s < 3600) return Math.floor(s / 60) + ' menit lalu';
  if (s < 86400) return Math.floor(s / 3600) + ' jam lalu';
  if (s < 2592000) return Math.floor(s / 86400) + ' hari lalu';
  return fmtDate(iso);
}
function addDays(iso, n) {
  const d = new Date(iso); d.setDate(d.getDate() + n); return d.toISOString();
}
function todayISO() { return new Date().toISOString(); }

function rbActivity(text) {
  const a = RB.get('aktivitas', []);
  a.unshift({ waktu: todayISO(), teks: text });
  RB.set('aktivitas', a.slice(0, 50));
}

/* ---------- Sampul & kategori ---------- */
const KATEGORI = [
  'Keajaiban Alam dan Makhluk Hidup',
  'Rahasia Manusia dan Alam Semesta',
  'Misteri, Sejarah, dan Fakta Tak Terduga'
];

function coverHTML(book) {
  return '<div class="cover ' + (book.cover || 'cover-1') + '">' +
    '<span class="cover-cat">' + esc(book.kategori.split(' ')[0].replace(',', '')) + '</span>' +
    '<h4 class="cover-title">' + esc(book.judul) + '</h4>' +
    '<span class="cover-brand">LIBRARY READING</span></div>';
}

/* ---------- Isi buku digital (orisinal, contoh) ---------- */
const ISI_BUKU = {
  'b01': [
    { t: 'Perjalanan Dimulai', p: ['Setiap awan yang melintas di atas kepala kita adalah arsip cuaca yang tak pernah selesai ditulis. Ia lahir dari uap air yang naik perlahan, berkumpul dalam kelompok-kelompok kecil, lalu membentuk bentuk yang tidak pernah sama dua kali.', 'Buku ini mengajakmu membaca langit seperti membaca halaman. Tidak ada huruf, tetapi ada pola; tidak ada kalimat, tetapi ada gerak.'] },
    { t: 'Kelas-Kelas Awan', p: ['Para peneliti membagi awan menjadi beberapa keluarga besar: cumulus yang cerewet, stratus yang tenang, dan cirrus yang tinggi serta tipis seperti goresan pensil di kertas biru muda.', 'Klasifikasi ini bukan sekadar nama latin. Ia adalah cara manusia mengenali bahwa langit pun mempunyai kebiasaan, mood, dan rutinitasnya sendiri.'] },
    { t: 'Awan dan Ingatan', p: ['Orang tua zaman dulu membaca awan untuk menentukan kapan menanam padi dan kapan menarik perahu. Pengetahuan itu diwariskan lewat pantun dan pepatah, bukan lewat aplikasi.', 'Ketika kita berhenti melihat ke atas, kita kehilangan buku tertua yang pernah ditulis.'] },
    { t: 'Eksperimen Kecil', p: ['Cobalah berdiri di halaman rumah selama satu menit dan amati satu awan saja. Perhatikan bagaimana ia berubah bentuk, menyusut di satu sisi dan menggembung di sisi lain.', 'Awan tidak pernah diam. Ia hanya bergerak terlalu pelan untuk mata yang terburu-buru.'] },
    { t: 'Badai sebagai Puisi', p: ['Awan cumulonimbus adalah raksasa yang marah. Di dalamnya, air naik dan turun seperti lift yang rusak, listrik dihasilkan, dan suhu bisa lebih dingin dari kutub.', 'Namun setelah badai lewat, langit sering terlihat seperti baru dicuci. Mungkin itu alasan kenapa banyak orang menunggu hujan selesai alih-alih berlari menjauh.'] },
    { t: 'Menutup Halaman', p: ['Langit tidak meminta kita memahaminya sepenuhnya. Cukup sesekali menengadah dan mengakui bahwa ada hal-hal besar yang bekerja tanpa perlu diperintah.', 'Awan-awan itu akan tetap ada, menulis dan menghapus, jauh di atas halaman terakhir buku ini.'] }
  ],
  'b02': [
    { t: 'Bawah Permukaan', p: ['Di bawah garis permukaan laut, cahaya mulai kehilangan kekuatannya. Pada kedalaman tertentu, merah menghilang lebih dulu, lalu kuning, lalu hijau, sampai yang tersisa hanya biru yang pekat.', 'Hutan karang tumbuh di wilayah ini, di kota yang dibangun oleh makhluk-makhluk kecil yang tak pernah tidur.'] },
    { t: 'Kota Koral', p: ['Karang bukan batu. Ia adalah koloni hewan kecil bernama polip yang membangun rumah dari kapur yang mereka keluarkan sendiri. Rumah itu menumpuk selama ribuan tahun dan menjadi rumah bagi ribuan spesies lain.', 'Satu terumbu karang yang sehat bisa menampung lebih banyak kehidupan daripada hutan di daratan yang luasnya sama.'] },
    { t: 'Penghuni Sunyi', p: ['Ikan badut dan anemon laut hidup berdampingan dalam kesepakatan yang tidak tertulis. Anemon melindungi badut dengan sengatnya, sementara badut membawa makanan dan sirkulasi air.', 'Di bawah laut, kepercayaan adalah mata uang yang paling berharga.'] },
    { t: 'Ancaman yang Tak Terlihat', p: ['Kenaikan suhu laut hanya satu atau dua derajat saja cukup membuat karang mengalami pemutihan — mereka mengusir alga simbiotiknya dan kehilangan sumber makanan.', 'Lautan menyerap panas dan karbon dioksida untuk kita, diam-diam, tanpa faktur. Hingga suatu hari ia mulai lelah.'] },
    { t: 'Menjadi Penyelam Pembaca', p: ['Anda tidak perlu menyelam untuk membantu laut. Mengurangi plastik sekali pakai, memilih ikan yang ditangkap bertanggung jawab, dan menceritakan keindahan laut kepada orang lain sudah merupakan kontribusi nyata.', 'Setiap cerita yang dibagikan adalah gelembung udara bagi ekosistem yang sedang menahan napas.'] },
    { t: 'Epilog', p: ['Terumbu karang adalah bukti bahwa kerja sama kecil yang dilakukan terus-menerus bisa membangun sesuatu yang melampaui umur satu generasi.', 'Ketika Anda menutup buku ini, bayangkan suara bawah laut: bukan sunyi, melainkan percakapan yang berlangsung selama ribuan tahun.'] }
  ],
  'b03': [
    { t: 'Kerajaan yang Tidak Kelihatan', p: ['Di bawah hamparan daun yang gugur, sedang berlangsung sebuah kerajaan. Fungi tidak memiliki akar, batang, atau daun, tetapi ia punya jaringan bernama miselium yang bisa membentang hingga ratusan hektar di bawah tanah.', 'Jamur raksasa di Oregon, Amerika Serikat, diperkirarkan berusia ribuan tahun dan menjadi salah satu organisme terbesar di Bumi.'] },
    { t: 'Pengurai Terbaik Dunia', p: ['Tanpa fungi, hutan akan tenggelam dalam tumpukan kayu dan daun mati yang tidak pernah hilang. Jamur adalah dapur alam: mengubah yang mati menjadi nutrisi yang bisa dipakai ulang oleh kehidupan baru.', 'Mereka adalah pustakawan alam — merawat arsip-organik agar tidak menumpuk tanpa arti.'] },
    { t: 'Jaringan di Bawah Kaki Kita', p: ['Pohon-pohon di hutan terhubung oleh miselium yang membentuk semacam jalan bawah tanah. Melalui jaringan ini, pohon bisa mengirim gula dan sinyal kimia kepada pohon lain.', 'Ilmuan menyebut ini "wood wide web" — internet kayu yang jauh lebih tua dari internet kita.'] },
    { t: 'Jamur dan Manusia', p: ['Dari roti, keju, obat penicillin, hingga penganan tradisional, fungi sudah lama menjadi mitra manusia. Penicillin yang menyelamatkan jutaan nyawa berasal dari jamur biru yang tumbuh tak sengaja di laboratorium.', 'Kadang hal kecil yang diremehkan justru mengubah sejarah.'] },
    { t: 'Mengenali yang Aman', p: ['Tidak semua jamur ramah. Beberapa spesies sangat beracun dan mirip dengan jamur yang bisa dimakan. Kaidah lama tetap berlaku: jangan memakan jamur liar yang tidak bisa kamu kenali pasti.', 'Alam tidak menulis label, jadi manusia harus belajar membaca dengan hati-hati.'] },
    { t: 'Penutup', p: ['Fungi mengajarkan kita bahwa yang tidak kelihatan bukan berarti tidak ada. Jaringan terbesar sering bekerja paling sunyi.', 'Lain kali kamu melihat jamur kecil di sudut taman, ingatlah: kamu baru saja melihat ujung dari sesuatu yang jauh lebih besar.'] }
  ],
  'b04': [
    { t: 'Panggilan untuk Bergerak', p: ['Setiap tahun, miliaran hewan meninggalkan rumah mereka. Bukan karena rumah itu rusak, tetapi karena ada panggilan yang lebih tua dari musim: makanan, cahaya, dan tempat untuk melahirkan.', 'Migrasi adalah salah satu perjalanan paling berbahaya di dunia, dan hampir semua makhluk yang menempuhnya tidak pernah diajar arah oleh siapa pun.'] },
    { t: 'Kompas Bawaan', p: ['Penyu muda yang baru menetas di pantai akan berjalan menuju gelombang dan menghafal medan magnet Bumi. Dua puluh tahun kemudian, betina yang sama kembali ke pantai yang sama untuk bertelur.', 'Ia membawa kompas yang tertanam di kepala sejak lahir, lebih tahan air dari teknologi apa pun.'] },
    { t: 'Lintasan Burung', p: ['Burung arctic tern menempuh perjalanan puluhan ribu kilometer setiap tahun dari kutub ke kutub, mengikuti musim panas. Seumur hidup, jarak yang ditempuhnya bisa melebihi jarak ke Bulan dan kembali.', 'Padahal beratnya tidak lebih dari sekantong kopi, dan ia tidak membawa peta.'] },
    { t: 'Gangguan Baru', p: ['Cahaya kota, menara telekomunikasi, dan perubahan iklim mulai mengacaukan peta bawaan para migran. Burung yang dulu navigasi dengan bintang kini menabrak gedung kaca yang menyala terang.', 'Perjalanan kuno ini kini bersinggungan dengan dunia baru yang kita bangun dalam semalam.'] },
    { t: 'Perjalanan Kecil di Sekitar Kita', p: ['Migrasi tidak selalu jauh. Kupu-kupu, kelelawar, bahkan kawanan ikan di sungai dekat rumahmu menempuh rute musiman yang menakjubkan.', 'Coba catat kapan kupu-kupu tertentu muncul di tamanmu. Kamu sedang membaca kalender yang ditulis makhluk hidup.'] },
    { t: 'Sampai Jumpa di Musim Depan', p: ['Migrasi adalah janji yang diulang setiap tahun: bahwa musim akan berganti, bahwa rumah selalu menunggu, dan bahwa tubuh kecil bisa menempuh jarak yang mustahil.', 'Kita semua, dengan cara kita sendiri, sedang dalam perjalanan pulang.'] }
  ],
  'b05': [
    { t: 'Delapan Puluh Miliar Sel', p: ['Di dalam tengkorakmu ada kira-kira delapan puluh miliar sel saraf, masing-masing terhubung dengan ribuan sel lain. Jumlah koneksi itu melampaui jumlah bintang di galaksi Bima Sakti.', 'Kamu membawa galaksi di dalam kepala, dan galaksi itu sedang membaca kalimat ini.'] },
    { t: 'Peta yang Selalu Diperbarui', p: ['Otak tidak statis. Setiap kali kamu belajar hal baru, koneksi antar sel diperkuat atau dilemahkan. Ilmuwan menyebutnya neuroplastisitas — kemampuan otak untuk menulis ulang dirinya sendiri.', 'Itulah kenapa latihan membuat penguasaan: kamu benar-benar sedang mengubah bentuk otakmu.'] },
    { t: 'Ingatan: Arsip yang Direkayasa', p: ['Ingatan bukan rekaman video yang tersimpan rapi. Ia lebih seperti cerita yang dituturkan ulang setiap kali kamu mengingatnya — dan setiap penuturan ulang bisa sedikit berubah.', 'Dua orang yang mengalami kejadian sama bisa menyimpan cerita yang berbeda, dan keduanya yakin versinya benar.'] },
    { t: 'Ketika Otak Berbohong', p: ['Ilusi optik terjadi bukan karena mata yang salah, tetapi karena otak yang terlalu pintar menebak. Otak selalu berusaha mengisi kekosongan dengan dugaan tercepat, bukan data paling akurat.', 'Kesalahan persepsi adalah bukti bahwa otakmu bekerja keras, bukan bukti bahwa ia malas.'] },
    { t: 'Merawat Galaksi Kecil', p: ['Tidur cukup, berjalan kaki, membaca buku, dan bercakap-cakap dengan orang lain adalah perawatan sederhana yang terbukti menjaga kesehatan otak.', 'Otakmu tidak meminta banyak; ia hanya meminta dilibatkan, diistirahatkan, dan sesekali dipuji.'] },
    { t: 'Halaman Terakhir yang Terus Bertambah', p: ['Otak akan terus menulis halaman sampai hari terakhirmu. Tidak ada batas usia untuk mulai belajar sesuatu yang baru.', 'Buku ini bisa selesai, tetapi galaksi di dalam kepalamu tidak pernah selesai ditulis.'] }
  ],
  'b06': [
    { t: 'Langit Sebagai Lembaran', p: ['Jauh sebelum ada GPS, manusia menavigasi samudra hanya dengan bintang, angin, dan keberanian. Para pelaut Nusantara membaca langit seperti kita membaca peta.', 'Bintang-bintang itu diam, tetapi orang yang tahu cara membacanya bisa berlayar ribuan kilometer tanpa tersesat.'] },
    { t: 'Penunjuk Arah Kuno', p: ['Bintang Polaris menjadi penunjuk utara di belahan bumi utara karena posisinya hampir tidak berubah. Di Indonesia, para pelaut mengandalkan bintang-bintang lain seperti Kapal Kentaur dan Salib Selatan.', 'Setiap budaya pelayar punya peta bintangnya sendiri, diturunkan lewat nyanyian dan cerita.'] },
    { t: 'Cahaya dari Masa Lalu', p: ['Cahaya bintang yang sampai ke matamu hari ini bisa saja berangkat ribuan tahun lalu. Saat kita melihat ke langit, kita sebenarnya sedang melihat masa lalu alam semesta.', 'Memandang bintang adalah satu-satunya cara manusia bisa melihat ke belakang tanpa mesin waktu.'] },
    { t: 'Debu Bintang', p: ['Elemen-elemen pembentuk tubuhmu — karbon, oksigen, besi — diciptakan di dalam bintang yang meledak jauh sebelum Bumi terbentuk. Kita semua, dalam arti harfiah, terbuat dari debu bintang.', 'Alam semesta tidak jauh-jauh amat; ia sedang membaca buku ini bersamamu.'] },
    { t: 'Memulai Menatap', p: ['Kamu tidak butuh teleskop mahal untuk mulai. Langit gelap di luar kota, sebuah selimut, dan kesabaran sudah cukup untuk melihat rasi bintang, planet, bahkan Bima Sakti.', 'Aplikasi peta bintang gratis bisa membantu namamu mengenal langit di atas kepalamu malam ini.'] },
    { t: 'Napas Terakhir Bab Ini', p: ['Alam semesta terus mengembang, dan setiap detik ada cahaya baru yang memulai perjalanannya menuju mata yang akan melihatnya puluhan ribu tahun dari sekarang.', 'Mungkin salah satunya ditujukan untukmu.'] }
  ],
  'b07': [
    { t: 'Sewaktu Tubuh Bekerja Malam', p: ['Saat kamu tertidur, tubuhmu justru sibuk. Sel-sel diperbaiki, memori diatur ulang, dan hormon-hormon dikirim seperti kurir malam yang tidak pernah lembur.', 'Tidur bukan tombol pause — ia adalah shift kedua dari pekerjaan yang tidak pernah selesai.'] },
    { t: 'Panggung Mimpi', p: ['Setiap malam otak memutar pertunjukan yang tidak disutradarai: mimpi. Ilmuwan belum sepenuhnya setuju mengapa kita bermimpi, tetapi banyak yang percaya mimpi membantu otak mengolah emosi dan memori.', 'Teater malam itu selalu buka, meski penonton sering lupa dengan apa yang ditontonnya.'] },
    { t: 'Ritme yang Ditulis Cahaya', p: ['Tubuhmu membawa jam biologis yang disetel oleh cahaya matahari. Itulah kenapa begadang terasa berat: kamu sedang bertentangan dengan mekanisme yang sudah disetel matahari selama jutaan tahun.', 'Pantulan layar ponsel sebelum tidur mengaburkan sinyal "sudah malam" bagi otakmu.'] },
    { t: 'Kurang Tidur, Utang Menumpuk', p: ['Satu malam kurang tidur bisa dikejar, tetapi utang tidur yang menumpuk memengaruhi konsentrasi, suasana hati, dan daya tahan tubuh.', 'Tubuhmu menyimpan catatan yang jujur, meski kamu berpura-pura tidak membaca tagihannya.'] },
    { t: 'Ritual Kecil Sebelum Tidur', p: ['Mematikan layar satu jam sebelum tidur, membaca buku cetak, dan tidur di jam yang sama adalah kebiasaan sederhana yang secara signifikan meningkatkan kualitas tidur.', 'Ritual tidak harus rumit; ia hanya perlu konsisten, seperti halaman pembuka sebelum bab dimulai.'] },
    { t: 'Selamat Malam', p: ['Laboratorium malam tubuhmu akan segera buka lagi malam ini. Sampai saat itu, biarkan buku ini menemanimu di menit-menit terakhir sebelum lampu padam.', 'Selamat malam, dan selamat berlayar ke panggung mimpi.'] }
  ],
  'b08': [
    { t: 'Kota di Bawah Debu', p: ['Di bawah lapisan tanah kota-kota tua, arsip-arsip kecil menunggu ditemukan: koin, peci belang, surat cinta yang tidak pernah terkirim. Sejarah tidak selalu tinggal di museum; kadang ia tidur di bawah trotoar.', 'Setiap penggalian kecil adalah halaman yang tercecer dari buku yang lebih besar.'] },
    { t: 'Surat yang Tak Sampai', p: ['Arkeolog pernah menemukan tumpukan surat di reruntuhan kota kuno — surat dagang, surat keluhan, dan surat cinta. Isinya memperlihatkan bahwa manusia ribuan tahun lalu cemas dan bahagia soal hal-hal yang tidak jauh berbeda dari kita.', 'Zaman berubah, tetapi isi hati manusia jarang sekali berpindah halaman.'] },
    { t: 'Peta yang Hilang', p: ['Ada kota yang hilang dari peta karena sungai berpindah, gempa, atau perang. Ada juga yang hilang karena namanya sengaja dihapus dari catatan resmi.', 'Hilang bukan berarti tidak pernah ada; sering kali hilang berarti tidak ada yang mau bertanya.'] },
    { t: 'Menjadi Detektif Kecil', p: ['Kamu bisa menjadi penjaga arsip dengan cara sederhana: bertanya kepada kakek-nenek tentang masa kecil mereka, menyimpan foto keluarga dengan tanggal, menulis hal-hal kecil yang terjadi hari ini.', 'Arsip terbaik dimulai dari halaman yang paling dekat denganmu.'] },
    { t: 'Benda-Benda Bicara', p: ['Sebuah gelas pecah di sebuah situs bisa bercerita tentang pesta, atau tentang terburu-buru. Benda tidak berbicara dengan kata, tetapi dengan konteks — dan kitalah penerjemahnya.', 'Membaca benda butuh imajinasi yang disiplin, sama seperti membaca huruf.'] },
    { t: 'Epilog Arsip', p: ['Sejarah tidak pernah benar-benar selesai. Setiap hari, halaman baru ditulis — termasuk olehmu, di hari ini.', 'Kota-kota yang hilang mengajarkan satu hal: yang paling berharga adalah yang sempat dicatat.'] }
  ],
  'b09': [
    { t: 'Kebenaran yang Terdengar Bohong', p: ['Ada fakta yang terdengar seperti lelucon sampai kamu membacanya dua kali. Katak tertentu bisa membeku hampir seluruhnya lalu hidup lagi. Gurita punya tiga jantung dan darah berwarna biru.', 'Alam tidak pernah merasa perlu terdengar masuk akal.'] },
    { t: 'Fakta Rasa Matematika', p: ['Jika kamu melipat selembar kertas 42 kali, secara teori ketebalannya bisa melebihi jarak Bumi ke Bulan. Kertas tidak mau melipat sampai sebanyak itu, tetapi matematikanya jujur.', 'Beberapa kebenaran hanya butuh kesabaran untuk dibuktikan.'] },
    { t: 'Rekor yang Tak Terduga', p: ['Waktu yang diperlukan cahaya matahari untuk sampai ke Bumi adalah sekitar 8 menit 20 detik — artinya kita selalu melihat matahari sebagaimana ia delapan menit yang lalu.', 'Bahkan siang hari pun, sebenarnya, adalah berita dari masa lalu.'] },
    { t: 'Tubuh sebagai Gudang Fakta', p: ['Tulang manusia lebih kuat dari beton jika dibandingkan berat-per-berat. Lidah punya cetak yang unik, seperti sidik jari. Dan kamu menghasilkan sekitar 1,5 liter air liur setiap hari.', 'Fakta-fakta kecil ini sering terdengar bohong, padahal tubuhmu sedang membuktikannya setiap detik.'] },
    { t: 'Cara Memeriksa Fakta', p: ['Di zaman ketika lelucon dan fakta berdampingan di layar, keterampilan paling penting adalah berhenti sebentar: cek sumbernya, lihat tanggalnya, dan bandingkan dengan sumber lain.', 'Rasa ingin tahu tanpa kebiasaan memeriksa adalah jalan pintas menuju percaya pada hal yang salah.'] },
    { t: 'Lembar Terakhir', p: ['Semoga buku kecil ini membuatmu berhenti sebentar di beberapa halaman dan berkata, "serius?" Itulah tujuannya.', 'Kebenaran, ternyata, sering kali lebih heboh dari fiksi.'] }
  ],
  'b10': [
    { t: 'Pena dan Sejarah', p: ['Pena bolamu tidak selalu ada. Ribuan tahun manusia menulis dengan bulu, arang, dan tinta hasil rebusan. Pena modern baru lahir di abad ke-20, dan butuh waktu lama sebelum murah sampai ke semua orang.', 'Benda paling biasa di mejamulah yang sering menyimpan sejarah paling panjang.'] },
    { t: 'Resleting, Si Penjaga Sunyi', p: ['Resleting adalah penemuan yang gagal dulu sebelum berhasil. Penemunya awalnya mencoba menjualnya ke perusahaan sepatu dan ditolak, karena dianggap terlalu mudah rusak.', 'Sekarang, hampir semua jaket di dunia menutup mulutnya dengan penemuan yang pernah ditolak itu.'] },
    { t: 'Kantong Teh yang Diremehkan', p: ['Kantong teh modern diciptakan secara tidak sengaja oleh seorang pengusaha teh yang mengirim sampel kecil dalam kantong kain — dan pelanggannya mengira kantong itu harus direndam utuh.', 'Kesalahpahaman kadang adalah penemu produk yang paling kreatif.'] },
    { t: 'Kirim Pesan Tanpa Kabel', p: ['Sebelum internet, orang mengirim pesan jarak jauh lewat telegram. Setiap kata dihitung biayanya, sehingga bahasa telegram menjadi singkat, padat, dan penuh arti — proto-SMS sebelum SMS.', 'Keterbatasan sering melahirkan gaya.'] },
    { t: 'Lihat Ulang Sekitarmu', p: ['Coba pilih satu benda di mejabelajarmu hari ini dan tanyakan: dari mana ia berasal, siapa yang membuatnya, dan bagaimana ia bisa semurah ini?', 'Setiap benda adalah bab pendek dari buku panjang peradaban.'] },
    { t: 'Penutup yang Sederhana', p: ['Tidak semua rahasia tersembunyi jauh. Beberapa di antaranya sedang menggantung di lehermu, berada di sakumu, atau berdiri di sudut ruangan.', 'Halaman terakhir buku ini adalah halaman pertamamu sendiri.'] }
  ]
};

/* ---------- Data buku digital ---------- */
function seedBukuDigital() {
  const seeds = [
    { id: 'b01', judul: 'Atlas Awan yang Berpikir', kategori: KATEGORI[0], cover: 'cover-1',
      deskripsi: 'Sebuah perjalanan membaca langit: dari kelas-kelas awan, pertanda cuaca kuno, hingga badai sebagai puisi raksasa yang bekerja tanpa henti.' },
    { id: 'b02', judul: 'Hutan Bawah Laut Karang', kategori: KATEGORI[0], cover: 'cover-2',
      deskripsi: 'Menyelam ke kota koral yang dibangun koloni kecil selama ribuan tahun, dan mengapa terumbu karang adalah salah satu ekosistem paling sibuk di Bumi.' },
    { id: 'b03', judul: 'Ensiklopedia Fungi Sunyi', kategori: KATEGORI[0], cover: 'cover-3',
      deskripsi: 'Mengenal kerajaan jamur: pengurai terbaik dunia, jaringan "internet kayu" di bawah hutan, dan peran mereka yang jarang disadari manusia.' },
    { id: 'b04', judul: 'Migrasi: Peta Perjalanan Makhluk Hidup', kategori: KATEGORI[0], cover: 'cover-4',
      deskripsi: 'Dari penyu yang kembali ke pantai kelahirannya hingga burung yang terbang sejauh jarak ke Bulan — kisah panggilan untuk bergerak yang ditulis alam.' },
    { id: 'b05', judul: 'Otak: Galaksi di Dalam Tengkorak', kategori: KATEGORI[1], cover: 'cover-5',
      deskripsi: 'Delapan puluh miliar sel saraf, neuroplastisitas, dan mengapa ingatan kita lebih mirip cerita yang dituturkan ulang daripada rekaman video.' },
    { id: 'b06', judul: 'Carta Bintang dan Napas Semesta', kategori: KATEGORI[1], cover: 'cover-6',
      deskripsi: 'Bagaimana para pelaut kuno menavigasi samudra dengan bintang, dan fakta menakjubkan bahwa kita semua terbuat dari debu bintang.' },
    { id: 'b07', judul: 'Tidur: Laboratorium Malam Tubuh', kategori: KATEGORI[1], cover: 'cover-7',
      deskripsi: 'Apa yang benar-benar terjadi saat kita tidur, mengapa mimpi ada, dan cara sederhana merawat jam biologis yang disetel cahaya matahari.' },
    { id: 'b08', judul: 'Arsip Kota yang Hilang', kategori: KATEGORI[2], cover: 'cover-8',
      deskripsi: 'Surat yang tak pernah sampai, peta yang dihapus, dan benda-benda kecil yang bercerita tentang kota-kota yang hilang dari ingatan.' },
    { id: 'b09', judul: 'Fakta yang Terdengar Bohong', kategori: KATEGORI[2], cover: 'cover-9',
      deskripsi: 'Kumpulan fakta aneh yang terdengar seperti lelucon: katak yang membeku lalu hidup, kertas lipat 42 kali, dan kebenaran yang lebih heboh dari fiksi.' },
    { id: 'b10', judul: 'Rahasia di Balik Benda Sehari-hari', kategori: KATEGORI[2], cover: 'cover-10',
      deskripsi: 'Sejarah tersembunyi pena, resleting, kantong teh, dan telegram — benda biasa yang menyimpan bab panjang peradaban.' }
  ];
  return seeds.map(function (b, i) {
    const konten = ISI_BUKU[b.id];
    return {
      id: b.id, judul: b.judul, kategori: b.kategori, cover: b.cover, deskripsi: b.deskripsi,
      halaman: konten.length,
      suka: ['s1','s2','s3','s4','s5','s6'].slice(0, 3 + (i % 5)).concat(i % 2 ? ['s7'] : []),
      selesaiDibaca: ['r1','r2','r3','r4'].slice(0, 1 + (i % 4)),
      konten: konten
    };
  });
}

/* ---------- Data buku fisik ---------- */
function seedBukuFisik() {
  function copies(id, n) {
    const arr = [];
    for (let i = 1; i <= n; i++) {
      arr.push({ copyId: id + '-E' + i, status: 'tersedia', borrowerId: null, dueDate: null });
    }
    return arr;
  }
  return [
    { id: 'f01', judul: 'Sejarah Nusantara dalam Peta', deskripsi: 'Perjalanan kepulauan Nusantara dari era kerajaan hingga kemerdekaan, dituturkan lewat peta-peta kuno dan cerita di baliknya.', cover: 'cover-4', eksemplar: copies('f01', 3) },
    { id: 'f02', judul: 'Botani untuk Pemula', deskripsi: 'Panduan ringan mengenal dunia tumbuhan: bagian-bagian tanaman, fotosintesis, dan cara merawat tanaman hias pertama.', cover: 'cover-3', eksemplar: copies('f02', 2) },
    { id: 'f03', judul: 'Filsafat Senja', deskripsi: 'Perenungan tentang waktu, kehilangan, dan menemukan makna di saat-saat sunyi. Ditulis dengan bahasa yang tenang.', cover: 'cover-7', eksemplar: copies('f03', 1) },
    { id: 'f04', judul: 'Kamus Besar Bahasa Indonesia Ringkas', deskripsi: 'Edisi ringkas kamus bahasa Indonesia: definisi padat, contoh pemakaian, dan ragam kata baku sehari-hari.', cover: 'cover-8', eksemplar: copies('f04', 3) },
    { id: 'f05', judul: 'Astronomi: Mengenal Langit', deskripsi: 'Pengantar astronomi untuk pembaca muda: rasi bintang, tata surya, dan cara mengamati langit malam dari halaman rumah.', cover: 'cover-6', eksemplar: copies('f05', 2) }
  ];
}

/* ---------- Seed seluruh data ---------- */
function seedData() {
  if (RB.get('seeded', false)) return;

  RB.set('pengguna', [
    { id: 'u_admin', nama: 'Admin Library Reading', email: 'admin@ruangbaca.id', pass: rbHash('admin123'), role: 'admin', status: 'aktif', dibuat: todayISO() },
    { id: 'u_demo', nama: 'Salsabila Anindya', email: 'demo@ruangbaca.id', pass: rbHash('demo123'), role: 'user', status: 'aktif', dibuat: todayISO() },
    { id: 'u_raka', nama: 'Raka Pradipta', email: 'raka@contoh.id', pass: rbHash('raka123'), role: 'user', status: 'aktif', dibuat: todayISO() },
    { id: 'u_nadia', nama: 'Nadia Kirana', email: 'nadia@contoh.id', pass: rbHash('nadia123'), role: 'user', status: 'aktif', dibuat: todayISO() }
  ]);

  RB.set('bukuDigital', seedBukuDigital());
  RB.set('bukuFisik', seedBukuFisik());
  RB.set('komentar', { b01: [
    { id: 'c1', userId: 'u_raka', nama: 'Raka Pradipta', teks: 'Awan cumulonimbusnya bikin merinding. Baru tahu merah menghilang duluan di kedalaman laut... eh, maksudnya di langit!', waktu: addDays(todayISO(), -3) },
    { id: 'c2', userId: 'u_nadia', nama: 'Nadia Kirana', teks: 'Bagian "eksperimen kecil"-nya langsung aku coba. Satu menit ngawasi awan ternyata sepadat itu.', waktu: addDays(todayISO(), -1) }
  ] });
  RB.set('suka', {});
  RB.set('progresBaca', {});
  RB.set('permohonan', []);
  RB.set('antrean', { f03: [ { userId: 'u_raka', waktu: addDays(todayISO(), -2) } ] });

  RB.set('aktivitas', [
    { waktu: todayISO(), teks: 'Sistem perpustakaan diinisialisasi dengan data contoh.' }
  ]);

  RB.set('seeded', true);
}
seedData();

/* ---------- Akses data terpusat ---------- */
function getBukuDigital(id) {
  const all = RB.get('bukuDigital', []);
  return id ? all.find(function (b) { return b.id === id; }) : all;
}
function getBukuFisik(id) {
  const all = RB.get('bukuFisik', []);
  return id ? all.find(function (b) { return b.id === id; }) : all;
}
function saveBukuDigital(all) { RB.set('bukuDigital', all); }
function saveBukuFisik(all) { RB.set('bukuFisik', all); }

function nilaiBuku(id) {
  const per = {};
  (RB.get('komentar', {})[id] || []).forEach(function (c) { if (c.bintang) per[c.userId] = c.bintang; });
  const v = Object.keys(per).map(function (k) { return per[k]; });
  return { rata: v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : 0, n: v.length };
}
function labelNilai(id) {
  const x = nilaiBuku(id);
  return x.n ? '★ ' + x.rata.toFixed(1) + ' (' + x.n + ')' : 'Belum dinilai';
}
function jumlahSuka(book) {
  const map = RB.get('suka', {});
  const extra = map[book.id] || [];
  const uniq = {};
  book.suka.forEach(function (u) { uniq[u] = 1; });
  extra.forEach(function (u) { uniq[u] = 1; });
  return Object.keys(uniq).length;
}
function sudahSuka(bookId, uid) {
  const map = RB.get('suka', {});
  return (map[bookId] || []).indexOf(uid) !== -1;
}
function toggleSuka(bookId, uid) {
  const map = RB.get('suka', {});
  const arr = map[bookId] || [];
  const i = arr.indexOf(uid);
  if (i === -1) arr.push(uid); else arr.splice(i, 1);
  map[bookId] = arr;
  RB.set('suka', map);
  return i === -1;
}

function sudahSelesai(bookId, uid) {
  const map = RB.get('selesai', {});
  return (map[bookId] || []).indexOf(uid) !== -1;
}
function tandaiSelesai(bookId, uid) {
  if (sudahSelesai(bookId, uid)) return false;
  const map = RB.get('selesai', {});
  const arr = map[bookId] || [];
  arr.push(uid);
  map[bookId] = arr;
  RB.set('selesai', map);
  const all = getBukuDigital();
  const b = all.find(function (x) { return x.id === bookId; });
  if (b && b.selesaiDibaca.indexOf(uid) === -1) b.selesaiDibaca.push(uid);
  saveBukuDigital(all);
  return true;
}
function jumlahSelesai(book) {
  const map = RB.get('selesai', {});
  const uniq = {};
  book.selesaiDibaca.forEach(function (u) { uniq[u] = 1; });
  (map[book.id] || []).forEach(function (u) { uniq[u] = 1; });
  return Object.keys(uniq).length;
}
function guestId() {
  let g = sessionStorage.getItem('rb_guest');
  if (!g) { g = 'guest_' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem('rb_guest', g); }
  return g;
}
function likeUID() {
  const s = RB.get('sesi', null);
  return s && s.role === 'user' ? s.uid : guestId();
}

/* ---------- Koleksi tambahan (digabung sekali, data lama tetap aman) ---------- */
(function () {
  if (RB.get('tambahan1', false)) return;
  const digital = [{"id": "b11", "judul": "Bahasa Rahasia Pepohonan", "k": 0, "cover": "cover-3", "deskripsi": "Bagaimana pohon bertukar gula dan isyarat lewat jaringan jamur di bawah tanah.", "konten": [{"t": "Jaringan di Bawah Kaki", "p": ["Akar banyak pohon bermitra dengan jamur. Benang jamur yang halus memperluas jangkauan akar untuk mencari air dan mineral."]}, {"t": "Barter Sunyi", "p": ["Pohon memberi gula hasil fotosintesis, jamur membalas dengan fosfor dan nitrogen. Seberapa jauh pohon saling berbagi lewat jaringan ini masih diteliti."]}, {"t": "Isyarat di Udara", "p": ["Saat daunnya dimakan, sebagian tanaman melepas senyawa ke udara. Tanaman di dekatnya dapat menangkapnya dan bersiap bertahan."]}]}, {"id": "b12", "judul": "Cahaya dari Laut Dalam", "k": 0, "cover": "cover-2", "deskripsi": "Mengenal makhluk yang menyalakan lampunya sendiri di kedalaman samudra.", "konten": [{"t": "Gelap Total", "p": ["Di bawah sekitar seribu meter, cahaya matahari praktis tidak sampai. Banyak penghuni di sana membuat cahaya sendiri."]}, {"t": "Kimia yang Menyala", "p": ["Bioluminesensi muncul dari reaksi senyawa lusiferin dengan oksigen, dibantu enzim lusiferase."]}, {"t": "Umpan dan Samaran", "p": ["Ikan sungut ganda memakai cahaya untuk memancing mangsa. Hewan lain menyalakan perutnya agar bayangannya tersamar."]}]}, {"id": "b13", "judul": "Jam di Dalam Tubuh", "k": 1, "cover": "cover-6", "deskripsi": "Mengapa kita mengantuk dan lapar pada waktu tertentu.", "konten": [{"t": "Ritme 24 Jam", "p": ["Tubuh punya ritme sirkadian yang mengatur kantuk, suhu, dan hormon dalam siklus sekitar sehari."]}, {"t": "Sang Pengatur", "p": ["Pusatnya ada di hipotalamus, disebut nukleus suprakiasmatik, yang disetel terutama oleh cahaya."]}, {"t": "Jet Lag", "p": ["Saat melintasi zona waktu, jam tubuh butuh beberapa hari untuk mengejar jam setempat."]}]}, {"id": "b14", "judul": "Surat dari Cahaya Bintang", "k": 1, "cover": "cover-5", "deskripsi": "Membaca umur, jarak, dan bahan penyusun bintang dari cahayanya.", "konten": [{"t": "Melihat Masa Lalu", "p": ["Cahaya perlu waktu untuk sampai. Sinar Matahari yang kamu lihat berangkat sekitar delapan menit lalu."]}, {"t": "Sidik Jari Unsur", "p": ["Jika cahaya bintang diurai, muncul garis-garis gelap yang menandai unsur tertentu."]}, {"t": "Warna dan Suhu", "p": ["Bintang biru lebih panas daripada bintang merah, kebalikan dari kebiasaan kita memberi warna pada keran air."]}]}, {"id": "b15", "judul": "Jejak Rempah Nusantara", "k": 2, "cover": "cover-9", "deskripsi": "Kisah pala dan cengkih yang membuat dunia berlayar ke timur.", "konten": [{"t": "Pulau Kecil, Harga Besar", "p": ["Pala lama berpusat di Kepulauan Banda, sedangkan cengkih berasal dari Maluku."]}, {"t": "Berlayar Mencari Sumber", "p": ["Pada abad ke-16 bangsa Eropa datang untuk menguasai perdagangan rempah secara langsung."]}, {"t": "Pertukaran Breda", "p": ["Lewat perjanjian 1667, Belanda mempertahankan Pulau Run dan Inggris mempertahankan Manhattan."]}]}];
  const fisik = [{"id": "f06", "judul": "Laskar Ilmu Alam", "deskripsi": "Percobaan sains sederhana dengan bahan dapur.", "cover": "cover-1", "n": 2}, {"id": "f07", "judul": "Geografi Kepulauan", "deskripsi": "Gunung, selat, dan laut yang membentuk Indonesia.", "cover": "cover-2", "n": 3}, {"id": "f08", "judul": "Matematika Tanpa Takut", "deskripsi": "Konsep dasar matematika lewat teka-teki sehari-hari.", "cover": "cover-3", "n": 4}, {"id": "f09", "judul": "Kisah Penemu Dunia", "deskripsi": "Cerita di balik penemuan yang mengubah hidup.", "cover": "cover-4", "n": 2}, {"id": "f10", "judul": "Dasar Pemrograman", "deskripsi": "Logika, variabel, dan perulangan untuk pemula.", "cover": "cover-5", "n": 3}, {"id": "f11", "judul": "Seni Menulis Cerita", "deskripsi": "Menyusun tokoh, latar, dan alur yang hidup.", "cover": "cover-6", "n": 4}, {"id": "f12", "judul": "Psikologi Sehari-hari", "deskripsi": "Mengenal kebiasaan, emosi, dan cara kita belajar.", "cover": "cover-7", "n": 2}, {"id": "f13", "judul": "Ekonomi untuk Remaja", "deskripsi": "Uang, tabungan, dan harga dalam bahasa sederhana.", "cover": "cover-8", "n": 3}, {"id": "f14", "judul": "Resep Dapur Nusantara", "deskripsi": "Masakan rumahan dari berbagai daerah.", "cover": "cover-9", "n": 4}, {"id": "f15", "judul": "Fotografi Pemula", "deskripsi": "Komposisi dan cahaya dengan kamera ponsel.", "cover": "cover-10", "n": 2}, {"id": "f16", "judul": "Atlas Satwa Endemik", "deskripsi": "Mengenal komodo, anoa, cendrawasih, dan lainnya.", "cover": "cover-1", "n": 3}, {"id": "f17", "judul": "Arsitektur Rumah Adat", "deskripsi": "Bentuk dan makna rumah tradisional Indonesia.", "cover": "cover-2", "n": 4}, {"id": "f18", "judul": "Pelaut Bugis-Makassar", "deskripsi": "Tradisi pinisi dan budaya bahari Sulawesi Selatan.", "cover": "cover-3", "n": 2}, {"id": "f19", "judul": "Berkebun di Lahan Sempit", "deskripsi": "Menanam sayur di pot dan hidroponik.", "cover": "cover-4", "n": 3}, {"id": "f20", "judul": "Kesehatan Remaja", "deskripsi": "Gizi, tidur, dan gerak untuk tubuh yang bertumbuh.", "cover": "cover-5", "n": 4}, {"id": "f21", "judul": "Bahasa Inggris Praktis", "deskripsi": "Percakapan harian dengan contoh ringkas.", "cover": "cover-6", "n": 2}, {"id": "f22", "judul": "Sejarah Penemuan Angka", "deskripsi": "Dari turus sampai angka nol.", "cover": "cover-7", "n": 3}, {"id": "f23", "judul": "Perubahan Iklim", "deskripsi": "Penyebab, dampak, dan langkah yang bisa dilakukan.", "cover": "cover-8", "n": 4}, {"id": "f24", "judul": "Dongeng dari Timur", "deskripsi": "Kumpulan cerita rakyat yang diceritakan ulang.", "cover": "cover-9", "n": 2}, {"id": "f25", "judul": "Public Speaking", "deskripsi": "Berlatih berbicara di depan orang dengan tenang.", "cover": "cover-10", "n": 3}];
  const d = getBukuDigital(), f = getBukuFisik();
  digital.forEach(function (b) {
    if (!getBukuDigital(b.id)) d.push({ id: b.id, judul: b.judul, kategori: KATEGORI[b.k], cover: b.cover,
      deskripsi: b.deskripsi, halaman: b.konten.length, suka: [], selesaiDibaca: [], konten: b.konten });
  });
  fisik.forEach(function (b) {
    if (getBukuFisik(b.id)) return;
    const eks = [];
    for (let i = 1; i <= b.n; i++) eks.push({ copyId: b.id + '-E' + i, status: 'tersedia', borrowerId: null, dueDate: null });
    f.push({ id: b.id, judul: b.judul, deskripsi: b.deskripsi, cover: b.cover, eksemplar: eks });
  });
  saveBukuDigital(d); saveBukuFisik(f);
  RB.set('tambahan1', true);
})();

/* ---------- Pembatalan antrean: diajukan anggota, diputuskan admin ---------- */
function dataAntrean(bookId, uid) {
  return (RB.get('antrean', {})[bookId] || []).find(function (x) { return x.userId === uid; });
}
function ubahBatalAntrean(bookId, uid, status) {
  const q = RB.get('antrean', {});
  const x = (q[bookId] || []).find(function (a) { return a.userId === uid; });
  if (!x) return false;
  x.batal = status; RB.set('antrean', q); return true;
}
function tombolBatalHTML(bookId, uid) {
  const x = dataAntrean(bookId, uid);
  if (x && x.batal === 'menunggu') return '<em>Pembatalan menunggu persetujuan admin</em>';
  return (x && x.batal === 'ditolak' ? '<em>Pembatalan ditolak admin.</em> ' : '') +
    '<button class="link-btn danger" data-leavequeue="' + bookId + '">Ajukan pembatalan</button>';
}
