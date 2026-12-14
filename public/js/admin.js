(() => {
  const adminState = {
    admin: null,
    summary: {},
    categories: [],
    books: [],
    loans: [],
    students: [],
    requests: [],
    activeTab: 'books',
    editingPages: []
  };

  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDateId(iso) {
    if (!iso) return '-';
    const normalized = String(iso).replace(' ', 'T');
    const dt = new Date(normalized);
    if (Number.isNaN(dt.getTime())) return iso;
    return dt.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  function showToast(message, type = 'info') {
    const container = $('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3400);
  }

  async function api(action, options = {}) {
    const isFormData = options.body instanceof FormData;
    const headers = isFormData
      ? { ...(options.headers || {}) }
      : { 'Content-Type': 'application/json', ...(options.headers || {}) };

    const res = await fetch(`api.php?action=${encodeURIComponent(action)}`, {
      ...options,
      headers
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Terjadi kesalahan pada server.');
    }
    return data;
  }

  function setLoggedInUI(loggedIn) {
    $('adminLoginGate').classList.toggle('hidden', loggedIn);
    $('adminDashboardApp').classList.toggle('hidden', !loggedIn);
  }

  async function loadAdminData() {
    try {
      const data = await api('admin_overview');
      adminState.admin = data.admin;
      adminState.summary = data.summary || {};
      adminState.categories = data.categories || [];
      adminState.books = data.books || [];
      adminState.loans = data.loans || [];
      adminState.students = data.students || [];
      adminState.requests = data.requests || [];

      if (adminState.admin) {
        $('adminHeaderName').textContent = `${adminState.admin.name} (${adminState.admin.username})`;
      }

      setLoggedInUI(true);
      renderSummary();
      renderCategoryOptions();
      renderBooksTable();
      renderLoansTable();
      renderStudentsTable();
      renderRequestsTable();
    } catch (err) {
      if (err.message.includes('Akses ditolak') || err.message.includes('login')) {
        setLoggedInUI(false);
      } else {
        showToast(err.message, 'error');
      }
    }
  }

  function renderSummary() {
    const s = adminState.summary;
    $('statTotalBooks').textContent = s.totalBooks ?? 0;
    $('statStock').textContent = `${s.availableStock ?? 0} / ${s.totalStock ?? 0}`;
    $('statTotalStudents').textContent = s.totalStudents ?? 0;
    $('statActiveLoans').textContent = s.activeLoans ?? 0;
    $('statPendingRequests').textContent = s.pendingRequests ?? 0;
  }

  function renderCategoryOptions() {
    const filterSelect = $('adminBookCategoryFilter');
    const prevFilter = filterSelect.value;
    filterSelect.innerHTML =
      '<option value="">Semua Kategori</option>' +
      adminState.categories
        .map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`)
        .join('');
    filterSelect.value = prevFilter;

    const formSelect = $('bookCategoryInput');
    const prevFormVal = formSelect.value;
    formSelect.innerHTML = adminState.categories
      .map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`)
      .join('');
    if (prevFormVal) formSelect.value = prevFormVal;
  }

  function renderBooksTable() {
    const q = ($('adminBookSearch').value || '').trim().toLowerCase();
    const cat = $('adminBookCategoryFilter').value;

    const filtered = adminState.books.filter((b) => {
      if (cat && b.category.toLowerCase() !== cat.toLowerCase()) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.publisher.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
      );
    });

    const tbody = $('adminBooksTableBody');
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-8 text-gray-light">Tidak ada buku yang cocok.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (b) => `
      <tr>
        <td>
          <div class="flex items-center gap-3">
            <img src="${escapeHtml(b.cover)}" alt="${escapeHtml(b.title)}" class="w-11 h-14 object-cover rounded-md border border-slate-200 shrink-0" />
            <div class="min-w-0">
              <div class="font-semibold text-black text-sm">${escapeHtml(b.title)}</div>
              <div class="text-xs text-gray-light">${escapeHtml(b.author)} &bull; ${escapeHtml(b.publisher)} (${b.year})</div>
              <div class="text-[11px] text-gray-light">ISBN: ${escapeHtml(b.isbn)}</div>
            </div>
          </div>
        </td>
        <td><span class="badge-chip">${escapeHtml(b.category)}</span></td>
        <td>
          <span class="badge-chip stock">${b.stockAvailable} / ${b.stockTotal}</span>
        </td>
        <td class="text-xs text-gray-700">${(b.pages || []).length} Halaman</td>
        <td>
          ${b.popular ? '<span class="admin-pill success">Populer</span>' : '<span class="admin-pill muted">Standar</span>'}
        </td>
        <td class="text-right whitespace-nowrap">
          <button type="button" class="btn-secondary text-xs mr-1" data-edit-book="${b.id}">Edit &amp; Isi</button>
          <button type="button" class="btn-danger-outline text-xs" data-delete-book="${b.id}">Hapus</button>
        </td>
      </tr>
    `
      )
      .join('');

    tbody.querySelectorAll('[data-edit-book]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-edit-book'));
        const book = adminState.books.find((x) => x.id === id);
        if (book) openBookEditorModal(book);
      });
    });

    tbody.querySelectorAll('[data-delete-book]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.getAttribute('data-delete-book'));
        const book = adminState.books.find((x) => x.id === id);
        if (!book) return;
        if (!window.confirm(`Hapus buku "${book.title}" dari database?`)) return;
        try {
          const res = await api('admin_delete_book', {
            method: 'POST',
            body: JSON.stringify({ id })
          });
          showToast(res.message, 'success');
          loadAdminData();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  function renderLoansTable() {
    const q = ($('adminLoanSearch').value || '').trim().toLowerCase();
    const statusFilter = $('adminLoanStatusFilter').value;

    const filtered = adminState.loans.filter((l) => {
      if (statusFilter && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.studentName.toLowerCase().includes(q) ||
        l.studentNim.toLowerCase().includes(q) ||
        l.studentProdi.toLowerCase().includes(q) ||
        l.bookTitle.toLowerCase().includes(q)
      );
    });

    const tbody = $('adminLoansTableBody');
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-8 text-gray-light">Belum ada data peminjaman buku.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (l) => `
      <tr>
        <td>
          <div class="font-semibold text-black text-sm">${escapeHtml(l.studentName)}</div>
          <div class="text-xs text-gray-light">${escapeHtml(l.studentNim)} &bull; ${escapeHtml(l.studentProdi)}</div>
        </td>
        <td>
          <div class="flex items-center gap-2">
            <img src="${escapeHtml(l.bookCover)}" alt="" class="w-9 h-11 object-cover rounded border border-slate-200 shrink-0" />
            <div>
              <div class="font-semibold text-black text-xs md:text-sm">${escapeHtml(l.bookTitle)}</div>
              <div class="text-[11px] text-gray-light">${escapeHtml(l.bookCategory)}</div>
            </div>
          </div>
        </td>
        <td class="text-xs">${formatDateId(l.borrowedAt)}</td>
        <td class="text-xs">${formatDateId(l.dueAt)}</td>
        <td>
          ${
            l.status === 'borrowed'
              ? '<span class="admin-pill warning">Dipinjam</span>'
              : `<span class="admin-pill success">Dikembalikan</span><div class="text-[11px] text-gray-light mt-0.5">${formatDateId(l.returnedAt)}</div>`
          }
        </td>
        <td class="text-right whitespace-nowrap">
          ${
            l.status === 'borrowed'
              ? `<button type="button" class="btn-primary-blue text-xs" data-return-loan="${l.id}">Tandai Kembali</button>`
              : '<span class="text-xs text-gray-light">Selesai</span>'
          }
        </td>
      </tr>
    `
      )
      .join('');

    tbody.querySelectorAll('[data-return-loan]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const loanId = Number(btn.getAttribute('data-return-loan'));
        if (!window.confirm('Tandai peminjaman ini sudah dikembalikan dan tambah stok buku?')) return;
        try {
          const res = await api('admin_return_loan', {
            method: 'POST',
            body: JSON.stringify({ loanId })
          });
          showToast(res.message, 'success');
          loadAdminData();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  function renderStudentsTable() {
    const q = ($('adminStudentSearch').value || '').trim().toLowerCase();
    const filtered = adminState.students.filter((s) => {
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.nim.toLowerCase().includes(q) ||
        s.prodi.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
      );
    });

    const tbody = $('adminStudentsTableBody');
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-8 text-gray-light">Tidak ada data mahasiswa.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (s) => `
      <tr>
        <td>
          <div class="font-semibold text-black text-sm">${escapeHtml(s.name)}</div>
          <div class="text-xs text-gray-light">NIM: ${escapeHtml(s.nim)}</div>
        </td>
        <td class="text-xs">${escapeHtml(s.prodi)}</td>
        <td>
          <div class="text-xs text-black">${escapeHtml(s.email)}</div>
          <div class="text-[11px] text-gray-light">${escapeHtml(s.phone || '-')}</div>
        </td>
        <td class="text-xs">${s.booksReadCount} Buku (${s.readMinutes} mnt)</td>
        <td><span class="badge-chip stock">${s.activeLoans} aktif</span></td>
        <td class="text-right whitespace-nowrap">
          <button type="button" class="btn-danger-outline text-xs" data-delete-student="${s.id}">Hapus</button>
        </td>
      </tr>
    `
      )
      .join('');

    tbody.querySelectorAll('[data-delete-student]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.getAttribute('data-delete-student'));
        const std = adminState.students.find((x) => x.id === id);
        if (!std) return;
        if (!window.confirm(`Hapus akun mahasiswa "${std.name}" (${std.nim}) dari database?`)) return;
        try {
          const res = await api('admin_delete_student', {
            method: 'POST',
            body: JSON.stringify({ id })
          });
          showToast(res.message, 'success');
          loadAdminData();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  function renderRequestsTable() {
    const tbody = $('adminRequestsTableBody');
    if (!adminState.requests.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-center py-8 text-gray-light">Belum ada permintaan pengadaan buku dari mahasiswa.</td></tr>`;
      return;
    }

    tbody.innerHTML = adminState.requests
      .map((r) => {
        const pill =
          r.status === 'approved'
            ? '<span class="admin-pill success">Disetujui</span>'
            : r.status === 'rejected'
            ? '<span class="admin-pill danger">Ditolak</span>'
            : '<span class="admin-pill warning">Pending</span>';

        return `
        <tr>
          <td>
            <div class="font-semibold text-black text-sm">${escapeHtml(r.studentName)}</div>
            <div class="text-xs text-gray-light">${escapeHtml(r.studentNim)} &bull; ${escapeHtml(r.studentProdi)}</div>
            <div class="text-[11px] text-gray-light">${formatDateId(r.createdAt)}</div>
          </td>
          <td>
            <div class="font-semibold text-black text-sm">${escapeHtml(r.title)}</div>
            <div class="text-xs text-gray-light">${escapeHtml(r.author)} &bull; ${escapeHtml(r.publisher)}</div>
          </td>
          <td class="text-xs text-gray-700">${escapeHtml(r.note || '-')}</td>
          <td>${pill}</td>
          <td class="text-right whitespace-nowrap">
            <button type="button" class="btn-secondary text-xs mr-1" data-req-status="${r.id}:approved">Setujui</button>
            <button type="button" class="btn-danger-outline text-xs" data-req-status="${r.id}:rejected">Tolak</button>
          </td>
        </tr>
      `;
      })
      .join('');

    tbody.querySelectorAll('[data-req-status]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const [idStr, status] = btn.getAttribute('data-req-status').split(':');
        try {
          const res = await api('admin_update_request', {
            method: 'POST',
            body: JSON.stringify({ id: Number(idStr), status })
          });
          showToast(res.message, 'success');
          loadAdminData();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  // Book Editor Modal + Dynamic Pages Editor
  function renderPagesEditor() {
    const container = $('bookPagesEditor');
    if (!adminState.editingPages.length) {
      adminState.editingPages = [''];
    }
    container.innerHTML = adminState.editingPages
      .map(
        (pageText, idx) => `
      <div class="admin-page-row">
        <div class="flex items-center justify-between mb-1">
          <span class="text-xs font-semibold text-gray-700">Halaman ${idx + 1}</span>
          ${
            adminState.editingPages.length > 1
              ? `<button type="button" class="text-xs text-red-600 font-semibold" data-remove-page="${idx}">Hapus Halaman</button>`
              : ''
          }
        </div>
        <textarea rows="3" data-page-idx="${idx}" placeholder="Tulis isi materi bab / halaman ${idx + 1}...">${escapeHtml(pageText)}</textarea>
      </div>
    `
      )
      .join('');

    container.querySelectorAll('textarea[data-page-idx]').forEach((ta) => {
      ta.addEventListener('input', () => {
        const idx = Number(ta.getAttribute('data-page-idx'));
        adminState.editingPages[idx] = ta.value;
      });
    });

    container.querySelectorAll('[data-remove-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-remove-page'));
        adminState.editingPages.splice(idx, 1);
        renderPagesEditor();
      });
    });
  }

  function openBookEditorModal(book = null) {
    $('adminBookFormError').classList.add('hidden');
    $('bookCoverFileInput').value = '';

    if (book) {
      $('adminBookModalTitle').textContent = 'Edit Buku & Isi E-Book';
      $('bookIdInput').value = String(book.id);
      $('bookTitleInput').value = book.title;
      $('bookAuthorInput').value = book.author;
      $('bookPublisherInput').value = book.publisher;
      $('bookCategoryInput').value = book.category;
      $('bookYearInput').value = String(book.year || 2024);
      $('bookIsbnInput').value = book.isbn || '';
      $('bookStockTotalInput').value = String(book.stockTotal || 3);
      $('bookStockAvailInput').value = String(book.stockAvailable ?? book.stockTotal ?? 3);
      $('bookCoverSelect').value = book.cover || 'public/images/covers/elektronika-digital-2.svg';
      $('bookCoverPreview').src = book.cover || 'public/images/covers/elektronika-digital-2.svg';
      $('bookPopularInput').checked = Boolean(book.popular);
      $('bookDescInput').value = book.description || '';
      adminState.editingPages = Array.isArray(book.pages) && book.pages.length ? [...book.pages] : [''];
    } else {
      $('adminBookModalTitle').textContent = 'Tambah Buku Baru';
      $('bookIdInput').value = '';
      $('bookTitleInput').value = '';
      $('bookAuthorInput').value = '';
      $('bookPublisherInput').value = 'Polnep Press';
      if (adminState.categories.length) {
        $('bookCategoryInput').value = adminState.categories[0].name;
      }
      $('bookYearInput').value = String(new Date().getFullYear());
      $('bookIsbnInput').value = '';
      $('bookStockTotalInput').value = '3';
      $('bookStockAvailInput').value = '3';
      $('bookCoverSelect').value = 'public/images/covers/elektronika-digital-2.svg';
      $('bookCoverPreview').src = 'public/images/covers/elektronika-digital-2.svg';
      $('bookPopularInput').checked = false;
      $('bookDescInput').value = '';
      adminState.editingPages = ['Bab 1: Pendahuluan. '];
    }

    renderPagesEditor();
    $('adminBookModal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeBookEditorModal() {
    $('adminBookModal').classList.add('hidden');
    document.body.style.overflow = '';
  }

  function switchTab(tabName) {
    adminState.activeTab = tabName;
    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-admin-tab') === tabName);
    });
    $('tabPanelBooks').classList.toggle('hidden', tabName !== 'books');
    $('tabPanelLoans').classList.toggle('hidden', tabName !== 'loans');
    $('tabPanelStudents').classList.toggle('hidden', tabName !== 'students');
    $('tabPanelRequests').classList.toggle('hidden', tabName !== 'requests');
  }

  function bindEvents() {
    // Gate login
    $('toggleGateAdminPass').addEventListener('change', (e) => {
      $('gateAdminPass').type = e.target.checked ? 'text' : 'password';
    });

    $('fillGateAdminBtn').addEventListener('click', () => {
      $('gateAdminId').value = 'admin';
      $('gateAdminPass').value = 'admin123';
    });

    $('adminGateLoginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = $('gateAdminError');
      errBox.classList.add('hidden');
      try {
        const res = await api('auth_admin_login', {
          method: 'POST',
          body: JSON.stringify({
            identifier: $('gateAdminId').value,
            password: $('gateAdminPass').value
          })
        });
        showToast(res.message, 'success');
        await loadAdminData();
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      }
    });

    // Logout
    $('adminLogoutBtn').addEventListener('click', async () => {
      try {
        await api('auth_logout', {
          method: 'POST',
          body: JSON.stringify({ scope: 'admin' })
        });
        setLoggedInUI(false);
        showToast('Anda telah keluar dari Panel Admin.', 'info');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    // Tabs
    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-admin-tab')));
    });

    // Filters
    $('adminBookSearch').addEventListener('input', renderBooksTable);
    $('adminBookCategoryFilter').addEventListener('change', renderBooksTable);
    $('adminLoanSearch').addEventListener('input', renderLoansTable);
    $('adminLoanStatusFilter').addEventListener('change', renderLoansTable);
    $('adminStudentSearch').addEventListener('input', renderStudentsTable);

    // Book Modal
    $('openAddBookBtn').addEventListener('click', () => openBookEditorModal(null));
    $('closeAdminBookModalBtn').addEventListener('click', closeBookEditorModal);
    $('cancelAdminBookBtn').addEventListener('click', closeBookEditorModal);
    $('adminBookModal').addEventListener('click', (e) => {
      if (e.target === $('adminBookModal')) closeBookEditorModal();
    });

    $('addBookPageBtn').addEventListener('click', () => {
      adminState.editingPages.push(`Bab ${adminState.editingPages.length + 1}: `);
      renderPagesEditor();
    });

    $('bookCoverSelect').addEventListener('input', (e) => {
      const val = e.target.value.trim();
      if (val) $('bookCoverPreview').src = val;
    });

    $('bookCoverFileInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) {
        $('bookCoverPreview').src = URL.createObjectURL(file);
      }
    });

    $('adminBookForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = $('adminBookFormError');
      errBox.classList.add('hidden');

      const fd = new FormData();
      fd.append('id', $('bookIdInput').value);
      fd.append('title', $('bookTitleInput').value);
      fd.append('author', $('bookAuthorInput').value);
      fd.append('publisher', $('bookPublisherInput').value);
      fd.append('category', $('bookCategoryInput').value);
      fd.append('year', $('bookYearInput').value);
      fd.append('isbn', $('bookIsbnInput').value);
      fd.append('stockTotal', $('bookStockTotalInput').value);
      fd.append('stockAvailable', $('bookStockAvailInput').value);
      fd.append('cover', $('bookCoverSelect').value);
      fd.append('popular', $('bookPopularInput').checked ? '1' : '0');
      fd.append('description', $('bookDescInput').value);
      fd.append('pages', JSON.stringify(adminState.editingPages));

      const coverFile = $('bookCoverFileInput').files?.[0];
      if (coverFile) {
        fd.append('coverFile', coverFile);
      }

      try {
        const res = await api('admin_save_book', {
          method: 'POST',
          body: fd
        });
        showToast(res.message, 'success');
        closeBookEditorModal();
        await loadAdminData();
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    if (document.body.dataset.adminLoggedIn === '1') {
      loadAdminData();
    }
  });
})();
