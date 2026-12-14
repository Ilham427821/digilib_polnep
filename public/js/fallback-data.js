(() => {
  const STORAGE_KEY = 'polnep_digilib_local_db_v1';

  const DEFAULT_CATEGORIES = [
    { id: 'tata-boga', name: 'Tata Boga', color: '#7367F0', bgClass: 'bg-purple' },
    { id: 'perkapalan', name: 'PERKAPALAN', color: '#F29E40', bgClass: 'bg-gold' },
    { id: 'teknik-mesin', name: 'Teknik Mesin', color: '#4BA3DE', bgClass: 'bg-blue' },
    { id: 'kepemimpinan', name: 'Kepemimpinan', color: '#55B6B6', bgClass: 'bg-tosca' },
    { id: 'perairan', name: 'Perairan', color: '#FF5630', bgClass: 'bg-red' },
    { id: 'astronomi', name: 'Astronomi', color: '#22C55E', bgClass: 'bg-green' }
  ];

  const DEFAULT_BOOKS = [
    {
      id: 1,
      slug: 'book-1',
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
      id: 2,
      slug: 'book-2',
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
      id: 3,
      slug: 'book-3',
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
      id: 4,
      slug: 'book-4',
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
      id: 5,
      slug: 'book-5',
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
      id: 6,
      slug: 'book-6',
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
      id: 7,
      slug: 'book-7',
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
        'Bab 3: Manajemen Biaya dan Menu Restoran. Menghitung food cost, porsi standar, dan perencanaan stok bahan segar.'
      ]
    },
    {
      id: 8,
      slug: 'book-8',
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
        'Bab 2: Teknik Fermentasi dan Proofing. Pengaruh kelembapan dan suhu ruang terhadap aktivitas ragi.',
        'Bab 3: Pembuatan Croissant dan Danish Pastry. Teknik pelipatan lemak dingin untuk menghasilkan lapisan renyah.'
      ]
    },
    {
      id: 9,
      slug: 'book-9',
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
        'Bab 2: Stabilitas Awal dan Tinggi Metasentrik (GM). Perhitungan pergeseran titik berat akibat muatan cair.',
        'Bab 3: Sistem Penggerak dan Poros Baling-Baling. Penyelarasan mesin induk dan efisiensi propulsi.'
      ]
    },
    {
      id: 10,
      slug: 'book-10',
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
        'Bab 2: Analisis Energi pada Turbin, Kompresor, dan Penukar Kalor.',
        'Bab 3: Siklus Motor Bakar Torak. Perbandingan efisiensi siklus Otto dan siklus Diesel.'
      ]
    },
    {
      id: 11,
      slug: 'book-11',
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
        'Bab 1: Kepemimpinan Transformasional vs Transaksional.',
        'Bab 2: Pengambilan Keputusan Berbasis Data.',
        'Bab 3: Resolusi Konflik dan Coaching Tim.'
      ]
    },
    {
      id: 12,
      slug: 'book-12',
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
        'Bab 1: Parameter Fisika dan Kimia Kualitas Air.',
        'Bab 2: Recirculating Aquaculture System (RAS).',
        'Bab 3: Manajemen Kesehatan Ikan dan Biosekuriti.'
      ]
    },
    {
      id: 13,
      slug: 'book-13',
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
        'Bab 1: Bola Langit dan Sistem Koordinat Astronomi.',
        'Bab 2: Hukum Gravitasi Newton dan Orbit Planet.',
        'Bab 3: Evolusi Bintang dan Galaksi.'
      ]
    }
  ];

  const DEFAULT_STUDENTS = [
    { id: 'std-1', nim: '3202216001', name: 'Andi Pratama', gender: 'Laki-laki', prodi: 'Teknik Informatika', email: 'andi.pratama@mhs.polnep.ac.id', phone: '081234567890', password: 'mahasiswa123', booksReadCount: 14, readMinutes: 195 },
    { id: 'std-2', nim: '3202216014', name: 'Siti Nurhaliza', gender: 'Perempuan', prodi: 'Teknik Elektro', email: 'siti.nurhaliza@mhs.polnep.ac.id', phone: '081298765432', password: 'mahasiswa123', booksReadCount: 11, readMinutes: 148 },
    { id: 'std-3', nim: '3202214008', name: 'Muhammad Rizky', gender: 'Laki-laki', prodi: 'Teknik Mesin', email: 'm.rizky@mhs.polnep.ac.id', phone: '081345678901', password: 'mahasiswa123', booksReadCount: 9, readMinutes: 120 },
    { id: 'std-4', nim: '3202312022', name: 'Dewi Lestari', gender: 'Perempuan', prodi: 'Teknologi Pengolahan Hasil Perkebunan', email: 'dewi.lestari@mhs.polnep.ac.id', phone: '085211223344', password: 'mahasiswa123', booksReadCount: 8, readMinutes: 105 },
    { id: 'std-5', nim: '3202318005', name: 'Fajar Ramadhan', gender: 'Laki-laki', prodi: 'Teknik Perkapalan', email: 'fajar.ramadhan@mhs.polnep.ac.id', phone: '085344556677', password: 'mahasiswa123', booksReadCount: 7, readMinutes: 92 },
    { id: 'std-6', nim: '3202415019', name: 'Nadia Putri', gender: 'Perempuan', prodi: 'Budidaya Perairan', email: 'nadia.putri@mhs.polnep.ac.id', phone: '082177889900', password: 'mahasiswa123', booksReadCount: 6, readMinutes: 74 },
    { id: 'std-7', nim: '3202411003', name: 'Bagas Saputra', gender: 'Laki-laki', prodi: 'Administrasi Bisnis', email: 'bagas.saputra@mhs.polnep.ac.id', phone: '081900112233', password: 'mahasiswa123', booksReadCount: 5, readMinutes: 60 }
  ];

  function createInitialDb() {
    return {
      categories: DEFAULT_CATEGORIES,
      books: DEFAULT_BOOKS.map((b) => ({ ...b })),
      students: DEFAULT_STUDENTS.map((s) => ({ ...s })),
      loans: [],
      bookmarks: [],
      readingHistory: [],
      bookRequests: [],
      currentStudentId: null,
      stats: { koleksi: 1110, kunjungan: 744, pembaca: 0, eksemplar: 3603 }
    };
  }

  function loadDb() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.books) && parsed.books.length > 0) return parsed;
      }
    } catch {}
    const fresh = createInitialDb();
    saveDb(fresh);
    return fresh;
  }

  function saveDb(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {}
  }

  function fmtDur(mins = 0) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h > 0 && m > 0) return `${h} Jam ${m} Menit`;
    if (h > 0) return `${h} Jam`;
    return `${m} Menit`;
  }

  function buildLeaderboard(db) {
    return [...db.students]
      .sort((a, b) => (b.booksReadCount || 0) - (a.booksReadCount || 0))
      .slice(0, 10)
      .map((s, idx) => ({
        rank: idx + 1,
        id: s.id,
        name: s.name,
        nim: s.nim,
        prodi: s.prodi,
        booksReadCount: s.booksReadCount || 0,
        durasi: fmtDur(s.readMinutes || 0)
      }));
  }

  function buildShelf(db, studentId) {
    if (!studentId) return { loans: [], bookmarks: [], readingHistory: [] };
    const loans = db.loans
      .filter((l) => l.studentId === studentId && l.status === 'borrowed')
      .map((l) => ({ ...l, book: db.books.find((b) => String(b.id) === String(l.bookId)) }))
      .filter((l) => l.book);
    const bookmarks = db.bookmarks.filter((bm) => bm.studentId === studentId).map((bm) => bm.bookId);
    const readingHistory = db.readingHistory
      .filter((h) => h.studentId === studentId)
      .sort((a, b) => new Date(b.lastReadAt) - new Date(a.lastReadAt))
      .map((h) => ({ ...h, book: db.books.find((b) => String(b.id) === String(h.bookId)) }))
      .filter((h) => h.book);
    return { loans, bookmarks, readingHistory };
  }

  function sanitizeStudent(s) {
    if (!s) return null;
    const { password, ...safe } = s;
    return safe;
  }

  window.digilibLocalApi = async function digilibLocalApi(url, options = {}) {
    const db = loadDb();
    const u = new URL(url, window.location.origin);
    const action = u.searchParams.get('action') || '';
    const body = options.body ? JSON.parse(options.body) : {};
    const student = db.currentStudentId
      ? db.students.find((s) => s.id === db.currentStudentId) || null
      : null;

    if (action === 'home') {
      if (u.searchParams.get('visit') === '1') {
        db.stats.kunjungan += 1;
        saveDb(db);
      }
      return {
        categories: db.categories,
        popularBooks: db.books.filter((b) => b.popular),
        books: db.books,
        stats: db.stats,
        leaderboard: buildLeaderboard(db),
        student: sanitizeStudent(student),
        admin: null,
        shelf: buildShelf(db, student ? student.id : null)
      };
    }

    if (action === 'books') {
      const q = (u.searchParams.get('q') || '').trim().toLowerCase();
      const field = u.searchParams.get('field') || 'umum';
      const category = (u.searchParams.get('category') || '').trim().toLowerCase();
      let list = db.books;
      if (category && category !== 'all') {
        list = list.filter((b) => b.category.toLowerCase() === category);
      }
      if (q) {
        list = list.filter((b) => {
          const hay = field === 'kalimat'
            ? [b.title, b.description, ...(b.pages || [])].join(' ').toLowerCase()
            : [b.title, b.author, b.publisher, b.category, b.isbn, b.description].join(' ').toLowerCase();
          return hay.includes(q);
        });
      }
      return { books: list, total: list.length };
    }

    if (action === 'book_detail') {
      const id = u.searchParams.get('id');
      const book = db.books.find((b) => String(b.id) === String(id) || b.slug === id);
      if (!book) throw new Error('Buku tidak ditemukan.');
      const sid = student ? student.id : null;
      const isBorrowed = sid ? db.loans.some((l) => l.studentId === sid && String(l.bookId) === String(book.id) && l.status === 'borrowed') : false;
      const isBookmarked = sid ? db.bookmarks.some((bm) => bm.studentId === sid && String(bm.bookId) === String(book.id)) : false;
      const hist = sid ? db.readingHistory.find((h) => h.studentId === sid && String(h.bookId) === String(book.id)) : null;
      return { book, isBorrowed, isBookmarked, lastPage: hist ? hist.lastPage || 0 : 0 };
    }

    if (action === 'auth_login') {
      const ident = String(body.identifier || '').trim().toLowerCase();
      const pass = String(body.password || '');
      const found = db.students.find((s) => s.nim.toLowerCase() === ident || s.email.toLowerCase() === ident);
      if (!found || found.password !== pass) {
        throw new Error('NIM/Email atau kata sandi tidak sesuai. (Demo: 3202216001 / mahasiswa123)');
      }
      db.currentStudentId = found.id;
      saveDb(db);
      return {
        message: `Selamat datang kembali, ${found.name}!`,
        student: sanitizeStudent(found),
        shelf: buildShelf(db, found.id)
      };
    }

    if (action === 'auth_register') {
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const pass = String(body.password || '');
      if (!name || !email || pass.length < 6) {
        throw new Error('Mohon lengkapi Nama, Email, dan Kata Sandi (min. 6 karakter).');
      }
      if (db.students.some((s) => s.email.toLowerCase() === email)) {
        throw new Error('Email sudah terdaftar. Silakan login.');
      }
      const nim = String(body.nim || '').trim() || 'MHS' + Date.now().toString().slice(-7);
      const newStudent = {
        id: 'std-' + Date.now(),
        nim,
        name,
        gender: String(body.gender || ''),
        prodi: String(body.prodi || 'Politeknik Negeri Pontianak'),
        email,
        phone: String(body.phone || ''),
        ktmFile: String(body.ktmFile || ''),
        password: pass,
        booksReadCount: 0,
        readMinutes: 0
      };
      db.students.push(newStudent);
      db.currentStudentId = newStudent.id;
      saveDb(db);
      return {
        message: 'Registrasi mahasiswa Polnep berhasil!',
        student: sanitizeStudent(newStudent),
        shelf: { loans: [], bookmarks: [], readingHistory: [] }
      };
    }

    if (action === 'auth_logout') {
      db.currentStudentId = null;
      saveDb(db);
      return { message: 'Berhasil keluar dari akun.' };
    }

    if (action === 'book_borrow') {
      if (!student) throw new Error('Silakan login terlebih dahulu.');
      const book = db.books.find((b) => String(b.id) === String(body.bookId));
      if (!book) throw new Error('Buku tidak ditemukan.');
      if (book.stockAvailable <= 0) throw new Error('Stok buku sedang habis.');
      if (!db.loans.some((l) => l.studentId === student.id && String(l.bookId) === String(book.id) && l.status === 'borrowed')) {
        book.stockAvailable -= 1;
        db.loans.push({
          id: 'loan-' + Date.now(),
          studentId: student.id,
          bookId: book.id,
          borrowedAt: new Date().toISOString(),
          dueAt: new Date(Date.now() + 7 * 86400000).toISOString(),
          status: 'borrowed'
        });
        saveDb(db);
      }
      return { message: `Berhasil meminjam "${book.title}".`, book, shelf: buildShelf(db, student.id), stats: db.stats };
    }

    if (action === 'book_return') {
      if (!student) throw new Error('Silakan login terlebih dahulu.');
      const book = db.books.find((b) => String(b.id) === String(body.bookId));
      const loan = db.loans.find((l) => l.studentId === student.id && String(l.bookId) === String(body.bookId) && l.status === 'borrowed');
      if (loan) {
        loan.status = 'returned';
        if (book) book.stockAvailable = Math.min(book.stockTotal, book.stockAvailable + 1);
        saveDb(db);
      }
      return { message: book ? `Buku "${book.title}" telah dikembalikan.` : 'Buku dikembalikan.', book, shelf: buildShelf(db, student.id) };
    }

    if (action === 'book_bookmark') {
      if (!student) throw new Error('Silakan login terlebih dahulu.');
      const idx = db.bookmarks.findIndex((bm) => bm.studentId === student.id && String(bm.bookId) === String(body.bookId));
      let added = false;
      if (idx >= 0) db.bookmarks.splice(idx, 1);
      else {
        db.bookmarks.push({ studentId: student.id, bookId: body.bookId });
        added = true;
      }
      saveDb(db);
      return { message: added ? 'Ditambahkan ke favorit.' : 'Dihapus dari favorit.', shelf: buildShelf(db, student.id) };
    }

    if (action === 'book_read') {
      if (student) {
        let hist = db.readingHistory.find((h) => h.studentId === student.id && String(h.bookId) === String(body.bookId));
        if (!hist) {
          db.readingHistory.push({ studentId: student.id, bookId: body.bookId, lastPage: body.page || 0, lastReadAt: new Date().toISOString() });
          student.booksReadCount = (student.booksReadCount || 0) + 1;
          student.readMinutes = (student.readMinutes || 0) + 5;
          db.stats.pembaca += 1;
        } else {
          hist.lastPage = body.page || 0;
          hist.lastReadAt = new Date().toISOString();
          student.readMinutes = (student.readMinutes || 0) + 1;
        }
        saveDb(db);
      }
      return { stats: db.stats, leaderboard: buildLeaderboard(db), shelf: student ? buildShelf(db, student.id) : null };
    }

    if (action === 'book_request') {
      if (!student) throw new Error('Silakan login terlebih dahulu.');
      db.bookRequests.push({ id: 'req-' + Date.now(), studentId: student.id, ...body, createdAt: new Date().toISOString() });
      saveDb(db);
      return { message: 'Permintaan pengadaan buku berhasil dikirim ke pustakawan Polnep.' };
    }

    throw new Error('Aksi tidak dikenali.');
  };
})();
