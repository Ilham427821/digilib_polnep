<?php
declare(strict_types=1);

/**
 * Konfigurasi & koneksi database MySQL (XAMPP) untuk Polnep Digital Library.
 * Otomatis membuat database, tabel, dan data awal jika belum tersedia.
 */

const DB_HOST = '127.0.0.1';
const DB_PORT = '3306';
const DB_NAME = 'digilib_polnep';
const DB_USER = 'root';
const DB_PASS = '';

function getDbConfig(): array {
    return [
        'host' => getenv('DB_HOST') ?: DB_HOST,
        'port' => getenv('DB_PORT') ?: DB_PORT,
        'name' => getenv('DB_NAME') ?: DB_NAME,
        'user' => getenv('DB_USER') ?: DB_USER,
        'pass' => getenv('DB_PASS') !== false ? (string) getenv('DB_PASS') : DB_PASS,
    ];
}

function getDb(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $cfg = getDbConfig();
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    try {
        $dsnNoDb = sprintf('mysql:host=%s;port=%s;charset=utf8mb4', $cfg['host'], $cfg['port']);
        $bootstrapPdo = new PDO($dsnNoDb, $cfg['user'], $cfg['pass'], $options);
        $dbNameEscaped = str_replace('`', '``', $cfg['name']);
        $bootstrapPdo->exec("CREATE DATABASE IF NOT EXISTS `{$dbNameEscaped}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");

        $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', $cfg['host'], $cfg['port'], $cfg['name']);
        $pdo = new PDO($dsn, $cfg['user'], $cfg['pass'], $options);
        ensureSchemaAndSeed($pdo);
        return $pdo;
    } catch (PDOException $e) {
        throw new RuntimeException(
            'Koneksi MySQL gagal. Pastikan service MySQL di XAMPP Control Panel sedang berjalan. Detail: ' . $e->getMessage(),
            0,
            $e
        );
    }
}

function ensureSchemaAndSeed(PDO $pdo): void {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `admins` (
          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
          `username` VARCHAR(60) NOT NULL,
          `name` VARCHAR(120) NOT NULL,
          `email` VARCHAR(150) NOT NULL,
          `password_hash` VARCHAR(255) NOT NULL,
          `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (`id`),
          UNIQUE KEY `uq_admins_username` (`username`),
          UNIQUE KEY `uq_admins_email` (`email`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `students` (
          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
          `nim` VARCHAR(30) NOT NULL,
          `name` VARCHAR(120) NOT NULL,
          `gender` VARCHAR(20) NOT NULL DEFAULT '',
          `prodi` VARCHAR(150) NOT NULL,
          `email` VARCHAR(150) NOT NULL,
          `phone` VARCHAR(30) NOT NULL DEFAULT '',
          `ktm_file` VARCHAR(255) NOT NULL DEFAULT '',
          `password_hash` VARCHAR(255) NOT NULL,
          `books_read_count` INT UNSIGNED NOT NULL DEFAULT 0,
          `read_minutes` INT UNSIGNED NOT NULL DEFAULT 0,
          `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (`id`),
          UNIQUE KEY `uq_students_nim` (`nim`),
          UNIQUE KEY `uq_students_email` (`email`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    // Auto-upgrade existing students table with gender & ktm_file columns
    $studentCols = $pdo->query('SHOW COLUMNS FROM `students`')->fetchAll(PDO::FETCH_COLUMN);
    if (!in_array('gender', $studentCols, true)) {
        $pdo->exec("ALTER TABLE `students` ADD COLUMN `gender` VARCHAR(20) NOT NULL DEFAULT '' AFTER `name`");
    }
    if (!in_array('ktm_file', $studentCols, true)) {
        $pdo->exec("ALTER TABLE `students` ADD COLUMN `ktm_file` VARCHAR(255) NOT NULL DEFAULT '' AFTER `phone`");
    }

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `categories` (
          `id` VARCHAR(60) NOT NULL,
          `name` VARCHAR(80) NOT NULL,
          `color` VARCHAR(20) NOT NULL DEFAULT '#4BA3DE',
          `bg_class` VARCHAR(30) NOT NULL DEFAULT 'bg-blue',
          `sort_order` INT NOT NULL DEFAULT 0,
          PRIMARY KEY (`id`),
          UNIQUE KEY `uq_categories_name` (`name`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `books` (
          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
          `slug` VARCHAR(80) NOT NULL,
          `title` VARCHAR(255) NOT NULL,
          `author` VARCHAR(255) NOT NULL,
          `publisher` VARCHAR(180) NOT NULL DEFAULT '-',
          `year` SMALLINT UNSIGNED NOT NULL DEFAULT 2024,
          `isbn` VARCHAR(60) NOT NULL DEFAULT '-',
          `category` VARCHAR(80) NOT NULL,
          `popular` TINYINT(1) NOT NULL DEFAULT 0,
          `stock_total` INT UNSIGNED NOT NULL DEFAULT 3,
          `stock_available` INT UNSIGNED NOT NULL DEFAULT 3,
          `cover` VARCHAR(255) NOT NULL DEFAULT 'public/images/covers/elektronika-digital-2.svg',
          `description` TEXT NOT NULL,
          `pages_json` LONGTEXT NOT NULL,
          `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          PRIMARY KEY (`id`),
          UNIQUE KEY `uq_books_slug` (`slug`),
          KEY `idx_books_category` (`category`),
          KEY `idx_books_popular` (`popular`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `loans` (
          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
          `student_id` INT UNSIGNED NOT NULL,
          `book_id` INT UNSIGNED NOT NULL,
          `borrowed_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          `due_at` DATETIME NOT NULL,
          `returned_at` DATETIME NULL DEFAULT NULL,
          `status` ENUM('borrowed','returned') NOT NULL DEFAULT 'borrowed',
          PRIMARY KEY (`id`),
          KEY `idx_loans_student_status` (`student_id`, `status`),
          KEY `idx_loans_book_status` (`book_id`, `status`),
          CONSTRAINT `fk_loans_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
          CONSTRAINT `fk_loans_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `bookmarks` (
          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
          `student_id` INT UNSIGNED NOT NULL,
          `book_id` INT UNSIGNED NOT NULL,
          `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (`id`),
          UNIQUE KEY `uq_bookmarks_student_book` (`student_id`, `book_id`),
          CONSTRAINT `fk_bookmarks_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
          CONSTRAINT `fk_bookmarks_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `reading_history` (
          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
          `student_id` INT UNSIGNED NOT NULL,
          `book_id` INT UNSIGNED NOT NULL,
          `last_page` INT UNSIGNED NOT NULL DEFAULT 0,
          `last_read_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (`id`),
          UNIQUE KEY `uq_reading_student_book` (`student_id`, `book_id`),
          CONSTRAINT `fk_reading_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
          CONSTRAINT `fk_reading_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `book_requests` (
          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
          `student_id` INT UNSIGNED NOT NULL,
          `title` VARCHAR(255) NOT NULL,
          `author` VARCHAR(180) NOT NULL DEFAULT '-',
          `publisher` VARCHAR(180) NOT NULL DEFAULT '-',
          `note` TEXT NULL,
          `status` ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
          `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (`id`),
          KEY `idx_requests_student` (`student_id`),
          CONSTRAINT `fk_requests_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `library_stats` (
          `id` TINYINT UNSIGNED NOT NULL,
          `koleksi_base` INT UNSIGNED NOT NULL DEFAULT 1097,
          `kunjungan` INT UNSIGNED NOT NULL DEFAULT 744,
          `pembaca` INT UNSIGNED NOT NULL DEFAULT 0,
          `eksemplar_base` INT UNSIGNED NOT NULL DEFAULT 3555,
          PRIMARY KEY (`id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    // Seed stats
    $statsCount = (int) $pdo->query('SELECT COUNT(*) FROM library_stats')->fetchColumn();
    if ($statsCount === 0) {
        $pdo->exec("INSERT INTO library_stats (id, koleksi_base, kunjungan, pembaca, eksemplar_base) VALUES (1, 1097, 744, 0, 3555)");
    }

    // Seed default admin
    $adminCount = (int) $pdo->query('SELECT COUNT(*) FROM admins')->fetchColumn();
    if ($adminCount === 0) {
        $stmt = $pdo->prepare('INSERT INTO admins (username, name, email, password_hash) VALUES (?, ?, ?, ?)');
        $stmt->execute([
            'admin',
            'Administrator Pustaka Polnep',
            'admin@polnep.ac.id',
            password_hash('admin123', PASSWORD_BCRYPT),
        ]);
    }

    // Seed categories
    $catCount = (int) $pdo->query('SELECT COUNT(*) FROM categories')->fetchColumn();
    if ($catCount === 0) {
        $categories = [
            ['tata-boga', 'Tata Boga', '#7367F0', 'bg-purple', 1],
            ['perkapalan', 'PERKAPALAN', '#F29E40', 'bg-gold', 2],
            ['teknik-mesin', 'Teknik Mesin', '#4BA3DE', 'bg-blue', 3],
            ['kepemimpinan', 'Kepemimpinan', '#55B6B6', 'bg-tosca', 4],
            ['perairan', 'Perairan', '#FF5630', 'bg-red', 5],
            ['astronomi', 'Astronomi', '#22C55E', 'bg-green', 6],
        ];
        $stmt = $pdo->prepare('INSERT INTO categories (id, name, color, bg_class, sort_order) VALUES (?, ?, ?, ?, ?)');
        foreach ($categories as $cat) {
            $stmt->execute($cat);
        }
    }

    // Seed students
    $studentCount = (int) $pdo->query('SELECT COUNT(*) FROM students')->fetchColumn();
    if ($studentCount === 0) {
        $defaultHash = password_hash('mahasiswa123', PASSWORD_BCRYPT);
        $students = [
            ['3202216001', 'Andi Pratama', 'Teknik Informatika', 'andi.pratama@mhs.polnep.ac.id', '081234567890', 14, 195, '2026-01-15 08:00:00'],
            ['3202216014', 'Siti Nurhaliza', 'Teknik Elektro', 'siti.nurhaliza@mhs.polnep.ac.id', '081298765432', 11, 148, '2026-01-20 09:30:00'],
            ['3202214008', 'Muhammad Rizky', 'Teknik Mesin', 'm.rizky@mhs.polnep.ac.id', '081345678901', 9, 120, '2026-02-01 10:15:00'],
            ['3202312022', 'Dewi Lestari', 'Teknologi Pengolahan Hasil Perkebunan', 'dewi.lestari@mhs.polnep.ac.id', '085211223344', 8, 105, '2026-02-11 11:00:00'],
            ['3202318005', 'Fajar Ramadhan', 'Teknik Perkapalan', 'fajar.ramadhan@mhs.polnep.ac.id', '085344556677', 7, 92, '2026-03-04 07:45:00'],
            ['3202415019', 'Nadia Putri', 'Budidaya Perairan', 'nadia.putri@mhs.polnep.ac.id', '082177889900', 6, 74, '2026-03-19 14:20:00'],
            ['3202411003', 'Bagas Saputra', 'Administrasi Bisnis', 'bagas.saputra@mhs.polnep.ac.id', '081900112233', 5, 60, '2026-04-02 13:10:00'],
        ];
        $stmt = $pdo->prepare('INSERT INTO students (nim, name, prodi, email, phone, password_hash, books_read_count, read_minutes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
        foreach ($students as $s) {
            $stmt->execute([$s[0], $s[1], $s[2], $s[3], $s[4], $defaultHash, $s[5], $s[6], $s[7]]);
        }
    }

    // Seed books
    $bookCount = (int) $pdo->query('SELECT COUNT(*) FROM books')->fetchColumn();
    if ($bookCount === 0) {
        $books = getSeedBooksData();
        $stmt = $pdo->prepare('
            INSERT INTO books
            (slug, title, author, publisher, year, isbn, category, popular, stock_total, stock_available, cover, description, pages_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ');
        foreach ($books as $b) {
            $stmt->execute([
                $b['slug'],
                $b['title'],
                $b['author'],
                $b['publisher'],
                $b['year'],
                $b['isbn'],
                $b['category'],
                $b['popular'] ? 1 : 0,
                $b['stock_total'],
                $b['stock_available'],
                $b['cover'],
                $b['description'],
                json_encode($b['pages'], JSON_UNESCAPED_UNICODE),
            ]);
        }
    }
}

function getSeedBooksData(): array {
    return [
        [
            'slug' => 'book-1',
            'title' => 'Taktis Menguasai Elektronika Digital 2',
            'author' => 'Rully Bramasti',
            'publisher' => 'Aksarra Sinergi Media PT',
            'year' => 2022,
            'isbn' => '978-602-53421-1-8',
            'category' => 'Teknik Mesin',
            'popular' => true,
            'stock_total' => 3,
            'stock_available' => 3,
            'cover' => 'public/images/covers/elektronika-digital-2.svg',
            'description' => 'Panduan praktis dan sistematis mempelajari rangkaian logika sekuensial, flip-flop, register geser, pencacah digital, serta penerapannya pada sistem mikrokontroler modern di lingkungan politeknik.',
            'pages' => [
                'Bab 1: Pengantar Sistem Logika Sekuensial. Berbeda dengan rangkaian kombinasional yang keluarannya hanya bergantung pada masukan saat ini, rangkaian sekuensial memiliki memori internal berupa keadaan sebelumnya.',
                'Bab 2: Flip-Flop SR, JK, D, dan T. Flip-flop merupakan elemen penyimpan dasar 1-bit yang disinkronkan oleh sinyal detak (clock) pada sistem digital berkecepatan tinggi.',
                'Bab 3: Perancangan Pencacah (Counter) dan Register. Pencacah asinkron dan sinkron banyak diterapkan pada sistem otomasi industri, penghitung pulsa, serta pembagi frekuensi.',
                'Bab 4: Antarmuka Digital ke Mikrokontroler. Pembahasan mengenai konversi ADC/DAC serta teknik debouncing tombol mekanis pada perangkat laboratorium.',
            ],
        ],
        [
            'slug' => 'book-2',
            'title' => 'Electronics for Electricians',
            'author' => 'Stephen L. Herman',
            'publisher' => 'Cengage',
            'year' => 2021,
            'isbn' => '978-1-337-61202-9',
            'category' => 'Teknik Mesin',
            'popular' => true,
            'stock_total' => 3,
            'stock_available' => 3,
            'cover' => 'public/images/covers/electronics-electricians.svg',
            'description' => 'Referensi lengkap elektronika industri untuk teknisi listrik dan mahasiswa vokasi: semikonduktor, penyearah daya, penguat operasional, thyristor, dan pengendali motor.',
            'pages' => [
                'Bab 1: Keselamatan Kerja Kelistrikan & Alat Ukur. Prosedur penguncian dan pelabelan (LOTO), penggunaan osiloskop digital, serta multimeter True-RMS di bengkel listrik.',
                'Bab 2: Dioda dan Rangkaian Penyearah Daya. Analisis penyearah setengah gelombang, gelombang penuh, serta penapis kapasitor untuk catu daya industri.',
                'Bab 3: Transistor Bipolar (BJT) dan MOSFET sebagai Saklar. Pengendalian beban arus besar menggunakan sinyal kontrol berdaya rendah.',
                'Bab 4: Pengendali Motor DC dan AC Menggunakan SCR & Triac. Pengaturan kecepatan putaran motor induksi pada lini produksi.',
            ],
        ],
        [
            'slug' => 'book-3',
            'title' => 'BUSINESS GESTURE: MEMENANGKAN NEGOSIASI BISNIS',
            'author' => 'HENRY HARTLEY',
            'publisher' => 'Ecosystem',
            'year' => 2023,
            'isbn' => '978-623-81145-4-2',
            'category' => 'Kepemimpinan',
            'popular' => true,
            'stock_total' => 5,
            'stock_available' => 5,
            'cover' => 'public/images/covers/business-gesture.svg',
            'description' => 'Mengupas strategi komunikasi nonverbal, gestur kepemimpinan, bahasa tubuh profesional, dan taktik membangun kepercayaan dalam negosiasi bisnis dan organisasi.',
            'pages' => [
                'Bab 1: Kekuatan Kesan Pertama dalam Pertemuan Profesional. Lebih dari separuh pesan persuasi dalam diskusi bisnis tersampaikan melalui postur, kontak mata, dan intonasi.',
                'Bab 2: Membaca Sinyal Ketertarikan dan Keraguan Mitra. Mengenali mikriekspresi, posisi tangan terbuka, serta jeda komunikasi yang efektif.',
                'Bab 3: Gestur Pemimpin di Ruang Rapat. Teknik mendengarkan aktif, penguasaan panggung presentasi, dan membangun kesepakatan yang saling menguntungkan.',
                'Bab 4: Etika Komunikasi Lintas Budaya. Menyesuaikan gestur formal dalam kerjasama bisnis nasional maupun internasional.',
            ],
        ],
        [
            'slug' => 'book-4',
            'title' => 'Swadidik Elektronika',
            'author' => 'Malcolm Plant',
            'publisher' => 'Pakar Raya PT',
            'year' => 2020,
            'isbn' => '978-979-534-882-1',
            'category' => 'Teknik Mesin',
            'popular' => true,
            'stock_total' => 3,
            'stock_available' => 3,
            'cover' => 'public/images/covers/swadidik-elektronika.svg',
            'description' => 'Buku belajar mandiri elektronika dasar hingga menengah dilengkapi latihan soal terstruktur, pembacaan skema rangkaian, dan eksperimen praktis.',
            'pages' => [
                'Bab 1: Muatan Listrik, Tegangan, Arus, dan Hukum Ohm. Memahami hubungan dasar V = I × R beserta perhitungan daya listrik pada resistor.',
                'Bab 2: Komponen Pasif — Resistor, Kapasitor, dan Induktor. Cara membaca kode warna resistor dan menentukan konstanta waktu RC.',
                'Bab 3: Penguat Operasional (Op-Amp). Konfigurasi pembalik, tak membalik, dan komparator tegangan sederhana.',
                'Bab 4: Perakitan Proyek Uji Coba. Langkah menyolder yang baik di papan PCB serta teknik melacak gangguan (troubleshooting).',
            ],
        ],
        [
            'slug' => 'book-5',
            'title' => 'Dasar Teknik Listrik',
            'author' => 'Hantje Ponto',
            'publisher' => 'Deepublish',
            'year' => 2021,
            'isbn' => '978-623-02-1940-5',
            'category' => 'PERKAPALAN',
            'popular' => true,
            'stock_total' => 3,
            'stock_available' => 3,
            'cover' => 'public/images/covers/dasar-teknik-listrik.svg',
            'description' => 'Materi inti teknik elektro dan sistem kelistrikan kapal meliputi analisis rangkaian AC/DC, transformator, sistem tiga fasa, dan proteksi instalasi.',
            'pages' => [
                'Bab 1: Rangkaian Arus Searah dan Hukum Kirchhoff. Penyelesaian simpul (node) dan jala-jala (mesh) untuk jaringan hambatan majemuk.',
                'Bab 2: Arus Bolak-Balik (AC) dan Fasor. Konsep impedansi kompleks, daya nyata, daya reaktif, dan perbaikan faktor daya.',
                'Bab 3: Sistem Tiga Fasa Bintang dan Segitiga. Distribusi tenaga listrik pada bengkel mesin dan instalasi kelistrikan kapal.',
                'Bab 4: Transformator dan Sistem Proteksi MCB/MCCB. Pemilihan pengaman arus lebih dan pembumian peralatan.',
            ],
        ],
        [
            'slug' => 'book-6',
            'title' => 'Ilmu Elektronika dalam Dunia Industri',
            'author' => 'Eko Arianto; Taufiq Afandi; Wardoyo',
            'publisher' => 'Saka Mitra Kompetensi PT',
            'year' => 2022,
            'isbn' => '978-623-7592-18-9',
            'category' => 'Teknik Mesin',
            'popular' => true,
            'stock_total' => 3,
            'stock_available' => 3,
            'cover' => 'public/images/covers/ilmu-elektronika-industri.svg',
            'description' => 'Penerapan sensor industri, PLC, aktuator pneumatik, dan elektronika daya pada sistem manufaktur otomatis dan lini produksi modern.',
            'pages' => [
                'Bab 1: Sensor dan Transduser Industri. Prinsip kerja sensor proximity induktif, kapasitif, optik, RTD, dan termokopel.',
                'Bab 2: Programmable Logic Controller (PLC). Pemrograman diagram tangga (ladder diagram) untuk pengendalian sekuensial mesin.',
                'Bab 3: Elektronika Daya dan Inverter Frekuensi (VFD). Efisiensi energi pada motor pompa dan konveyor industri.',
                'Bab 4: Pemeliharaan Sistem Otomasi. Diagnosis kesalahan input/output dan kalibrasi sensor berkala.',
            ],
        ],
        [
            'slug' => 'book-7',
            'title' => 'Seni Kuliner Nusantara & Tata Boga Modern',
            'author' => 'Chef Ratna Sari Dewi',
            'publisher' => 'Polnep Press',
            'year' => 2023,
            'isbn' => '978-623-91024-1-2',
            'category' => 'Tata Boga',
            'popular' => false,
            'stock_total' => 4,
            'stock_available' => 4,
            'cover' => 'public/images/covers/tata-boga-nusantara.svg',
            'description' => 'Teknik pengolahan makanan higienis, manajemen dapur komersial, standar HACCP, serta inovasi penyajian kuliner khas Kalimantan Barat dan Nusantara.',
            'pages' => [
                'Bab 1: Sanitasi, Higiene, dan Keamanan Pangan. Penerapan standar HACCP di dapur laboratorium tata boga.',
                'Bab 2: Teknik Dasar Memasak (Moist & Dry Heat). Pengaturan suhu akurat untuk mempertahankan nutrisi dan tekstur bahan pangan.',
                'Bab 3: Manajemen Biaya dan Menu Restoran. Menghitung food cost, porsi standar, dan perencanaan stok bahan segar.',
                'Bab 4: Seni Plating Modern untuk Hidangan Tradisional. Mengangkat cita rasa lokal ke standar perhotelan.',
            ],
        ],
        [
            'slug' => 'book-8',
            'title' => 'Pastry, Bakery & Fermentasi Pangan',
            'author' => 'Budi Santoso, M.P.',
            'publisher' => 'Graha Ilmu',
            'year' => 2022,
            'isbn' => '978-602-262-911-3',
            'category' => 'Tata Boga',
            'popular' => false,
            'stock_total' => 3,
            'stock_available' => 3,
            'cover' => 'public/images/covers/pastry-bakery.svg',
            'description' => 'Ilmu adonan roti, laminasi pastry, pengendalian ragi dan suhu pemanggangan untuk praktikum mahasiswa tata boga dan wirausaha boga.',
            'pages' => [
                'Bab 1: Karakteristik Tepung Terigu dan Pembentukan Gluten. Peran protein gandum dalam struktur remah roti.',
                'Bab 2: Teknik Fermentasi dan Proofing. Pengaruh kelembapan dan suhu ruang terhadap aktivitas ragi Saccharomyces cerevisiae.',
                'Bab 3: Pembuatan Croissant dan Danish Pastry. Teknik pelipatan lemak dingin untuk menghasilkan lapisan renyah.',
            ],
        ],
        [
            'slug' => 'book-9',
            'title' => 'Konstruksi & Stabilitas Kapal Niaga',
            'author' => 'Ir. Hendra Wijaya, M.T.',
            'publisher' => 'Maritim Nusantara',
            'year' => 2023,
            'isbn' => '978-623-6401-33-7',
            'category' => 'PERKAPALAN',
            'popular' => false,
            'stock_total' => 4,
            'stock_available' => 4,
            'cover' => 'public/images/covers/konstruksi-kapal.svg',
            'description' => 'Membahas struktur lambung baja, titik metasentrum, kurva stabilitas statis, serta sistem perpipaan dan permesinan bantu di atas kapal.',
            'pages' => [
                'Bab 1: Geometri Lambung dan Garis Air Kapal. Membaca lines plan, koefisien blok, dan kapasitas muat kapal.',
                'Bab 2: Stabilitas Awal dan Tinggi Metasentrik (GM). Perhitungan pergeseran titik berat akibat muatan cair (free surface effect).',
                'Bab 3: Sistem Penggerak dan Poros Baling-Baling. Penyelarasan mesin induk dan efisiensi propulsi.',
            ],
        ],
        [
            'slug' => 'book-10',
            'title' => 'Termodinamika & Mesin Konversi Energi',
            'author' => 'Dr. Agus Setiawan',
            'publisher' => 'Andi Offset',
            'year' => 2022,
            'isbn' => '978-979-29-8421-0',
            'category' => 'Teknik Mesin',
            'popular' => false,
            'stock_total' => 5,
            'stock_available' => 5,
            'cover' => 'public/images/covers/termodinamika-mesin.svg',
            'description' => 'Hukum I dan II Termodinamika, siklus Rankine, Brayton, Otto, dan Diesel beserta analisis efisiensi termal pada mesin industri.',
            'pages' => [
                'Bab 1: Konsep Sistem, Keadaan, dan Proses Termodinamika. Pemanfaatan tabel uap dan diagram T-s.',
                'Bab 2: Analisis Energi pada Turbin, Kompresor, dan Penukar Kalor. Persamaan kesetimbangan massa dan energi aliran tunak.',
                'Bab 3: Siklus Motor Bakar Torak. Perbandingan efisiensi siklus Otto dan siklus Diesel pada kendaraan dan generator.',
            ],
        ],
        [
            'slug' => 'book-11',
            'title' => 'Kepemimpinan Mahasiswa & Manajemen Organisasi',
            'author' => 'Dr. Maya Kusuma',
            'publisher' => 'Erlangga',
            'year' => 2023,
            'isbn' => '978-623-266-702-4',
            'category' => 'Kepemimpinan',
            'popular' => false,
            'stock_total' => 4,
            'stock_available' => 4,
            'cover' => 'public/images/covers/kepemimpinan-organisasi.svg',
            'description' => 'Panduan membangun budaya kolaborasi tim, pengambilan keputusan strategis, manajemen konflik, dan etika kepemimpinan di era digital.',
            'pages' => [
                'Bab 1: Kepemimpinan Transformasional vs Transaksional. Menginspirasi visi bersama di lingkungan kampus dan dunia kerja.',
                'Bab 2: Pengambilan Keputusan Berbasis Data. Metode evaluasi risiko dan prioritas program kerja organisasi.',
                'Bab 3: Resolusi Konflik dan Coaching Tim. Teknik umpan balik konstruktif bagi anggota tim lintas generasi.',
            ],
        ],
        [
            'slug' => 'book-12',
            'title' => 'Teknologi Budidaya Perairan & Akuakultur',
            'author' => 'Prof. Dr. Ir. Ridwan Fauzi',
            'publisher' => 'IPB Press',
            'year' => 2023,
            'isbn' => '978-623-467-112-6',
            'category' => 'Perairan',
            'popular' => false,
            'stock_total' => 4,
            'stock_available' => 4,
            'cover' => 'public/images/covers/budidaya-perairan.svg',
            'description' => 'Pengelolaan kualitas air tambak dan kolam, sistem bioflok, nutrisi pakan ikan, serta rekayasa sirkulasi air (RAS) berkelanjutan.',
            'pages' => [
                'Bab 1: Parameter Fisika dan Kimia Kualitas Air. Pengendalian oksigen terlarut (DO), pH, amonia, dan salinitas.',
                'Bab 2: Recirculating Aquaculture System (RAS). Desain biofilter mekanis dan biologis untuk budidaya intensif.',
                'Bab 3: Manajemen Kesehatan Ikan dan Biosekuriti. Pencegahan penyakit berbasis probiotik alami.',
            ],
        ],
        [
            'slug' => 'book-13',
            'title' => 'Pengantar Astronomi & Mekanika Benda Langit',
            'author' => 'Dr. Raka Aditya',
            'publisher' => 'ITB Press',
            'year' => 2022,
            'isbn' => '978-623-297-310-1',
            'category' => 'Astronomi',
            'popular' => false,
            'stock_total' => 3,
            'stock_available' => 3,
            'cover' => 'public/images/covers/pengantar-astronomi.svg',
            'description' => 'Menjelajahi tata surya, hukum Kepler, spektroskopi bintang, navigasi astronomi maritim, dan teknologi teleskop optik maupun radio.',
            'pages' => [
                'Bab 1: Bola Langit dan Sistem Koordinat Astronomi. Penentuan azimut, ketinggian bintang, serta aplikasi dalam navigasi pelayaran.',
                'Bab 2: Hukum Gravitasi Newton dan Orbit Planet. Menghitung periode orbit satelit serta kecepatan lepas.',
                'Bab 3: Evolusi Bintang dan Galaksi. Klasifikasi spektrum OBAFGKM serta siklus hidup bintang bermassa besar.',
            ],
        ],
    ];
}
