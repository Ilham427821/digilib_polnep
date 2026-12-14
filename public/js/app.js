(() => {
  const ASSET_BASE = document.body.hasAttribute('data-asset-base')
    ? document.body.getAttribute('data-asset-base')
    : 'public/';

  function resolveAsset(pathStr) {
    if (!pathStr) return `${ASSET_BASE}images/covers/elektronika-digital-2.svg`;
    const str = String(pathStr);
    if (/^https?:\/\//i.test(str) || str.startsWith('data:')) return str;
    if (ASSET_BASE === '') {
      if (str.startsWith('public/')) return str.slice('public/'.length);
      return str.startsWith('/') ? str.slice(1) : str;
    }
    if (ASSET_BASE === '/') {
      if (str.startsWith('public/')) return '/' + str.slice('public/'.length);
      return str.startsWith('/') ? str : '/' + str;
    }
    if (str.startsWith('/images/')) return ASSET_BASE + str.slice(1);
    if (str.startsWith('images/')) return ASSET_BASE + str;
    return str;
  }

  const LIBRARY_NEWS = [
    {
      id: 'news-1',
      tag: 'PELATIHAN',
      theme: 'blue',
      title: 'Pelatihan aplikasi digital',
      date: 'Rabu, 13 Mei 2026 12:59',
      org: 'SMA Islam Al Azhar 18 Grand Wisata',
      keyword: 'Elektronika',
      summary:
        'Kegiatan pelatihan pemanfaatan aplikasi perpustakaan digital untuk mendukung literasi membaca siswa dan guru secara interaktif melalui perangkat mobile maupun web.'
    },
    {
      id: 'news-2',
      tag: 'SOSIALISASI',
      theme: 'amber',
      title: 'Tingkatkan Profesionalisme, Muspera Kemenhut Gelar Sosialisasi Perpustakaan Digital',
      date: 'Jumat, 17 April 2026 08:24',
      org: 'Pusat Data dan Informasi Sekretariat Jenderal Kemenhut',
      keyword: 'Kepemimpinan',
      summary:
        'Sosialisasi pemanfaatan layanan e-book dan katalog digital untuk mempercepat akses referensi kerja, meningkatkan profesionalisme pustakawan, dan mendukung transformasi digital.'
    },
    {
      id: 'news-3',
      tag: 'WORKSHOP',
      theme: 'green',
      title: 'Workshop Mendeley: Solusi Mudah dan Tepat Mengelola Referensi Tugas Akhir',
      date: 'Kamis, 02 April 2026 13:49',
      org: 'ITB Ahmad Dahlan Jakarta',
      keyword: 'Teknik',
      summary:
        'Pelatihan intensif penggunaan manajemen referensi Mendeley yang terintegrasi dengan koleksi e-book perpustakaan digital untuk membantu mahasiswa menyusun skripsi dan tugas akhir.'
    },
    {
      id: 'news-4',
      tag: 'LITERASI',
      theme: 'blue',
      title: 'Sosialisasi Aplikasi Perpustakaan Digital i-Pusbuleleng',
      date: 'Senin, 23 Februari 2026 12:26',
      org: 'Dinas Arsip dan Perpustakaan Kabupaten Buleleng',
      keyword: 'Perairan',
      summary:
        'Pengenalan fitur peminjaman e-book, baca offline di Rak Buku, serta pencarian cepat lintas kategori bagi civitas akademika dan masyarakat umum.'
    },
    {
      id: 'news-5',
      tag: 'WORKSHOP',
      theme: 'amber',
      title: 'Workshop Mendeley: "Mudah dan Tepat Mengelola Referensi Tugas Akhir"',
      date: 'Kamis, 12 Februari 2026 08:55',
      org: 'ITB Ahmad Dahlan Jakarta',
      keyword: 'Listrik',
      summary:
        'Sesi praktik langsung sitasi otomatis, penyusunan daftar pustaka sesuai pedoman akademik, serta pencarian sumber e-book terpercaya di perpustakaan digital.'
    },
    {
      id: 'news-6',
      tag: 'WEBINAR',
      theme: 'green',
      title: 'UPT Perpustakaan ITB Ahmad Dahlan Jakarta Selenggarakan Webinar Literasi Digital',
      date: 'Jumat, 30 Januari 2026 09:02',
      org: 'ITB Ahmad Dahlan Jakarta',
      keyword: 'Tata Boga',
      summary:
        'Webinar terbuka membahas strategi pencarian literatur ilmiah yang akurat, pemanfaatan fitur Pencarian Kalimat, serta etika sitasi karya ilmiah di era digital.'
    },
    {
      id: 'news-7',
      tag: 'KEGIATAN',
      theme: 'blue',
      title: 'Sosialisasi Perpustakaan Digital "Perpustakaan Nagari Sulit Air"',
      date: 'Senin, 26 Januari 2026 13:59',
      org: 'Perpustakaan Nagari Sulit Air',
      keyword: 'Astronomi',
      summary:
        'Kolaborasi perluasan akses bacaan digital untuk mendukung minat baca generasi muda melalui koleksi buku sains, teknologi, dan ilmu terapan.'
    }
  ];

  const HERO_SLIDES = [
    {
      badge: 'Polnep Digital Library',
      title: 'Temukan Buku Favoritmu',
      sub: 'Akses ribuan koleksi e-book akademik Politeknik Negeri Pontianak kapan saja.'
    },
    {
      badge: 'Baca Offline & Online',
      title: 'Pinjam & Baca di Rak Buku',
      sub: 'Kelola daftar pinjaman, riwayat baca, dan buku favorit langsung dari satu aplikasi.'
    }
  ];

  const state = {
    categories: [],
    popularBooks: [],
    allBooks: [],
    stats: { koleksi: 1110, kunjungan: 744, pembaca: 0, eksemplar: 3603 },
    leaderboard: [],
    student: null,
    admin: null,
    shelf: { loans: [], bookmarks: [], readingHistory: [] },
    activeCategory: null,
    searchQuery: '',
    searchField: 'umum',
    viewMode: 'home', // 'home' | 'catalog' | 'news' | 'shelf' | 'profile'
    activeShelfTab: 'loans',
    activePageShelfTab: 'loans',
    shelfBannerDismissed: false,
    heroSlideIndex: 0,
    ktmFileName: '',
    gliders: {},
    reader: {
      book: null,
      pageIndex: 0,
      fontSize: 16,
      themeIndex: 0
    }
  };

  const READER_THEMES = ['', 'theme-sepia', 'theme-dark'];
  let catalogRequestSeq = 0;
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
    const dt = new Date(String(iso).replace(' ', 'T'));
    if (Number.isNaN(dt.getTime())) return iso;
    return dt.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  function getInitials(name) {
    return String(name || 'M')
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }

  function showToast(message, type = 'info') {
    const container = $('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  let usingOfflineFallback =
    document.body.getAttribute('data-static-mode') === '1' ||
    window.location.protocol === 'file:';

  async function api(url, options = {}) {
    if (usingOfflineFallback && typeof window.digilibLocalApi === 'function') {
      return window.digilibLocalApi(url, options);
    }
    try {
      const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        ...options
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('NON_JSON_RESPONSE');
      }
      const data = await res.json().catch(() => null);
      if (!data) {
        throw new Error('INVALID_JSON_RESPONSE');
      }
      if (!res.ok) {
        if ((res.status === 404 || res.status === 405 || res.status >= 500) && typeof window.digilibLocalApi === 'function') {
          usingOfflineFallback = true;
          return window.digilibLocalApi(url, options);
        }
        throw new Error(data.error || 'Terjadi kesalahan pada server.');
      }
      return data;
    } catch (err) {
      const isNetworkOrStatic =
        err.message === 'NON_JSON_RESPONSE' ||
        err.message === 'INVALID_JSON_RESPONSE' ||
        err instanceof TypeError ||
        /failed to fetch|networkerror/i.test(String(err.message || ''));
      if (isNetworkOrStatic && typeof window.digilibLocalApi === 'function') {
        usingOfflineFallback = true;
        return window.digilibLocalApi(url, options);
      }
      throw err;
    }
  }

  function openModal(id) {
    const el = $(id);
    if (!el) return;
    el.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    const el = $(id);
    if (!el) return;
    el.classList.add('hidden');
    if (document.querySelectorAll('.modal-overlay:not(.hidden)').length === 0) {
      document.body.style.overflow = '';
    }
  }

  function initGlider(key, selector) {
    const el = document.querySelector(selector);
    if (!el || typeof window.Glider !== 'function') return;
    if (state.gliders[key] && typeof state.gliders[key].destroy === 'function') {
      try {
        state.gliders[key].destroy();
      } catch {}
    }
    state.gliders[key] = new window.Glider(el, {
      slidesToScroll: 1,
      slidesToShow: 3.3,
      draggable: true,
      responsive: [
        {
          breakpoint: 775,
          settings: {
            slidesToShow: 'auto',
            slidesToScroll: 'auto',
            itemWidth: 150,
            duration: 0.25
          }
        },
        {
          breakpoint: 1024,
          settings: {
            slidesToShow: 6,
            slidesToScroll: 1,
            itemWidth: 150,
            duration: 0.25
          }
        }
      ]
    });
  }

  function createBookCardHtml(book, wrapClass = 'p-1 md:p-2') {
    const borrowed = (state.shelf.loans || []).some((l) => String(l.bookId) === String(book.id));
    const coverSrc = resolveAsset(book.cover);
    return `
      <div class="${wrapClass}">
        <div data-book-id="${escapeHtml(book.id)}" role="button" tabindex="0" class="book-card-item rounded-xl border border-slate-50 shadow-md hover:shadow-lg duration-150 ease-out cursor-pointer bg-white">
          <div class="h-[170px] overflow-hidden relative">
            <img src="${escapeHtml(coverSrc)}" alt="${escapeHtml(book.title)}" class="img-responsive rounded-xl w-full h-full object-cover" loading="lazy" />
            ${borrowed ? '<span class="absolute top-2 right-2 bg-digilib-primary text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">Dipinjam</span>' : ''}
          </div>
          <div class="p-2 min-h-[120px]">
            <div class="title-book text-sm text-black font-semibold line-clamp-2">${escapeHtml(book.title)}</div>
            <div class="author mt-1 text-xs text-gray-light line-clamp-1">${escapeHtml(book.author)}</div>
            <div class="publisher mt-1 text-xs text-gray-light line-clamp-1">${escapeHtml(book.publisher)}</div>
            <div class="stock mt-1 text-sm text-primary font-semibold">Stok: ${book.stockAvailable}/${book.stockTotal}</div>
          </div>
        </div>
      </div>
    `;
  }

  function bindBookCardClicks(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll('.book-card-item').forEach((card) => {
      const handler = () => openBookDetail(card.getAttribute('data-book-id'));
      card.addEventListener('click', handler);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handler();
        }
      });
    });
  }

  // ==================== VIEW SWITCHING ====================
  function setActiveNavStates(mode) {
    document.querySelectorAll('.mobile-nav-btn').forEach((b) => {
      const target = b.getAttribute('data-nav');
      b.classList.toggle('active', target === mode);
    });
    if ($('desktopNewsBtn')) $('desktopNewsBtn').classList.toggle('active', mode === 'news');
    if ($('desktopShelfBtn')) $('desktopShelfBtn').classList.toggle('active', mode === 'shelf');
  }

  function showMainView(mode) {
    state.viewMode = mode;
    const views = {
      home: $('homeView'),
      catalog: $('catalogView'),
      news: $('newsView'),
      shelf: $('shelfView'),
      profile: $('profileView')
    };
    Object.entries(views).forEach(([key, el]) => {
      if (el) el.classList.toggle('hidden', key !== mode);
    });
    setActiveNavStates(mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== NAVBAR & HERO RENDERING ====================
  function renderHeroSlide(index) {
    const slide = HERO_SLIDES[index % HERO_SLIDES.length];
    state.heroSlideIndex = index % HERO_SLIDES.length;
    if ($('heroSlideBadge')) $('heroSlideBadge').textContent = slide.badge;
    if ($('heroSlideTitle')) $('heroSlideTitle').textContent = slide.title;
    if ($('heroSlideSub')) $('heroSlideSub').textContent = slide.sub;
    document.querySelectorAll('.hero-dot').forEach((dot) => {
      dot.classList.toggle('active', Number(dot.getAttribute('data-slide')) === state.heroSlideIndex);
    });
  }

  function renderNavbarAuth() {
    const guestWrap = $('guestAuthActions');
    const avatarWrap = $('userAvatarWrap');
    const mobileLabel = $('mobileAccountLabel');
    const adminLink = $('adminPanelLink');
    const heroAuthBtn = $('heroAuthBtn');

    if (adminLink) {
      adminLink.classList.toggle('hidden', !state.admin);
    }

    if (!state.student) {
      if (guestWrap) guestWrap.classList.remove('hidden');
      if (avatarWrap) avatarWrap.classList.add('hidden');
      if ($('userDropdownMenu')) $('userDropdownMenu').classList.add('hidden');
      if (mobileLabel) mobileLabel.textContent = 'Profil';
      if (heroAuthBtn) heroAuthBtn.textContent = 'Masuk / Daftar';
      return;
    }

    if (guestWrap) guestWrap.classList.add('hidden');
    if (avatarWrap) avatarWrap.classList.remove('hidden');

    const initials = getInitials(state.student.name);
    const shortName = state.student.name.split(' ')[0];

    $('userAvatarInitials').textContent = initials;
    $('userAvatarName').textContent = `Welcome, ${shortName}`;
    $('dropdownStudentName').textContent = state.student.name;
    $('dropdownStudentNim').textContent = `${state.student.nim} • ${state.student.prodi}`;
    if (mobileLabel) mobileLabel.textContent = shortName;
    if (heroAuthBtn) heroAuthBtn.textContent = 'Buka Rak Buku';
  }

  function renderCategories() {
    const catEl = $('category');
    if (!catEl) return;
    const bgClasses = ['bg-purple', 'bg-gold', 'bg-blue', 'bg-tosca', 'bg-red', 'bg-green'];

    catEl.innerHTML = state.categories
      .slice(0, 6)
      .map((cat, idx) => {
        const bg = cat.bgClass || bgClasses[idx % bgClasses.length];
        return `
          <button type="button" data-category-name="${escapeHtml(cat.name)}" class="category-btn text-left px-4 py-3 ${bg} text-sm text-white font-semibold rounded-lg truncate hover:opacity-90 duration-150 cursor-pointer">
            ${escapeHtml(cat.name)}
          </button>
        `;
      })
      .join('');

    catEl.querySelectorAll('.category-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        openCatalogView({ category: btn.getAttribute('data-category-name'), query: '' });
      });
    });
  }

  function renderPopularBooks() {
    const container = $('buku_populer');
    if (!container) return;
    container.innerHTML = state.popularBooks.map((b) => createBookCardHtml(b)).join('');
    initGlider('popular', '.book-popular');
    bindBookCardClicks(container);
  }

  function renderLastRead() {
    const container = $('book_last_read');
    if (!container) return;
    let booksToShow = [];

    if (state.student && state.shelf.readingHistory && state.shelf.readingHistory.length > 0) {
      booksToShow = state.shelf.readingHistory.map((h) => h.book);
    } else {
      booksToShow = state.allBooks.slice(6, 12);
      if (booksToShow.length === 0) booksToShow = state.popularBooks;
    }

    container.innerHTML = booksToShow.map((b) => createBookCardHtml(b)).join('');
    initGlider('lastRead', '.book-last-read');
    bindBookCardClicks(container);
  }

  function renderAssets() {
    if ($('koleksi_judul')) $('koleksi_judul').innerHTML = `Koleksi<br>${state.stats.koleksi}`;
    if ($('kunjungan')) $('kunjungan').innerHTML = `Kunjungan<br>${state.stats.kunjungan}`;
    if ($('pembaca')) $('pembaca').innerHTML = `Pembaca<br>${state.stats.pembaca}`;
    if ($('koleksi_exemplar')) $('koleksi_exemplar').innerHTML = `Exemplar<br>${state.stats.eksemplar}`;
  }

  function renderBestReaders() {
    const container = $('pembaca_terbaik');
    if (!container) return;
    const avatarImg = resolveAsset('public/images/KBK2892267_Login_grey.webp');
    container.innerHTML = state.leaderboard
      .map((r) => `
        <div class="p-1">
          <div class="p-3 cursor-pointer reader-item" data-reader-id="${escapeHtml(r.id)}">
            <div class="rounded-full overflow-hidden h-20 w-20 mx-auto bg-slate-100 flex items-center justify-center border border-slate-100">
              <img src="${escapeHtml(avatarImg)}" alt="${escapeHtml(r.name)}" class="w-full h-full object-cover" />
            </div>
            <div class="text-center mt-2">
              <div class="title-book text-sm md:text-base text-black font-semibold line-clamp-1">${escapeHtml(r.name)}</div>
              <div class="mt-1 text-xs md:text-sm text-gray-light line-clamp-1">${r.booksReadCount} Buku</div>
              <div class="publisher mt-1 text-xs text-gray-light line-clamp-1">${escapeHtml(r.durasi || '0 Menit')}</div>
            </div>
          </div>
        </div>
      `)
      .join('');

    initGlider('readers', '.pembaca-terbaik');
    container.querySelectorAll('.reader-item').forEach((item) => {
      item.addEventListener('click', openLeaderboardModal);
    });
  }

  function renderExtraHomepageSections() {
    const root = $('extraHomepageSections');
    if (!root) return;
    const sections = [
      {
        id: 'Teknik Mesin',
        title: 'Teknik Elektronika & Mesin',
        books: state.allBooks.filter((b) => b.category === 'Teknik Mesin')
      },
      {
        id: 'Tata Boga',
        title: 'Tata Boga & Kuliner',
        books: state.allBooks.filter((b) => b.category === 'Tata Boga')
      },
      {
        id: 'PERKAPALAN',
        title: 'Perkapalan, Perairan & Sains',
        books: state.allBooks.filter((b) => ['PERKAPALAN', 'Perairan', 'Astronomi', 'Kepemimpinan'].includes(b.category))
      }
    ];

    root.innerHTML = sections
      .map((sec, idx) => `
        <div class="flex justify-between px-4 items-center mt-4 md:mt-6 mb-2">
          <h3 class="text-base md:text-lg text-black font-semibold truncate">${escapeHtml(sec.title)}</h3>
          <button type="button" data-section-cat="${escapeHtml(sec.id)}" class="see-all-section text-xs md:text-sm font-medium text-primary hover:opacity-50 duration-150">Lihat Semua</button>
        </div>
        <div class="pl-4 md:px-4">
          <div class="book-popular-extra-${idx}" id="extra_sec_${idx}">
            ${sec.books.map((b) => createBookCardHtml(b)).join('')}
          </div>
        </div>
      `)
      .join('');

    sections.forEach((_sec, idx) => {
      initGlider(`extra-${idx}`, `.book-popular-extra-${idx}`);
      bindBookCardClicks($(`extra_sec_${idx}`));
    });

    root.querySelectorAll('.see-all-section').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-section-cat');
        openCatalogView({ category: cat === 'PERKAPALAN' ? null : cat, query: '' });
      });
    });
  }

  // ==================== HOME / CATALOG / SEARCH VIEWS ====================
  function syncSearchControls(queryVal, fieldVal) {
    if ($('searchInputDesktop')) $('searchInputDesktop').value = queryVal;
    if ($('searchInputMobile')) $('searchInputMobile').value = queryVal;
    if ($('catalogSearchInput')) $('catalogSearchInput').value = queryVal;
    if ($('searchFieldDesktop')) $('searchFieldDesktop').value = fieldVal;
    if ($('searchFieldMobile')) $('searchFieldMobile').value = fieldVal;
    if ($('catalogSearchClearBtn')) {
      $('catalogSearchClearBtn').classList.toggle('hidden', !String(queryVal || '').trim());
    }
    document.querySelectorAll('[data-search-tab]').forEach((btn) => {
      const active = btn.getAttribute('data-search-tab') === fieldVal;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function openHomeView() {
    state.activeCategory = null;
    state.searchQuery = '';
    syncSearchControls('', state.searchField);
    showMainView('home');
  }

  async function openCatalogView({ category = null, query = '', field = state.searchField || 'umum', focusInput = false } = {}) {
    state.activeCategory = category;
    state.searchQuery = query;
    state.searchField = field;

    syncSearchControls(query, field);
    showMainView('catalog');

    if (focusInput && $('catalogSearchInput')) {
      setTimeout(() => $('catalogSearchInput').focus(), 60);
    }

    const chipsEl = $('catalogCategoryChips');
    const allChip = `<button type="button" data-chip="all" class="px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${!category ? 'bg-digilib-primary text-white' : 'bg-slate-100 text-black'}">Semua</button>`;
    const catChips = state.categories
      .map((c) => {
        const active = category && category.toLowerCase() === c.name.toLowerCase();
        return `<button type="button" data-chip="${escapeHtml(c.name)}" class="px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${active ? 'bg-digilib-primary text-white' : 'bg-slate-100 text-black'}">${escapeHtml(c.name)}</button>`;
      })
      .join('');
    chipsEl.innerHTML = allChip + catChips;

    chipsEl.querySelectorAll('[data-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-chip');
        openCatalogView({
          category: val === 'all' ? null : val,
          query: state.searchQuery,
          field: state.searchField
        });
      });
    });

    const params = new URLSearchParams();
    params.set('action', 'books');
    if (category) params.set('category', category);
    if (query.trim()) {
      params.set('q', query.trim());
      params.set('field', field);
    }

    const reqSeq = ++catalogRequestSeq;
    try {
      const res = await api(`api.php?${params.toString()}`);
      if (reqSeq !== catalogRequestSeq) return;
      const books = res.books || [];

      if (query.trim()) {
        $('catalogTitle').textContent = `Hasil Pencarian: "${query.trim()}"`;
        $('catalogSubtitle').textContent = `${books.length} buku ditemukan (${field === 'kalimat' ? 'Pencarian Kalimat' : 'Pencarian Umum'})`;
      } else if (category) {
        $('catalogTitle').textContent = `Kategori: ${category}`;
        $('catalogSubtitle').textContent = `${books.length} buku tersedia di kategori ini`;
      } else {
        $('catalogTitle').textContent = 'Semua Koleksi Buku';
        $('catalogSubtitle').textContent = `${books.length} koleksi buku digital Polnep`;
      }

      const grid = $('catalogGrid');
      if (books.length === 0) {
        grid.innerHTML = `
          <div class="col-span-full text-center py-12 border border-dashed border-gray-200 rounded-xl">
            <p class="text-sm font-semibold text-black">Buku tidak ditemukan.</p>
            <p class="text-xs text-gray-light mt-1">Coba ubah kata kunci atau pilih kategori lain.</p>
          </div>
        `;
      } else {
        grid.innerHTML = books.map((b) => createBookCardHtml(b, '')).join('');
        bindBookCardClicks(grid);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // ==================== BERITA VIEW (Figma Page Berita) ====================
  function openNewsView() {
    renderNewsList();
    showMainView('news');
  }

  function renderNewsList() {
    const container = $('newsList');
    if (!container) return;
    container.innerHTML = LIBRARY_NEWS.map((item) => `
      <button type="button" class="news-card" data-news-id="${escapeHtml(item.id)}">
        <div class="news-thumb ${item.theme === 'amber' ? 'amber' : item.theme === 'green' ? 'green' : ''}">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style="margin-bottom:4px;">
            <rect x="4" y="3" width="16" height="18" rx="2.5" stroke="currentColor" stroke-width="1.8" />
            <path d="M8 8H16M8 12H16M8 16H12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
          <span>${escapeHtml(item.tag)}</span>
        </div>
        <div class="news-body">
          <h3>${escapeHtml(item.title)}</h3>
          <div class="news-date">${escapeHtml(item.date)}</div>
          <div class="news-org">${escapeHtml(item.org)}</div>
        </div>
      </button>
    `).join('');

    container.querySelectorAll('.news-card').forEach((card) => {
      card.addEventListener('click', () => {
        const newsId = card.getAttribute('data-news-id');
        const item = LIBRARY_NEWS.find((n) => n.id === newsId);
        if (item) openNewsDetail(item);
      });
    });
  }

  function openNewsDetail(item) {
    const content = $('newsDetailContent');
    if (!content) return;
    content.innerHTML = `
      <span class="badge-chip stock">${escapeHtml(item.tag)}</span>
      <h3 class="modal-heading" style="margin-top:10px;padding-right:28px;">${escapeHtml(item.title)}</h3>
      <p class="modal-sub" style="margin-bottom:6px;">${escapeHtml(item.date)} &bull; <strong>${escapeHtml(item.org)}</strong></p>
      <p class="book-detail-desc" style="margin-top:12px;">${escapeHtml(item.summary)}</p>
      <div class="book-detail-actions">
        <button type="button" class="btn-primary-blue" id="newsExploreBtn">Cari Buku Terkait (${escapeHtml(item.keyword)})</button>
        <button type="button" class="btn-secondary" data-close-news="1">Tutup</button>
      </div>
    `;
    $('newsExploreBtn').addEventListener('click', () => {
      closeModal('newsDetailModal');
      openCatalogView({ category: null, query: item.keyword, field: 'umum' });
    });
    content.querySelector('[data-close-news]').addEventListener('click', () => closeModal('newsDetailModal'));
    openModal('newsDetailModal');
  }

  // ==================== RAK BUKU VIEW (Figma Page Rak Buku) ====================
  function openShelfPageView(tab = state.activePageShelfTab || 'loans') {
    state.activePageShelfTab = tab;
    if ($('shelfInfoBanner')) {
      $('shelfInfoBanner').classList.toggle('hidden', state.shelfBannerDismissed);
    }
    document.querySelectorAll('[data-page-shelf-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-page-shelf-tab') === tab);
    });
    renderShelfPageContent();
    showMainView('shelf');
  }

  function renderShelfPageContent() {
    const container = $('shelfPageContent');
    if (!container) return;

    if (!state.student) {
      container.innerHTML = `
        <div class="empty-state-card">
          <h4>Masuk untuk melihat Rak Buku Anda</h4>
          <p>Silakan masuk ke akun mahasiswa Polnep atau daftar akun baru agar bisa meminjam, menyimpan favorit, dan membaca e-book.</p>
          <div class="empty-state-actions">
            <button type="button" class="btn-primary-blue" id="shelfGuestLoginBtn">Masuk</button>
            <button type="button" class="btn-secondary" id="shelfGuestRegisterBtn">Daftar Akun Baru</button>
          </div>
        </div>
      `;
      $('shelfGuestLoginBtn').addEventListener('click', () => openAuthModal('login'));
      $('shelfGuestRegisterBtn').addEventListener('click', () => openAuthModal('register'));
      return;
    }

    const tab = state.activePageShelfTab;

    if (tab === 'loans') {
      const loans = state.shelf.loans || [];
      if (!loans.length) {
        container.innerHTML = `
          <div class="empty-state-card">
            <h4>Rak Buku Masih Kosong</h4>
            <p>Belum ada buku yang sedang Anda pinjam. Cari koleksi di Beranda atau Pencarian Buku lalu klik Pinjam Buku.</p>
            <div class="empty-state-actions">
              <button type="button" class="btn-primary-blue" id="shelfExploreBooksBtn">Cari Buku Sekarang</button>
            </div>
          </div>
        `;
        $('shelfExploreBooksBtn').addEventListener('click', () => openCatalogView({ category: null, query: '' }));
        return;
      }

      container.innerHTML = `
        <div class="rak-book-grid">
          ${loans.map((loan) => `
            <div class="rak-book-card">
              <img class="rak-book-cover" src="${escapeHtml(resolveAsset(loan.book.cover))}" alt="${escapeHtml(loan.book.title)}" />
              <div class="rak-book-info">
                <h4>${escapeHtml(loan.book.title)}</h4>
                <div class="rak-book-meta">${escapeHtml(loan.book.author)}</div>
                <div class="rak-book-meta">${escapeHtml(loan.book.publisher)}</div>
                <div class="rak-book-meta">Jatuh tempo: ${formatDateId(loan.dueAt)}</div>
                <span class="rak-offline-badge">&#10003; Buku tersedia offline</span>
                <div class="rak-card-actions">
                  <button type="button" class="btn-danger-outline" data-page-return="${escapeHtml(loan.book.id)}">Kembalikan</button>
                  <button type="button" class="btn-primary-blue" data-page-read="${escapeHtml(loan.book.id)}">Baca</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } else if (tab === 'history') {
      const history = state.shelf.readingHistory || [];
      if (!history.length) {
        container.innerHTML = `
          <div class="empty-state-card">
            <h4>Belum Ada Riwayat Bacaan</h4>
            <p>Buku yang pernah Anda baca akan tampil di sini agar mudah dilanjutkan.</p>
            <div class="empty-state-actions">
              <button type="button" class="btn-primary-blue" id="shelfExploreHistBtn">Jelajahi Koleksi</button>
            </div>
          </div>
        `;
        $('shelfExploreHistBtn').addEventListener('click', () => openCatalogView({ category: null, query: '' }));
        return;
      }

      container.innerHTML = `
        <div class="rak-book-grid">
          ${history.map((h) => `
            <div class="rak-book-card">
              <img class="rak-book-cover" src="${escapeHtml(resolveAsset(h.book.cover))}" alt="${escapeHtml(h.book.title)}" />
              <div class="rak-book-info">
                <h4>${escapeHtml(h.book.title)}</h4>
                <div class="rak-book-meta">${escapeHtml(h.book.author)}</div>
                <div class="rak-book-meta">Terakhir dibaca: ${formatDateId(h.lastReadAt)} &bull; Hal. ${(h.lastPage || 0) + 1}</div>
                <div class="rak-card-actions">
                  <button type="button" class="btn-primary-blue" data-page-read="${escapeHtml(h.book.id)}" data-page-idx="${h.lastPage || 0}">Lanjut Baca</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } else if (tab === 'bookmarks') {
      const ids = state.shelf.bookmarks || [];
      const books = ids.map((id) => state.allBooks.find((b) => String(b.id) === String(id))).filter(Boolean);
      if (!books.length) {
        container.innerHTML = `
          <div class="empty-state-card">
            <h4>Belum Ada Buku Favorit</h4>
            <p>Tandai buku favorit Anda dari halaman detail buku agar tersimpan di sini.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div class="rak-book-grid">
          ${books.map((b) => `
            <div class="rak-book-card">
              <img class="rak-book-cover" src="${escapeHtml(resolveAsset(b.cover))}" alt="${escapeHtml(b.title)}" />
              <div class="rak-book-info">
                <h4>${escapeHtml(b.title)}</h4>
                <div class="rak-book-meta">${escapeHtml(b.author)}</div>
                <div class="rak-book-meta">${escapeHtml(b.publisher)}</div>
                <div class="rak-card-actions">
                  <button type="button" class="btn-secondary" data-page-detail="${escapeHtml(b.id)}">Detail</button>
                  <button type="button" class="btn-primary-blue" data-page-read="${escapeHtml(b.id)}">Baca</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    container.querySelectorAll('[data-page-read]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bId = btn.getAttribute('data-page-read');
        const pg = Number(btn.getAttribute('data-page-idx') || 0);
        const book = state.allBooks.find((b) => String(b.id) === String(bId));
        if (book) openReader(book, pg);
      });
    });

    container.querySelectorAll('[data-page-return]').forEach((btn) => {
      btn.addEventListener('click', () => handleReturn(btn.getAttribute('data-page-return')));
    });

    container.querySelectorAll('[data-page-detail]').forEach((btn) => {
      btn.addEventListener('click', () => openBookDetail(btn.getAttribute('data-page-detail')));
    });
  }

  // ==================== PROFIL VIEW (Figma Profile Page) ====================
  function openProfilePageView() {
    renderProfilePageContent();
    showMainView('profile');
  }

  function renderProfilePageContent() {
    const container = $('profilePageContent');
    if (!container) return;

    if (!state.student) {
      container.innerHTML = `
        <div class="empty-state-card">
          <h4>Anda Belum Masuk</h4>
          <p>Masuk atau daftar akun Polnep Digital Library untuk mengakses profil, riwayat baca, dan permintaan buku.</p>
          <div class="empty-state-actions">
            <button type="button" class="btn-primary-blue" id="profileGuestLoginBtn">Masuk</button>
            <button type="button" class="btn-secondary" id="profileGuestRegisterBtn">Daftar Akun Baru</button>
          </div>
        </div>
        <div class="profile-menu-card">
          <button type="button" class="profile-menu-item" id="profileGuestAboutBtn">
            <span class="profile-menu-left">
              <span>&#9432;</span>
              <span>Tentang aplikasi</span>
            </span>
            <span>&rsaquo;</span>
          </button>
        </div>
      `;
      $('profileGuestLoginBtn').addEventListener('click', () => openAuthModal('login'));
      $('profileGuestRegisterBtn').addEventListener('click', () => openAuthModal('register'));
      $('profileGuestAboutBtn').addEventListener('click', () => openModal('aboutModal'));
      return;
    }

    const s = state.student;
    const initials = getInitials(s.name);
    const favCount = (state.shelf.bookmarks || []).length;

    container.innerHTML = `
      <div class="profile-hero-card">
        <div class="profile-avatar-circle">${escapeHtml(initials)}</div>
        <div class="profile-hero-meta">
          <h3>${escapeHtml(s.name)}</h3>
          <p>${escapeHtml(s.email)}</p>
          <p>${escapeHtml(s.nim)} &bull; ${escapeHtml(s.prodi)}${s.gender ? ` &bull; ${escapeHtml(s.gender)}` : ''}</p>
        </div>
      </div>

      <div class="profile-stats-card">
        <button type="button" class="profile-stat-btn" id="profileStatReadBtn">
          <div class="profile-stat-num">${s.booksReadCount || 0}</div>
          <div class="profile-stat-label">Buku Terbaca</div>
        </button>
        <button type="button" class="profile-stat-btn" id="profileStatNotesBtn">
          <div class="profile-stat-num">${favCount}</div>
          <div class="profile-stat-label">Catatan / Favorit</div>
        </button>
      </div>

      <div class="profile-menu-card">
        <button type="button" class="profile-menu-item" id="profileReqBookBtn">
          <span class="profile-menu-left">
            <span>&#128214;</span>
            <span>Permintaan Buku</span>
          </span>
          <span>&rsaquo;</span>
        </button>
        <button type="button" class="profile-menu-item" id="profileOpenShelfBtn">
          <span class="profile-menu-left">
            <span>&#128218;</span>
            <span>Rak Buku Saya (${(state.shelf.loans || []).length})</span>
          </span>
          <span>&rsaquo;</span>
        </button>
        <button type="button" class="profile-menu-item" id="profileAboutBtn">
          <span class="profile-menu-left">
            <span>&#9432;</span>
            <span>Tentang aplikasi</span>
          </span>
          <span>&rsaquo;</span>
        </button>
      </div>

      <button type="button" class="profile-logout-card" id="profilePageLogoutBtn">
        <span>&#8617;</span>
        <span>Keluar</span>
      </button>
    `;

    $('profileStatReadBtn').addEventListener('click', () => openShelfPageView('history'));
    $('profileStatNotesBtn').addEventListener('click', () => openShelfPageView('bookmarks'));
    $('profileReqBookBtn').addEventListener('click', () => openShelfModal('request'));
    $('profileOpenShelfBtn').addEventListener('click', () => openShelfPageView('loans'));
    $('profileAboutBtn').addEventListener('click', () => openModal('aboutModal'));
    $('profilePageLogoutBtn').addEventListener('click', () => handleLogout(true));
  }

  // ==================== BOOK DETAIL & ACTIONS ====================
  async function openBookDetail(bookId) {
    try {
      const data = await api(`api.php?action=book_detail&id=${encodeURIComponent(bookId)}`);
      const { book, isBorrowed, isBookmarked, lastPage } = data;
      const content = $('bookModalContent');

      content.innerHTML = `
        <div class="book-detail-layout">
          <div>
            <div class="book-detail-cover">
              <img src="${escapeHtml(resolveAsset(book.cover))}" alt="${escapeHtml(book.title)}" />
              <div class="book-detail-meta">
                <span><strong>Penerbit:</strong> ${escapeHtml(book.publisher)}</span>
                <span><strong>Tahun:</strong> ${escapeHtml(book.year)}</span>
                <span><strong>ISBN:</strong> ${escapeHtml(book.isbn)}</span>
              </div>
            </div>
          </div>
          <div class="book-detail-info">
            <h3>${escapeHtml(book.title)}</h3>
            <div class="book-detail-author">Oleh ${escapeHtml(book.author)}</div>
            <div class="book-detail-badges">
              <span class="badge-chip">${escapeHtml(book.category)}</span>
              <span class="badge-chip stock">Stok: ${book.stockAvailable}/${book.stockTotal}</span>
            </div>
            <p class="book-detail-desc">${escapeHtml(book.description)}</p>
            <div class="book-detail-actions">
              <button type="button" class="btn-primary-blue" id="btnReadNow">
                ${lastPage > 0 ? `Lanjut Baca (Hal. ${lastPage + 1})` : 'Baca Buku'}
              </button>
              ${
                isBorrowed
                  ? '<button type="button" class="btn-danger-outline" id="btnReturnBook">Kembalikan</button>'
                  : `<button type="button" class="btn-secondary" id="btnBorrowBook" ${book.stockAvailable <= 0 ? 'disabled' : ''}>
                      ${book.stockAvailable <= 0 ? 'Stok Habis' : 'Pinjam Buku'}
                     </button>`
              }
              <button type="button" class="btn-secondary" id="btnToggleBookmark">
                ${isBookmarked ? '★ Tersimpan' : '☆ Favorit'}
              </button>
            </div>
          </div>
        </div>
      `;

      $('btnReadNow').addEventListener('click', () => {
        closeModal('bookModal');
        openReader(book, lastPage || 0);
      });

      const borrowBtn = $('btnBorrowBook');
      if (borrowBtn) borrowBtn.addEventListener('click', () => handleBorrow(book.id));

      const returnBtn = $('btnReturnBook');
      if (returnBtn) returnBtn.addEventListener('click', () => handleReturn(book.id));

      $('btnToggleBookmark').addEventListener('click', () => handleBookmark(book.id));

      openModal('bookModal');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function updateBookInState(updated) {
    [state.allBooks, state.popularBooks].forEach((arr) => {
      const idx = arr.findIndex((b) => String(b.id) === String(updated.id));
      if (idx >= 0) arr[idx] = updated;
    });
  }

  function refreshAllBookLists() {
    renderPopularBooks();
    renderLastRead();
    renderExtraHomepageSections();
    if (state.viewMode === 'catalog') {
      openCatalogView({
        category: state.activeCategory,
        query: state.searchQuery,
        field: state.searchField
      });
    }
    if (state.viewMode === 'shelf') renderShelfPageContent();
    if (state.viewMode === 'profile') renderProfilePageContent();
  }

  async function handleBorrow(bookId) {
    if (!state.student) {
      closeModal('bookModal');
      openAuthModal('login');
      showToast('Silakan login mahasiswa terlebih dahulu untuk meminjam buku.', 'info');
      return;
    }
    try {
      const res = await api('api.php?action=book_borrow', {
        method: 'POST',
        body: JSON.stringify({ bookId })
      });
      updateBookInState(res.book);
      state.shelf = res.shelf;
      if (res.stats) {
        state.stats = res.stats;
        renderAssets();
      }
      refreshAllBookLists();
      openBookDetail(bookId);
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleReturn(bookId) {
    try {
      const res = await api('api.php?action=book_return', {
        method: 'POST',
        body: JSON.stringify({ bookId })
      });
      updateBookInState(res.book);
      state.shelf = res.shelf;
      refreshAllBookLists();
      if (!$('bookModal').classList.contains('hidden')) openBookDetail(bookId);
      if (!$('shelfModal').classList.contains('hidden')) renderShelfContent();
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleBookmark(bookId) {
    if (!state.student) {
      closeModal('bookModal');
      openAuthModal('login');
      showToast('Silakan login untuk menyimpan buku favorit.', 'info');
      return;
    }
    try {
      const res = await api('api.php?action=book_bookmark', {
        method: 'POST',
        body: JSON.stringify({ bookId })
      });
      state.shelf = res.shelf;
      refreshAllBookLists();
      openBookDetail(bookId);
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // ==================== INTERACTIVE DIGITAL READER ====================
  async function openReader(book, startPage = 0) {
    state.reader.book = book;
    state.reader.pageIndex = Math.max(0, Math.min(startPage, (book.pages || []).length - 1));
    renderReaderPage();
    openModal('readerModal');
    await trackReadProgress();
  }

  function renderReaderPage() {
    const { book, pageIndex, fontSize, themeIndex } = state.reader;
    if (!book) return;
    const pages = book.pages || ['Konten buku tidak tersedia.'];
    const total = pages.length;

    $('readerBookTitle').textContent = book.title;
    $('readerPageLabel').textContent = `Halaman ${pageIndex + 1} dari ${total}`;
    $('readerProgressBar').style.width = `${((pageIndex + 1) / total) * 100}%`;

    const body = $('readerBody');
    body.style.fontSize = `${fontSize}px`;
    body.innerHTML = `<p>${escapeHtml(pages[pageIndex])}</p>`;

    const sheet = $('readerSheet');
    sheet.classList.remove('theme-sepia', 'theme-dark');
    if (READER_THEMES[themeIndex]) sheet.classList.add(READER_THEMES[themeIndex]);

    $('readerPrevBtn').disabled = pageIndex <= 0;
    $('readerNextBtn').disabled = pageIndex >= total - 1;
  }

  async function trackReadProgress() {
    if (!state.reader.book) return;
    try {
      const res = await api('api.php?action=book_read', {
        method: 'POST',
        body: JSON.stringify({
          bookId: state.reader.book.id,
          page: state.reader.pageIndex
        })
      });
      if (res.stats) state.stats = res.stats;
      if (res.leaderboard) state.leaderboard = res.leaderboard;
      if (res.shelf) state.shelf = res.shelf;
      renderAssets();
      renderBestReaders();
      renderLastRead();
      if (state.viewMode === 'shelf') renderShelfPageContent();
      if (state.viewMode === 'profile') renderProfilePageContent();
    } catch {}
  }

  // ==================== AUTH MODAL (LOGIN, REGISTER, FORGOT, ADMIN) ====================
  function openAuthModal(tab = 'login') {
    const isLogin = tab === 'login';
    const isRegister = tab === 'register';
    const isAdmin = tab === 'admin';
    const isForgot = tab === 'forgot';

    if ($('authModalSheet')) {
      $('authModalSheet').classList.toggle('auth-modal-wide', isRegister);
    }

    $('tabLoginBtn').classList.toggle('active', isLogin || isForgot);
    $('tabRegisterBtn').classList.toggle('active', isRegister);
    if ($('tabAdminBtn')) $('tabAdminBtn').classList.toggle('active', isAdmin);

    $('loginForm').classList.toggle('hidden', !isLogin);
    $('registerForm').classList.toggle('hidden', !isRegister);
    if ($('forgotForm')) $('forgotForm').classList.toggle('hidden', !isForgot);
    if ($('adminLoginForm')) $('adminLoginForm').classList.toggle('hidden', !isAdmin);

    $('loginError').classList.add('hidden');
    $('registerError').classList.add('hidden');
    if ($('forgotSuccess')) $('forgotSuccess').classList.add('hidden');
    if ($('adminLoginError')) $('adminLoginError').classList.add('hidden');

    openModal('authModal');
  }

  // ==================== SHELF MODAL (QUICK ACCESS / BOOK REQUEST) ====================
  function openShelfModal(tab = 'loans') {
    if (!state.student) {
      openAuthModal('login');
      showToast('Silakan login mahasiswa terlebih dahulu.', 'info');
      return;
    }
    state.activeShelfTab = tab;
    document.querySelectorAll('.shelf-tab[data-shelf-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-shelf-tab') === tab);
    });
    renderShelfContent();
    openModal('shelfModal');
  }

  function renderShelfContent() {
    const container = $('shelfContent');
    if (!container) return;
    const tab = state.activeShelfTab;

    if (tab === 'loans') {
      const loans = state.shelf.loans || [];
      if (!loans.length) {
        container.innerHTML = `<p class="modal-sub">Belum ada buku yang sedang dipinjam di Rak Buku Anda.</p>`;
        return;
      }
      container.innerHTML = `
        <div class="shelf-list">
          ${loans
            .map((loan) => `
              <div class="shelf-item">
                <img src="${escapeHtml(resolveAsset(loan.book.cover))}" alt="${escapeHtml(loan.book.title)}" />
                <div class="shelf-item-info">
                  <h4>${escapeHtml(loan.book.title)}</h4>
                  <p>Jatuh tempo: ${formatDateId(loan.dueAt)} &bull; Buku tersedia offline</p>
                </div>
                <div class="shelf-item-actions">
                  <button type="button" class="btn-primary-blue" data-shelf-read="${escapeHtml(loan.book.id)}">Baca</button>
                  <button type="button" class="btn-danger-outline" data-shelf-return="${escapeHtml(loan.book.id)}">Kembalikan</button>
                </div>
              </div>
            `)
            .join('')}
        </div>
      `;
    } else if (tab === 'history') {
      const history = state.shelf.readingHistory || [];
      if (!history.length) {
        container.innerHTML = `<p class="modal-sub">Belum ada riwayat bacaan.</p>`;
        return;
      }
      container.innerHTML = `
        <div class="shelf-list">
          ${history
            .map((h) => `
              <div class="shelf-item">
                <img src="${escapeHtml(resolveAsset(h.book.cover))}" alt="${escapeHtml(h.book.title)}" />
                <div class="shelf-item-info">
                  <h4>${escapeHtml(h.book.title)}</h4>
                  <p>Terakhir dibaca: ${formatDateId(h.lastReadAt)} &bull; Hal. ${(h.lastPage || 0) + 1}</p>
                </div>
                <div class="shelf-item-actions">
                  <button type="button" class="btn-primary-blue" data-shelf-read="${escapeHtml(h.book.id)}" data-shelf-page="${h.lastPage || 0}">Lanjut</button>
                </div>
              </div>
            `)
            .join('')}
        </div>
      `;
    } else if (tab === 'bookmarks') {
      const ids = state.shelf.bookmarks || [];
      const books = ids
        .map((id) => state.allBooks.find((b) => String(b.id) === String(id)))
        .filter(Boolean);
      if (!books.length) {
        container.innerHTML = `<p class="modal-sub">Belum ada buku favorit tersimpan.</p>`;
        return;
      }
      container.innerHTML = `
        <div class="shelf-list">
          ${books
            .map((b) => `
              <div class="shelf-item">
                <img src="${escapeHtml(resolveAsset(b.cover))}" alt="${escapeHtml(b.title)}" />
                <div class="shelf-item-info">
                  <h4>${escapeHtml(b.title)}</h4>
                  <p>${escapeHtml(b.author)}</p>
                </div>
                <div class="shelf-item-actions">
                  <button type="button" class="btn-secondary" data-shelf-detail="${escapeHtml(b.id)}">Detail</button>
                </div>
              </div>
            `)
            .join('')}
        </div>
      `;
    } else if (tab === 'request') {
      container.innerHTML = `
        <form id="bookRequestForm" class="auth-form">
          <p class="modal-sub">Usulkan judul buku baru agar tersedia di Polnep Digital Library.</p>
          <div class="form-group">
            <label for="reqBookTitle">Judul Buku</label>
            <input type="text" id="reqBookTitle" placeholder="Contoh: Pemrograman Web Modern" required />
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label for="reqBookAuthor">Pengarang</label>
              <input type="text" id="reqBookAuthor" placeholder="Nama penulis" />
            </div>
            <div class="form-group">
              <label for="reqBookPublisher">Penerbit</label>
              <input type="text" id="reqBookPublisher" placeholder="Nama penerbit" />
            </div>
          </div>
          <div class="form-group">
            <label for="reqBookNote">Catatan Tambahan</label>
            <textarea id="reqBookNote" rows="2" placeholder="Keperluan mata kuliah / skripsi"></textarea>
          </div>
          <button type="submit" class="btn-primary-full">Kirim Permintaan Buku</button>
        </form>
      `;
      $('bookRequestForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const res = await api('api.php?action=book_request', {
            method: 'POST',
            body: JSON.stringify({
              title: $('reqBookTitle').value,
              author: $('reqBookAuthor').value,
              publisher: $('reqBookPublisher').value,
              note: $('reqBookNote').value
            })
          });
          showToast(res.message, 'success');
          closeModal('shelfModal');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    } else if (tab === 'profile') {
      const s = state.student;
      container.innerHTML = `
        <div class="profile-card">
          <div class="profile-row"><span>Nama Lengkap</span><strong>${escapeHtml(s.name)}</strong></div>
          ${s.gender ? `<div class="profile-row"><span>Jenis Kelamin</span><strong>${escapeHtml(s.gender)}</strong></div>` : ''}
          <div class="profile-row"><span>NIM</span><strong>${escapeHtml(s.nim)}</strong></div>
          <div class="profile-row"><span>Program Studi</span><strong>${escapeHtml(s.prodi)}</strong></div>
          <div class="profile-row"><span>Email</span><strong>${escapeHtml(s.email)}</strong></div>
          <div class="profile-row"><span>No. HP</span><strong>${escapeHtml(s.phone || '-')}</strong></div>
          <div class="profile-row"><span>Total Dibaca</span><strong>${s.booksReadCount} buku</strong></div>
          <button type="button" class="btn-danger-outline" id="btnLogoutStudent">Keluar</button>
        </div>
      `;
      $('btnLogoutStudent').addEventListener('click', () => handleLogout(false));
    }

    container.querySelectorAll('[data-shelf-read]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bId = btn.getAttribute('data-shelf-read');
        const pg = Number(btn.getAttribute('data-shelf-page') || 0);
        const book = state.allBooks.find((b) => String(b.id) === String(bId));
        if (book) {
          closeModal('shelfModal');
          openReader(book, pg);
        }
      });
    });

    container.querySelectorAll('[data-shelf-return]').forEach((btn) => {
      btn.addEventListener('click', () => handleReturn(btn.getAttribute('data-shelf-return')));
    });

    container.querySelectorAll('[data-shelf-detail]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeModal('shelfModal');
        openBookDetail(btn.getAttribute('data-shelf-detail'));
      });
    });
  }

  function openLeaderboardModal() {
    if (!$('leaderboardList')) return;
    $('leaderboardList').innerHTML = state.leaderboard
      .map((r) => `
        <div class="leaderboard-item">
          <div class="leaderboard-rank">${r.rank}</div>
          <div class="leaderboard-info">
            <strong>${escapeHtml(r.name)}</strong>
            <span>${escapeHtml(r.nim)} &bull; ${escapeHtml(r.prodi)}</span>
          </div>
          <div class="leaderboard-score">
            <div>${r.booksReadCount} Buku</div>
            <div class="text-[11px] font-normal text-gray-light">${escapeHtml(r.durasi || '')}</div>
          </div>
        </div>
      `)
      .join('');
    openModal('leaderboardModal');
  }

  async function handleLogout(openLoginAfter = false) {
    try {
      await api('api.php?action=auth_logout', {
        method: 'POST',
        body: JSON.stringify({ scope: 'student' })
      });
      state.student = null;
      state.shelf = { loans: [], bookmarks: [], readingHistory: [] };
      closeModal('shelfModal');
      renderNavbarAuth();
      refreshAllBookLists();
      showToast('Anda telah keluar dari akun.', 'info');
      if (openLoginAfter) {
        openAuthModal('login');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function bindPasswordToggle(btnId, inputId, syncCheckboxId = null) {
    const btn = $(btnId);
    const input = $(inputId);
    if (!btn || !input) return;
    btn.addEventListener('click', () => {
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.classList.toggle('active', !showing);
      if (syncCheckboxId && $(syncCheckboxId)) {
        $(syncCheckboxId).checked = !showing;
      }
    });
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });

    document.querySelectorAll('.modal-overlay').forEach((overlay) => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal(overlay.id);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay:not(.hidden)').forEach((m) => closeModal(m.id));
      }
    });

    // Brand & Back-to-Home buttons
    $('brandHomeBtn').addEventListener('click', (e) => {
      e.preventDefault();
      openHomeView();
    });
    if ($('backToHomeBtn')) $('backToHomeBtn').addEventListener('click', openHomeView);
    if ($('newsBackHomeBtn')) $('newsBackHomeBtn').addEventListener('click', openHomeView);
    if ($('shelfBackHomeBtn')) $('shelfBackHomeBtn').addEventListener('click', openHomeView);
    if ($('profileBackHomeBtn')) $('profileBackHomeBtn').addEventListener('click', openHomeView);

    // Desktop Quick Nav Buttons
    if ($('desktopNewsBtn')) $('desktopNewsBtn').addEventListener('click', openNewsView);
    if ($('desktopShelfBtn')) $('desktopShelfBtn').addEventListener('click', () => openShelfPageView('loans'));

    // Mobile Hero Banner Buttons & Dots
    if ($('heroCtaBtn')) {
      $('heroCtaBtn').addEventListener('click', () => openCatalogView({ category: null, query: '' }));
    }
    if ($('heroAuthBtn')) {
      $('heroAuthBtn').addEventListener('click', () => {
        if (state.student) {
          openShelfPageView('loans');
        } else {
          openAuthModal('login');
        }
      });
    }
    document.querySelectorAll('.hero-dot').forEach((dot) => {
      dot.addEventListener('click', () => renderHeroSlide(Number(dot.getAttribute('data-slide') || 0)));
    });
    setInterval(() => {
      if (state.viewMode === 'home') renderHeroSlide(state.heroSlideIndex + 1);
    }, 5000);

    // User avatar dropdown toggle
    $('userAvatarBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      $('userDropdownMenu').classList.toggle('hidden');
    });

    document.addEventListener('click', (e) => {
      if ($('userAvatarWrap') && !$('userAvatarWrap').contains(e.target)) {
        $('userDropdownMenu').classList.add('hidden');
      }
    });

    $('menuProfileBtn').addEventListener('click', () => {
      $('userDropdownMenu').classList.add('hidden');
      openProfilePageView();
    });
    $('menuShelfBtn').addEventListener('click', () => {
      $('userDropdownMenu').classList.add('hidden');
      openShelfPageView('loans');
    });
    if ($('menuNewsBtn')) {
      $('menuNewsBtn').addEventListener('click', () => {
        $('userDropdownMenu').classList.add('hidden');
        openNewsView();
      });
    }
    $('menuRequestBookBtn').addEventListener('click', () => {
      $('userDropdownMenu').classList.add('hidden');
      openShelfModal('request');
    });
    if ($('menuAboutBtn')) {
      $('menuAboutBtn').addEventListener('click', () => {
        $('userDropdownMenu').classList.add('hidden');
        openModal('aboutModal');
      });
    }
    $('menuLogoutBtn').addEventListener('click', () => handleLogout(false));

    // Rak Buku Page Info Banner TUTUP & Inner Tabs
    if ($('closeShelfBannerBtn')) {
      $('closeShelfBannerBtn').addEventListener('click', () => {
        state.shelfBannerDismissed = true;
        if ($('shelfInfoBanner')) $('shelfInfoBanner').classList.add('hidden');
      });
    }
    document.querySelectorAll('[data-page-shelf-tab]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        openShelfPageView(tabBtn.getAttribute('data-page-shelf-tab'));
      });
    });

    // Desktop, Mobile, & Dedicated Search Page Controls
    let searchTimer = null;

    function handleSearchUpdate(val, field) {
      syncSearchControls(val, field);
      if (val.trim().length > 0 || state.viewMode === 'catalog') {
        openCatalogView({
          category: val.trim().length > 0 ? null : state.activeCategory,
          query: val,
          field
        });
      }
    }

    $('desktopSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      clearTimeout(searchTimer);
      openCatalogView({
        category: null,
        query: $('searchInputDesktop').value,
        field: $('searchFieldDesktop').value
      });
    });

    $('searchInputDesktop').addEventListener('input', (e) => {
      const val = e.target.value;
      const field = $('searchFieldDesktop').value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => handleSearchUpdate(val, field), 220);
    });

    $('searchFieldDesktop').addEventListener('change', (e) => {
      const field = e.target.value;
      const val = $('searchInputDesktop').value;
      syncSearchControls(val, field);
      if (val.trim().length > 0 || state.viewMode === 'catalog') {
        openCatalogView({ category: state.activeCategory, query: val, field });
      }
    });

    // Mobile Search Icon opens Dedicated Searching Screen (sesuai Figma Ikon Cari -> Searching)
    $('mobileSearchTrigger').addEventListener('click', () => {
      openCatalogView({
        category: state.activeCategory,
        query: state.searchQuery,
        field: state.searchField,
        focusInput: true
      });
    });

    if ($('catalogSearchForm')) {
      $('catalogSearchForm').addEventListener('submit', (e) => {
        e.preventDefault();
        clearTimeout(searchTimer);
        openCatalogView({
          category: state.activeCategory,
          query: $('catalogSearchInput').value,
          field: state.searchField
        });
      });
    }

    if ($('catalogSearchInput')) {
      $('catalogSearchInput').addEventListener('input', (e) => {
        const val = e.target.value;
        syncSearchControls(val, state.searchField);
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
          openCatalogView({
            category: state.activeCategory,
            query: val,
            field: state.searchField
          });
        }, 200);
      });
    }

    if ($('catalogSearchClearBtn')) {
      $('catalogSearchClearBtn').addEventListener('click', () => {
        syncSearchControls('', state.searchField);
        openCatalogView({ category: state.activeCategory, query: '', field: state.searchField, focusInput: true });
      });
    }

    // Segmented Search Mode Tabs (Pencarian Umum | Pencarian Kalimat)
    document.querySelectorAll('[data-search-tab]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        const nextField = tabBtn.getAttribute('data-search-tab');
        state.searchField = nextField;
        syncSearchControls(state.searchQuery, nextField);
        openCatalogView({
          category: state.activeCategory,
          query: state.searchQuery,
          field: nextField
        });
      });
    });

    $('mobileSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      clearTimeout(searchTimer);
      openCatalogView({
        category: null,
        query: $('searchInputMobile').value,
        field: $('searchFieldMobile').value
      });
    });

    $('searchInputMobile').addEventListener('input', (e) => {
      const val = e.target.value;
      const field = $('searchFieldMobile').value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => handleSearchUpdate(val, field), 220);
    });

    $('searchFieldMobile').addEventListener('change', (e) => {
      const field = e.target.value;
      const val = $('searchInputMobile').value;
      syncSearchControls(val, field);
      if (val.trim().length > 0) {
        openCatalogView({ category: state.activeCategory, query: val, field });
      }
    });

    // See All links & Asset stats links
    $('seeAllPopularBtn').addEventListener('click', () => openCatalogView({ category: null, query: '' }));
    $('seeAllBacaLagiBtn').addEventListener('click', () => {
      if (state.student) {
        openShelfPageView('history');
      } else {
        openCatalogView({ category: null, query: '' });
      }
    });
    $('seeAllReadersBtn').addEventListener('click', openLeaderboardModal);

    $('koleksi_judul').addEventListener('click', (e) => {
      e.preventDefault();
      openCatalogView({ category: null, query: '' });
    });
    $('koleksi_exemplar').addEventListener('click', (e) => {
      e.preventDefault();
      openCatalogView({ category: null, query: '' });
    });
    $('kunjungan').addEventListener('click', (e) => {
      e.preventDefault();
      showToast(`Total kunjungan perpustakaan digital: ${state.stats.kunjungan}`, 'info');
    });
    $('pembaca').addEventListener('click', (e) => {
      e.preventDefault();
      openLeaderboardModal();
    });

    // Download Windows Modal
    $('downloadWinBtn').addEventListener('click', () => openModal('downloadModal'));
    $('simulateDownloadBtn').addEventListener('click', () => {
      closeModal('downloadModal');
      showToast('Mengunduh installer Polnep Digital Library (setup.exe)...', 'success');
    });

    // WhatsApp Chat Widget
    $('waBubbleClose').addEventListener('click', () => $('waBubble').classList.add('hidden'));
    $('waFabBtn').addEventListener('click', () => {
      $('waBubble').classList.toggle('hidden');
      $('waBadge').classList.add('hidden');
    });

    // Auth Modal Buttons & Tabs
    $('openLoginBtn').addEventListener('click', () => openAuthModal('login'));
    if ($('openRegisterBtn')) $('openRegisterBtn').addEventListener('click', () => openAuthModal('register'));
    $('tabLoginBtn').addEventListener('click', () => openAuthModal('login'));
    $('tabRegisterBtn').addEventListener('click', () => openAuthModal('register'));
    if ($('tabAdminBtn')) $('tabAdminBtn').addEventListener('click', () => openAuthModal('admin'));

    if ($('switchToRegisterBtn')) $('switchToRegisterBtn').addEventListener('click', () => openAuthModal('register'));
    if ($('inlineSwitchRegisterBtn')) $('inlineSwitchRegisterBtn').addEventListener('click', () => openAuthModal('register'));
    if ($('switchToLoginBtn')) $('switchToLoginBtn').addEventListener('click', () => openAuthModal('login'));
    if ($('openForgotBtn')) $('openForgotBtn').addEventListener('click', () => openAuthModal('forgot'));
    if ($('backFromForgotBtn')) $('backFromForgotBtn').addEventListener('click', () => openAuthModal('login'));

    // Password Visibility Toggles
    bindPasswordToggle('toggleLoginEye', 'loginPassword', 'toggleLoginPassword');
    bindPasswordToggle('toggleRegPassEye', 'regPassword');
    bindPasswordToggle('toggleRegConfirmEye', 'regPasswordConfirm');

    $('toggleLoginPassword').addEventListener('change', (e) => {
      $('loginPassword').type = e.target.checked ? 'text' : 'password';
      if ($('toggleLoginEye')) $('toggleLoginEye').classList.toggle('active', e.target.checked);
    });

    if ($('toggleAdminPassword')) {
      $('toggleAdminPassword').addEventListener('change', (e) => {
        $('adminPassword').type = e.target.checked ? 'text' : 'password';
      });
    }

    // KTM Upload Interactive Preview (JPG/JPEG/PNG max 5 MB)
    const ktmInput = $('regKtmInput');
    if (ktmInput) {
      ktmInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        const errBox = $('registerError');
        errBox.classList.add('hidden');
        if (!file) return;

        const validTypes = ['image/jpeg', 'image/png'];
        if (!validTypes.includes(file.type)) {
          errBox.textContent = 'Format foto KTM harus JPG, JPEG, atau PNG.';
          errBox.classList.remove('hidden');
          ktmInput.value = '';
          return;
        }
        if (file.size > 5 * 1024 * 1024) {
          errBox.textContent = 'Ukuran foto KTM maksimal 5 MB.';
          errBox.classList.remove('hidden');
          ktmInput.value = '';
          return;
        }

        state.ktmFileName = file.name;
        $('ktmFileName').textContent = file.name;
        $('ktmFileSize').textContent = `${Math.max(1, Math.round(file.size / 1024))} KB`;

        const reader = new FileReader();
        reader.onload = () => {
          $('ktmPreviewImg').src = reader.result;
          $('ktmEmptyState').classList.add('hidden');
          $('ktmPreviewState').classList.remove('hidden');
        };
        reader.readAsDataURL(file);
      });
    }

    if ($('ktmRemoveBtn')) {
      $('ktmRemoveBtn').addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        state.ktmFileName = '';
        if ($('regKtmInput')) $('regKtmInput').value = '';
        if ($('ktmPreviewState')) $('ktmPreviewState').classList.add('hidden');
        if ($('ktmEmptyState')) $('ktmEmptyState').classList.remove('hidden');
      });
    }

    // Demo Login Fill Buttons
    $('fillDemoLoginBtn').addEventListener('click', () => {
      $('loginIdentifier').value = '3202216001';
      $('loginPassword').value = 'mahasiswa123';
    });

    if ($('fillDemoAdminBtn')) {
      $('fillDemoAdminBtn').addEventListener('click', () => {
        $('adminIdentifier').value = 'admin';
        $('adminPassword').value = 'admin123';
      });
    }

    // Login Submit
    $('loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = $('loginError');
      errBox.classList.add('hidden');

      try {
        const res = await api('api.php?action=auth_login', {
          method: 'POST',
          body: JSON.stringify({
            identifier: $('loginIdentifier').value,
            password: $('loginPassword').value
          })
        });
        state.student = res.student;
        state.shelf = res.shelf;
        closeModal('authModal');
        renderNavbarAuth();
        refreshAllBookLists();
        showToast(res.message, 'success');
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      }
    });

    // Register Submit (dengan validasi Jenis Kelamin, Konfirmasi Sandi & KTM)
    $('registerForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = $('registerError');
      errBox.classList.add('hidden');

      const password = $('regPassword').value;
      const confirmPassword = $('regPasswordConfirm') ? $('regPasswordConfirm').value : password;

      if (password.length < 6) {
        errBox.textContent = 'Kata sandi minimal 6 karakter.';
        errBox.classList.remove('hidden');
        return;
      }

      if (password !== confirmPassword) {
        errBox.textContent = 'Ketik ulang sandi tidak cocok dengan kata sandi.';
        errBox.classList.remove('hidden');
        return;
      }

      const genderRadio = document.querySelector('input[name="regGender"]:checked');
      const gender = genderRadio ? genderRadio.value : 'Laki-laki';

      try {
        const res = await api('api.php?action=auth_register', {
          method: 'POST',
          body: JSON.stringify({
            nim: $('regNim') ? $('regNim').value : '',
            name: $('regName').value,
            gender,
            prodi: $('regProdi') ? $('regProdi').value : 'Politeknik Negeri Pontianak',
            email: $('regEmail').value,
            phone: $('regPhone').value,
            ktmFile: state.ktmFileName,
            password,
            confirmPassword
          })
        });
        state.student = res.student;
        state.shelf = res.shelf;
        $('registerForm').reset();
        state.ktmFileName = '';
        if ($('ktmPreviewState')) $('ktmPreviewState').classList.add('hidden');
        if ($('ktmEmptyState')) $('ktmEmptyState').classList.remove('hidden');
        closeModal('authModal');
        renderNavbarAuth();
        refreshAllBookLists();
        showToast(res.message, 'success');
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      }
    });

    // Lupa Sandi Submit
    if ($('forgotForm')) {
      $('forgotForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const idVal = $('forgotIdentifier').value.trim();
        if (!idVal) return;
        const okBox = $('forgotSuccess');
        okBox.textContent = `Permintaan reset kata sandi untuk "${idVal}" telah dicatat. Silakan cek email Anda atau hubungi pustakawan Polnep via WhatsApp (+62 811-2635-551).`;
        okBox.classList.remove('hidden');
        showToast('Instruksi reset kata sandi telah dikirim.', 'success');
      });
    }

    // Admin Login Submit
    if ($('adminLoginForm')) {
      $('adminLoginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const errBox = $('adminLoginError');
        errBox.classList.add('hidden');

        try {
          const res = await api('api.php?action=auth_admin_login', {
            method: 'POST',
            body: JSON.stringify({
              identifier: $('adminIdentifier').value,
              password: $('adminPassword').value
            })
          });
          state.admin = res.admin;
          closeModal('authModal');
          renderNavbarAuth();
          showToast(res.message, 'success');
          window.location.href = 'admin.php';
        } catch (err) {
          errBox.textContent = err.message;
          errBox.classList.remove('hidden');
        }
      });
    }

    // Shelf modal tabs
    document.querySelectorAll('.shelf-tab[data-shelf-tab]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        state.activeShelfTab = tabBtn.getAttribute('data-shelf-tab');
        document.querySelectorAll('.shelf-tab[data-shelf-tab]').forEach((b) => b.classList.remove('active'));
        tabBtn.classList.add('active');
        renderShelfContent();
      });
    });

    // Reader controls
    $('readerPrevBtn').addEventListener('click', async () => {
      if (state.reader.pageIndex > 0) {
        state.reader.pageIndex -= 1;
        renderReaderPage();
        await trackReadProgress();
      }
    });
    $('readerNextBtn').addEventListener('click', async () => {
      const total = (state.reader.book?.pages || []).length;
      if (state.reader.pageIndex < total - 1) {
        state.reader.pageIndex += 1;
        renderReaderPage();
        await trackReadProgress();
      }
    });
    $('readerFontDec').addEventListener('click', () => {
      state.reader.fontSize = Math.max(13, state.reader.fontSize - 2);
      renderReaderPage();
    });
    $('readerFontInc').addEventListener('click', () => {
      state.reader.fontSize = Math.min(24, state.reader.fontSize + 2);
      renderReaderPage();
    });
    $('readerThemeBtn').addEventListener('click', () => {
      state.reader.themeIndex = (state.reader.themeIndex + 1) % READER_THEMES.length;
      renderReaderPage();
    });

    // Mobile Bottom Navigation (4 tab persis Figma: Beranda, Berita, Rak Buku, Profil)
    document.querySelectorAll('.mobile-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nav = btn.getAttribute('data-nav');
        if (nav === 'home') {
          openHomeView();
        } else if (nav === 'news') {
          openNewsView();
        } else if (nav === 'shelf') {
          openShelfPageView('loans');
        } else if (nav === 'profile') {
          openProfilePageView();
        }
      });
    });
  }

  function applyHomeData(data) {
    state.categories = data.categories || [];
    state.popularBooks = data.popularBooks || [];
    state.allBooks = data.books || [];
    state.stats = data.stats || state.stats;
    state.leaderboard = data.leaderboard || [];
    state.student = data.student || null;
    state.admin = data.admin || null;
    state.shelf = data.shelf || { loans: [], bookmarks: [], readingHistory: [] };

    renderNavbarAuth();
    renderCategories();
    renderPopularBooks();
    renderLastRead();
    renderAssets();
    renderBestReaders();
    renderExtraHomepageSections();
  }

  async function init() {
    bindEvents();
    renderHeroSlide(0);
    try {
      const data = await api('api.php?action=home&visit=1');
      applyHomeData(data);
    } catch (err) {
      if (typeof window.digilibLocalApi === 'function') {
        try {
          usingOfflineFallback = true;
          const fallbackData = await window.digilibLocalApi('api.php?action=home&visit=1');
          applyHomeData(fallbackData);
          return;
        } catch {}
      }
      showToast('Gagal memuat data perpustakaan: ' + err.message, 'error');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
