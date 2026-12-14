<?php
declare(strict_types=1);
session_start();
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge,chrome=1" />
  <meta name="language" content="id" />
  <title>Politeknik Negeri Pontianak — Polnep Digital Library</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="public/vendor/glider.min.css" media="all" />
  <link rel="stylesheet" href="public/css/digilib-tailwind.css" media="all" />
  <link rel="stylesheet" href="public/css/styles.css?v=2" media="all" />
</head>
<body class="bg-white" data-asset-base="public/">
  <!-- Header (Desktop & Mobile sesuai Figma Digilib Polnep) -->
  <nav class="fixed top-0 w-full bg-white shadow-md px-4 py-2 md:px-6 lg:px-24 md:py-3 z-20">
    <div class="mx-auto">
      <div class="flex justify-between items-center gap-2">
        <div class="w-5/12 md:w-3/12 lg:w-2/12 mr-2 md:mr-6 shrink-0">
          <a href="#" id="brandHomeBtn" aria-label="Beranda Polnep Digital Library" class="flex items-center gap-2">
            <img src="public/images/KBK2892267_head.png" alt="Polnep Digital Library" class="max-h-[44px] md:max-h-[48px]" />
          </a>
        </div>

        <!-- Desktop Search Bar -->
        <div class="md:w-5/12 md:block hidden">
          <form id="desktopSearchForm" class="flex">
            <div class="relative w-full">
              <div class="absolute top-0 left-0 mr-2 inline-block text-left z-10">
                <div class="relative">
                  <select id="searchFieldDesktop" aria-label="Jenis Pencarian" class="appearance-none cursor-pointer h-[42px] before:hidden inline-flex w-full justify-center gap-x-1.5 rounded-tl-lg rounded-l-lg rounded-bl-lg bg-white pl-3 pr-8 py-2.5 text-sm font-normal text-gray-700 border focus:outline-none ring-inset ring-gray-300 hover:bg-gray-50">
                    <option value="umum" selected>Pencarian Umum</option>
                    <option value="kalimat">Pencarian Kalimat</option>
                  </select>
                  <svg aria-hidden="true" viewBox="0 0 8 6" width="8" height="6" fill="none" class="pointer-events-none absolute inset-y-0 right-3 h-full stroke-slate-500">
                    <path d="M7 1.5l-3 3-3-3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                  </svg>
                </div>
              </div>
              <input
                type="search"
                id="searchInputDesktop"
                class="flex items-center w-full pr-4 pl-44 py-2.5 bg-white border border-gray-200 rounded-lg placeholder:text-gray-400 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Cari judul, pengarang, topik, ISBN..."
                autocomplete="off"
              />
            </div>
          </form>
        </div>

        <!-- Right Controls: Desktop Quick Links + Mobile Search + Admin Shortcut + Avatar/Login -->
        <div class="ml-auto flex items-center gap-2">
          <!-- Desktop Quick Nav Buttons -->
          <div class="hidden lg:flex items-center gap-1 mr-1">
            <button type="button" id="desktopNewsBtn" class="desktop-nav-link">Berita</button>
            <button type="button" id="desktopShelfBtn" class="desktop-nav-link">Rak Buku</button>
          </div>

          <!-- Mobile Search Button (membuka layar Pencarian Buku seperti Figma) -->
          <button type="button" id="mobileSearchTrigger" name="pencarian" class="rounded-full bg-blue-50 p-2 md:hidden search-btn" aria-label="Cari Buku">
            <svg width="20" height="20" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9.33512 4.80232C9.74423 4.73752 10.0234 4.35334 9.95856 3.94423C9.89376 3.53511 9.50958 3.25599 9.10047 3.32079C6.64008 3.71047 4.71044 5.64012 4.32076 8.1005C4.25596 8.50961 4.53508 8.89379 4.9442 8.95859C5.35331 9.02339 5.73749 8.74426 5.80229 8.33515C6.09032 6.51661 7.51658 5.09035 9.33512 4.80232Z" fill="#1E56A0" />
              <path fill-rule="evenodd" clip-rule="evenodd" d="M11 0.25C5.61522 0.25 1.25 4.61522 1.25 10C1.25 15.3848 5.61522 19.75 11 19.75C16.3848 19.75 20.75 15.3848 20.75 10C20.75 4.61522 16.3848 0.25 11 0.25ZM2.75 10C2.75 5.44365 6.44365 1.75 11 1.75C15.5563 1.75 19.25 5.44365 19.25 10C19.25 14.5563 15.5563 18.25 11 18.25C6.44365 18.25 2.75 14.5563 2.75 10Z" fill="#1E56A0" />
              <path d="M19.5304 17.4698C19.2375 17.1769 18.7626 17.1769 18.4697 17.4698C18.1768 17.7626 18.1768 18.2375 18.4697 18.5304L22.4696 22.5304C22.7625 22.8233 23.2374 22.8233 23.5303 22.5304C23.8232 22.2375 23.8232 21.7626 23.5303 21.4697L19.5304 17.4698Z" fill="#1E56A0" />
            </svg>
          </button>

          <!-- Admin Panel Shortcut (muncul saat admin login) -->
          <a href="admin.php" id="adminPanelLink" class="hidden px-3 py-2 rounded-lg bg-primary text-white text-xs md:text-sm font-semibold hover:opacity-90 duration-150">
            Panel Admin
          </a>

          <!-- User Avatar Dropdown (when student logged in — gaya "Welcome, Nama" Figma Desktop) -->
          <div class="relative inline-block text-left cursor-pointer user-avatar hidden" id="userAvatarWrap">
            <button type="button" id="userAvatarBtn" class="flex items-center gap-2 rounded-full border border-gray-200 p-1 pr-3 hover:bg-slate-50">
              <span id="userAvatarInitials" class="h-8 w-8 rounded-full bg-digilib-primary text-white text-xs font-bold flex items-center justify-center">M</span>
              <span id="userAvatarName" class="hidden md:inline text-sm font-semibold text-black max-w-[170px] truncate">Welcome, Mahasiswa</span>
              <svg width="10" height="6" viewBox="0 0 8 6" fill="none" class="stroke-slate-500">
                <path d="M7 1.5l-3 3-3-3" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path>
              </svg>
            </button>

            <div id="userDropdownMenu" class="dropdown-menu hidden absolute right-0 z-30 mt-2 w-60 origin-top-right rounded-xl bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none" role="menu">
              <div class="py-1" role="none">
                <div class="px-4 py-2.5 border-b border-gray-100">
                  <div id="dropdownStudentName" class="text-sm font-semibold text-black truncate">Nama Mahasiswa</div>
                  <div id="dropdownStudentNim" class="text-xs text-gray-light">NIM</div>
                </div>
                <button type="button" id="menuProfileBtn" class="text-gray-700 block w-full text-left px-4 py-2 text-sm hover:bg-slate-50" role="menuitem">Profil &amp; Riwayat Baca</button>
                <button type="button" id="menuShelfBtn" class="text-gray-700 block w-full text-left px-4 py-2 text-sm hover:bg-slate-50" role="menuitem">Rak Buku Saya</button>
                <button type="button" id="menuNewsBtn" class="text-gray-700 block w-full text-left px-4 py-2 text-sm hover:bg-slate-50" role="menuitem">Berita Perpustakaan</button>
                <button type="button" id="menuRequestBookBtn" class="text-gray-700 block w-full text-left px-4 py-2 text-sm hover:bg-slate-50" role="menuitem">Permintaan Buku</button>
                <button type="button" id="menuAboutBtn" class="text-gray-700 block w-full text-left px-4 py-2 text-sm hover:bg-slate-50" role="menuitem">Tentang Aplikasi</button>
                <button type="button" id="menuLogoutBtn" class="text-red-600 block w-full px-4 py-2 text-left text-sm hover:bg-slate-50 font-semibold border-t border-gray-100" role="menuitem">Keluar</button>
              </div>
            </div>
          </div>

          <!-- Auth Buttons (when logged out) -->
          <div id="guestAuthActions" class="flex items-center gap-2">
            <button type="button" id="openRegisterBtn" class="px-3.5 py-2 rounded-lg text-sm font-semibold cursor-pointer nav-register-btn">
              Daftar
            </button>
            <button type="button" id="openLoginBtn" class="p-2 border rounded-lg items-center text-sm text-center font-semibold cursor-pointer nav-login-btn">
              Login
            </button>
          </div>
        </div>
      </div>

      <!-- Expandable Mobile Search Bar (quick search) -->
      <form id="mobileSearchForm" class="hidden md:hidden mt-2 pt-2 border-t border-gray-100 flex gap-2">
        <select id="searchFieldMobile" aria-label="Jenis Pencarian Mobile" class="bg-white border border-gray-200 rounded-lg px-2.5 py-2 text-xs text-gray-700">
          <option value="umum" selected>Umum</option>
          <option value="kalimat">Kalimat</option>
        </select>
        <input type="search" id="searchInputMobile" placeholder="Cari judul, pengarang, ISBN..." class="flex-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
        <button type="submit" class="px-3 py-2 bg-digilib-primary text-white rounded-lg text-xs font-semibold">Cari</button>
      </form>
    </div>
  </nav>

  <!-- ==================== 1. HOME VIEW ==================== -->
  <div class="mt-20 md:mt-24 mb-[100px] md:px-10 lg:px-24 bg-white z-10" id="homeView">
    <!-- Mobile Hero Banner Carousel (sesuai Figma Page 2 Homepage) -->
    <div class="md:hidden px-4 pt-2 pb-1">
      <div class="mobile-hero-banner" id="mobileHeroBanner">
        <div class="mobile-hero-content">
          <span class="mobile-hero-badge" id="heroSlideBadge">Polnep Digital Library</span>
          <h2 class="mobile-hero-title" id="heroSlideTitle">Temukan Buku Favoritmu</h2>
          <p class="mobile-hero-sub" id="heroSlideSub">Akses ribuan koleksi e-book akademik Politeknik Negeri Pontianak kapan saja.</p>
          <div class="mobile-hero-actions">
            <button type="button" class="hero-cta-btn" id="heroCtaBtn">Jelajahi Koleksi</button>
            <button type="button" class="hero-secondary-btn" id="heroAuthBtn">Masuk / Daftar</button>
          </div>
        </div>
        <div class="mobile-hero-dots" id="mobileHeroDots">
          <button type="button" class="hero-dot active" data-slide="0" aria-label="Banner 1"></button>
          <button type="button" class="hero-dot" data-slide="1" aria-label="Banner 2"></button>
        </div>
      </div>
    </div>

    <!-- Download For WIN -->
    <div class="flex justify-between px-4 items-center mt-4 md:mt-6 mb-2">
      <h3 class="text-base md:text-lg text-black font-semibold" id="downloadHeading">Download For WIN</h3>
    </div>

    <div class="grid grid-cols-4 md:grid-cols-4 lg:grid-cols-8 gap-4 px-4">
      <button type="button" id="downloadWinBtn" class="text-center">
        <div class="p-3 rounded-xl border border-slate-50 shadow-md hover:shadow-lg duration-150 ease-out cursor-pointer bg-white">
          <img class="mx-auto w-12" src="public/images/windows.png" alt="Windows" />
        </div>
        <div class="text-xs md:text-sm text-black font-semibold mt-3">Windows</div>
      </button>
    </div>

    <!-- Category (3 cols on mobile, 6 cols on desktop) -->
    <div class="flex justify-between px-4 items-center mt-5 mb-2 md:hidden">
      <h3 class="text-base text-black font-semibold">Kategori</h3>
    </div>
    <div class="grid grid-cols-3 gap-2 md:gap-4 md:grid-cols-6 mt-2 md:my-8 px-4 mb-6" id="category"></div>

    <!-- Buku Populer -->
    <div class="flex justify-between px-4 items-center mt-4 md:mt-6 mb-2">
      <h3 class="text-base md:text-lg text-black font-semibold">Buku Populer</h3>
      <button type="button" id="seeAllPopularBtn" class="text-xs md:text-sm font-medium text-primary hover:opacity-50 duration-150">Lihat Semua</button>
    </div>
    <div class="pl-4 md:px-4">
      <div class="book-popular" id="buku_populer"></div>
    </div>

    <!-- Baca Lagi! -->
    <div class="flex justify-between px-4 items-center mt-4 md:mt-6 mb-2">
      <h3 class="text-base md:text-lg text-black font-semibold">Baca Lagi!</h3>
      <button type="button" id="seeAllBacaLagiBtn" class="text-xs md:text-sm font-medium text-primary hover:opacity-50 duration-150">Lihat Semua</button>
    </div>
    <div class="pl-4 md:px-4">
      <div class="book-last-read" id="book_last_read"></div>
    </div>

    <!-- Informasi Aset -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4 mt-4 md:my-8 px-4 mb-6">
      <a id="koleksi_judul" href="#" class="text-center px-4 py-3 bg-gold text-sm text-white font-semibold rounded-lg truncate">Koleksi<br>1110</a>
      <a id="kunjungan" href="#" class="text-center px-4 py-3 bg-tosca text-sm text-white font-semibold rounded-lg truncate">Kunjungan<br>744</a>
      <a id="pembaca" href="#" class="text-center px-4 py-3 bg-blue text-sm text-white font-semibold rounded-lg truncate">Pembaca<br>0</a>
      <a id="koleksi_exemplar" href="#" class="text-center px-4 py-3 bg-green text-sm text-white font-semibold rounded-lg truncate">Exemplar<br>3603</a>
    </div>

    <!-- Pembaca Terbaik -->
    <div class="flex justify-between px-4 items-center mt-4 md:mt-6 mb-2">
      <h3 class="text-base md:text-lg text-black font-semibold">Pembaca Terbaik</h3>
      <button type="button" id="seeAllReadersBtn" class="text-xs md:text-sm font-medium text-primary hover:opacity-50 duration-150">Lihat Semua</button>
    </div>
    <div class="pl-4 md:px-4">
      <div class="pembaca-terbaik" id="pembaca_terbaik"></div>
    </div>

    <!-- Extra Homepage Sections -->
    <div id="extraHomepageSections"></div>
  </div>

  <!-- ==================== 2. SEARCH / CATALOG VIEW (sesuai Figma Mobile Searching + Desktop) ==================== -->
  <div class="mt-20 md:mt-24 mb-[100px] md:px-10 lg:px-24 bg-white z-10 hidden px-4" id="catalogView">
    <!-- Dedicated Search Header & Segmented Tabs (sesuai Figma "Pencarian Buku") -->
    <div class="search-page-panel mb-5">
      <div class="flex items-center justify-between gap-2 mb-3">
        <div class="flex items-center gap-2.5">
          <button type="button" id="backToHomeBtn" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-black">
            &larr; Beranda
          </button>
          <h2 class="text-base md:text-lg font-bold text-black m-0">Pencarian Buku</h2>
        </div>
      </div>

      <form id="catalogSearchForm" class="search-box-wrap mb-3">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" class="search-box-icon" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="#5B6675" stroke-width="2" />
          <path d="M20 20L16.5 16.5" stroke="#5B6675" stroke-width="2" stroke-linecap="round" />
        </svg>
        <input type="search" id="catalogSearchInput" class="search-box-input" placeholder="Ketik kata kunci judul, pengarang, atau ISBN..." autocomplete="off" />
        <button type="button" id="catalogSearchClearBtn" class="search-box-clear hidden" aria-label="Hapus pencarian">&times;</button>
      </form>

      <!-- Segmented Control: Pencarian Umum | Pencarian Kalimat -->
      <div class="search-segmented" role="tablist" aria-label="Mode Pencarian">
        <button type="button" class="search-seg-btn active" data-search-tab="umum" role="tab" aria-selected="true">Pencarian Umum</button>
        <button type="button" class="search-seg-btn" data-search-tab="kalimat" role="tab" aria-selected="false">Pencarian Kalimat</button>
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100 mb-5">
      <div>
        <h3 id="catalogTitle" class="text-base md:text-lg font-bold text-black">Semua Koleksi</h3>
        <p id="catalogSubtitle" class="text-xs text-gray-light">Menampilkan daftar buku digital Polnep</p>
      </div>
      <div class="flex items-center gap-2 overflow-x-auto max-w-full pb-1" id="catalogCategoryChips"></div>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4" id="catalogGrid"></div>
  </div>

  <!-- ==================== 3. BERITA VIEW (sesuai Figma Page 2 "Page Berita") ==================== -->
  <div class="mt-20 md:mt-24 mb-[100px] md:px-10 lg:px-24 bg-white z-10 hidden px-4" id="newsView">
    <div class="flex flex-wrap items-center justify-between gap-3 py-4 border-b border-gray-100 mb-5">
      <div class="flex items-center gap-3">
        <button type="button" id="newsBackHomeBtn" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-black">
          &larr; Beranda
        </button>
        <div>
          <h2 class="text-base md:text-lg font-bold text-black">Berita &amp; Kegiatan Perpustakaan</h2>
          <p class="text-xs text-gray-light">Informasi pelatihan, sosialisasi, dan kegiatan literasi digital</p>
        </div>
      </div>
    </div>
    <div id="newsList" class="news-list"></div>
  </div>

  <!-- ==================== 4. RAK BUKU VIEW (sesuai Figma Page 2 "Page Rak Buku") ==================== -->
  <div class="mt-20 md:mt-24 mb-[100px] md:px-10 lg:px-24 bg-white z-10 hidden px-4" id="shelfView">
    <div class="flex items-center justify-between gap-3 py-3 mb-3">
      <div class="flex items-center gap-3">
        <button type="button" id="shelfBackHomeBtn" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-black">
          &larr; Beranda
        </button>
        <h2 class="text-base md:text-lg font-bold text-black">Rak Buku</h2>
      </div>
    </div>

    <!-- Dismissible Info Banner sesuai Figma Page Rak Buku -->
    <div class="rak-info-banner" id="shelfInfoBanner">
      <div class="rak-info-text">
        <h3>Rak Buku</h3>
        <p>Di halaman ini, anda bisa melihat buku apa saja yang anda pinjam dan membacanya kapan saja.</p>
      </div>
      <div class="rak-info-actions">
        <button type="button" class="rak-tutup-btn" id="closeShelfBannerBtn">TUTUP</button>
      </div>
    </div>

    <!-- Tabs inside Rak Buku View -->
    <div class="shelf-tabs mt-4" id="shelfPageTabs">
      <button type="button" class="shelf-tab active" data-page-shelf-tab="loans">Dipinjam</button>
      <button type="button" class="shelf-tab" data-page-shelf-tab="history">Baca Lagi</button>
      <button type="button" class="shelf-tab" data-page-shelf-tab="bookmarks">Favorit</button>
    </div>

    <div id="shelfPageContent" class="mt-4"></div>
  </div>

  <!-- ==================== 5. PROFIL VIEW (sesuai Figma Page 2 "Profile Page") ==================== -->
  <div class="mt-20 md:mt-24 mb-[100px] md:px-10 lg:px-24 bg-white z-10 hidden px-4" id="profileView">
    <div class="flex items-center gap-3 py-3 mb-3">
      <button type="button" id="profileBackHomeBtn" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-black">
        &larr; Beranda
      </button>
      <h2 class="text-base md:text-lg font-bold text-black">Profil Saya</h2>
    </div>
    <div id="profilePageContent" class="profile-page-wrap"></div>
  </div>

  <!-- Floating Chat Widget -->
  <div class="wa-widget" id="waWidget">
    <div class="wa-bubble" id="waBubble">
      <button type="button" class="wa-bubble-close" id="waBubbleClose" aria-label="Tutup pesan bantuan">&times;</button>
      <p>Selamat datang,</p>
      <p>Untuk informasi lebih lanjut, dapat menghubungi</p>
      <a href="https://wa.me/628112635551" target="_blank" rel="noopener noreferrer">https://wa.me/628112635551</a>
    </div>
    <button type="button" class="wa-fab" id="waFabBtn" aria-label="Bantuan Pustakawan">
      <span class="wa-badge" id="waBadge">1</span>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2C6.48 2 2 6.02 2 10.98c0 2.04.76 3.92 2.04 5.42L3 21l4.87-1.28A10.4 10.4 0 0 0 12 20.5c5.52 0 10-4.02 10-8.98S17.52 2 12 2zm0 16.4c-1.35 0-2.66-.32-3.83-.92l-.27-.14-2.89.76.77-2.72-.18-.28A7.2 7.2 0 0 1 4.1 11c0-3.82 3.54-6.92 7.9-6.92s7.9 3.1 7.9 6.92-3.54 7.4-7.9 7.4z"/>
      </svg>
    </button>
  </div>

  <!-- Mobile Bottom Menu (persis 4 tab Figma Page 2: Beranda, Berita, Rak Buku, Profil) -->
  <div class="block md:hidden fixed bottom-0 w-full bg-white rounded-t-2xl z-30 py-2.5 mobile-bottom-shadow">
    <div class="grid grid-cols-4">
      <button type="button" class="flex justify-center items-center mobile-nav-btn active" data-nav="home">
        <div class="flex flex-col items-center">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M6.29367 4.96556C8.96048 3.028 10.2939 2.05923 11.8167 2.00336C11.9389 1.99888 12.0611 1.99888 12.1833 2.00336C13.7061 2.05923 15.0395 3.028 17.7063 4.96556C20.3732 6.90311 21.7066 7.87189 22.2303 9.30291C22.2723 9.41771 22.3101 9.534 22.3436 9.65157C22.761 11.1171 22.2517 12.6846 21.2331 15.8197L19.512 21.1164C19.2386 21.958 18.4543 22.5279 17.5694 22.5279C16.4412 22.5279 15.5267 21.6133 15.5267 20.4852V17.7363C15.5267 16.6778 14.6686 15.8197 13.6101 15.8197H10.3899C9.3314 15.8197 8.47329 16.6778 8.47329 17.7363V20.4852C8.47329 21.6133 7.55877 22.5279 6.43065 22.5279C5.54572 22.5279 4.76144 21.958 4.48798 21.1164L2.76696 15.8197C1.74832 12.6846 1.23901 11.1171 1.65645 9.65157C1.68994 9.534 1.72773 9.41771 1.76974 9.30291C2.29344 7.87189 3.62685 6.90311 6.29367 4.96556Z" stroke="currentColor" stroke-width="1.6" />
          </svg>
          <div class="mt-1 text-xs">Beranda</div>
        </div>
      </button>

      <button type="button" class="flex justify-center items-center mobile-nav-btn" data-nav="news">
        <div class="flex flex-col items-center">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <rect x="4" y="3" width="16" height="18" rx="3" stroke="currentColor" stroke-width="1.6" />
            <path d="M8 8H16M8 12H16M8 16H13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
          </svg>
          <div class="mt-1 text-xs">Berita</div>
        </div>
      </button>

      <button type="button" class="flex justify-center items-center mobile-nav-btn" data-nav="shelf">
        <div class="flex flex-col items-center">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M4 5.5C4 4.11929 5.11929 3 6.5 3H18C19.1046 3 20 3.89543 20 5V19C20 20.1046 19.1046 21 18 21H6.5C5.11929 21 4 19.8807 4 18.5V5.5Z" stroke="currentColor" stroke-width="1.6" />
            <path d="M8 7H16M8 11H16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
          </svg>
          <div class="mt-1 text-xs">Rak Buku</div>
        </div>
      </button>

      <button type="button" class="flex justify-center items-center mobile-nav-btn" data-nav="profile">
        <div class="flex flex-col items-center">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="8.5" r="3.5" stroke="currentColor" stroke-width="1.6" />
            <path d="M5 19.5C5.8 16.5 8.5 14.5 12 14.5C15.5 14.5 18.2 16.5 19 19.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
          </svg>
          <div class="mt-1 text-xs" id="mobileAccountLabel">Profil</div>
        </div>
      </button>
    </div>
  </div>

  <!-- ==================== AUTH MODAL (sesuai Figma Mobile & Desktop Login + Register) ==================== -->
  <div class="modal-overlay hidden" id="authModal" role="dialog" aria-modal="true">
    <div class="modal-sheet auth-modal" id="authModalSheet">
      <button type="button" class="modal-close" data-close-modal="authModal" aria-label="Tutup">&times;</button>
      <div class="auth-logo-wrap">
        <img src="public/images/KBK2892267_head.png" alt="Polnep Digital Library" class="auth-logo-img" />
      </div>

      <div class="auth-tabs auth-tabs-3" role="tablist">
        <button type="button" class="auth-tab active" id="tabLoginBtn">Masuk</button>
        <button type="button" class="auth-tab" id="tabRegisterBtn">Daftar</button>
        <button type="button" class="auth-tab" id="tabAdminBtn">Admin</button>
      </div>

      <!-- Student Login Form (sesuai Figma Login Desktop & Mobile) -->
      <form id="loginForm" class="auth-form">
        <div class="auth-heading-block">
          <h3>Masuk</h3>
          <p>Harap login ke akun anda untuk meminjam dan membaca koleksi digital.</p>
        </div>
        <div class="form-group">
          <label for="loginIdentifier">Pengguna / Email / NIM</label>
          <input type="text" id="loginIdentifier" placeholder="nama@email.com atau NIM" required />
        </div>
        <div class="form-group">
          <label for="loginPassword">Kata Sandi</label>
          <div class="password-input-wrap">
            <input type="password" id="loginPassword" placeholder="••••••••" required />
            <button type="button" class="pass-eye-btn" id="toggleLoginEye" aria-label="Tampilkan kata sandi">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M2 12C4.5 7.5 8 5.5 12 5.5C16 5.5 19.5 7.5 22 12C19.5 16.5 16 18.5 12 18.5C8 18.5 4.5 16.5 2 12Z" stroke="currentColor" stroke-width="1.8" />
                <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.8" />
              </svg>
            </button>
          </div>
          <div class="login-pass-meta">
            <label class="show-pass-label">
              <input type="checkbox" id="toggleLoginPassword" />
              <span>Show Password</span>
            </label>
            <button type="button" class="link-btn" id="openForgotBtn">Lupa kata sandi?</button>
          </div>
        </div>
        <div class="form-error hidden" id="loginError"></div>
        <button type="submit" class="btn-primary-full">Masuk</button>
        <button type="button" class="btn-outline-full" id="switchToRegisterBtn">Daftar Akun Baru</button>

        <div class="auth-switch-text">
          Belum punya akun? <button type="button" class="link-btn" id="inlineSwitchRegisterBtn">Daftar</button>
        </div>

        <div class="demo-account-box">
          <span>Akun demo mahasiswa:</span>
          <button type="button" class="btn-demo-fill" id="fillDemoLoginBtn">Isi Akun Demo</button>
        </div>
      </form>

      <!-- Student Register Form (sesuai Figma Desktop Register + Mobile Register Page) -->
      <form id="registerForm" class="auth-form hidden">
        <div class="auth-heading-block">
          <h3>Daftar Akun Baru</h3>
          <p>Lengkapi data berikut untuk membuat akun baru.</p>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="regName">Nama Lengkap <span class="req">*</span></label>
            <input type="text" id="regName" placeholder="Masukkan nama lengkap" required />
          </div>
          <div class="form-group">
            <label>Jenis Kelamin <span class="req">*</span></label>
            <div class="gender-radio-group" role="radiogroup" aria-label="Jenis Kelamin">
              <label class="gender-option">
                <input type="radio" name="regGender" value="Laki-laki" checked />
                <span>Laki-laki</span>
              </label>
              <label class="gender-option">
                <input type="radio" name="regGender" value="Perempuan" />
                <span>Perempuan</span>
              </label>
            </div>
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="regNim">NIM (Opsional)</label>
            <input type="text" id="regNim" placeholder="Contoh: 3202416001" />
          </div>
          <div class="form-group">
            <label for="regProdi">Program Studi</label>
            <select id="regProdi">
              <option value="Teknik Informatika">Teknik Informatika</option>
              <option value="Teknik Elektro">Teknik Elektro</option>
              <option value="Teknik Mesin">Teknik Mesin</option>
              <option value="Teknik Sipil">Teknik Sipil</option>
              <option value="Teknik Perkapalan">Teknik Perkapalan</option>
              <option value="Teknologi Pengolahan Hasil Perkebunan">Teknologi Pengolahan Hasil Perkebunan</option>
              <option value="Budidaya Perairan">Budidaya Perairan</option>
              <option value="Tata Boga & Kuliner">Tata Boga &amp; Kuliner</option>
              <option value="Administrasi Bisnis">Administrasi Bisnis</option>
              <option value="Akuntansi">Akuntansi</option>
            </select>
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="regEmail">Email <span class="req">*</span></label>
            <input type="email" id="regEmail" placeholder="nama@email.com" required />
          </div>
          <div class="form-group">
            <label for="regPhone">Nomor Ponsel <span class="req">*</span></label>
            <input type="tel" id="regPhone" placeholder="08xxxxxxxxxx" required />
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="regPassword">Buat Sandi <span class="req">*</span></label>
            <div class="password-input-wrap">
              <input type="password" id="regPassword" placeholder="Min. 6 karakter" minlength="6" required />
              <button type="button" class="pass-eye-btn" id="toggleRegPassEye" aria-label="Tampilkan sandi">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M2 12C4.5 7.5 8 5.5 12 5.5C16 5.5 19.5 7.5 22 12C19.5 16.5 16 18.5 12 18.5C8 18.5 4.5 16.5 2 12Z" stroke="currentColor" stroke-width="1.8" />
                  <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.8" />
                </svg>
              </button>
            </div>
          </div>
          <div class="form-group">
            <label for="regPasswordConfirm">Ketik Ulang Sandi <span class="req">*</span></label>
            <div class="password-input-wrap">
              <input type="password" id="regPasswordConfirm" placeholder="Ketik ulang kata sandi" minlength="6" required />
              <button type="button" class="pass-eye-btn" id="toggleRegConfirmEye" aria-label="Tampilkan konfirmasi sandi">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M2 12C4.5 7.5 8 5.5 12 5.5C16 5.5 19.5 7.5 22 12C19.5 16.5 16 18.5 12 18.5C8 18.5 4.5 16.5 2 12Z" stroke="currentColor" stroke-width="1.8" />
                  <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.8" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Upload Foto KTM POLNEP (sesuai Figma Desktop Register) -->
        <div class="form-group">
          <label for="regKtmInput">Foto KTM POLNEP</label>
          <label class="ktm-dropzone" id="ktmDropzone" for="regKtmInput">
            <input type="file" id="regKtmInput" accept=".jpg,.jpeg,.png,image/jpeg,image/png" class="hidden" />
            <div class="ktm-dropzone-empty" id="ktmEmptyState">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 16V4M12 4L7 9M12 4L17 9" stroke="#1E56A0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                <path d="M4 17V18C4 19.1046 4.89543 20 6 20H18C19.1046 20 20 19.1046 20 18V17" stroke="#1E56A0" stroke-width="2" stroke-linecap="round" />
              </svg>
              <div>
                <div class="ktm-title">Pilih foto KTM</div>
                <div class="ktm-sub">JPG, JPEG, atau PNG &middot; Maks. 5 MB</div>
              </div>
            </div>
            <div class="ktm-preview hidden" id="ktmPreviewState">
              <img id="ktmPreviewImg" alt="Preview KTM" />
              <div class="ktm-preview-info">
                <strong id="ktmFileName">ktm.jpg</strong>
                <span id="ktmFileSize">0 KB</span>
              </div>
              <button type="button" class="ktm-remove-btn" id="ktmRemoveBtn">Hapus</button>
            </div>
          </label>
        </div>

        <div class="form-error hidden" id="registerError"></div>
        <button type="submit" class="btn-primary-full">Daftar</button>

        <div class="auth-switch-text">
          Sudah punya akun? <button type="button" class="link-btn" id="switchToLoginBtn">Masuk</button>
        </div>
      </form>

      <!-- Lupa Kata Sandi Form -->
      <form id="forgotForm" class="auth-form hidden">
        <div class="auth-heading-block">
          <h3>Lupa Kata Sandi?</h3>
          <p>Masukkan Email atau NIM Anda untuk menerima instruksi reset kata sandi dari pustakawan Polnep.</p>
        </div>
        <div class="form-group">
          <label for="forgotIdentifier">Email atau NIM</label>
          <input type="text" id="forgotIdentifier" placeholder="nama@email.com atau NIM" required />
        </div>
        <div class="form-success hidden" id="forgotSuccess"></div>
        <button type="submit" class="btn-primary-full">Kirim Permintaan Reset</button>
        <button type="button" class="btn-outline-full" id="backFromForgotBtn">&larr; Kembali ke Masuk</button>
      </form>

      <!-- Admin Login Form -->
      <form id="adminLoginForm" class="auth-form hidden">
        <div class="auth-heading-block">
          <h3>Masuk Admin Perpustakaan</h3>
          <p>Kelola katalog buku, anggota mahasiswa, dan peminjaman.</p>
        </div>
        <div class="form-group">
          <label for="adminIdentifier">Username atau Email Admin</label>
          <input type="text" id="adminIdentifier" placeholder="admin atau admin@polnep.ac.id" required />
        </div>
        <div class="form-group">
          <label for="adminPassword">Kata Sandi Admin</label>
          <input type="password" id="adminPassword" placeholder="••••••••" required />
          <label class="show-pass-label">
            <input type="checkbox" id="toggleAdminPassword" />
            <span>Show Password</span>
          </label>
        </div>
        <div class="form-error hidden" id="adminLoginError"></div>
        <button type="submit" class="btn-primary-full">Masuk Panel Admin</button>

        <div class="demo-account-box">
          <span>Akun default admin: <code>admin</code> / <code>admin123</code></span>
          <button type="button" class="btn-demo-fill" id="fillDemoAdminBtn">Isi Demo Admin</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Book Detail Modal -->
  <div class="modal-overlay hidden" id="bookModal" role="dialog" aria-modal="true">
    <div class="modal-sheet book-modal">
      <button type="button" class="modal-close" data-close-modal="bookModal" aria-label="Tutup">&times;</button>
      <div id="bookModalContent"></div>
    </div>
  </div>

  <!-- Digital Reader Modal -->
  <div class="modal-overlay hidden" id="readerModal" role="dialog" aria-modal="true">
    <div class="modal-sheet reader-modal" id="readerSheet">
      <div class="reader-topbar">
        <div class="reader-title-wrap">
          <h3 id="readerBookTitle">Judul Buku</h3>
          <span id="readerPageLabel">Halaman 1 dari 4</span>
        </div>
        <div class="reader-controls">
          <button type="button" class="reader-tool-btn" id="readerFontDec">A-</button>
          <button type="button" class="reader-tool-btn" id="readerFontInc">A+</button>
          <button type="button" class="reader-tool-btn" id="readerThemeBtn">Tema</button>
          <button type="button" class="modal-close inline-close" data-close-modal="readerModal" aria-label="Tutup">&times;</button>
        </div>
      </div>
      <div class="reader-progress-track">
        <div class="reader-progress-bar" id="readerProgressBar"></div>
      </div>
      <div class="reader-body" id="readerBody"></div>
      <div class="reader-footer">
        <button type="button" class="btn-secondary" id="readerPrevBtn">&larr; Sebelumnya</button>
        <button type="button" class="btn-primary-blue" id="readerNextBtn">Selanjutnya &rarr;</button>
      </div>
    </div>
  </div>

  <!-- Student Shelf / Profile / Book Request Modal (Desktop & Quick Actions) -->
  <div class="modal-overlay hidden" id="shelfModal" role="dialog" aria-modal="true">
    <div class="modal-sheet shelf-modal">
      <button type="button" class="modal-close" data-close-modal="shelfModal" aria-label="Tutup">&times;</button>
      <h3 class="modal-heading">Rak Buku &amp; Profil Mahasiswa</h3>
      <div class="shelf-tabs">
        <button type="button" class="shelf-tab active" data-shelf-tab="loans">Rak Buku</button>
        <button type="button" class="shelf-tab" data-shelf-tab="history">Baca Lagi</button>
        <button type="button" class="shelf-tab" data-shelf-tab="bookmarks">Favorit</button>
        <button type="button" class="shelf-tab" data-shelf-tab="request">Permintaan Buku</button>
        <button type="button" class="shelf-tab" data-shelf-tab="profile">Profil</button>
      </div>
      <div id="shelfContent" class="shelf-content"></div>
    </div>
  </div>

  <!-- Detail Berita Modal -->
  <div class="modal-overlay hidden" id="newsDetailModal" role="dialog" aria-modal="true">
    <div class="modal-sheet news-modal">
      <button type="button" class="modal-close" data-close-modal="newsDetailModal" aria-label="Tutup">&times;</button>
      <div id="newsDetailContent"></div>
    </div>
  </div>

  <!-- Tentang Aplikasi Modal (sesuai menu "Tentang aplikasi" di Figma Profile Page) -->
  <div class="modal-overlay hidden" id="aboutModal" role="dialog" aria-modal="true">
    <div class="modal-sheet info-modal">
      <button type="button" class="modal-close" data-close-modal="aboutModal" aria-label="Tutup">&times;</button>
      <div class="info-modal-icon">
        <img src="public/images/KBK2892267_head.png" alt="Polnep Digital Library" style="max-height: 48px;" />
      </div>
      <h3 class="modal-heading center">Tentang Polnep Digital Library</h3>
      <p class="info-modal-text">
        Polnep Digital Library adalah layanan perpustakaan digital resmi Politeknik Negeri Pontianak untuk membaca, meminjam, dan mencari koleksi e-book secara interaktif di perangkat desktop maupun mobile.
      </p>
      <div class="about-meta-box">
        <div><span>Versi Aplikasi</span><strong>v2.0 Interactive</strong></div>
        <div><span>Institusi</span><strong>Politeknik Negeri Pontianak</strong></div>
        <div><span>Kontak Pustakawan</span><a href="https://wa.me/628112635551" target="_blank" rel="noopener noreferrer">+62 811-2635-551</a></div>
      </div>
      <button type="button" class="btn-primary-full mt-4" data-close-modal="aboutModal">Tutup</button>
    </div>
  </div>

  <!-- Leaderboard Modal -->
  <div class="modal-overlay hidden" id="leaderboardModal" role="dialog" aria-modal="true">
    <div class="modal-sheet leaderboard-modal">
      <button type="button" class="modal-close" data-close-modal="leaderboardModal" aria-label="Tutup">&times;</button>
      <h3 class="modal-heading">Pembaca Terbaik</h3>
      <p class="modal-sub">Mahasiswa Politeknik Negeri Pontianak paling aktif membaca bulan ini.</p>
      <div id="leaderboardList" class="leaderboard-list"></div>
    </div>
  </div>

  <!-- Download App Modal -->
  <div class="modal-overlay hidden" id="downloadModal" role="dialog" aria-modal="true">
    <div class="modal-sheet info-modal">
      <button type="button" class="modal-close" data-close-modal="downloadModal" aria-label="Tutup">&times;</button>
      <div class="info-modal-icon">
        <img src="public/images/windows.png" alt="Windows" width="52" height="52" />
      </div>
      <h3 class="modal-heading center">Polnep Digital Library Desktop</h3>
      <p class="info-modal-text">
        Unduh aplikasi desktop Windows resmi untuk membaca koleksi e-book Polnep secara offline. Anda juga dapat membaca langsung melalui browser desktop maupun smartphone.
      </p>
      <button type="button" class="btn-primary-full" id="simulateDownloadBtn">Unduh Installer Windows (setup.exe)</button>
    </div>
  </div>

  <!-- Toast Container -->
  <div class="toast-container" id="toastContainer" aria-live="polite"></div>

  <script src="public/vendor/glider.js"></script>
  <script src="public/js/fallback-data.js?v=2"></script>
  <script src="public/js/app.js?v=2"></script>
</body>
</html>
