# Aplikasi Jamaah Yasin Tahlil & Arisan
Dusun Bentong, Desa Semanding, Kec. Kauman, Ponorogo · dibuat oleh Bapak Deni

## A. Membuat APK lewat GitHub (sekali saja)
1. Buka **github.com**, daftar/masuk, lalu **New repository** → nama: `jamaah-bentong` → **Create repository**.
2. Ekstrak file ZIP ini di komputer. Di halaman repository klik **uploading an existing file**, lalu seret (drag) **seluruh isi folder** `jamaah-bentong` ke halaman itu.
   Pastikan folder **`.github`**, **`www`**, **`assets`**, **`signing`**, dan file `package.json` ikut terunggah. Klik **Commit changes**.
   (Lebih mudah dari komputer/laptop. Dari HP, buka GitHub dengan mode "Situs desktop".)
3. Buka tab **Actions** → tunggu proses **Build APK** selesai (± 5–10 menit, tanda centang hijau).
4. Di halaman utama repository, klik **Releases** (kolom kanan) → unduh file **JamaahBentong-v05.apk**.
5. Pasang di HP Android (izinkan "pasang dari sumber tidak dikenal" bila diminta).

Jika proses Build gagal (tanda ✗ merah): buka prosesnya, salin pesan error di bagian yang merah, dan kirimkan untuk diperbaiki.

## B. Upgrade aplikasi (ganti versi)
1. Di GitHub buka file `www/version.js` → klik ikon pensil.
2. Ubah `APP_VERSION = '05'` menjadi `'06'` (harus angka), dan tambahkan catatan perubahan di paling atas `CHANGELOG`.
3. **Commit changes** → APK versi baru otomatis muncul di **Releases**.
4. Pasang APK baru **di atas** aplikasi lama — data anggota, kas, dll. tetap aman (tanda tangan aplikasi sama).

## C. Mengisi data
- Visi, misi, pengurus: tab **Beranda** → tombol ✏️ / ＋.
- Anggota: tab **Anggota** (nomor urut dipakai di roulette).
- Link grup WhatsApp: **Lainnya → Grup WhatsApp & Link**.
- Atur **PIN Pengurus** di **Lainnya → PIN Pengurus** agar hanya pengurus yang bisa mengubah data.
- Buat **Cadangan Data** secara berkala di **Lainnya → Cadangan Data**.

- Pengumuman (teks berjalan): **Lainnya → Pengumuman**, atau ketuk teks berjalan di atas aplikasi.
- Daftar almarhum untuk tahlil: **Lainnya → Daftar Almarhum**.
- Banyak anggota sekaligus: tab **Anggota → Tulis banyak nama sekaligus**.
- Cicilan iuran: tab **Arisan → Iuran**, tombol **Rp** di tiap nama.
- Huruf besar untuk seluruh aplikasi: **Lainnya → Tentang Aplikasi**.

## D. Catatan penting
- Murottal Yasin memerlukan internet; bacaan Yasin/Tahlil dan fitur lain jalan tanpa internet.
- Teks Yasin/terjemah dari paket terbuka (Kemenag RI). Bacaan Tahlil disusun dari bacaan umum — **mohon dikoreksi ustaz setempat** sebelum disebarkan. Mengubah isi bacaan: edit `tools/buat_data.py`, jalankan ulang (butuh Python), atau minta bantuan.
- Kotak saran terkirim lewat WhatsApp ke 0856-0498-7866.
- Folder `signing/` berisi kunci tanda tangan agar upgrade tidak perlu uninstall. Jangan dihapus.

## E. Struktur proyek
```
www/            isi aplikasi (tampilan, data bacaan)
  version.js    nomor versi & riwayat versi
  data.js       Yasin & Tahlil (dibuat otomatis)
tools/          pembuat data bacaan
assets/         ikon aplikasi
signing/        kunci tanda tangan APK
.github/workflows/build-apk.yml   resep build APK otomatis
```

## F. Menyamakan data semua anggota (Sinkron Data)
Satu HP (pengurus) memegang data yang benar. HP anggota hanya mengikuti.

**Persiapan pengurus (sekali saja)**
1. Pastikan repository GitHub berstatus **Public** (agar anggota bisa mengunduh APK dan membaca data).
2. Pasang APK di HP pengurus. Saat pertama dibuka pilih **Pengurus**, lalu atur PIN di *Lainnya → PIN Pengurus*.
3. Buka *Lainnya → Sinkron Data → Atur repository dan kunci*. Nama repository sudah terisi otomatis dari GitHub. Isi **kunci akses** (caranya ada di halaman itu, bagian "Cara membuat kunci akses").

**Setiap kali data berubah**
- Pengurus buka *Lainnya → Sinkron Data → Terbitkan lewat GitHub*. Selesai.
- Alternatif tanpa GitHub: *Bagikan file lewat WhatsApp*, lalu anggota menyimpan file itu dan membukanya lewat *Sinkron Data → Buka file data pengurus*.

**Anggota**
- Saat pertama dibuka pilih **Anggota**. Data langsung terisi.
- Setiap aplikasi dibuka, data diperiksa otomatis. Atau tekan **Perbarui** di Beranda.
- Mode Anggota hanya bisa melihat. Undian arisan diputar oleh pengurus, hasilnya muncul di Riwayat setelah data diperbarui.

**Privasi:** file data di GitHub bisa dibaca siapa saja yang tahu alamatnya. Secara bawaan nomor HP, alamat, dan tanggal lahir TIDAK ikut. Kunci akses hanya tersimpan di HP pengurus dan tidak ikut cadangan.

## G. Fitur versi 04
- **Suara pemenang arisan**: nama diucapkan otomatis saat roda berhenti, tombol 🔊 untuk mengulang. Bisa dimatikan di *Lainnya → Tentang Aplikasi*. Butuh mesin suara bahasa Indonesia di HP (biasanya sudah ada: Google Text-to-speech).
- **Rekap Kehadiran** (*Lainnya → Rekap Kehadiran*): tabel dan persentase hadir. Hanya pertemuan yang daftar hadirnya sudah diisi yang dihitung.
- **Dalil dan Landasan** (*Lainnya → Dalil dan Landasan*): isinya ada di `www/dalil.js` dan bisa diubah. Mohon dicek oleh kiai/ustaz setempat.

## H. Fitur versi 05
- **Absensi cepat**: di detail jadwal ada tombol *Semua hadir* dan *Kosongkan*.
- **Doa harian**: tab Baca → Doa-doa Harian (isi di `www/doa.js`, mohon dikoreksi ustaz).
- **Jadwal sholat** Ponorogo (*Lainnya → Jadwal Sholat*): dihitung di HP tanpa internet, metode Kemenag. Ada pengingat malam Jumat tiap Kamis 17.30 (aktifkan di halaman itu).
- **Kas dan Dana Sosial**: dua kas terpisah dengan kategori (iuran, infaq kotak, santunan, dst).
- **Santunan**: mencatat bantuan untuk yang sakit/berduka, otomatis tercatat sebagai pengeluaran Dana Sosial.
- **Laporan**: pilih tahun dan bulan (atau setahun penuh), bagikan ke WhatsApp.
- **Tombol cepat** di Beranda untuk Yasin, Tahlil, Al-Fatihah, Al-Ikhlas, Al-Falaq, An-Nas, Ayat Kursi, dan Doa harian.
- **Arisan**: kartu sisa pertemuan dan perkiraan tanggal putaran selesai.

## I. Versi 07: Info Desa dan Kode QR

- **Info Desa Semanding** (Lainnya > Info Desa Semanding): catat kabar dari desa. Tandai *Penting* agar ikut tampil di teks berjalan. Setelah mengubah, ketuk *Terbitkan* di Sinkron Data supaya anggota ikut melihat.
- **Kode QR** (Lainnya > Bagikan Aplikasi): menampilkan kode QR alamat web. Kalau Bapak punya link pendek (s.id, bit.ly), ketuk *Ubah alamat* dan isi link itu.

## J. Versi 09

- **Web offline**: setelah web pernah dibuka sekali, tetap bisa dibuka tanpa internet. Bisa ditambahkan ke layar utama dengan ikon sendiri.
- **Giliran Tuan Rumah** (Lainnya): urutan rumah, rumah berikutnya, tombol peta, buat jadwal dari rumah itu.
- **Tugas pertemuan dan Catatan pertemuan**: di halaman detail jadwal. Tombol Saran bergilir memilih anggota yang paling lama tidak bertugas.
- **Ekspor Data** (Lainnya): file CSV untuk Excel atau Google Sheets.
- **Pengingat iuran massal**: di Arisan > Iuran, satu pesan WhatsApp untuk semua yang belum bayar.
- **Peringkat Kehadiran** (Lainnya).
- Semua data baru (tuan rumah, tugas, catatan) ikut tersinkron ke anggota lewat Terbitkan.
