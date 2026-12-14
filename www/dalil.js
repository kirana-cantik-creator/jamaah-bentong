// Dalil dan landasan kegiatan jamaah (pandangan kalangan NU / Ahlussunnah wal Jamaah).
// Ayat diambil dari DATA.ayat (Arab, Latin, terjemah Kemenag). Hadits ditulis terjemah ringkas + perawi.
// Silakan ubah/tambah di sini, lalu naikkan versi aplikasi.
window.DALIL = {
  pengantar:
    'Halaman ini merangkum dalil yang biasa dijadikan landasan oleh kalangan Nahdlatul Ulama (Ahlussunnah wal Jamaah) untuk kegiatan jamaah: membaca Yasin, tahlil, doa untuk almarhum, silaturahmi, dan arisan.\n\n' +
    'Hadits ditulis dalam terjemah ringkas beserta perawinya. Dalam sebagian masalah, ulama berbeda pendapat dan sebagian kalangan lain berpandangan berbeda. Mohon dicocokkan dengan kiai atau ustaz setempat sebelum disampaikan kepada jamaah.',
  bagian: [
    {
      judul: 'Membaca Surat Yasin',
      ket: 'Termasuk membacakannya untuk yang telah wafat',
      isi: [
        { h: '"Bacalah surat Yasin untuk orang-orang yang akan wafat di antara kalian."', s: 'HR Abu Dawud, Ibnu Majah, dan Ahmad, dari Ma\'qal bin Yasar.', cat: 'Derajat sanad hadits ini diperselisihkan ulama hadits. Kalangan NU memakainya, dan memahaminya juga berlaku bagi yang sudah wafat (penjelasan KH Munawwir Abdul Fattah di NU Online).' },
        { h: 'Surat Yasin disebut sebagai "pokok" atau "jantung" Al-Qur\'an, dan orang yang membacanya karena mengharap ridha Allah dan akhirat dijanjikan ampunan.', s: 'Dikutip NU Online dari riwayat Ma\'qal bin Yasar.', cat: 'Dipakai sebagai penyemangat amal (fadhail amal), bukan penentu hukum.' },
        { h: 'Imam Syafi\'i: disunnahkan membacakan sebagian ayat Al-Qur\'an untuk mayit, dan lebih baik bila khatam. Imam Nawawi dalam kitab Al-Majmu\': peziarah kubur dianjurkan membaca ayat Al-Qur\'an lalu berdoa untuk mayit.', s: 'Pendapat ulama Syafi\'iyah, dikutip NU Online.' }
      ]
    },
    {
      judul: 'Dzikir dan Tahlil Berjamaah',
      ket: 'La ilaha illallah dan majelis dzikir',
      isi: [
        { a: '33:41' },
        { a: '33:42' },
        { a: '47:19', cat: 'Perintah mengetahui dan mengucapkan tauhid disertai istighfar, termasuk untuk orang-orang mukmin.' },
        { a: '13:28' },
        { a: '18:28', cat: 'Dasar anjuran bersama orang-orang yang berdzikir.' },
        { h: '"Tidaklah suatu kaum duduk berdzikir kepada Allah, melainkan para malaikat mengelilingi mereka, rahmat menyelimuti mereka, ketenangan turun kepada mereka, dan Allah menyebut mereka di hadapan makhluk yang ada di sisi-Nya."', s: 'HR Muslim, dari Abu Hurairah dan Abu Sa\'id al-Khudri.' },
        { h: '"Dzikir yang paling utama adalah La ilaha illallah."', s: 'HR Tirmidzi dan Ibnu Majah, dari Jabir bin Abdillah.' }
      ]
    },
    {
      judul: 'Doa dan Pahala untuk Almarhum',
      ket: 'Sampainya doa, bacaan, dan sedekah kepada yang telah wafat',
      isi: [
        { a: '59:10', cat: 'Orang yang datang kemudian mendoakan ampunan bagi saudara-saudaranya yang lebih dulu beriman.' },
        { h: '"Apabila manusia meninggal, terputuslah amalnya kecuali tiga: sedekah jariyah, ilmu yang bermanfaat, atau anak saleh yang mendoakannya."', s: 'HR Muslim, dari Abu Hurairah.' },
        { h: 'Seorang laki-laki berkata kepada Nabi bahwa ibunya wafat mendadak, dan ia mengira ibunya akan bersedekah bila sempat bicara. Ia bertanya apakah ibunya mendapat pahala bila ia bersedekah untuknya. Nabi menjawab: "Ya."', s: 'HR Bukhari dan Muslim, dari Aisyah.', cat: 'Dipakai sebagai dasar sampainya pahala amal kebaikan yang dihadiahkan kepada orang yang telah wafat.' },
        { h: 'Imam Al-Qurthubi dan Ibnu Rusyd termasuk ulama yang berpendapat bahwa pahala bacaan Al-Qur\'an yang dihadiahkan kepada mayit dapat sampai kepadanya.', s: 'Dikutip NU Online.', cat: 'Sebagian ulama lain berpendapat berbeda dan berdalil dengan QS An-Najm ayat 39. Kalangan NU mengikuti pendapat yang menyatakan pahala dapat sampai.' }
      ]
    },
    {
      judul: 'Silaturahmi dan Berkumpul',
      ket: 'Dasar mempererat persaudaraan warga',
      isi: [
        { a: '49:10' },
        { h: '"Barangsiapa ingin diluaskan rezekinya dan dipanjangkan umurnya, hendaklah ia menyambung silaturahmi."', s: 'HR Bukhari dan Muslim, dari Anas bin Malik.' },
        { h: '"Orang mukmin bagi orang mukmin lainnya bagaikan bangunan yang sebagian menguatkan sebagian yang lain."', s: 'HR Bukhari dan Muslim, dari Abu Musa al-Asy\'ari.' },
        { h: 'NU mengingatkan agar jamuan dalam acara tahlilan tidak memberatkan tuan rumah. Cukup seadanya.', s: 'Lihat artikel NU Online tentang jamuan tahlil.' }
      ]
    },
    {
      judul: 'Arisan',
      ket: 'Tolong-menolong dan akad pinjam-meminjam',
      isi: [
        { a: '5:2', cat: 'Bagian akhir ayat: "dan tolong-menolonglah kamu dalam (mengerjakan) kebajikan dan takwa." Arisan adalah salah satu bentuk tolong-menolong antarwarga.' },
        { h: '"Allah senantiasa menolong hamba-Nya selama hamba itu menolong saudaranya."', s: 'HR Muslim, dari Abu Hurairah.' },
        { h: 'Arisan uang dipahami sebagai akad qardh (pinjam-meminjam) antarpeserta, jadi hukumnya boleh. Syaratnya: (1) tidak ada tambahan atau keuntungan yang disyaratkan, karena itu riba qardh; (2) setiap peserta menyetor dan menerima jumlah yang sama, sehingga tidak ada yang untung atau rugi dan tidak menjadi judi; (3) pengurus tidak mengambil bagian di luar kesepakatan yang jelas; (4) pencatatan dilakukan dengan rapi dan terbuka.', s: 'Penjelasan fiqih umum. NU Online mengingatkan bahwa tambahan uang dalam arisan termasuk riba qardli. Pencatatan utang-piutang dianjurkan dalam QS Al-Baqarah ayat 282.' },
        { a: '3:44' },
        { a: '37:141', cat: 'Ulama menjadikan kisah undian pada kedua ayat ini sebagai dasar bolehnya undian (qur\'ah) untuk menentukan urutan hak yang sama, selama tidak mengandung taruhan.' }
      ]
    }
  ],
  referensi: [
    { t: 'NU Online: Tentang Tahlilan dan Dalilnya', u: 'https://nu.or.id/syariah/tentang-tahlilan-dan-dalilnya-PieL8' },
    { t: 'NU Online: Membaca Surat Yasin', u: 'https://nu.or.id/syariah/membaca-surat-yasin-lLIaI' },
    { t: 'NU Online: Arisan Kurban, Hukum dan Hal-Hal yang Harus Diperhatikan', u: 'https://nu.or.id/nasional/arisan-kurban-hukum-dan-hal-hal-yang-harus-diperhatikan-CjeDL' },
    { t: 'NU Online: Jamuan Tahlil Cukup Air Putih dan Kue Seadanya', u: 'https://nu.or.id/nasional/jangan-memberatkan-ketua-pbnu-jamuan-tahlil-cukup-air-putih-dan-kue-seadanya-80aFL' }
  ]
};
