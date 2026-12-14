<?php
declare(strict_types=1);
session_start();
$isAdminLoggedIn = !empty($_SESSION['admin_id']);
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Panel Admin — Polnep Digital Library</title>
  <link rel="stylesheet" href="public/css/digilib-tailwind.css" media="all" />
  <link rel="stylesheet" href="public/css/styles.css" media="all" />
</head>
<body class="bg-slate-50 min-h-screen" data-admin-logged-in="<?= $isAdminLoggedIn ? '1' : '0' ?>">

  <!-- Admin Login Gate (shown when not logged in) -->
  <div id="adminLoginGate" class="min-h-screen flex items-center justify-center p-4 <?= $isAdminLoggedIn ? 'hidden' : '' ?>">
    <div class="bg-white rounded-2xl shadow-lg border border-slate-100 w-full max-w-md p-6 md:p-8">
      <div class="flex flex-col items-center text-center mb-6">
        <img src="public/images/KBK2892267_head.png" alt="Polnep Digital Library" class="max-h-[48px] mb-3" />
        <h1 class="text-lg font-bold text-black">Panel Admin Perpustakaan</h1>
        <p class="text-xs text-gray-light mt-1">Masuk untuk mengelola koleksi buku, isi e-book, peminjaman, dan data mahasiswa Polnep.</p>
      </div>

      <form id="adminGateLoginForm" class="auth-form">
        <div class="form-group">
          <label for="gateAdminId">Username atau Email Admin</label>
          <input type="text" id="gateAdminId" placeholder="admin atau admin@polnep.ac.id" required />
        </div>
        <div class="form-group">
          <label for="gateAdminPass">Kata Sandi</label>
          <input type="password" id="gateAdminPass" placeholder="••••••••" required />
          <label class="show-pass-label">
            <input type="checkbox" id="toggleGateAdminPass" />
            <span>Show Password</span>
          </label>
        </div>
        <div class="form-error hidden" id="gateAdminError"></div>
        <button type="submit" class="btn-primary-full">Masuk ke Panel Admin</button>

        <div class="demo-account-box">
          <span>Default: <code>admin</code> / <code>admin123</code></span>
          <button type="button" class="btn-demo-fill" id="fillGateAdminBtn">Isi Akun Admin</button>
        </div>
      </form>

      <div class="mt-5 pt-4 border-t border-slate-100 text-center">
        <a href="index.php" class="text-xs font-semibold text-primary hover:opacity-75">&larr; Kembali ke Beranda Polnep Digital Library</a>
      </div>
    </div>
  </div>

  <!-- Admin Dashboard App (shown when logged in) -->
  <div id="adminDashboardApp" class="<?= $isAdminLoggedIn ? '' : 'hidden' ?>">
    <header class="fixed top-0 left-0 right-0 bg-white shadow-sm border-b border-slate-100 z-20 px-4 md:px-8 py-3">
      <div class="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <a href="index.php" aria-label="Beranda Polnep Digital Library">
            <img src="public/images/KBK2892267_head.png" alt="Polnep Digital Library" class="max-h-[40px]" />
          </a>
          <span class="hidden sm:inline-block px-2.5 py-1 rounded-full bg-blue-50 text-primary text-xs font-semibold">Admin Panel</span>
        </div>

        <div class="flex items-center gap-2 md:gap-3">
          <span id="adminHeaderName" class="hidden md:inline text-xs font-semibold text-gray-700">Administrator</span>
          <a href="index.php" class="btn-secondary text-xs">Lihat Website</a>
          <button type="button" id="adminLogoutBtn" class="btn-danger-outline text-xs">Keluar</button>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto pt-24 pb-16 px-4 md:px-8">
      <!-- Summary Cards -->
      <div class="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 mb-6" id="adminSummaryGrid">
        <div class="admin-stat-card bg-gold">
          <div class="admin-stat-label">Total Judul Buku</div>
          <div class="admin-stat-value" id="statTotalBooks">0</div>
        </div>
        <div class="admin-stat-card bg-green">
          <div class="admin-stat-label">Stok Tersedia / Total</div>
          <div class="admin-stat-value" id="statStock">0 / 0</div>
        </div>
        <div class="admin-stat-card bg-blue">
          <div class="admin-stat-label">Mahasiswa Terdaftar</div>
          <div class="admin-stat-value" id="statTotalStudents">0</div>
        </div>
        <div class="admin-stat-card bg-purple">
          <div class="admin-stat-label">Sedang Dipinjam</div>
          <div class="admin-stat-value" id="statActiveLoans">0</div>
        </div>
        <div class="admin-stat-card bg-tosca">
          <div class="admin-stat-label">Permintaan Pending</div>
          <div class="admin-stat-value" id="statPendingRequests">0</div>
        </div>
      </div>

      <!-- Admin Navigation Tabs -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div class="flex flex-wrap items-center justify-between gap-3 px-4 md:px-6 pt-4 pb-3 border-b border-slate-100">
          <div class="flex items-center gap-2 overflow-x-auto pb-1">
            <button type="button" class="shelf-tab active" data-admin-tab="books">Kelola Buku &amp; Isi</button>
            <button type="button" class="shelf-tab" data-admin-tab="loans">Peminjaman Buku</button>
            <button type="button" class="shelf-tab" data-admin-tab="students">Data Mahasiswa</button>
            <button type="button" class="shelf-tab" data-admin-tab="requests">Permintaan Buku</button>
          </div>
          <button type="button" id="openAddBookBtn" class="btn-primary-blue">+ Tambah Buku Baru</button>
        </div>

        <!-- Tab 1: Books CRUD -->
        <section id="tabPanelBooks" class="p-4 md:p-6">
          <div class="flex flex-wrap items-center gap-3 mb-4">
            <input type="search" id="adminBookSearch" placeholder="Cari judul, pengarang, ISBN..." class="admin-input flex-1 min-w-[220px]" />
            <select id="adminBookCategoryFilter" class="admin-input w-auto min-w-[180px]">
              <option value="">Semua Kategori</option>
            </select>
          </div>
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Buku</th>
                  <th>Kategori</th>
                  <th>Stok</th>
                  <th>Isi E-Book</th>
                  <th>Populer</th>
                  <th class="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody id="adminBooksTableBody"></tbody>
            </table>
          </div>
        </section>

        <!-- Tab 2: Loans Management -->
        <section id="tabPanelLoans" class="p-4 md:p-6 hidden">
          <div class="flex flex-wrap items-center gap-3 mb-4">
            <input type="search" id="adminLoanSearch" placeholder="Cari nama mahasiswa, NIM, atau judul buku..." class="admin-input flex-1 min-w-[220px]" />
            <select id="adminLoanStatusFilter" class="admin-input w-auto min-w-[170px]">
              <option value="">Semua Status</option>
              <option value="borrowed">Sedang Dipinjam</option>
              <option value="returned">Sudah Dikembalikan</option>
            </select>
          </div>
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Mahasiswa</th>
                  <th>Buku Dipinjam</th>
                  <th>Tgl Pinjam</th>
                  <th>Jatuh Tempo</th>
                  <th>Status</th>
                  <th class="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody id="adminLoansTableBody"></tbody>
            </table>
          </div>
        </section>

        <!-- Tab 3: Registered Students -->
        <section id="tabPanelStudents" class="p-4 md:p-6 hidden">
          <div class="flex flex-wrap items-center gap-3 mb-4">
            <input type="search" id="adminStudentSearch" placeholder="Cari NIM, nama mahasiswa, prodi, atau email..." class="admin-input flex-1 min-w-[220px]" />
          </div>
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Mahasiswa</th>
                  <th>Program Studi</th>
                  <th>Kontak</th>
                  <th>Aktivitas Baca</th>
                  <th>Pinjaman Aktif</th>
                  <th class="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody id="adminStudentsTableBody"></tbody>
            </table>
          </div>
        </section>

        <!-- Tab 4: Book Requests -->
        <section id="tabPanelRequests" class="p-4 md:p-6 hidden">
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Pengusul</th>
                  <th>Judul &amp; Detail Buku</th>
                  <th>Catatan</th>
                  <th>Status</th>
                  <th class="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody id="adminRequestsTableBody"></tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  </div>

  <!-- Add / Edit Book & Content Modal -->
  <div class="modal-overlay hidden" id="adminBookModal" role="dialog" aria-modal="true">
    <div class="modal-sheet admin-book-modal">
      <button type="button" class="modal-close" id="closeAdminBookModalBtn" aria-label="Tutup">&times;</button>
      <h3 class="modal-heading" id="adminBookModalTitle">Tambah Buku Baru</h3>
      <p class="modal-sub">Kelola metadata buku, ketersediaan stok, cover, dan isi halaman bacaan e-book.</p>

      <form id="adminBookForm" class="auth-form">
        <input type="hidden" id="bookIdInput" value="" />

        <div class="form-row-2">
          <div class="form-group">
            <label for="bookTitleInput">Judul Buku *</label>
            <input type="text" id="bookTitleInput" required placeholder="Contoh: Pemrograman PHP & MySQL" />
          </div>
          <div class="form-group">
            <label for="bookAuthorInput">Pengarang *</label>
            <input type="text" id="bookAuthorInput" required placeholder="Nama penulis" />
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="bookPublisherInput">Penerbit</label>
            <input type="text" id="bookPublisherInput" placeholder="Polnep Press" />
          </div>
          <div class="form-group">
            <label for="bookCategoryInput">Kategori *</label>
            <select id="bookCategoryInput" required></select>
          </div>
        </div>

        <div class="form-row-4">
          <div class="form-group">
            <label for="bookYearInput">Tahun</label>
            <input type="number" id="bookYearInput" min="1900" max="2100" value="2025" />
          </div>
          <div class="form-group">
            <label for="bookIsbnInput">ISBN</label>
            <input type="text" id="bookIsbnInput" placeholder="978-623-..." />
          </div>
          <div class="form-group">
            <label for="bookStockTotalInput">Stok Total</label>
            <input type="number" id="bookStockTotalInput" min="1" value="3" required />
          </div>
          <div class="form-group">
            <label for="bookStockAvailInput">Stok Tersedia</label>
            <input type="number" id="bookStockAvailInput" min="0" value="3" required />
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="bookCoverSelect">Pilih Cover Bawaan / Path</label>
            <input type="text" id="bookCoverSelect" value="public/images/covers/elektronika-digital-2.svg" placeholder="public/images/covers/..." />
          </div>
          <div class="form-group">
            <label for="bookCoverFileInput">Atau Upload Gambar Cover (JPG/PNG/WEBP/SVG)</label>
            <input type="file" id="bookCoverFileInput" accept=".jpg,.jpeg,.png,.webp,.svg,.gif" />
          </div>
        </div>

        <div class="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3">
          <div class="flex items-center gap-3">
            <img id="bookCoverPreview" src="public/images/covers/elektronika-digital-2.svg" alt="Preview Cover" class="w-14 h-14 object-cover rounded-lg border border-slate-200 bg-white" />
            <div class="text-xs text-gray-light">Preview sampul buku yang akan tampil di katalog Polnep Digital Library.</div>
          </div>
          <label class="show-pass-label" style="margin-top:0;">
            <input type="checkbox" id="bookPopularInput" />
            <span>Tampilkan di <strong>Buku Populer</strong></span>
          </label>
        </div>

        <div class="form-group">
          <label for="bookDescInput">Deskripsi / Sinopsis Buku</label>
          <textarea id="bookDescInput" rows="3" placeholder="Ringkasan materi yang dibahas dalam buku ini..."></textarea>
        </div>

        <div class="form-group">
          <div class="flex items-center justify-between mb-1">
            <label>Isi Halaman E-Book (Bab / Materi Bacaan)</label>
            <button type="button" id="addBookPageBtn" class="btn-demo-fill">+ Tambah Halaman</button>
          </div>
          <div id="bookPagesEditor" class="flex flex-col gap-2"></div>
        </div>

        <div class="form-error hidden" id="adminBookFormError"></div>

        <div class="flex items-center justify-end gap-2 pt-2">
          <button type="button" id="cancelAdminBookBtn" class="btn-secondary">Batal</button>
          <button type="submit" class="btn-primary-blue" id="saveAdminBookBtn">Simpan Buku ke Database</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Toast Container -->
  <div class="toast-container" id="toastContainer" aria-live="polite"></div>

  <script src="public/js/admin.js"></script>
</body>
</html>
