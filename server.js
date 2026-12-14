const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { readDb, writeDb } = require('./data/store');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'polnep-digilib-secret-2026';

app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

function sanitizeStudent(student) {
  if (!student) return null;
  const { passwordHash, ...safe } = student;
  return safe;
}

function getTokenFromReq(req) {
  if (req.cookies && req.cookies.polnep_token) {
    return req.cookies.polnep_token;
  }
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  return null;
}

function optionalAuth(req, _res, next) {
  const token = getTokenFromReq(req);
  if (!token) {
    req.studentId = null;
    return next();
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.studentId = decoded.studentId;
  } catch {
    req.studentId = null;
  }
  next();
}

function requireAuth(req, res, next) {
  const token = getTokenFromReq(req);
  if (!token) {
    return res.status(401).json({ error: 'Silakan login terlebih dahulu menggunakan akun mahasiswa.' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.studentId = decoded.studentId;
    next();
  } catch {
    return res.status(401).json({ error: 'Sesi login telah berakhir. Silakan login kembali.' });
  }
}

function setAuthCookie(res, studentId) {
  const token = jwt.sign({ studentId }, JWT_SECRET, { expiresIn: '7d' });
  res.cookie('polnep_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

function buildStudentShelf(db, studentId) {
  if (!studentId) return { loans: [], bookmarks: [], readingHistory: [] };
  const loans = db.loans
    .filter((l) => l.studentId === studentId && l.status === 'borrowed')
    .map((l) => {
      const book = db.books.find((b) => b.id === l.bookId);
      return { ...l, book };
    })
    .filter((l) => l.book);

  const bookmarks = db.bookmarks
    .filter((bm) => bm.studentId === studentId)
    .map((bm) => bm.bookId);

  const readingHistory = db.readingHistory
    .filter((h) => h.studentId === studentId)
    .sort((a, b) => new Date(b.lastReadAt) - new Date(a.lastReadAt))
    .map((h) => {
      const book = db.books.find((b) => b.id === h.bookId);
      return { ...h, book };
    })
    .filter((h) => h.book);

  return { loans, bookmarks, readingHistory };
}

function formatDuration(minutes = 0) {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs > 0 && mins > 0) return `${hrs} Jam ${mins} Menit`;
  if (hrs > 0) return `${hrs} Jam`;
  return `${mins} Menit`;
}

function buildLeaderboard(db) {
  return [...db.students]
    .sort((a, b) => b.booksReadCount - a.booksReadCount)
    .slice(0, 10)
    .map((s, index) => ({
      rank: index + 1,
      id: s.id,
      name: s.name,
      nim: s.nim,
      prodi: s.prodi,
      booksReadCount: s.booksReadCount,
      durasi: formatDuration(s.readMinutes || 0)
    }));
}

app.get('/api/home', optionalAuth, (req, res) => {
  const db = readDb();
  if (req.query.visit === '1') {
    db.stats.kunjungan += 1;
    writeDb(db);
  }

  const student = req.studentId
    ? db.students.find((s) => s.id === req.studentId)
    : null;

  const shelf = buildStudentShelf(db, student ? student.id : null);

  res.json({
    categories: db.categories,
    popularBooks: db.books.filter((b) => b.popular),
    books: db.books,
    stats: db.stats,
    leaderboard: buildLeaderboard(db),
    student: sanitizeStudent(student),
    shelf
  });
});

const SEARCH_STOPWORDS = new Set([
  'dan', 'atau', 'yang', 'untuk', 'pada', 'dalam', 'dari',
  'ke', 'di', 'dengan', 'tentang', 'buku', 'ebook', 'e-book'
]);

function normalizeSearchText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function compactSearchText(str) {
  return String(str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function getWordSet(normText) {
  return new Set(normText ? normText.split(' ').filter(Boolean) : []);
}

function scoreFieldToken(fieldText, fieldWords, token) {
  if (!fieldText || !token) return 0;
  if (fieldWords.has(token)) return 3;
  for (const w of fieldWords) {
    if (w.startsWith(token)) return 2;
  }
  if (fieldText.includes(token)) return 1;
  return 0;
}

function scoreBookMatch(book, rawQuery, field = 'umum') {
  const rawLower = rawQuery.trim().toLowerCase();
  if (!rawLower) return 1;

  const title = normalizeSearchText(book.title);
  const author = normalizeSearchText(book.author);
  const publisher = normalizeSearchText(book.publisher);
  const category = normalizeSearchText(book.category);
  const year = String(book.year || '');
  const isbnCompact = compactSearchText(book.isbn);
  const description = normalizeSearchText(book.description);
  const pages = normalizeSearchText((book.pages || []).join(' '));

  const normQuery = normalizeSearchText(rawQuery);
  const compactQuery = compactSearchText(rawQuery);

  if (field === 'kalimat') {
    if (!normQuery) {
      const contentRaw = [book.title || '', book.description || '', ...(book.pages || [])].join(' ').toLowerCase();
      return contentRaw.includes(rawLower) ? 10 : 0;
    }
    let score = 0;
    const paddedPhrase = ` ${normQuery} `;
    const checkPhrase = (text, baseWeight) => {
      if (!text || !text.includes(normQuery)) return 0;
      return (` ${text} `.includes(paddedPhrase) ? baseWeight + 25 : baseWeight);
    };
    score += checkPhrase(title, 200);
    if (title === normQuery) score += 150;
    else if (title.startsWith(normQuery)) score += 60;
    score += checkPhrase(description, 90);
    score += checkPhrase(pages, 45);
    score += checkPhrase(author, 40);
    score += checkPhrase(category, 35);
    score += checkPhrase(publisher, 25);
    return score;
  }

  const tokens = normQuery ? normQuery.split(' ').filter(Boolean) : [];
  const meaningfulTokens = tokens.filter((t) => !SEARCH_STOPWORDS.has(t));
  const activeTokens = meaningfulTokens.length > 0 ? meaningfulTokens : tokens;

  if (activeTokens.length === 0) {
    const fallbackBlob = [book.title, book.author, book.publisher, book.category, book.isbn, book.description]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return fallbackBlob.includes(rawLower) ? 10 : 0;
  }

  if (field === 'title' || field === 'author' || field === 'publisher' || field === 'category') {
    const targetText = field === 'title' ? title : field === 'author' ? author : field === 'publisher' ? publisher : category;
    const targetWords = getWordSet(targetText);
    let score = 0;
    for (const token of activeTokens) {
      const match = scoreFieldToken(targetText, targetWords, token);
      if (!match) return 0;
      score += match * 30;
    }
    if (normQuery && targetText === normQuery) score += 200;
    else if (normQuery && targetText.startsWith(normQuery)) score += 100;
    else if (normQuery && targetText.includes(normQuery)) score += 60;
    return score;
  }

  const titleWords = getWordSet(title);
  const authorWords = getWordSet(author);
  const categoryWords = getWordSet(category);
  const publisherWords = getWordSet(publisher);
  const descWords = getWordSet(description);
  const pagesWords = getWordSet(pages);

  let score = 0;
  let titleMatchedCount = 0;

  for (const token of activeTokens) {
    const tMatch = scoreFieldToken(title, titleWords, token);
    const aMatch = scoreFieldToken(author, authorWords, token);
    const cMatch = scoreFieldToken(category, categoryWords, token);
    const pMatch = scoreFieldToken(publisher, publisherWords, token);
    const yMatch = year === token ? 2 : (year.includes(token) ? 1 : 0);
    const iMatch = token.length >= 2 && isbnCompact.includes(token) ? 1 : 0;
    const dMatch = scoreFieldToken(description, descWords, token);
    const pgMatch = scoreFieldToken(pages, pagesWords, token);

    if (!tMatch && !aMatch && !cMatch && !pMatch && !yMatch && !iMatch && !dMatch && !pgMatch) {
      return 0;
    }

    if (tMatch) titleMatchedCount += 1;

    score += tMatch === 3 ? 90 : tMatch === 2 ? 65 : tMatch === 1 ? 40 : 0;
    score += aMatch === 3 ? 60 : aMatch === 2 ? 42 : aMatch === 1 ? 25 : 0;
    score += cMatch === 3 ? 55 : cMatch === 2 ? 38 : cMatch === 1 ? 22 : 0;
    score += pMatch === 3 ? 35 : pMatch === 2 ? 22 : pMatch === 1 ? 12 : 0;
    score += yMatch === 2 ? 45 : yMatch === 1 ? 15 : 0;
    score += iMatch ? 75 : 0;
    score += dMatch === 3 ? 22 : dMatch === 2 ? 14 : dMatch === 1 ? 8 : 0;
    score += pgMatch === 3 ? 12 : pgMatch === 2 ? 7 : pgMatch === 1 ? 4 : 0;
  }

  if (normQuery) {
    if (title === normQuery) score += 1000;
    else if (title.startsWith(normQuery)) score += 400;
    else if (title.includes(normQuery)) score += 250;

    if (author.includes(normQuery)) score += 180;
    if (category === normQuery) score += 170;
    else if (category.includes(normQuery)) score += 120;
    if (publisher.includes(normQuery)) score += 90;
    if (description.includes(normQuery)) score += 60;
    if (pages.includes(normQuery)) score += 30;
  }

  if (compactQuery.length >= 3 && isbnCompact.includes(compactQuery)) {
    score += 220;
  }

  if (activeTokens.length > 1 && titleMatchedCount === activeTokens.length) {
    score += 150;
  }

  return score;
}

app.get('/api/books', optionalAuth, (req, res) => {
  const db = readDb();
  const { q = '', field = 'umum', category = '', popular = '' } = req.query;
  const query = q.trim();

  let results = db.books;

  if (category && category !== 'all') {
    results = results.filter(
      (b) => b.category.toLowerCase() === category.toLowerCase()
    );
  }

  if (popular === '1') {
    results = results.filter((b) => b.popular);
  }

  if (query) {
    results = results
      .map((book, index) => ({
        book,
        index,
        score: scoreBookMatch(book, query, field)
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (Boolean(b.book.popular) !== Boolean(a.book.popular)) {
          return b.book.popular ? 1 : -1;
        }
        if ((b.book.stockAvailable > 0) !== (a.book.stockAvailable > 0)) {
          return b.book.stockAvailable > 0 ? 1 : -1;
        }
        return a.index - b.index;
      })
      .map((entry) => entry.book);
  }

  res.json({ books: results, total: results.length });
});

app.get('/api/books/:id', optionalAuth, (req, res) => {
  const db = readDb();
  const book = db.books.find((b) => b.id === req.params.id);
  if (!book) {
    return res.status(404).json({ error: 'Buku tidak ditemukan.' });
  }

  let isBorrowed = false;
  let isBookmarked = false;
  let lastPage = 0;

  if (req.studentId) {
    isBorrowed = db.loans.some(
      (l) => l.studentId === req.studentId && l.bookId === book.id && l.status === 'borrowed'
    );
    isBookmarked = db.bookmarks.some(
      (bm) => bm.studentId === req.studentId && bm.bookId === book.id
    );
    const hist = db.readingHistory.find(
      (h) => h.studentId === req.studentId && h.bookId === book.id
    );
    if (hist) lastPage = hist.lastPage || 0;
  }

  res.json({ book, isBorrowed, isBookmarked, lastPage });
});

app.post('/api/auth/register', (req, res) => {
  const { nim, name, gender, prodi, email, phone, ktmFile, password, confirmPassword } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({
      error: 'Mohon lengkapi Nama Lengkap, Email, dan Kata Sandi.'
    });
  }

  if (String(password).length < 6) {
    return res.status(400).json({
      error: 'Kata sandi minimal 6 karakter.'
    });
  }

  if (confirmPassword && String(password) !== String(confirmPassword)) {
    return res.status(400).json({
      error: 'Konfirmasi kata sandi tidak cocok.'
    });
  }

  const db = readDb();
  const cleanNim = nim && String(nim).trim() ? String(nim).trim() : 'MHS' + Date.now().toString().slice(-8);
  const cleanProdi = prodi && String(prodi).trim() ? String(prodi).trim() : 'Politeknik Negeri Pontianak';
  const cleanEmail = String(email).trim().toLowerCase();

  const existingNim = db.students.find((s) => s.nim === cleanNim);
  if (existingNim) {
    return res.status(409).json({ error: 'NIM sudah terdaftar. Silakan login.' });
  }

  const existingEmail = db.students.find((s) => s.email.toLowerCase() === cleanEmail);
  if (existingEmail) {
    return res.status(409).json({ error: 'Email sudah terdaftar. Silakan login.' });
  }

  const newStudent = {
    id: 'std-' + Date.now(),
    nim: cleanNim,
    name: String(name).trim(),
    gender: gender ? String(gender).trim() : '',
    prodi: cleanProdi,
    email: cleanEmail,
    phone: phone ? String(phone).trim() : '',
    ktmFile: ktmFile ? String(ktmFile).trim() : '',
    passwordHash: bcrypt.hashSync(String(password), 10),
    booksReadCount: 0,
    readMinutes: 0,
    createdAt: new Date().toISOString()
  };

  db.students.push(newStudent);
  writeDb(db);

  setAuthCookie(res, newStudent.id);
  res.status(201).json({
    message: 'Registrasi mahasiswa berhasil!',
    student: sanitizeStudent(newStudent),
    shelf: { loans: [], bookmarks: [], readingHistory: [] }
  });
});

app.post('/api/auth/login', (req, res) => {
  const { identifier, password } = req.body || {};

  if (!identifier || !password) {
    return res.status(400).json({ error: 'Masukkan NIM/Email dan kata sandi.' });
  }

  const db = readDb();
  const cleanId = String(identifier).trim().toLowerCase();
  const student = db.students.find(
    (s) => s.nim.toLowerCase() === cleanId || s.email.toLowerCase() === cleanId
  );

  if (!student || !bcrypt.compareSync(String(password), student.passwordHash)) {
    return res.status(401).json({ error: 'NIM/Email atau kata sandi tidak sesuai.' });
  }

  setAuthCookie(res, student.id);
  const shelf = buildStudentShelf(db, student.id);

  res.json({
    message: `Selamat datang kembali, ${student.name}!`,
    student: sanitizeStudent(student),
    shelf
  });
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('polnep_token');
  res.json({ message: 'Berhasil keluar dari akun.' });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const db = readDb();
  const student = db.students.find((s) => s.id === req.studentId);
  if (!student) {
    res.clearCookie('polnep_token');
    return res.status(401).json({ error: 'Akun mahasiswa tidak ditemukan.' });
  }
  res.json({
    student: sanitizeStudent(student),
    shelf: buildStudentShelf(db, student.id)
  });
});

app.post('/api/books/:id/borrow', requireAuth, (req, res) => {
  const db = readDb();
  const book = db.books.find((b) => b.id === req.params.id);
  if (!book) {
    return res.status(404).json({ error: 'Buku tidak ditemukan.' });
  }

  const activeLoans = db.loans.filter(
    (l) => l.studentId === req.studentId && l.status === 'borrowed'
  );

  if (activeLoans.some((l) => l.bookId === book.id)) {
    return res.status(400).json({ error: 'Anda sedang meminjam buku ini.' });
  }

  if (activeLoans.length >= 5) {
    return res.status(400).json({ error: 'Batas maksimal peminjaman adalah 5 buku aktif.' });
  }

  if (book.stockAvailable <= 0) {
    return res.status(400).json({ error: 'Stok buku sedang habis.' });
  }

  book.stockAvailable -= 1;
  const now = new Date();
  const due = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const loan = {
    id: 'loan-' + Date.now(),
    studentId: req.studentId,
    bookId: book.id,
    borrowedAt: now.toISOString(),
    dueAt: due.toISOString(),
    status: 'borrowed'
  };

  db.loans.push(loan);
  writeDb(db);

  res.json({
    message: `Berhasil meminjam "${book.title}". Batas pengembalian 7 hari.`,
    book,
    shelf: buildStudentShelf(db, req.studentId),
    stats: db.stats
  });
});

app.post('/api/books/:id/return', requireAuth, (req, res) => {
  const db = readDb();
  const book = db.books.find((b) => b.id === req.params.id);
  if (!book) {
    return res.status(404).json({ error: 'Buku tidak ditemukan.' });
  }

  const loan = db.loans.find(
    (l) => l.studentId === req.studentId && l.bookId === book.id && l.status === 'borrowed'
  );
  if (!loan) {
    return res.status(400).json({ error: 'Anda tidak memiliki pinjaman aktif untuk buku ini.' });
  }

  loan.status = 'returned';
  loan.returnedAt = new Date().toISOString();
  book.stockAvailable = Math.min(book.stockTotal, book.stockAvailable + 1);
  writeDb(db);

  res.json({
    message: `Buku "${book.title}" telah dikembalikan.`,
    book,
    shelf: buildStudentShelf(db, req.studentId)
  });
});

app.post('/api/books/:id/read', optionalAuth, (req, res) => {
  const db = readDb();
  const book = db.books.find((b) => b.id === req.params.id);
  if (!book) {
    return res.status(404).json({ error: 'Buku tidak ditemukan.' });
  }

  const { page = 0 } = req.body || {};

  if (req.studentId) {
    const student = db.students.find((s) => s.id === req.studentId);
    let history = db.readingHistory.find(
      (h) => h.studentId === req.studentId && h.bookId === book.id
    );
    if (!history) {
      history = {
        studentId: req.studentId,
        bookId: book.id,
        lastPage: page,
        lastReadAt: new Date().toISOString()
      };
      db.readingHistory.push(history);
      if (student) {
        student.booksReadCount += 1;
        student.readMinutes = (student.readMinutes || 0) + 5;
      }
      db.stats.pembaca += 1;
    } else {
      history.lastPage = page;
      history.lastReadAt = new Date().toISOString();
      if (student) {
        student.readMinutes = (student.readMinutes || 0) + 1;
      }
    }
  } else {
    db.stats.pembaca += 1;
  }

  writeDb(db);

  res.json({
    stats: db.stats,
    leaderboard: buildLeaderboard(db),
    shelf: req.studentId ? buildStudentShelf(db, req.studentId) : null
  });
});

app.post('/api/books/:id/bookmark', requireAuth, (req, res) => {
  const db = readDb();
  const book = db.books.find((b) => b.id === req.params.id);
  if (!book) {
    return res.status(404).json({ error: 'Buku tidak ditemukan.' });
  }

  const idx = db.bookmarks.findIndex(
    (bm) => bm.studentId === req.studentId && bm.bookId === book.id
  );

  let bookmarked = false;
  if (idx >= 0) {
    db.bookmarks.splice(idx, 1);
  } else {
    db.bookmarks.push({
      studentId: req.studentId,
      bookId: book.id,
      createdAt: new Date().toISOString()
    });
    bookmarked = true;
  }

  writeDb(db);
  res.json({
    bookmarked,
    message: bookmarked ? 'Ditambahkan ke favorit.' : 'Dihapus dari favorit.',
    shelf: buildStudentShelf(db, req.studentId)
  });
});

app.post('/api/requests', requireAuth, (req, res) => {
  const { title, author, publisher, note } = req.body || {};
  if (!title || !String(title).trim()) {
    return res.status(400).json({ error: 'Judul buku yang diusulkan wajib diisi.' });
  }
  const db = readDb();
  if (!db.bookRequests) db.bookRequests = [];
  const item = {
    id: 'req-' + Date.now(),
    studentId: req.studentId,
    title: String(title).trim(),
    author: author ? String(author).trim() : '-',
    publisher: publisher ? String(publisher).trim() : '-',
    note: note ? String(note).trim() : '',
    createdAt: new Date().toISOString()
  };
  db.bookRequests.push(item);
  writeDb(db);
  res.status(201).json({
    message: 'Permintaan pengadaan buku berhasil dikirim ke pustakawan Polnep.',
    request: item
  });
});

// Compatibility bridge so app.js using api.php?action=... works seamlessly on Node.js too
app.all('/api.php', (req, res, next) => {
  const action = String(req.query.action || '');
  const id = req.query.id || (req.body && req.body.bookId) || '';
  const queryClone = new URLSearchParams();
  Object.entries(req.query).forEach(([k, v]) => {
    if (k !== 'action' && k !== 'id') queryClone.set(k, String(v));
  });
  const qs = queryClone.toString() ? `?${queryClone.toString()}` : '';

  const map = {
    home: `/api/home${qs}`,
    books: `/api/books${qs}`,
    book_detail: `/api/books/${encodeURIComponent(String(id))}`,
    auth_register: '/api/auth/register',
    auth_login: '/api/auth/login',
    auth_logout: '/api/auth/logout',
    auth_me: '/api/auth/me',
    book_borrow: `/api/books/${encodeURIComponent(String(id))}/borrow`,
    book_return: `/api/books/${encodeURIComponent(String(id))}/return`,
    book_read: `/api/books/${encodeURIComponent(String(id))}/read`,
    book_bookmark: `/api/books/${encodeURIComponent(String(id))}/bookmark`,
    book_request: '/api/requests'
  };

  if (map[action]) {
    req.url = map[action];
    return app._router.handle(req, res, next);
  }
  return res.status(404).json({ error: `Endpoint tidak dikenali: ${action}` });
});

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/') || req.path === '/api.php') return next();
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Polnep Digital Library berjalan di http://localhost:${PORT}`);
  });
}

module.exports = app;
