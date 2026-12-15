// ============================================================
//  VERSI APLIKASI
//  Setiap kali aplikasi di-upgrade:
//   1) ubah APP_VERSION di bawah (contoh '02' -> '03')
//   2) tambahkan catatan baru di PALING ATAS daftar CHANGELOG
//  Nomor versi di APK (Android) ikut otomatis saat dibuild di GitHub.
// ============================================================
window.APP_VERSION = '09';
window.CHANGELOG = [
  {
    v: '09',
    tgl: '15 Desember 2026',
    catatan: [
      'Web bisa dibuka tanpa internet setelah pernah dibuka, dan bisa dipasang ke layar utama dengan ikon sendiri.',
      'Giliran Tuan Rumah: urutan rumah kumpulan, rumah berikutnya, tombol peta, dan buat jadwal dari rumah tersebut.',
      'Tugas tiap pertemuan (pembaca Yasin, pemimpin tahlil, pembaca doa) dengan saran bergilir, tampil di jadwal dan undangan.',
      'Catatan pertemuan (notulen) yang bisa dibagikan ke WhatsApp.',
      'Ekspor data ke file CSV (anggota, kas, kehadiran, iuran, pemenang) untuk Excel atau Google Sheets.',
      'Pengingat iuran massal: satu pesan WhatsApp berisi semua yang belum bayar.',
      'Peringkat kehadiran anggota paling rajin per bulan, bulan lalu, tahun, atau semua waktu.'
    ]
  },
  {
    v: '08',
    tgl: '15 Desember 2026',
    catatan: [
      'Versi web: tombol Unduh aplikasi langsung mengunduh APK terbaru, tanpa membuka halaman GitHub.'
    ]
  },
  {
    v: '07',
    tgl: '15 Desember 2026',
    catatan: [
      'Info Desa Semanding: kabar dan info penting dari desa, bisa ditambah dan diedit, ikut disinkronkan ke anggota.',
      'Info desa yang ditandai penting ikut tampil di teks berjalan.',
      'Kode QR untuk membagikan alamat aplikasi web, bisa memakai link pendek.'
    ]
  },
  {
    v: '06',
    tgl: '14 Desember 2026',
    catatan: [
      'Versi web: kartu Pasang aplikasi di Beranda dengan tombol unduh APK dan petunjuk pasang.',
      'Versi web bisa dibuka lewat browser tanpa mengunduh apa pun.'
    ]
  },
  {
    v: '05',
    tgl: '14 Desember 2026',
    catatan: [
      'Absensi cepat: tombol Semua hadir dan Kosongkan.',
      'Doa-doa harian (Arab, Latin, terjemah).',
      'Jadwal sholat Ponorogo (tanpa internet) dan pengingat malam Jumat.',
      'Kas dipisah: Kas Jamaah dan Dana Sosial, dengan kategori dan infaq kotak.',
      'Santunan untuk anggota yang sakit atau berduka.',
      'Laporan bulanan dan akhir tahun, siap dibagikan ke WhatsApp.',
      'Tombol cepat di Beranda: Yasin, Tahlil, Al-Fatihah, Al-Ikhlas, Al-Falaq, An-Nas, Ayat Kursi.',
      'Arisan: sisa pertemuan dan perkiraan tanggal putaran selesai.'
    ]
  },
  {
    v: '04',
    tgl: '14 Desember 2026',
    catatan: [
      'Suara: nama pemenang arisan diucapkan otomatis (bisa dimatikan).',
      'Rekap kehadiran: tabel dan persentase hadir tiap anggota, bisa dibagikan ke WhatsApp.',
      'Dalil dan landasan Yasin, tahlil, dan arisan menurut pandangan NU.'
    ]
  },
  {
    v: '03',
    tgl: '13 Desember 2026',
    catatan: [
      'Sinkron data: satu pengurus memegang data yang benar, anggota lain mengikuti.',
      'Pengurus menerbitkan data lewat GitHub atau membagikan file lewat WhatsApp.',
      'Anggota menekan Perbarui data (atau otomatis saat aplikasi dibuka).',
      'Dua peran: Pengurus (bisa mengubah) dan Anggota (hanya melihat).'
    ]
  },
  {
    v: '02',
    tgl: '13 Desember 2026',
    catatan: [
      'Pengumuman berupa teks berjalan di atas semua halaman, bisa diedit.',
      'Daftar almarhum/almarhumah, tampil di bacaan Tahlil.',
      'Arisan: catat cicilan iuran, uang arisan diterima, status penyerahan.',
      'Bagikan hasil undian ke WhatsApp dengan satu tombol.',
      'Pengingat ulang tahun anggota dan peringatan wafat.',
      'Kolom keluarga; opsi satu keluarga satu giliran per putaran.',
      'Mode huruf besar untuk seluruh aplikasi.',
      'Gambar ikon dan banner baru.'
    ]
  },
  {
    v: '01',
    tgl: '13 Desember 2026',
    catatan: [
      'Versi pertama aplikasi.',
      'Visi, misi, pengurus, dan anggota bisa diedit (anggota bisa ditulis banyak sekaligus).',
      'Bacaan Yasin (Arab, Latin, terjemah) dan Tahlil dengan terjemah.',
      'Roulette undian arisan, catatan iuran, dan riwayat pemenang.',
      'Jadwal kumpulan + pengingat, absensi, kas, dan galeri foto.',
      'Link grup WhatsApp, kotak saran, cadangan data, dan PIN pengurus.'
    ]
  }
];
