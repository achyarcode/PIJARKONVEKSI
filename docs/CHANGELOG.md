# Changelog

## [0.19.0] — 2026-12-09
### Added
- Hero homepage: **fakta singkat** (label/nilai) dan **media utama** kini dapat diedit dari Admin → Konten → Beranda — Hero.
  - Media mendukung **gambar** (upload/URL) dan **video** (URL YouTube/MP4 + poster opsional).
- Daftar layanan di halaman Layanan dapat diedit lewat **Konten → Layanan — Daftar Layanan** (satu item per baris).
- Katalog dipisah menjadi tab **Custom Order** dan **Ready Stock**.

### Changed
- Kategori publik kini sepenuhnya dinamis dari database; kategori baru/edited langsung muncul (termasuk kategori tanpa produk).

### Verified
- Kategori “Topi” muncul di homepage; edit daftar layanan tampil; fakta & foto hero tampil; produk ready stock hanya muncul di tab Ready Stock.
- 18 API test, typecheck, lint, build lulus.

## [0.18.2] — 2026-12-08
### Changed
- Rasio kartu galeri diubah menjadi **4:5 (sedikit portrait)** di halaman `/gallery` dan marquee beranda.

## [0.18.1] — 2026-12-08
### Changed
- Caption galeri (nama klien, judul, kategori, deskripsi) kini ditampilkan sebagai overlay dengan **gradient hitam** di bagian bawah gambar, baik di halaman `/gallery` maupun marquee beranda.

## [0.18.0] — 2026-12-08
### Added
- Field **Nama klien/instansi** pada item galeri.
- **Deskripsi galeri** kini ditampilkan di halaman `/gallery` dan marquee beranda (sebelumnya tidak dipetakan/ditampilkan).

### Verified
- Item uji dengan nama klien + deskripsi tampil di galeri publik; data uji dihapus.
- 18 API test, typecheck, lint, build lulus.

## [0.17.0] — 2026-12-08
### Added
- **Foto panduan ukuran** global: upload/ganti/hapus di Admin → Pengaturan → Spesifikasi produk.
- Ditampilkan di homepage (section spesifikasi), halaman Layanan, dan detail produk.

### Verified
- Upload via admin → preview → simpan → tampil di publik (gambar termuat).
- Data uji dibersihkan; 18 API test, typecheck, lint, build lulus.

## [0.16.0] — 2026-12-08
### Added
- Generator `sitemap.xml` dari database (`npm run sitemap`): 8 halaman utama + URL produk published.
- `robots.txt` (disallow `/admin`, mencantumkan sitemap).
- Halaman **Kebijakan Privasi** di `/privacy` + tautan footer.
- Halaman **500** di `/500` dan **React ErrorBoundary** untuk menangkap error render.

### Verified
- `robots.txt` & `sitemap.xml` tersaji dan ikut ke folder `dist`.
- Halaman `/privacy` dan `/500` tampil.
- 18 API test, typecheck, lint, build lulus.

## [0.15.1] — 2026-12-08
### Fixed
- Menghapus overlay/fade putih di tepi kiri-kanan galeri bergulir homepage sesuai permintaan.

## [0.15.0] — 2026-12-08
### Added
- Spesifikasi produk **global** di Admin → Pengaturan: bahan, ukuran, teknik, **minimal order (MOQ)**, dan estimasi produksi per kategori.
- Nilai tersebut dipakai di homepage (hero, fakta, section spesifikasi), halaman Layanan, dan fallback detail produk.
- Validasi `min_order_qty` dan JSON `production_estimates` di backend.

### Verified
- Ubah MOQ dari admin → homepage menampilkan nilai baru; daftar bahan ikut tampil.
- 18 API test, typecheck, lint, build lulus.

## [0.14.0] — 2026-12-08
### Added
- Editor konten **terpandu**: katalog section resmi (home hero/readyStock/gallery, about/services/contact intro), dropdown bagian, form terstruktur, dan panel “Cara pakai”.
- Halaman About/Services/Contact membaca konten `intro`; homepage galeri membaca `home/gallery`.
- Galeri beranda memakai **animasi marquee kanan→kiri** (pause saat hover, hormati `prefers-reduced-motion`).
- `docs/CONTENT_GUIDE.md` sebagai panduan penggunaan editor konten.

### Verified
- QA headless: editor terpandu tampil, simpan konten galeri → berubah di homepage, elemen marquee ada.
- 18 API test, typecheck, lint, build lulus.

## [0.13.1] — 2026-12-07
### Fixed
- Gambar hasil upload tidak tampil di web karena header `Cross-Origin-Resource-Policy: same-origin`; diubah menjadi `cross-origin`.
- Peta Google Maps sekarang memakai koordinat melalui setting `maps_query`.

### Added
- Setting `maps_query` (admin + publik) dengan koordinat `-7.521913933036209, 112.22633317234731`.

### Verified
- Gambar upload dapat ditampilkan lintas origin (`LOADED`), setting publik berisi `maps_query`.
- 18 API test, typecheck, lint, build lulus.

## [0.13.0] — 2026-12-06
### Added
- Upload gambar lokal: `POST /api/admin/uploads` (multipart), validasi MIME + **magic bytes** (JPEG/PNG/WebP), batas ukuran, nama file UUID, dan penyajian via `/uploads`.
- UI form produk & galeri: upload file + preview, tetap bisa memakai URL eksternal.

### Verified
- Upload PNG → `201`, URL file dapat diakses (`200`); file non-gambar → `422`.
- 18 API test, typecheck, lint, build lulus.

### Pending
- Penghapusan otomatis file lama saat gambar diganti.
- Data ready stock asli; `sitemap.xml`/`robots.txt`/halaman 500; deployment Hostinger.

## [0.12.0] — 2026-12-06
### Added
- Admin pengaturan: `GET/PATCH /api/admin/settings` dengan allowlist kontak/profil dan validasi ketat.
- Admin akun: `GET/POST/PATCH/DELETE /api/admin/users` (bcrypt, email unik, guard admin aktif terakhir, tidak bisa menonaktifkan/menghapus akun sendiri).
- UI admin **Pengaturan** dan **Akun Admin**.
- `SettingsProvider`: footer, halaman kontak/about, header, floating WhatsApp, dan CTA WhatsApp memakai data pengaturan API dengan fallback statis.

### Verified
- Perubahan pengaturan tampil di endpoint publik dan footer situs.
- Key pengaturan tidak dikenal → `422`.
- Akun admin create/update/delete; menonaktifkan/menghapus akun sendiri → `409`.
- 17 API test, typecheck, lint, build lulus.

### Pending
- Upload gambar dan data ready stock asli.
- `sitemap.xml`, `robots.txt`, halaman 500.

## [0.11.0] — 2026-12-06
### Added
- Admin CRUD galeri: `GET/POST/PATCH/DELETE /api/admin/gallery` dengan status draft/published, urutan, dan relasi produk opsional.
- Admin CRUD konten: `GET/POST/PATCH/DELETE /api/admin/content` dengan validasi JSON, URL aman, visibilitas, dan urutan section.
- UI admin galeri: form, tabel, dan preview gambar.
- UI admin konten: pemilih halaman, form terstruktur untuk `hero`/`readyStock`, JSON untuk section lain, serta toggle visibilitas.

### Verified
- Galeri create/update/delete via MySQL.
- Konten create/update/delete; URL `javascript:` ditolak `422`; section hidden tidak tampil di publik; visible tampil.
- QA headless: halaman galeri & konten.
- 15 API test, typecheck, lint, build lulus.

### Pending
- CRUD pengaturan dan akun admin.
- Upload gambar dan data ready stock asli.

## [0.10.0] — 2026-12-06
### Added
- Admin CRUD kategori: `GET/POST/PATCH/DELETE /api/admin/categories` dengan slug unik dan `sortOrder`.
- Proteksi hapus kategori yang masih digunakan produk (`409`).
- UI admin kategori: form tambah/edit, tabel kategori, dan tombol hapus (nonaktif jika dipakai produk).

### Verified
- Create/update/delete kategori via MySQL; hapus kategori terpakai → `409`; list kembali 6 kategori.
- QA headless: halaman kategori + form tampil.
- 13 API test, typecheck, lint, build lulus.

### Pending
- CRUD galeri/konten/pengaturan/akun admin.
- Upload gambar dan data ready stock asli.

## [0.9.0] — 2026-12-06
### Added
- Admin CRUD produk: `GET/POST /api/admin/products`, `GET/PATCH/DELETE /api/admin/products/:id`, `GET /api/admin/categories`.
- Validasi produk (zod): slug unik, kategori valid, ready stock wajib URL marketplace saat published, konsistensi harga.
- Spesifikasi dan gambar (via URL) dikelola dalam transaksi.
- **CSRF protection**: token session + header `x-csrf-token` untuk mutasi admin.
- UI admin produk: daftar, tambah, edit, arsipkan; form mendukung custom/ready stock.

### Verified
- CRUD end-to-end via MySQL: create custom & ready stock, update, archive, list; ready stock published tanpa URL → `422`; tanpa CSRF → `403`.
- QA headless: login → daftar produk → form tambah produk.
- 12 API test, typecheck, lint, build lulus.

### Pending
- CRUD kategori/galeri/konten/pengaturan/akun admin.
- Upload gambar (saat ini memakai URL).
- Data produk ready stock + URL marketplace asli.

## [0.8.0] — 2026-12-06
### Added
- Autentikasi admin: `express-session` + **custom Prisma session store** (tabel `sessions`), password bcrypt, dan rate limiting login.
- Endpoint: `POST /api/admin/auth/login`, `POST /api/admin/auth/logout`, `GET /api/admin/auth/me`, `GET /api/admin/dashboard` (terproteksi).
- UI admin: `/admin/login`, dashboard terproteksi dengan sidebar/topbar, dan placeholder modul produk/kategori/galeri/konten/pengaturan/akun admin.
- `AuthProvider` + `RequireAuth` di frontend (redirect ke login bila belum sesi).

### Verified
- Login valid → `200` + cookie `HttpOnly; SameSite=Lax`; dashboard mengembalikan statistik; logout `204`; akses tanpa sesi `401`.
- QA headless: redirect halaman terproteksi, login, statistik dashboard, dan logout berhasil.
- 12 API test, lint, typecheck, build lulus.

### Pending
- CSRF protection untuk mutasi admin (diimplementasikan bersama CRUD).
- CRUD produk/kategori/galeri/konten/pengaturan/akun admin.
- Data produk ready stock + URL marketplace asli.

## [0.7.0] — 2026-12-06
### Changed (scope)
- Menambahkan **produk ready stock**; pembelian diarahkan ke **tautan marketplace** (tanpa checkout/pembayaran di situs).
- Stok ready stock hanya **status tersedia/habis**, bukan kuantitas.
- Admin dapat **mengelola konten/tampilan per section** (PageContent): hero, banner/CTA, teks, visibilitas/urutan.
- Tetap out of scope: checkout, payment gateway, cart, akun pelanggan, kuantitas stok.

### Added (dokumen)
- FR-022..FR-025, BR-012..BR-016, F-12/F-13.
- Halaman `/ready-stock`, endpoint konten publik, tasks T-027..T-031, test TC-023..TC-029.
- Field produk: `saleMode`, `stockStatus`, `marketplaceUrl`, `marketplaceName`, `isFeatured`.

### Implemented
- Prisma: enum `SaleMode`/`StockStatus`, field produk baru, `PageContent.sortOrder`/`isVisible`.
- API: filter `saleMode`, field ready stock pada response, `GET /api/content/:pageKey`.
- Seed: konten `home/hero` dan `home/readyStock`.
- Frontend: halaman `/ready-stock`, badge & CTA marketplace, status stok, navigasi, section ready stock di homepage, hero dari CMS (fallback default).
- Terverifikasi: 9 test, build, perubahan konten DB tercermin di homepage, status ready stock tersedia/habis diuji dengan produk sementara.

### Pending
- Admin UI untuk mengelola konten/produk (butuh autentikasi admin).
- Data produk ready stock + URL marketplace asli dari pemilik.

## [0.6.0] — 2026-12-06
### Added
- Public API: `GET /api/products` (filter kategori/search + pagination), `GET /api/products/:slug`, `GET /api/categories`, `GET /api/gallery`, `GET /api/business-settings/public`.
- Validasi query (zod), async handler, `AppError`, envelope pagination, dan penanganan error Prisma (404/409/503).
- Seed: 6 kategori, 7 produk contoh + spesifikasi, 8 business settings, dan akun admin (bcrypt).
- Migration awal `prisma/migrations/20261206000000_init`.
- Frontend `CatalogProvider` + `useCatalog`: fetch API dengan fallback data contoh; katalog, detail produk, dan galeri terhubung.
- API tests dengan mock Prisma (7 test).

### Verified
- `typecheck`, `lint`, `test` (7 lulus), `build` lulus.
- MySQL lokal (Laragon 8.4.3): `prisma migrate deploy` + `db:seed` berhasil (6 kategori, 7 produk, 42 spesifikasi, 8 settings, 1 admin).
- Endpoint API mengembalikan data dari database; frontend menampilkan banner "Katalog API".
- CORS mendukung daftar origin (`5173` & `4173`).
- Frontend fallback tetap bekerja saat API/DB tidak tersedia.

### Pending
- Integrasi business settings ke kontak/footer (masih statis).
- Autentikasi admin dan endpoint admin.
- Foto produk/galeri.

## [0.5.0] — 2026-12-06
### Added
- `docs/DESIGN_BRIEF.md`: analisis referensi [cagleg.id](https://cagleg.id/), arah visual, wireframe per halaman, token provisional, dan inventaris komponen.
- Design system frontend: token amber/ink + font Archivo/Playfair; komponen Container, Button, ButtonLink, Badge, SectionHeading, PlaceholderVisual, EmptyState, ProductCard.
- Layout publik: SiteHeader responsif (menu mobile), SiteFooter, FloatingWhatsApp, PageHeader.
- Halaman publik statis: Home, About, Services, Katalog (filter kategori), Detail produk, Galeri, Kontak, 404.
- Routing `react-router-dom` dan judul halaman per route.

### Changed
- `DESIGN_GUIDELINES.md`: referensi visual & token provisional.
- `README.md`: struktur proyek.
- T-006/T-007/T-008/T-009 Done; T-010/T-011/T-023/T-025 In progress.

### Pending
- Data produk/galeri masih placeholder; integrasi API & database.
- Foto/logo/font final; `sitemap.xml`/`robots.txt` dan halaman 500.

## [0.4.0] — 2026-12-06
### Added
- Scaffold monorepo npm workspaces: `apps/web` (React + TypeScript + Vite + Tailwind CSS v4) dan `apps/api` (Express + TypeScript).
- Prisma schema awal (Admin, Session, Category, Product, ProductImage, ProductSpecification, GalleryItem, BusinessSetting, PageContent) dan Prisma Client.
- API health endpoint `/api/health`, error handler, not-found, CORS, helmet.
- Frontend shell dengan design token netral sementara, header/footer, CTA WhatsApp, indikator status API.
- Konfigurasi ESLint flat, Prettier, `.env.example`, `.gitignore`.

### Verified
- `npm install`, `npm run db:generate`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, dan runtime `/api/health` lulus.
- `npm audit`: tersisa 4 high dari tool Prisma 6 (`deepmerge-ts`, `effect`); perbaikan butuh Prisma 7 (breaking) dan ditunda. Vitest dinaikkan ke v5 untuk menutup advisory critical.

### Changed
- T-001/T-002/T-003/T-005 Done; T-004 In progress (schema siap, database/migration pending).
- Hostinger terverifikasi: Premium Web Hosting (Node.js/Express long-running, MySQL/MariaDB 10.5, SSL), tanpa WebSocket inbound/port kustom/Docker/Redis; request maks. 120 detik.

### Pending
- Buat database MySQL/MariaDB dan migration; seed admin/kategori.
- Aset visual, autentikasi admin, dan fitur CRUD.

## [0.3.0] — 2026-12-05
### Approved
- Status dokumen: **Approved untuk development** (produksi menunggu aset visual & verifikasi Hostinger).

### Fakta usaha
- Brand: PIJAR KONVEKSI; deskripsi resmi terisi.
- Kontak: WA 081216301667; Instagram/TikTok @pijarkonveksi_; email pijar.konveksi80@gmail.com.
- Alamat: Perum Puri Astapada Indah 2 Blok A3, Jombang, Jawa Timur; jam Senin–Sabtu 08.00–15.30.
- Layanan: Seragam Kerja/Perusahaan, Seragam Sekolah, Seragam Komunitas, Seragam Olahraga, Kaos Komunitas, Kaos Polo, Kaos Hoodie, Jaket, Kemeja, Celana, Trining.
- Kategori: Seragam, Kaos, Jaket, Kemeja, Celana, Trining.
- Harga: semua `CONTACT_FOR_PRICE` (hubungi untuk penawaran).
- Spesifikasi: bahan, ukuran S–XXXXL, sablon/bordir, MOQ 100 pcs, warna custom, estimasi produksi per kategori.
- Pemilik/PIC: Pijar Konveksi; domain dibeli di Hostinger.

### Pending
- Aset visual: logo, foto produk/galeri, warna brand, font.
- Verifikasi Node.js/MySQL/SSL pada paket Hostinger.
- Konfirmasi ejaan "Trining"/"Flece"/"Combed Baby Tery" dan jam hari Minggu/libur.
- Pilihan framework testing dan email/SMTP.

## [0.2.0] — 2026-12-05
### Decisions
- Brand final: PIJAR KONVEKSI.
- Kontak resmi: WA 081216301667; Instagram/TikTok @pijarkonveksi_; email pijar.konveksi80@gmail.com.
- Alamat & jam operasional: Perum Puri Astapada Indah 2 Blok A3, Jombang, Jawa Timur; Senin–Sabtu 08.00–15.30.
- Layanan: Seragam Kerja/Perusahaan, Seragam Sekolah, Seragam Komunitas, Seragam Olahraga, Kaos Komunitas, Kaos Polo, Kaos Hoodie, Jaket, Kemeja, Celana, Trining.
- Kategori produk: Seragam, Kaos, Jaket, Kemeja, Celana, Trining.
- Harga: semua produk `CONTACT_FOR_PRICE` (hubungi untuk penawaran), tanpa angka.
- Spesifikasi: bahan Combed 30s/24s, Baby Tery, Flece, Drill, Kanvas, Taslan; ukuran S–XXXXL; sablon/bordir; MOQ 100 pcs; warna custom; estimasi produksi per kategori.
- Aset visual: logo, foto produk, foto galeri, warna brand, dan font belum tersedia (tertunda).
- Admin: pemilik/stakeholder dan penanggung jawab = Pijar Konveksi; domain sudah dibeli di Hostinger.
- Model admin: multi-admin tanpa role.
- Galeri hasil produksi masuk MVP (halaman `/gallery` + admin CRUD).
- Kebijakan harga: fleksibel, default `CONTACT_FOR_PRICE`.
- Autentikasi: `express-session` + session store MySQL.
- Image storage: local disk di balik `StorageService`.
- Hosting: Hostinger Shared/Cloud Hosting (panel).

### Added
- Entitas `GalleryItem` dan endpoint galeri publik/admin.
- Endpoint manajemen akun admin.
- NFR SEO (`sitemap.xml`, `robots.txt`, meta) dan privacy.
- Rate limiting login, status code API, format respons sukses, default pagination.
- Spesifikasi upload gambar (MIME/ukuran/nama acak/penyimpanan lokal).
- Halaman error 404/500 dan halaman kebijakan privasi.
- ADR-004 (auth), ADR-005 (storage), ADR-006 (hosting).
- Tabel session, target backup RPO/RTO, dan catatan backup folder upload.

### Changed
- Sinkronisasi galeri di PROJECT_BRIEF, REQUIREMENTS, SITEMAP, PRD, USER_FLOW.
- `ProductImage` menambah `updatedAt`.
- `AGENTS.md` commands diisi baseline dan stack diperbarui.

## [0.1.0] — 2026-12-04
### Added
- Baseline project brief untuk website konveksi.
- Draft requirement dan PRD.
- User flow dan sitemap.
- Design guideline awal.
- Usulan arsitektur React, Express, TypeScript, MySQL, Prisma.
- Rancangan database dan API.
- Implementation plan, test plan, dan deployment plan.

### Notes
- Nama brand saat draft awal masih perlu dikonfirmasi (kini: PIJAR KONVEKSI).
- Kontak, harga, alamat, foto, klaim usaha, dan kebijakan operasional harus diisi berdasarkan data yang benar.
- Stack dan provider hosting/storage masih perlu validasi.
