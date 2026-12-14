const fs = require('fs');
const os = require('os');
const path = require('path');
const bcrypt = require('bcryptjs');

const IS_VERCEL = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = IS_VERCEL ? os.tmpdir() : path.join(__dirname);
const DB_PATH = path.join(DATA_DIR, IS_VERCEL ? 'polnep_digilib_db.json' : 'db.json');
let memoryDb = null;

const CATEGORIES = [
  { id: 'tata-boga', name: 'Tata Boga', color: '#7367F0', bgClass: 'bg-purple' },
  { id: 'perkapalan', name: 'PERKAPALAN', color: '#F29E40', bgClass: 'bg-gold' },
  { id: 'teknik-mesin', name: 'Teknik Mesin', color: '#4BA3DE', bgClass: 'bg-blue' },
  { id: 'kepemimpinan', name: 'Kepemimpinan', color: '#55B6B6', bgClass: 'bg-tosca' },
  { id: 'perairan', name: 'Perairan', color: '#FF5630', bgClass: 'bg-red' },
  { id: 'astronomi', name: 'Astronomi', color: '#22C55E', bgClass: 'bg-green' }
];

function createSeedBooks() {
  return [
    {
      id: 'book-1',
      title: 'Taktis Menguasai Elektronika Digital 2',
      author: 'Rully Bramasti',
      publisher: 'Aksarra Sinergi Media PT',
      year: 2022,
      isbn: '978-602-53421-1-8',
      category: 'Teknik Mesin',
      popular: true,
      stockTotal: 3,
      stockAvailable: 3,
      cover: '/images/covers/elektronika-digital-2.svg',
      description: 'Panduan praktis dan sistematis mempelajari rangkaian logika sekuensial, flip-flop, register geser, pencacah digital, serta penerapannya pada sistem mikrokontroler modern di lingkungan politeknik.',
      pages: [
        'Bab 1: Pengantar Sistem Logika Sekuensial. Berbeda dengan rangkaian kombinasional yang keluarannya hanya bergantung pada masukan saat ini, rangkaian sekuensial memiliki memori internal berupa keadaan sebelumnya.',
        'Bab 2: Flip-Flop SR, JK, D, dan T. Flip-flop merupakan elemen penyimpan dasar 1-bit yang disinkronkan oleh sinyal detak (clock) pada sistem digital berkecepatan tinggi.',
        'Bab 3: Perancangan Pencacah (Counter) dan Register. Pencacah asinkron dan sinkron banyak diterapkan pada sistem otomasi industri, penghitung pulsa, serta pembagi frekuensi.',
        'Bab 4: Antarmuka Digital ke Mikrokontroler. Pembahasan mengenai konversi ADC/DAC serta teknik debouncing tombol mekanis pada perangkat laboratorium.'
      ]
    },
    {
      id: 'book-2',
      title: 'Electronics for Electricians',
      author: 'Stephen L. Herman',
      publisher: 'Cengage',
      year: 2021,
      isbn: '978-1-337-61202-9',
      category: 'Teknik Mesin',
      popular: true,
      stockTotal: 3,
      stockAvailable: 3,
      cover: '/images/covers/electronics-electricians.svg',
      description: 'Referensi lengkap elektronika industri untuk teknisi listrik dan mahasiswa vokasi: semikonduktor, penyearah daya, penguat operasional, thyristor, dan pengendali motor.',
      pages: [
        'Bab 1: Keselamatan Kerja Kelistrikan & Alat Ukur. Prosedur penguncian dan pelabelan (LOTO), penggunaan osiloskop digital, serta multimeter True-RMS di bengkel listrik.',
        'Bab 2: Dioda dan Rangkaian Penyearah Daya. Analisis penyearah setengah gelombang, gelombang penuh, serta penapis kapasitor untuk catu daya industri.',
        'Bab 3: Transistor Bipolar (BJT) dan MOSFET sebagai Saklar. Pengendalian beban arus besar menggunakan sinyal kontrol berdaya rendah.',
        'Bab 4: Pengendali Motor DC dan AC Menggunakan SCR & Triac. Pengaturan kecepatan putaran motor induksi pada lini produksi.'
      ]
    },
    {
      id: 'book-3',
      title: 'BUSINESS GESTURE: MEMENANGKAN NEGOSIASI BISNIS',
      author: 'HENRY HARTLEY',
      publisher: 'Ecosystem',
      year: 2023,
      isbn: '978-623-81145-4-2',
      category: 'Kepemimpinan',
      popular: true,
      stockTotal: 5,
      stockAvailable: 5,
      cover: '/images/covers/business-gesture.svg',
      description: 'Mengupas strategi komunikasi nonverbal, gestur kepemimpinan, bahasa tubuh profesional, dan taktik membangun kepercayaan dalam negosiasi bisnis dan organisasi.',
      pages: [
        'Bab 1: Kekuatan Kesan Pertama dalam Pertemuan Profesional. Lebih dari separuh pesan persuasi dalam diskusi bisnis tersampaikan melalui postur, kontak mata, dan intonasi.',
        'Bab 2: Membaca Sinyal Ketertarikan dan Keraguan Mitra. Mengenali mikriekspresi, posisi tangan terbuka, serta jeda komunikasi yang efektif.',
        'Bab 3: Gestur Pemimpin di Ruang Rapat. Teknik mendengarkan aktif, penguasaan panggung presentasi, dan membangun kesepakatan yang saling menguntungkan.',
        'Bab 4: Etika Komunikasi Lintas Budaya. Menyesuaikan gestur formal dalam kerjasama bisnis nasional maupun internasional.'
      ]
    },
    {
      id: 'book-4',
      title: 'Swadidik Elektronika',
      author: 'Malcolm Plant',
      publisher: 'Pakar Raya PT',
      year: 2020,
      isbn: '978-979-534-882-1',
      category: 'Teknik Mesin',
      popular: true,
      stockTotal: 3,
      stockAvailable: 3,
      cover: '/images/covers/swadidik-elektronika.svg',
      description: 'Buku belajar mandiri elektronika dasar hingga menengah dilengkapi latihan soal terstruktur, pembacaan skema rangkaian, dan eksperimen praktis.',
      pages: [
        'Bab 1: Muatan Listrik, Tegangan, Arus, dan Hukum Ohm. Memahami hubungan dasar V = I × R beserta perhitungan daya listrik pada resistor.',
        'Bab 2: Komponen Pasif — Resistor, Kapasitor, dan Induktor. Cara membaca kode warna resistor dan menentukan konstanta waktu RC.',
        'Bab 3: Penguat Operasional (Op-Amp). Konfigurasi pembalik, tak membalik, dan komparator tegangan sederhana.',
        'Bab 4: Perakitan Proyek Uji Coba. Langkah menyolder yang baik di papan PCB serta teknik melacak gangguan (troubleshooting).'
      ]
    },
    {
      id: 'book-5',
      title: 'Dasar Teknik Listrik',
      author: 'Hantje Ponto',
      publisher: 'Deepublish',
      year: 2021,
      isbn: '978-623-02-1940-5',
      category: 'PERKAPALAN',
      popular: true,
      stockTotal: 3,
      stockAvailable: 3,
      cover: '/images/covers/dasar-teknik-listrik.svg',
      description: 'Materi inti teknik elektro dan sistem kelistrikan kapal meliputi analisis rangkaian AC/DC, transformator, sistem tiga fasa, dan proteksi instalasi.',
      pages: [
        'Bab 1: Rangkaian Arus Searah dan Hukum Kirchhoff. Penyelesaian simpul (node) dan jala-jala (mesh) untuk jaringan hambatan majemuk.',
        'Bab 2: Arus Bolak-Balik (AC) dan Fasor. Konsep impedansi kompleks, daya nyata, daya reaktif, dan perbaikan faktor daya.',
        'Bab 3: Sistem Tiga Fasa Bintang dan Segitiga. Distribusi tenaga listrik pada bengkel mesin dan instalasi kelistrikan kapal.',
        'Bab 4: Transformator dan Sistem Proteksi MCB/MCCB. Pemilihan pengaman arus lebih dan pembumian peralatan.'
      ]
    },
    {
      id: 'book-6',
      title: 'Ilmu Elektronika dalam Dunia Industri',
      author: 'Eko Arianto; Taufiq Afandi; Wardoyo',
      publisher: 'Saka Mitra Kompetensi PT',
      year: 2022,
      isbn: '978-623-7592-18-9',
      category: 'Teknik Mesin',
      popular: true,
      stockTotal: 3,
      stockAvailable: 3,
      cover: '/images/covers/ilmu-elektronika-industri.svg',
      description: 'Penerapan sensor industri, PLC, aktuator pneumatik, dan elektronika daya pada sistem manufaktur otomatis dan lini produksi modern.',
      pages: [
        'Bab 1: Sensor dan Transduser Industri. Prinsip kerja sensor proximity induktif, kapasitif, optik, RTD, dan termokopel.',
        'Bab 2: Programmable Logic Controller (PLC). Pemrograman diagram tangga (ladder diagram) untuk pengendalian sekuensial mesin.',
        'Bab 3: Elektronika Daya dan Inverter Frekuensi (VFD). Efisiensi energi pada motor pompa dan konveyor industri.',
        'Bab 4: Pemeliharaan Sistem Otomasi. Diagnosis kesalahan input/output dan kalibrasi sensor berkala.'
      ]
    },
    {
      id: 'book-7',
      title: 'Seni Kuliner Nusantara & Tata Boga Modern',
      author: 'Chef Ratna Sari Dewi',
      publisher: 'Polnep Press',
      year: 2023,
      isbn: '978-623-91024-1-2',
      category: 'Tata Boga',
      popular: false,
      stockTotal: 4,
      stockAvailable: 4,
      cover: '/images/covers/tata-boga-nusantara.svg',
      description: 'Teknik pengolahan makanan higienis, manajemen dapur komersial, standar HACCP, serta inovasi penyajian kuliner khas Kalimantan Barat dan Nusantara.',
      pages: [
        'Bab 1: Sanitasi, Higiene, dan Keamanan Pangan. Penerapan standar HACCP di dapur laboratorium tata boga.',
        'Bab 2: Teknik Dasar Memasak (Moist & Dry Heat). Pengaturan suhu akurat untuk mempertahankan nutrisi dan tekstur bahan pangan.',
        'Bab 3: Manajemen Biaya dan Menu Restoran. Menghitung food cost, porsi standar, dan perencanaan stok bahan segar.',
        'Bab 4: Seni Plating Modern untuk Hidangan Tradisional. Mengangkat cita rasa lokal ke standar perhotelan.'
      ]
    },
    {
      id: 'book-8',
      title: 'Pastry, Bakery & Fermentasi Pangan',
      author: 'Budi Santoso, M.P.',
      publisher: 'Graha Ilmu',
      year: 2022,
      isbn: '978-602-262-911-3',
      category: 'Tata Boga',
      popular: false,
      stockTotal: 3,
      stockAvailable: 3,
      cover: '/images/covers/pastry-bakery.svg',
      description: 'Ilmu adonan roti, laminasi pastry, pengendalian ragi dan suhu pemanggangan untuk praktikum mahasiswa tata boga dan wirausaha boga.',
      pages: [
        'Bab 1: Karakteristik Tepung Terigu dan Pembentukan Gluten. Peran protein gandum dalam struktur remah roti.',
        'Bab 2: Teknik Fermentasi dan Proofing. Pengaruh kelembapan dan suhu ruang terhadap aktivitas ragi Saccharomyces cerevisiae.',
        'Bab 3: Pembuatan Croissant dan Danish Pastry. Teknik pelipatan lemak dingin untuk menghasilkan lapisan renyah.'
      ]
    },
    {
      id: 'book-9',
      title: 'Konstruksi & Stabilitas Kapal Niaga',
      author: 'Ir. Hendra Wijaya, M.T.',
      publisher: 'Maritim Nusantara',
      year: 2023,
      isbn: '978-623-6401-33-7',
      category: 'PERKAPALAN',
      popular: false,
      stockTotal: 4,
      stockAvailable: 4,
      cover: '/images/covers/konstruksi-kapal.svg',
      description: 'Membahas struktur lambung baja, titik metasentrum, kurva stabilitas statis, serta sistem perpipaan dan permesinan bantu di atas kapal.',
      pages: [
        'Bab 1: Geometri Lambung dan Garis Air Kapal. Membaca lines plan, koefisien blok, dan kapasitas muat kapal.',
        'Bab 2: Stabilitas Awal dan Tinggi Metasentrik (GM). Perhitungan pergeseran titik berat akibat muatan cair (free surface effect).',
        'Bab 3: Sistem Penggerak dan Poros Baling-Baling. Penyelarasan mesin induk dan efisiensi propulsi.'
      ]
    },
    {
      id: 'book-10',
      title: 'Termodinamika & Mesin Konversi Energi',
      author: 'Dr. Agus Setiawan',
      publisher: 'Andi Offset',
      year: 2022,
      isbn: '978-979-29-8421-0',
      category: 'Teknik Mesin',
      popular: false,
      stockTotal: 5,
      stockAvailable: 5,
      cover: '/images/covers/termodinamika-mesin.svg',
      description: 'Hukum I dan II Termodinamika, siklus Rankine, Brayton, Otto, dan Diesel beserta analisis efisiensi termal pada mesin industri.',
      pages: [
        'Bab 1: Konsep Sistem, Keadaan, dan Proses Termodinamika. Pemanfaatan tabel uap dan diagram T-s.',
        'Bab 2: Analisis Energi pada Turbin, Kompresor, dan Penukar Kalor. Persamaan kesetimbangan massa dan energi aliran tunak.',
        'Bab 3: Siklus Motor Bakar Torak. Perbandingan efisiensi siklus Otto dan siklus Diesel pada kendaraan dan generator.'
      ]
    },
    {
      id: 'book-11',
      title: 'Kepemimpinan Mahasiswa & Manajemen Organisasi',
      author: 'Dr. Maya Kusuma',
      publisher: 'Erlangga',
      year: 2023,
      isbn: '978-623-266-702-4',
      category: 'Kepemimpinan',
      popular: false,
      stockTotal: 4,
      stockAvailable: 4,
      cover: '/images/covers/kepemimpinan-organisasi.svg',
      description: 'Panduan membangun budaya kolaborasi tim, pengambilan keputusan strategis, manajemen konflik, dan etika kepemimpinan di era digital.',
      pages: [
        'Bab 1: Kepemimpinan Transformasional vs Transaksional. Menginspirasi visi bersama di lingkungan kampus dan dunia kerja.',
        'Bab 2: Pengambilan Keputusan Berbasis Data. Metode evaluasi risiko dan prioritas program kerja organisasi.',
        'Bab 3: Resolusi Konflik dan Coaching Tim. Teknik umpan balik konstruktif bagi anggota tim lintas generasi.'
      ]
    },
    {
      id: 'book-12',
      title: 'Teknologi Budidaya Perairan & Akuakultur',
      author: 'Prof. Dr. Ir. Ridwan Fauzi',
      publisher: 'IPB Press',
      year: 2023,
      isbn: '978-623-467-112-6',
      category: 'Perairan',
      popular: false,
      stockTotal: 4,
      stockAvailable: 4,
      cover: '/images/covers/budidaya-perairan.svg',
      description: 'Pengelolaan kualitas air tambak dan kolam, sistem bioflok, nutrisi pakan ikan, serta rekayasa sirkulasi air (RAS) berkelanjutan.',
      pages: [
        'Bab 1: Parameter Fisika dan Kimia Kualitas Air. Pengendalian oksigen terlarut (DO), pH, amonia, dan salinitas.',
        'Bab 2: Recirculating Aquaculture System (RAS). Desain biofilter mekanis dan biologis untuk budidaya intensif.',
        'Bab 3: Manajemen Kesehatan Ikan dan Biosekuriti. Pencegahan penyakit berbasis probiotik alami.'
      ]
    },
    {
      id: 'book-13',
      title: 'Pengantar Astronomi & Mekanika Benda Langit',
      author: 'Dr. Raka Aditya',
      publisher: 'ITB Press',
      year: 2022,
      isbn: '978-623-297-310-1',
      category: 'Astronomi',
      popular: false,
      stockTotal: 3,
      stockAvailable: 3,
      cover: '/images/covers/pengantar-astronomi.svg',
      description: 'Menjelajahi tata surya, hukum Kepler, spektroskopi bintang, navigasi astronomi maritim, dan teknologi teleskop optik maupun radio.',
      pages: [
        'Bab 1: Bola Langit dan Sistem Koordinat Astronomi. Penentuan azimut, ketinggian bintang, serta aplikasi dalam navigasi pelayaran.',
        'Bab 2: Hukum Gravitasi Newton dan Orbit Planet. Menghitung periode orbit satelit serta kecepatan lepas.',
        'Bab 3: Evolusi Bintang dan Galaksi. Klasifikasi spektrum OBAFGKM serta siklus hidup bintang bermassa besar.'
      ]
    }
  ];
}

function createSeedStudents() {
  const defaultPassHash = bcrypt.hashSync('mahasiswa123', 10);
  return [
    {
      id: 'std-1',
      nim: '3202216001',
      name: 'Andi Pratama',
      prodi: 'Teknik Informatika',
      email: 'andi.pratama@mhs.polnep.ac.id',
      phone: '081234567890',
      passwordHash: defaultPassHash,
      booksReadCount: 14,
      readMinutes: 195,
      createdAt: '2026-01-15T08:00:00.000Z'
    },
    {
      id: 'std-2',
      nim: '3202216014',
      name: 'Siti Nurhaliza',
      prodi: 'Teknik Elektro',
      email: 'siti.nurhaliza@mhs.polnep.ac.id',
      phone: '081298765432',
      passwordHash: defaultPassHash,
      booksReadCount: 11,
      readMinutes: 148,
      createdAt: '2026-01-20T09:30:00.000Z'
    },
    {
      id: 'std-3',
      nim: '3202214008',
      name: 'Muhammad Rizky',
      prodi: 'Teknik Mesin',
      email: 'm.rizky@mhs.polnep.ac.id',
      phone: '081345678901',
      passwordHash: defaultPassHash,
      booksReadCount: 9,
      readMinutes: 120,
      createdAt: '2026-02-01T10:15:00.000Z'
    },
    {
      id: 'std-4',
      nim: '3202312022',
      name: 'Dewi Lestari',
      prodi: 'Teknologi Pengolahan Hasil Perkebunan',
      email: 'dewi.lestari@mhs.polnep.ac.id',
      phone: '085211223344',
      passwordHash: defaultPassHash,
      booksReadCount: 8,
      readMinutes: 105,
      createdAt: '2026-02-11T11:00:00.000Z'
    },
    {
      id: 'std-5',
      nim: '3202318005',
      name: 'Fajar Ramadhan',
      prodi: 'Teknik Perkapalan',
      email: 'fajar.ramadhan@mhs.polnep.ac.id',
      phone: '085344556677',
      passwordHash: defaultPassHash,
      booksReadCount: 7,
      readMinutes: 92,
      createdAt: '2026-03-04T07:45:00.000Z'
    },
    {
      id: 'std-6',
      nim: '3202415019',
      name: 'Nadia Putri',
      prodi: 'Budidaya Perairan',
      email: 'nadia.putri@mhs.polnep.ac.id',
      phone: '082177889900',
      passwordHash: defaultPassHash,
      booksReadCount: 6,
      readMinutes: 74,
      createdAt: '2026-03-19T14:20:00.000Z'
    },
    {
      id: 'std-7',
      nim: '3202411003',
      name: 'Bagas Saputra',
      prodi: 'Administrasi Bisnis',
      email: 'bagas.saputra@mhs.polnep.ac.id',
      phone: '081900112233',
      passwordHash: defaultPassHash,
      booksReadCount: 5,
      readMinutes: 60,
      createdAt: '2026-04-02T13:10:00.000Z'
    }
  ];
}

function createInitialDb() {
  return {
    categories: CATEGORIES,
    books: createSeedBooks(),
    students: createSeedStudents(),
    loans: [],
    bookmarks: [],
    readingHistory: [],
    bookRequests: [],
    stats: {
      koleksi: 1110,
      kunjungan: 744,
      pembaca: 0,
      eksemplar: 3603
    }
  };
}

function ensureDb() {
  if (memoryDb) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_PATH)) {
      const initial = createInitialDb();
      memoryDb = initial;
      fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    }
  } catch {
    if (!memoryDb) {
      memoryDb = createInitialDb();
    }
  }
}

function readDb() {
  ensureDb();
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      memoryDb = parsed;
      return parsed;
    }
  } catch {}
  if (!memoryDb) {
    memoryDb = createInitialDb();
  }
  return memoryDb;
}

function writeDb(db) {
  memoryDb = db;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = DB_PATH + '.tmp';
    fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmpPath, DB_PATH);
  } catch {
    // Fallback safely to in-memory store on read-only serverless filesystems
  }
}

module.exports = {
  readDb,
  writeDb,
  CATEGORIES
};
