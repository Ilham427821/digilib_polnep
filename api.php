<?php
declare(strict_types=1);
ini_set('display_errors', '0');

session_set_cookie_params([
    'lifetime' => 7 * 24 * 60 * 60,
    'path'     => '/',
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/config/db.php';

function jsonResponse(array $payload, int $status = 200): never {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function getJsonBody(): array {
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return $_POST;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : $_POST;
}

function normalizeCoverPath(string $cover): string {
    $cover = trim($cover);
    if ($cover === '') {
        return 'public/images/covers/elektronika-digital-2.svg';
    }
    if (str_starts_with($cover, '/images/')) {
        return 'public' . $cover;
    }
    return $cover;
}

function formatDuration(int $minutes): string {
    $hrs = intdiv($minutes, 60);
    $mins = $minutes % 60;
    if ($hrs > 0 && $mins > 0) {
        return "{$hrs} Jam {$mins} Menit";
    }
    if ($hrs > 0) {
        return "{$hrs} Jam";
    }
    return "{$mins} Menit";
}

function formatBookRow(array $row): array {
    $pages = json_decode((string) ($row['pages_json'] ?? '[]'), true);
    if (!is_array($pages)) {
        $pages = [];
    }
    return [
        'id'             => (int) $row['id'],
        'slug'           => (string) $row['slug'],
        'title'          => (string) $row['title'],
        'author'         => (string) $row['author'],
        'publisher'      => (string) $row['publisher'],
        'year'           => (int) $row['year'],
        'isbn'           => (string) $row['isbn'],
        'category'       => (string) $row['category'],
        'popular'        => (bool) $row['popular'],
        'stockTotal'     => (int) $row['stock_total'],
        'stockAvailable' => (int) $row['stock_available'],
        'cover'          => normalizeCoverPath((string) $row['cover']),
        'description'    => (string) $row['description'],
        'pages'          => array_values(array_map('strval', $pages)),
        'createdAt'      => (string) ($row['created_at'] ?? ''),
        'updatedAt'      => (string) ($row['updated_at'] ?? ''),
    ];
}

function formatStudentRow(?array $row): ?array {
    if (!$row) {
        return null;
    }
    return [
        'id'             => (int) $row['id'],
        'nim'            => (string) $row['nim'],
        'name'           => (string) $row['name'],
        'gender'         => (string) ($row['gender'] ?? ''),
        'prodi'          => (string) $row['prodi'],
        'email'          => (string) $row['email'],
        'phone'          => (string) $row['phone'],
        'ktmFile'        => (string) ($row['ktm_file'] ?? ''),
        'booksReadCount' => (int) $row['books_read_count'],
        'readMinutes'    => (int) $row['read_minutes'],
        'createdAt'      => (string) $row['created_at'],
    ];
}

function formatAdminRow(?array $row): ?array {
    if (!$row) {
        return null;
    }
    return [
        'id'       => (int) $row['id'],
        'username' => (string) $row['username'],
        'name'     => (string) $row['name'],
        'email'    => (string) $row['email'],
    ];
}

function getCurrentStudent(PDO $pdo): ?array {
    $sid = $_SESSION['student_id'] ?? null;
    if (!$sid) {
        return null;
    }
    $stmt = $pdo->prepare('SELECT * FROM students WHERE id = ?');
    $stmt->execute([(int) $sid]);
    $row = $stmt->fetch();
    if (!$row) {
        unset($_SESSION['student_id']);
        return null;
    }
    return $row;
}

function getCurrentAdmin(PDO $pdo): ?array {
    $aid = $_SESSION['admin_id'] ?? null;
    if (!$aid) {
        return null;
    }
    $stmt = $pdo->prepare('SELECT * FROM admins WHERE id = ?');
    $stmt->execute([(int) $aid]);
    $row = $stmt->fetch();
    if (!$row) {
        unset($_SESSION['admin_id']);
        return null;
    }
    return $row;
}

function requireStudent(PDO $pdo): array {
    $student = getCurrentStudent($pdo);
    if (!$student) {
        jsonResponse(['error' => 'Silakan login terlebih dahulu menggunakan akun mahasiswa Polnep.'], 401);
    }
    return $student;
}

function requireAdmin(PDO $pdo): array {
    $admin = getCurrentAdmin($pdo);
    if (!$admin) {
        jsonResponse(['error' => 'Akses ditolak. Silakan login sebagai Admin Perpustakaan.'], 401);
    }
    return $admin;
}

function buildLibraryStats(PDO $pdo): array {
    $stat = $pdo->query('SELECT * FROM library_stats WHERE id = 1')->fetch();
    $bookAgg = $pdo->query('SELECT COUNT(*) AS cnt, COALESCE(SUM(stock_total), 0) AS total_stock FROM books')->fetch();

    $koleksiBase = (int) ($stat['koleksi_base'] ?? 1097);
    $eksemplarBase = (int) ($stat['eksemplar_base'] ?? 3555);

    return [
        'koleksi'   => $koleksiBase + (int) ($bookAgg['cnt'] ?? 0),
        'kunjungan' => (int) ($stat['kunjungan'] ?? 744),
        'pembaca'   => (int) ($stat['pembaca'] ?? 0),
        'eksemplar' => $eksemplarBase + (int) ($bookAgg['total_stock'] ?? 0),
    ];
}

function buildLeaderboard(PDO $pdo): array {
    $rows = $pdo->query('SELECT * FROM students ORDER BY books_read_count DESC, read_minutes DESC, id ASC LIMIT 10')->fetchAll();
    $list = [];
    foreach ($rows as $idx => $s) {
        $list[] = [
            'rank'           => $idx + 1,
            'id'             => (int) $s['id'],
            'name'           => (string) $s['name'],
            'nim'            => (string) $s['nim'],
            'prodi'          => (string) $s['prodi'],
            'booksReadCount' => (int) $s['books_read_count'],
            'durasi'         => formatDuration((int) $s['read_minutes']),
        ];
    }
    return $list;
}

function buildStudentShelf(PDO $pdo, ?int $studentId): array {
    if (!$studentId) {
        return ['loans' => [], 'bookmarks' => [], 'readingHistory' => []];
    }

    $loanStmt = $pdo->prepare("
        SELECT l.*, b.slug, b.title, b.author, b.publisher, b.year, b.isbn, b.category,
               b.popular, b.stock_total, b.stock_available, b.cover, b.description, b.pages_json,
               b.created_at AS book_created_at, b.updated_at AS book_updated_at
        FROM loans l
        INNER JOIN books b ON b.id = l.book_id
        WHERE l.student_id = ? AND l.status = 'borrowed'
        ORDER BY l.borrowed_at DESC
    ");
    $loanStmt->execute([$studentId]);
    $loans = [];
    foreach ($loanStmt->fetchAll() as $r) {
        $bookData = formatBookRow([
            'id'              => $r['book_id'],
            'slug'            => $r['slug'],
            'title'           => $r['title'],
            'author'          => $r['author'],
            'publisher'       => $r['publisher'],
            'year'            => $r['year'],
            'isbn'            => $r['isbn'],
            'category'        => $r['category'],
            'popular'         => $r['popular'],
            'stock_total'     => $r['stock_total'],
            'stock_available' => $r['stock_available'],
            'cover'           => $r['cover'],
            'description'     => $r['description'],
            'pages_json'      => $r['pages_json'],
            'created_at'      => $r['book_created_at'],
            'updated_at'      => $r['book_updated_at'],
        ]);
        $loans[] = [
            'id'         => (int) $r['id'],
            'studentId'  => (int) $r['student_id'],
            'bookId'     => (int) $r['book_id'],
            'borrowedAt' => (string) $r['borrowed_at'],
            'dueAt'      => (string) $r['due_at'],
            'status'     => (string) $r['status'],
            'book'       => $bookData,
        ];
    }

    $bmStmt = $pdo->prepare('SELECT book_id FROM bookmarks WHERE student_id = ? ORDER BY created_at DESC');
    $bmStmt->execute([$studentId]);
    $bookmarks = array_map('intval', $bmStmt->fetchAll(PDO::FETCH_COLUMN));

    $histStmt = $pdo->prepare("
        SELECT h.*, b.slug, b.title, b.author, b.publisher, b.year, b.isbn, b.category,
               b.popular, b.stock_total, b.stock_available, b.cover, b.description, b.pages_json,
               b.created_at AS book_created_at, b.updated_at AS book_updated_at
        FROM reading_history h
        INNER JOIN books b ON b.id = h.book_id
        WHERE h.student_id = ?
        ORDER BY h.last_read_at DESC
    ");
    $histStmt->execute([$studentId]);
    $history = [];
    foreach ($histStmt->fetchAll() as $r) {
        $bookData = formatBookRow([
            'id'              => $r['book_id'],
            'slug'            => $r['slug'],
            'title'           => $r['title'],
            'author'          => $r['author'],
            'publisher'       => $r['publisher'],
            'year'            => $r['year'],
            'isbn'            => $r['isbn'],
            'category'        => $r['category'],
            'popular'         => $r['popular'],
            'stock_total'     => $r['stock_total'],
            'stock_available' => $r['stock_available'],
            'cover'           => $r['cover'],
            'description'     => $r['description'],
            'pages_json'      => $r['pages_json'],
            'created_at'      => $r['book_created_at'],
            'updated_at'      => $r['book_updated_at'],
        ]);
        $history[] = [
            'studentId'  => (int) $r['student_id'],
            'bookId'     => (int) $r['book_id'],
            'lastPage'   => (int) $r['last_page'],
            'lastReadAt' => (string) $r['last_read_at'],
            'book'       => $bookData,
        ];
    }

    return [
        'loans'          => $loans,
        'bookmarks'      => $bookmarks,
        'readingHistory' => $history,
    ];
}

function getAllCategories(PDO $pdo): array {
    $rows = $pdo->query('SELECT * FROM categories ORDER BY sort_order ASC, name ASC')->fetchAll();
    return array_map(static fn(array $c) => [
        'id'      => (string) $c['id'],
        'name'    => (string) $c['name'],
        'color'   => (string) $c['color'],
        'bgClass' => (string) $c['bg_class'],
    ], $rows);
}

function getAllBooks(PDO $pdo): array {
    $rows = $pdo->query('SELECT * FROM books ORDER BY id ASC')->fetchAll();
    return array_map('formatBookRow', $rows);
}

function findBookByIdentifier(PDO $pdo, string $identifier): ?array {
    if (ctype_digit($identifier)) {
        $stmt = $pdo->prepare('SELECT * FROM books WHERE id = ?');
        $stmt->execute([(int) $identifier]);
    } else {
        $stmt = $pdo->prepare('SELECT * FROM books WHERE slug = ?');
        $stmt->execute([$identifier]);
    }
    $row = $stmt->fetch();
    return $row ?: null;
}

// ==========================================
// Relevance-Ranked Search Helpers
// ==========================================
const SEARCH_STOPWORDS = [
    'dan', 'atau', 'yang', 'untuk', 'pada', 'dalam', 'dari',
    'ke', 'di', 'dengan', 'tentang', 'buku', 'ebook', 'e-book',
];

function normalizeSearchText(string $str): string {
    $lower = mb_strtolower($str, 'UTF-8');
    $clean = preg_replace('/[^a-z0-9]+/u', ' ', $lower) ?? $lower;
    return trim($clean);
}

function compactSearchText(string $str): string {
    $lower = mb_strtolower($str, 'UTF-8');
    return preg_replace('/[^a-z0-9]/u', '', $lower) ?? '';
}

function getWordMap(string $normText): array {
    if ($normText === '') {
        return [];
    }
    $parts = array_filter(explode(' ', $normText), static fn($w) => $w !== '');
    return array_flip($parts);
}

function scoreFieldToken(string $fieldText, array $fieldWords, string $token): int {
    if ($fieldText === '' || $token === '') {
        return 0;
    }
    if (isset($fieldWords[$token])) {
        return 3;
    }
    foreach ($fieldWords as $word => $_) {
        if (str_starts_with((string) $word, $token)) {
            return 2;
        }
    }
    if (str_contains($fieldText, $token)) {
        return 1;
    }
    return 0;
}

function scoreBookMatch(array $book, string $rawQuery, string $field = 'umum'): int {
    $rawLower = mb_strtolower(trim($rawQuery), 'UTF-8');
    if ($rawLower === '') {
        return 1;
    }

    $title = normalizeSearchText($book['title']);
    $author = normalizeSearchText($book['author']);
    $publisher = normalizeSearchText($book['publisher']);
    $category = normalizeSearchText($book['category']);
    $year = (string) $book['year'];
    $isbnCompact = compactSearchText($book['isbn']);
    $description = normalizeSearchText($book['description']);
    $pages = normalizeSearchText(implode(' ', $book['pages'] ?? []));

    $normQuery = normalizeSearchText($rawQuery);
    $compactQuery = compactSearchText($rawQuery);

    if ($field === 'kalimat') {
        if ($normQuery === '') {
            $rawBlob = mb_strtolower($book['title'] . ' ' . $book['description'] . ' ' . implode(' ', $book['pages'] ?? []), 'UTF-8');
            return str_contains($rawBlob, $rawLower) ? 10 : 0;
        }
        $score = 0;
        $paddedPhrase = " {$normQuery} ";
        $checkPhrase = static function (string $text, int $baseWeight) use ($normQuery, $paddedPhrase): int {
            if ($text === '' || !str_contains($text, $normQuery)) {
                return 0;
            }
            return str_contains(" {$text} ", $paddedPhrase) ? $baseWeight + 25 : $baseWeight;
        };
        $score += $checkPhrase($title, 200);
        if ($title === $normQuery) {
            $score += 150;
        } elseif (str_starts_with($title, $normQuery)) {
            $score += 60;
        }
        $score += $checkPhrase($description, 90);
        $score += $checkPhrase($pages, 45);
        $score += $checkPhrase($author, 40);
        $score += $checkPhrase($category, 35);
        $score += $checkPhrase($publisher, 25);
        return $score;
    }

    $tokens = $normQuery !== '' ? array_values(array_filter(explode(' ', $normQuery), static fn($t) => $t !== '')) : [];
    $stopMap = array_flip(SEARCH_STOPWORDS);
    $meaningful = array_values(array_filter($tokens, static fn($t) => !isset($stopMap[$t])));
    $activeTokens = count($meaningful) > 0 ? $meaningful : $tokens;

    if (count($activeTokens) === 0) {
        $fallback = mb_strtolower(implode(' ', [$book['title'], $book['author'], $book['publisher'], $book['category'], $book['isbn'], $book['description']]), 'UTF-8');
        return str_contains($fallback, $rawLower) ? 10 : 0;
    }

    if (in_array($field, ['title', 'author', 'publisher', 'category'], true)) {
        $targetText = match ($field) {
            'title'     => $title,
            'author'    => $author,
            'publisher' => $publisher,
            'category'  => $category,
        };
        $targetWords = getWordMap($targetText);
        $score = 0;
        foreach ($activeTokens as $token) {
            $m = scoreFieldToken($targetText, $targetWords, $token);
            if ($m === 0) {
                return 0;
            }
            $score += $m * 30;
        }
        if ($normQuery !== '') {
            if ($targetText === $normQuery) {
                $score += 200;
            } elseif (str_starts_with($targetText, $normQuery)) {
                $score += 100;
            } elseif (str_contains($targetText, $normQuery)) {
                $score += 60;
            }
        }
        return $score;
    }

    $titleWords = getWordMap($title);
    $authorWords = getWordMap($author);
    $categoryWords = getWordMap($category);
    $publisherWords = getWordMap($publisher);
    $descWords = getWordMap($description);
    $pagesWords = getWordMap($pages);

    $score = 0;
    $titleMatchedCount = 0;

    foreach ($activeTokens as $token) {
        $tMatch = scoreFieldToken($title, $titleWords, $token);
        $aMatch = scoreFieldToken($author, $authorWords, $token);
        $cMatch = scoreFieldToken($category, $categoryWords, $token);
        $pMatch = scoreFieldToken($publisher, $publisherWords, $token);
        $yMatch = ($year === $token) ? 2 : (str_contains($year, $token) ? 1 : 0);
        $iMatch = (strlen($token) >= 2 && str_contains($isbnCompact, $token)) ? 1 : 0;
        $dMatch = scoreFieldToken($description, $descWords, $token);
        $pgMatch = scoreFieldToken($pages, $pagesWords, $token);

        if (!$tMatch && !$aMatch && !$cMatch && !$pMatch && !$yMatch && !$iMatch && !$dMatch && !$pgMatch) {
            return 0;
        }

        if ($tMatch > 0) {
            $titleMatchedCount++;
        }

        $score += match ($tMatch) { 3 => 90, 2 => 65, 1 => 40, default => 0 };
        $score += match ($aMatch) { 3 => 60, 2 => 42, 1 => 25, default => 0 };
        $score += match ($cMatch) { 3 => 55, 2 => 38, 1 => 22, default => 0 };
        $score += match ($pMatch) { 3 => 35, 2 => 22, 1 => 12, default => 0 };
        $score += match ($yMatch) { 2 => 45, 1 => 15, default => 0 };
        $score += $iMatch ? 75 : 0;
        $score += match ($dMatch) { 3 => 22, 2 => 14, 1 => 8, default => 0 };
        $score += match ($pgMatch) { 3 => 12, 2 => 7, 1 => 4, default => 0 };
    }

    if ($normQuery !== '') {
        if ($title === $normQuery) {
            $score += 1000;
        } elseif (str_starts_with($title, $normQuery)) {
            $score += 400;
        } elseif (str_contains($title, $normQuery)) {
            $score += 250;
        }

        if (str_contains($author, $normQuery)) {
            $score += 180;
        }
        if ($category === $normQuery) {
            $score += 170;
        } elseif (str_contains($category, $normQuery)) {
            $score += 120;
        }
        if (str_contains($publisher, $normQuery)) {
            $score += 90;
        }
        if (str_contains($description, $normQuery)) {
            $score += 60;
        }
        if (str_contains($pages, $normQuery)) {
            $score += 30;
        }
    }

    if (strlen($compactQuery) >= 3 && str_contains($isbnCompact, $compactQuery)) {
        $score += 220;
    }

    if (count($activeTokens) > 1 && $titleMatchedCount === count($activeTokens)) {
        $score += 150;
    }

    return $score;
}

// ==========================================
// Route Dispatcher
// ==========================================
try {
    $pdo = getDb();
    $action = (string) ($_GET['action'] ?? '');
    $method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));

    switch ($action) {
        case 'home': {
            if (($_GET['visit'] ?? '') === '1') {
                $pdo->exec('UPDATE library_stats SET kunjungan = kunjungan + 1 WHERE id = 1');
            }
            $student = getCurrentStudent($pdo);
            $admin = getCurrentAdmin($pdo);
            $books = getAllBooks($pdo);
            $popularBooks = array_values(array_filter($books, static fn($b) => $b['popular']));

            jsonResponse([
                'categories'   => getAllCategories($pdo),
                'popularBooks' => $popularBooks,
                'books'        => $books,
                'stats'        => buildLibraryStats($pdo),
                'leaderboard'  => buildLeaderboard($pdo),
                'student'      => formatStudentRow($student),
                'admin'        => formatAdminRow($admin),
                'shelf'        => buildStudentShelf($pdo, $student ? (int) $student['id'] : null),
            ]);
        }

        case 'books': {
            $q = trim((string) ($_GET['q'] ?? ''));
            $field = (string) ($_GET['field'] ?? 'umum');
            $category = trim((string) ($_GET['category'] ?? ''));
            $popular = (string) ($_GET['popular'] ?? '');

            $results = getAllBooks($pdo);

            if ($category !== '' && strtolower($category) !== 'all') {
                $catLower = mb_strtolower($category, 'UTF-8');
                $results = array_values(array_filter(
                    $results,
                    static fn($b) => mb_strtolower($b['category'], 'UTF-8') === $catLower
                ));
            }

            if ($popular === '1') {
                $results = array_values(array_filter($results, static fn($b) => $b['popular']));
            }

            if ($q !== '') {
                $scored = [];
                foreach ($results as $idx => $book) {
                    $score = scoreBookMatch($book, $q, $field);
                    if ($score > 0) {
                        $scored[] = ['book' => $book, 'index' => $idx, 'score' => $score];
                    }
                }
                usort($scored, static function (array $a, array $b): int {
                    if ($b['score'] !== $a['score']) {
                        return $b['score'] <=> $a['score'];
                    }
                    if ($b['book']['popular'] !== $a['book']['popular']) {
                        return $b['book']['popular'] ? 1 : -1;
                    }
                    $aAvail = $a['book']['stockAvailable'] > 0;
                    $bAvail = $b['book']['stockAvailable'] > 0;
                    if ($bAvail !== $aAvail) {
                        return $bAvail ? 1 : -1;
                    }
                    return $a['index'] <=> $b['index'];
                });
                $results = array_map(static fn($e) => $e['book'], $scored);
            }

            jsonResponse(['books' => $results, 'total' => count($results)]);
        }

        case 'book_detail': {
            $id = trim((string) ($_GET['id'] ?? ''));
            $row = $id !== '' ? findBookByIdentifier($pdo, $id) : null;
            if (!$row) {
                jsonResponse(['error' => 'Buku tidak ditemukan.'], 404);
            }
            $book = formatBookRow($row);
            $student = getCurrentStudent($pdo);

            $isBorrowed = false;
            $isBookmarked = false;
            $lastPage = 0;

            if ($student) {
                $sid = (int) $student['id'];
                $bid = (int) $row['id'];

                $s1 = $pdo->prepare("SELECT 1 FROM loans WHERE student_id = ? AND book_id = ? AND status = 'borrowed' LIMIT 1");
                $s1->execute([$sid, $bid]);
                $isBorrowed = (bool) $s1->fetchColumn();

                $s2 = $pdo->prepare('SELECT 1 FROM bookmarks WHERE student_id = ? AND book_id = ? LIMIT 1');
                $s2->execute([$sid, $bid]);
                $isBookmarked = (bool) $s2->fetchColumn();

                $s3 = $pdo->prepare('SELECT last_page FROM reading_history WHERE student_id = ? AND book_id = ? LIMIT 1');
                $s3->execute([$sid, $bid]);
                $lp = $s3->fetchColumn();
                if ($lp !== false) {
                    $lastPage = (int) $lp;
                }
            }

            jsonResponse([
                'book'         => $book,
                'isBorrowed'   => $isBorrowed,
                'isBookmarked' => $isBookmarked,
                'lastPage'     => $lastPage,
            ]);
        }

        case 'auth_register': {
            if ($method !== 'POST') {
                jsonResponse(['error' => 'Method not allowed'], 405);
            }
            $body = getJsonBody();
            $nim = trim((string) ($body['nim'] ?? ''));
            $name = trim((string) ($body['name'] ?? ''));
            $gender = trim((string) ($body['gender'] ?? ''));
            $prodi = trim((string) ($body['prodi'] ?? ''));
            $email = mb_strtolower(trim((string) ($body['email'] ?? '')), 'UTF-8');
            $phone = trim((string) ($body['phone'] ?? ''));
            $ktmFile = trim((string) ($body['ktmFile'] ?? ''));
            $password = (string) ($body['password'] ?? '');
            $confirmPassword = (string) ($body['confirmPassword'] ?? '');

            if ($name === '' || $email === '' || $password === '') {
                jsonResponse(['error' => 'Mohon lengkapi Nama Lengkap, Email, dan Kata Sandi.'], 400);
            }
            if ($nim === '') {
                $nim = 'MHS' . date('ymdHis') . random_int(10, 99);
            }
            if ($prodi === '') {
                $prodi = 'Politeknik Negeri Pontianak';
            }
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                jsonResponse(['error' => 'Format email tidak valid.'], 400);
            }
            if (strlen($password) < 6) {
                jsonResponse(['error' => 'Kata sandi minimal 6 karakter.'], 400);
            }
            if ($confirmPassword !== '' && $password !== $confirmPassword) {
                jsonResponse(['error' => 'Konfirmasi kata sandi tidak cocok.'], 400);
            }

            $chkNim = $pdo->prepare('SELECT 1 FROM students WHERE nim = ? LIMIT 1');
            $chkNim->execute([$nim]);
            if ($chkNim->fetchColumn()) {
                jsonResponse(['error' => 'NIM sudah terdaftar. Silakan login.'], 409);
            }

            $chkEmail = $pdo->prepare('SELECT 1 FROM students WHERE LOWER(email) = ? LIMIT 1');
            $chkEmail->execute([$email]);
            if ($chkEmail->fetchColumn()) {
                jsonResponse(['error' => 'Email sudah terdaftar. Silakan login.'], 409);
            }

            $hash = password_hash($password, PASSWORD_BCRYPT);
            $stmt = $pdo->prepare('INSERT INTO students (nim, name, gender, prodi, email, phone, ktm_file, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
            $stmt->execute([$nim, $name, $gender, $prodi, $email, $phone, $ktmFile, $hash]);
            $newId = (int) $pdo->lastInsertId();

            session_regenerate_id(true);
            $_SESSION['student_id'] = $newId;

            $sRow = $pdo->prepare('SELECT * FROM students WHERE id = ?');
            $sRow->execute([$newId]);

            jsonResponse([
                'message' => 'Registrasi mahasiswa Polnep berhasil!',
                'student' => formatStudentRow($sRow->fetch()),
                'shelf'   => ['loans' => [], 'bookmarks' => [], 'readingHistory' => []],
            ], 201);
        }

        case 'auth_login': {
            if ($method !== 'POST') {
                jsonResponse(['error' => 'Method not allowed'], 405);
            }
            $body = getJsonBody();
            $identifier = mb_strtolower(trim((string) ($body['identifier'] ?? '')), 'UTF-8');
            $password = (string) ($body['password'] ?? '');

            if ($identifier === '' || $password === '') {
                jsonResponse(['error' => 'Masukkan NIM/Email dan kata sandi.'], 400);
            }

            $stmt = $pdo->prepare('SELECT * FROM students WHERE LOWER(nim) = ? OR LOWER(email) = ? LIMIT 1');
            $stmt->execute([$identifier, $identifier]);
            $student = $stmt->fetch();

            if (!$student || !password_verify($password, (string) $student['password_hash'])) {
                jsonResponse(['error' => 'NIM/Email atau kata sandi mahasiswa tidak sesuai.'], 401);
            }

            session_regenerate_id(true);
            $_SESSION['student_id'] = (int) $student['id'];

            jsonResponse([
                'message' => 'Selamat datang kembali, ' . $student['name'] . '!',
                'student' => formatStudentRow($student),
                'shelf'   => buildStudentShelf($pdo, (int) $student['id']),
            ]);
        }

        case 'auth_admin_login': {
            if ($method !== 'POST') {
                jsonResponse(['error' => 'Method not allowed'], 405);
            }
            $body = getJsonBody();
            $identifier = mb_strtolower(trim((string) ($body['identifier'] ?? '')), 'UTF-8');
            $password = (string) ($body['password'] ?? '');

            if ($identifier === '' || $password === '') {
                jsonResponse(['error' => 'Masukkan Username/Email dan kata sandi admin.'], 400);
            }

            $stmt = $pdo->prepare('SELECT * FROM admins WHERE LOWER(username) = ? OR LOWER(email) = ? LIMIT 1');
            $stmt->execute([$identifier, $identifier]);
            $admin = $stmt->fetch();

            if (!$admin || !password_verify($password, (string) $admin['password_hash'])) {
                jsonResponse(['error' => 'Username/Email atau kata sandi admin tidak sesuai.'], 401);
            }

            session_regenerate_id(true);
            $_SESSION['admin_id'] = (int) $admin['id'];

            jsonResponse([
                'message' => 'Login Admin berhasil! Selamat datang, ' . $admin['name'] . '.',
                'admin'   => formatAdminRow($admin),
            ]);
        }

        case 'auth_logout': {
            $body = getJsonBody();
            $scope = (string) ($body['scope'] ?? 'all');
            if ($scope === 'admin') {
                unset($_SESSION['admin_id']);
            } elseif ($scope === 'student') {
                unset($_SESSION['student_id']);
            } else {
                unset($_SESSION['student_id'], $_SESSION['admin_id']);
            }
            jsonResponse(['message' => 'Berhasil keluar dari akun.']);
        }

        case 'book_borrow': {
            if ($method !== 'POST') {
                jsonResponse(['error' => 'Method not allowed'], 405);
            }
            $student = requireStudent($pdo);
            $sid = (int) $student['id'];
            $body = getJsonBody();
            $bookKey = trim((string) ($body['bookId'] ?? ($_GET['id'] ?? '')));

            $pdo->beginTransaction();
            try {
                $bookRow = $bookKey !== '' ? findBookByIdentifier($pdo, $bookKey) : null;
                if (!$bookRow) {
                    $pdo->rollBack();
                    jsonResponse(['error' => 'Buku tidak ditemukan.'], 404);
                }

                $lockStmt = $pdo->prepare('SELECT * FROM books WHERE id = ? FOR UPDATE');
                $lockStmt->execute([(int) $bookRow['id']]);
                $book = $lockStmt->fetch();

                $activeStmt = $pdo->prepare("SELECT book_id FROM loans WHERE student_id = ? AND status = 'borrowed'");
                $activeStmt->execute([$sid]);
                $activeBookIds = array_map('intval', $activeStmt->fetchAll(PDO::FETCH_COLUMN));

                if (in_array((int) $book['id'], $activeBookIds, true)) {
                    $pdo->rollBack();
                    jsonResponse(['error' => 'Anda sedang meminjam buku ini.'], 400);
                }
                if (count($activeBookIds) >= 5) {
                    $pdo->rollBack();
                    jsonResponse(['error' => 'Batas maksimal peminjaman adalah 5 buku aktif.'], 400);
                }
                if ((int) $book['stock_available'] <= 0) {
                    $pdo->rollBack();
                    jsonResponse(['error' => 'Stok buku sedang habis.'], 400);
                }

                $upd = $pdo->prepare('UPDATE books SET stock_available = stock_available - 1 WHERE id = ?');
                $upd->execute([(int) $book['id']]);

                $borrowedAt = date('Y-m-d H:i:s');
                $dueAt = date('Y-m-d H:i:s', strtotime('+7 days'));
                $ins = $pdo->prepare("INSERT INTO loans (student_id, book_id, borrowed_at, due_at, status) VALUES (?, ?, ?, ?, 'borrowed')");
                $ins->execute([$sid, (int) $book['id'], $borrowedAt, $dueAt]);

                $pdo->commit();

                $freshBook = findBookByIdentifier($pdo, (string) $book['id']);
                jsonResponse([
                    'message' => 'Berhasil meminjam "' . $book['title'] . '". Batas pengembalian 7 hari.',
                    'book'    => formatBookRow($freshBook),
                    'shelf'   => buildStudentShelf($pdo, $sid),
                    'stats'   => buildLibraryStats($pdo),
                ]);
            } catch (Throwable $e) {
                if ($pdo->inTransaction()) {
                    $pdo->rollBack();
                }
                throw $e;
            }
        }

        case 'book_return': {
            if ($method !== 'POST') {
                jsonResponse(['error' => 'Method not allowed'], 405);
            }
            $student = requireStudent($pdo);
            $sid = (int) $student['id'];
            $body = getJsonBody();
            $bookKey = trim((string) ($body['bookId'] ?? ($_GET['id'] ?? '')));

            $pdo->beginTransaction();
            try {
                $bookRow = $bookKey !== '' ? findBookByIdentifier($pdo, $bookKey) : null;
                if (!$bookRow) {
                    $pdo->rollBack();
                    jsonResponse(['error' => 'Buku tidak ditemukan.'], 404);
                }
                $bid = (int) $bookRow['id'];

                $loanStmt = $pdo->prepare("SELECT * FROM loans WHERE student_id = ? AND book_id = ? AND status = 'borrowed' LIMIT 1 FOR UPDATE");
                $loanStmt->execute([$sid, $bid]);
                $loan = $loanStmt->fetch();
                if (!$loan) {
                    $pdo->rollBack();
                    jsonResponse(['error' => 'Anda tidak memiliki pinjaman aktif untuk buku ini.'], 400);
                }

                $updLoan = $pdo->prepare("UPDATE loans SET status = 'returned', returned_at = NOW() WHERE id = ?");
                $updLoan->execute([(int) $loan['id']]);

                $updBook = $pdo->prepare('UPDATE books SET stock_available = LEAST(stock_total, stock_available + 1) WHERE id = ?');
                $updBook->execute([$bid]);

                $pdo->commit();

                $freshBook = findBookByIdentifier($pdo, (string) $bid);
                jsonResponse([
                    'message' => 'Buku "' . $bookRow['title'] . '" telah dikembalikan.',
                    'book'    => formatBookRow($freshBook),
                    'shelf'   => buildStudentShelf($pdo, $sid),
                ]);
            } catch (Throwable $e) {
                if ($pdo->inTransaction()) {
                    $pdo->rollBack();
                }
                throw $e;
            }
        }

        case 'book_read': {
            if ($method !== 'POST') {
                jsonResponse(['error' => 'Method not allowed'], 405);
            }
            $body = getJsonBody();
            $bookKey = trim((string) ($body['bookId'] ?? ($_GET['id'] ?? '')));
            $page = max(0, (int) ($body['page'] ?? 0));

            $bookRow = $bookKey !== '' ? findBookByIdentifier($pdo, $bookKey) : null;
            if (!$bookRow) {
                jsonResponse(['error' => 'Buku tidak ditemukan.'], 404);
            }
            $bid = (int) $bookRow['id'];
            $student = getCurrentStudent($pdo);

            if ($student) {
                $sid = (int) $student['id'];
                $histStmt = $pdo->prepare('SELECT id FROM reading_history WHERE student_id = ? AND book_id = ? LIMIT 1');
                $histStmt->execute([$sid, $bid]);
                $existingId = $histStmt->fetchColumn();

                if (!$existingId) {
                    $ins = $pdo->prepare('INSERT INTO reading_history (student_id, book_id, last_page, last_read_at) VALUES (?, ?, ?, NOW())');
                    $ins->execute([$sid, $bid, $page]);
                    $updStd = $pdo->prepare('UPDATE students SET books_read_count = books_read_count + 1, read_minutes = read_minutes + 5 WHERE id = ?');
                    $updStd->execute([$sid]);
                    $pdo->exec('UPDATE library_stats SET pembaca = pembaca + 1 WHERE id = 1');
                } else {
                    $upd = $pdo->prepare('UPDATE reading_history SET last_page = ?, last_read_at = NOW() WHERE id = ?');
                    $upd->execute([$page, (int) $existingId]);
                    $updStd = $pdo->prepare('UPDATE students SET read_minutes = read_minutes + 1 WHERE id = ?');
                    $updStd->execute([$sid]);
                }
            } else {
                $pdo->exec('UPDATE library_stats SET pembaca = pembaca + 1 WHERE id = 1');
            }

            jsonResponse([
                'stats'       => buildLibraryStats($pdo),
                'leaderboard' => buildLeaderboard($pdo),
                'shelf'       => $student ? buildStudentShelf($pdo, (int) $student['id']) : null,
            ]);
        }

        case 'book_bookmark': {
            if ($method !== 'POST') {
                jsonResponse(['error' => 'Method not allowed'], 405);
            }
            $student = requireStudent($pdo);
            $sid = (int) $student['id'];
            $body = getJsonBody();
            $bookKey = trim((string) ($body['bookId'] ?? ($_GET['id'] ?? '')));

            $bookRow = $bookKey !== '' ? findBookByIdentifier($pdo, $bookKey) : null;
            if (!$bookRow) {
                jsonResponse(['error' => 'Buku tidak ditemukan.'], 404);
            }
            $bid = (int) $bookRow['id'];

            $chk = $pdo->prepare('SELECT id FROM bookmarks WHERE student_id = ? AND book_id = ? LIMIT 1');
            $chk->execute([$sid, $bid]);
            $bmId = $chk->fetchColumn();

            if ($bmId) {
                $del = $pdo->prepare('DELETE FROM bookmarks WHERE id = ?');
                $del->execute([(int) $bmId]);
                $bookmarked = false;
            } else {
                $ins = $pdo->prepare('INSERT INTO bookmarks (student_id, book_id) VALUES (?, ?)');
                $ins->execute([$sid, $bid]);
                $bookmarked = true;
            }

            jsonResponse([
                'bookmarked' => $bookmarked,
                'message'    => $bookmarked ? 'Ditambahkan ke favorit.' : 'Dihapus dari favorit.',
                'shelf'      => buildStudentShelf($pdo, $sid),
            ]);
        }

        case 'book_request': {
            if ($method !== 'POST') {
                jsonResponse(['error' => 'Method not allowed'], 405);
            }
            $student = requireStudent($pdo);
            $body = getJsonBody();
            $title = trim((string) ($body['title'] ?? ''));
            $author = trim((string) ($body['author'] ?? ''));
            $publisher = trim((string) ($body['publisher'] ?? ''));
            $note = trim((string) ($body['note'] ?? ''));

            if ($title === '') {
                jsonResponse(['error' => 'Judul buku yang diusulkan wajib diisi.'], 400);
            }

            $stmt = $pdo->prepare('INSERT INTO book_requests (student_id, title, author, publisher, note) VALUES (?, ?, ?, ?, ?)');
            $stmt->execute([
                (int) $student['id'],
                $title,
                $author !== '' ? $author : '-',
                $publisher !== '' ? $publisher : '-',
                $note,
            ]);

            jsonResponse([
                'message' => 'Permintaan pengadaan buku berhasil dikirim ke pustakawan Polnep.',
                'id'      => (int) $pdo->lastInsertId(),
            ], 201);
        }

        // ==========================================
        // ADMIN ENDPOINTS
        // ==========================================
        case 'admin_overview': {
            $admin = requireAdmin($pdo);
            $books = getAllBooks($pdo);
            $categories = getAllCategories($pdo);

            $loansRows = $pdo->query("
                SELECT l.*, s.name AS student_name, s.nim AS student_nim, s.prodi AS student_prodi,
                       b.title AS book_title, b.cover AS book_cover, b.category AS book_category
                FROM loans l
                INNER JOIN students s ON s.id = l.student_id
                INNER JOIN books b ON b.id = l.book_id
                ORDER BY (l.status = 'borrowed') DESC, l.borrowed_at DESC
            ")->fetchAll();

            $loans = array_map(static fn(array $r) => [
                'id'           => (int) $r['id'],
                'studentId'    => (int) $r['student_id'],
                'studentName'  => (string) $r['student_name'],
                'studentNim'   => (string) $r['student_nim'],
                'studentProdi' => (string) $r['student_prodi'],
                'bookId'       => (int) $r['book_id'],
                'bookTitle'    => (string) $r['book_title'],
                'bookCover'    => normalizeCoverPath((string) $r['book_cover']),
                'bookCategory' => (string) $r['book_category'],
                'borrowedAt'   => (string) $r['borrowed_at'],
                'dueAt'        => (string) $r['due_at'],
                'returnedAt'   => $r['returned_at'] ? (string) $r['returned_at'] : null,
                'status'       => (string) $r['status'],
            ], $loansRows);

            $studentRows = $pdo->query("
                SELECT s.*,
                       (SELECT COUNT(*) FROM loans l WHERE l.student_id = s.id AND l.status = 'borrowed') AS active_loans
                FROM students s
                ORDER BY s.created_at DESC, s.id DESC
            ")->fetchAll();

            $students = array_map(static fn(array $s) => [
                'id'             => (int) $s['id'],
                'nim'            => (string) $s['nim'],
                'name'           => (string) $s['name'],
                'prodi'          => (string) $s['prodi'],
                'email'          => (string) $s['email'],
                'phone'          => (string) $s['phone'],
                'booksReadCount' => (int) $s['books_read_count'],
                'readMinutes'    => (int) $s['read_minutes'],
                'activeLoans'    => (int) $s['active_loans'],
                'createdAt'      => (string) $s['created_at'],
            ], $studentRows);

            $reqRows = $pdo->query("
                SELECT br.*, s.name AS student_name, s.nim AS student_nim, s.prodi AS student_prodi
                FROM book_requests br
                INNER JOIN students s ON s.id = br.student_id
                ORDER BY br.created_at DESC
            ")->fetchAll();

            $requests = array_map(static fn(array $r) => [
                'id'           => (int) $r['id'],
                'studentName'  => (string) $r['student_name'],
                'studentNim'   => (string) $r['student_nim'],
                'studentProdi' => (string) $r['student_prodi'],
                'title'        => (string) $r['title'],
                'author'       => (string) $r['author'],
                'publisher'    => (string) $r['publisher'],
                'note'         => (string) ($r['note'] ?? ''),
                'status'       => (string) $r['status'],
                'createdAt'    => (string) $r['created_at'],
            ], $reqRows);

            $activeLoanCount = count(array_filter($loans, static fn($l) => $l['status'] === 'borrowed'));
            $pendingReqCount = count(array_filter($requests, static fn($r) => $r['status'] === 'pending'));
            $totalStock = array_sum(array_map(static fn($b) => $b['stockTotal'], $books));
            $availStock = array_sum(array_map(static fn($b) => $b['stockAvailable'], $books));

            jsonResponse([
                'admin'      => formatAdminRow($admin),
                'summary'    => [
                    'totalBooks'      => count($books),
                    'totalStock'      => $totalStock,
                    'availableStock'  => $availStock,
                    'totalStudents'   => count($students),
                    'activeLoans'     => $activeLoanCount,
                    'pendingRequests' => $pendingReqCount,
                ],
                'categories' => $categories,
                'books'      => $books,
                'loans'      => $loans,
                'students'   => $students,
                'requests'   => $requests,
            ]);
        }

        case 'admin_save_book': {
            if ($method !== 'POST') {
                jsonResponse(['error' => 'Method not allowed'], 405);
            }
            requireAdmin($pdo);
            $body = getJsonBody();

            $bookId = isset($body['id']) && $body['id'] !== '' ? (int) $body['id'] : 0;
            $title = trim((string) ($body['title'] ?? ''));
            $author = trim((string) ($body['author'] ?? ''));
            $publisher = trim((string) ($body['publisher'] ?? ''));
            $year = (int) ($body['year'] ?? date('Y'));
            $isbn = trim((string) ($body['isbn'] ?? ''));
            $category = trim((string) ($body['category'] ?? ''));
            $popular = !empty($body['popular']) && $body['popular'] !== '0' && $body['popular'] !== 'false' ? 1 : 0;
            $stockTotal = max(1, (int) ($body['stockTotal'] ?? 3));
            $stockAvailable = isset($body['stockAvailable']) && $body['stockAvailable'] !== ''
                ? max(0, min($stockTotal, (int) $body['stockAvailable']))
                : $stockTotal;
            $description = trim((string) ($body['description'] ?? ''));
            $coverPath = normalizeCoverPath((string) ($body['cover'] ?? 'public/images/covers/elektronika-digital-2.svg'));

            if ($title === '' || $author === '' || $category === '') {
                jsonResponse(['error' => 'Judul, pengarang, dan kategori buku wajib diisi.'], 400);
            }

            // Parse pages (array or JSON string)
            $pagesRaw = $body['pages'] ?? [];
            if (is_string($pagesRaw)) {
                $decodedPages = json_decode($pagesRaw, true);
                $pages = is_array($decodedPages) ? $decodedPages : array_filter(array_map('trim', preg_split('/\R{2,}/', $pagesRaw) ?: []));
            } elseif (is_array($pagesRaw)) {
                $pages = $pagesRaw;
            } else {
                $pages = [];
            }
            $pages = array_values(array_filter(array_map(static fn($p) => trim((string) $p), $pages), static fn($p) => $p !== ''));
            if (count($pages) === 0) {
                $pages = ['Bab 1: ' . $title . '. ' . ($description !== '' ? $description : 'Isi buku digital Polnep.')];
            }

            // Handle optional uploaded cover file
            if (isset($_FILES['coverFile']) && is_array($_FILES['coverFile']) && ($_FILES['coverFile']['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_OK) {
                $tmpFile = (string) $_FILES['coverFile']['tmp_name'];
                $origName = (string) $_FILES['coverFile']['name'];
                $ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
                $allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'svg', 'gif'];
                if (!in_array($ext, $allowedExts, true)) {
                    jsonResponse(['error' => 'Format gambar cover harus JPG, PNG, WEBP, GIF, atau SVG.'], 400);
                }
                $coverDir = __DIR__ . '/public/images/covers';
                if (!is_dir($coverDir)) {
                    mkdir($coverDir, 0775, true);
                }
                $safeName = 'cover_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
                $destPath = $coverDir . '/' . $safeName;
                if (!move_uploaded_file($tmpFile, $destPath)) {
                    jsonResponse(['error' => 'Gagal menyimpan file gambar cover.'], 500);
                }
                $coverPath = 'public/images/covers/' . $safeName;
            }

            if ($bookId > 0) {
                $existing = findBookByIdentifier($pdo, (string) $bookId);
                if (!$existing) {
                    jsonResponse(['error' => 'Buku yang akan diedit tidak ditemukan.'], 404);
                }
                $stmt = $pdo->prepare('
                    UPDATE books
                    SET title = ?, author = ?, publisher = ?, year = ?, isbn = ?, category = ?,
                        popular = ?, stock_total = ?, stock_available = ?, cover = ?, description = ?, pages_json = ?
                    WHERE id = ?
                ');
                $stmt->execute([
                    $title,
                    $author,
                    $publisher !== '' ? $publisher : '-',
                    $year,
                    $isbn !== '' ? $isbn : '-',
                    $category,
                    $popular,
                    $stockTotal,
                    $stockAvailable,
                    $coverPath,
                    $description,
                    json_encode($pages, JSON_UNESCAPED_UNICODE),
                    $bookId,
                ]);
                $saved = findBookByIdentifier($pdo, (string) $bookId);
                jsonResponse([
                    'message' => 'Data dan isi buku "' . $title . '" berhasil diperbarui.',
                    'book'    => formatBookRow($saved),
                ]);
            } else {
                $slug = 'book-' . time() . '-' . random_int(100, 999);
                $stmt = $pdo->prepare('
                    INSERT INTO books
                    (slug, title, author, publisher, year, isbn, category, popular, stock_total, stock_available, cover, description, pages_json)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ');
                $stmt->execute([
                    $slug,
                    $title,
                    $author,
                    $publisher !== '' ? $publisher : '-',
                    $year,
                    $isbn !== '' ? $isbn : '-',
                    $category,
                    $popular,
                    $stockTotal,
                    $stockAvailable,
                    $coverPath,
                    $description,
                    json_encode($pages, JSON_UNESCAPED_UNICODE),
                ]);
                $newId = (int) $pdo->lastInsertId();
                $saved = findBookByIdentifier($pdo, (string) $newId);
                jsonResponse([
                    'message' => 'Buku baru "' . $title . '" berhasil ditambahkan ke database.',
                    'book'    => formatBookRow($saved),
                ], 201);
            }
        }

        case 'admin_delete_book': {
            if ($method !== 'POST') {
                jsonResponse(['error' => 'Method not allowed'], 405);
            }
            requireAdmin($pdo);
            $body = getJsonBody();
            $bookId = (int) ($body['id'] ?? 0);
            if ($bookId <= 0) {
                jsonResponse(['error' => 'ID buku tidak valid.'], 400);
            }
            $book = findBookByIdentifier($pdo, (string) $bookId);
            if (!$book) {
                jsonResponse(['error' => 'Buku tidak ditemukan.'], 404);
            }
            $stmt = $pdo->prepare('DELETE FROM books WHERE id = ?');
            $stmt->execute([$bookId]);
            jsonResponse(['message' => 'Buku "' . $book['title'] . '" berhasil dihapus dari database.']);
        }

        case 'admin_return_loan': {
            if ($method !== 'POST') {
                jsonResponse(['error' => 'Method not allowed'], 405);
            }
            requireAdmin($pdo);
            $body = getJsonBody();
            $loanId = (int) ($body['loanId'] ?? 0);
            if ($loanId <= 0) {
                jsonResponse(['error' => 'ID peminjaman tidak valid.'], 400);
            }

            $pdo->beginTransaction();
            try {
                $stmt = $pdo->prepare("SELECT * FROM loans WHERE id = ? AND status = 'borrowed' FOR UPDATE");
                $stmt->execute([$loanId]);
                $loan = $stmt->fetch();
                if (!$loan) {
                    $pdo->rollBack();
                    jsonResponse(['error' => 'Data peminjaman aktif tidak ditemukan.'], 404);
                }

                $pdo->prepare("UPDATE loans SET status = 'returned', returned_at = NOW() WHERE id = ?")->execute([$loanId]);
                $pdo->prepare('UPDATE books SET stock_available = LEAST(stock_total, stock_available + 1) WHERE id = ?')->execute([(int) $loan['book_id']]);
                $pdo->commit();

                jsonResponse(['message' => 'Peminjaman telah ditandai dikembalikan dan stok buku diperbarui.']);
            } catch (Throwable $e) {
                if ($pdo->inTransaction()) {
                    $pdo->rollBack();
                }
                throw $e;
            }
        }

        case 'admin_update_request': {
            if ($method !== 'POST') {
                jsonResponse(['error' => 'Method not allowed'], 405);
            }
            requireAdmin($pdo);
            $body = getJsonBody();
            $reqId = (int) ($body['id'] ?? 0);
            $status = (string) ($body['status'] ?? '');
            if ($reqId <= 0 || !in_array($status, ['pending', 'approved', 'rejected'], true)) {
                jsonResponse(['error' => 'Parameter status permintaan tidak valid.'], 400);
            }
            $stmt = $pdo->prepare('UPDATE book_requests SET status = ? WHERE id = ?');
            $stmt->execute([$status, $reqId]);
            jsonResponse(['message' => 'Status permintaan buku diperbarui menjadi ' . $status . '.']);
        }

        case 'admin_delete_student': {
            if ($method !== 'POST') {
                jsonResponse(['error' => 'Method not allowed'], 405);
            }
            requireAdmin($pdo);
            $body = getJsonBody();
            $studentId = (int) ($body['id'] ?? 0);
            if ($studentId <= 0) {
                jsonResponse(['error' => 'ID mahasiswa tidak valid.'], 400);
            }

            $pdo->beginTransaction();
            try {
                // Restore book stock for any active loans of this student
                $activeLoans = $pdo->prepare("SELECT book_id FROM loans WHERE student_id = ? AND status = 'borrowed'");
                $activeLoans->execute([$studentId]);
                foreach ($activeLoans->fetchAll(PDO::FETCH_COLUMN) as $bid) {
                    $pdo->prepare('UPDATE books SET stock_available = LEAST(stock_total, stock_available + 1) WHERE id = ?')->execute([(int) $bid]);
                }

                $del = $pdo->prepare('DELETE FROM students WHERE id = ?');
                $del->execute([$studentId]);
                $pdo->commit();

                jsonResponse(['message' => 'Data mahasiswa berhasil dihapus dari database.']);
            } catch (Throwable $e) {
                if ($pdo->inTransaction()) {
                    $pdo->rollBack();
                }
                throw $e;
            }
        }

        default:
            jsonResponse(['error' => 'Endpoint API tidak ditemukan.'], 404);
    }
} catch (Throwable $e) {
    jsonResponse(['error' => $e->getMessage()], 500);
}
