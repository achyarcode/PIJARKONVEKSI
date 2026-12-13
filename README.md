# Website Usaha Konveksi — Dokumentasi Project

**Status:** Approved untuk development — editor hero (fakta/foto/video), kategori & layanan dinamis, katalog custom/ready terpisah, SEO & halaman sistem  
**Versi:** 0.19.0  
**Tanggal:** 9 Desember 2026

Repository ini berisi dokumentasi kerja untuk membangun website company profile dan katalog usaha konveksi, beserta admin dashboard untuk mengelola konten.

## Cara menggunakan
Dokumen ini sengaja sudah diisi dengan asumsi awal agar dapat langsung dipakai sebagai bahan pembelajaran. Bagian yang masih membutuhkan informasi pemilik usaha ditandai dengan **`[SESUAIKAN]`**. Keputusan teknis yang belum diuji ditandai **`[PERLU VALIDASI]`**.

Sebelum development:
1. Konfirmasi nama usaha, alamat, kontak, layanan, produk, spesifikasi, dan kebijakan harga.
2. Tinjau scope MVP pada `docs/PRD.md`.
3. Sepakati user flow dan desain.
4. Validasi stack dan arsitektur.
5. Status sudah `Approved untuk development`; gate produksi: aset visual & verifikasi Hostinger.

## Keputusan baseline (0.3.0)
Keputusan berikut sudah disepakati dan menggantikan placeholder terbuka sebelumnya:
- Brand: **PIJAR KONVEKSI**.
- Model admin: **multi-admin tanpa role**.
- Galeri hasil produksi: **masuk MVP** (halaman `/gallery`).
- Kebijakan harga: **semua produk "hubungi untuk penawaran"** (`CONTACT_FOR_PRICE`), tanpa menampilkan angka.
- Autentikasi: **session-based** dengan `express-session` + penyimpanan session di MySQL.
- Image storage: **local disk** di balik abstraksi storage (sesuai paket Hostinger Shared/Cloud).
- Hosting: **Hostinger Shared/Cloud Hosting (panel)**, backend Node.js dan MySQL dikelola lewat panel.

Aset visual (logo, foto produk/galeri, warna brand, font) tetap perlu dilengkapi sebelum produksi.

## Urutan kerja
1. `docs/PROJECT_BRIEF.md`
2. `docs/REQUIREMENTS.md`
3. `docs/PRD.md`
4. `docs/USER_FLOW.md` dan `docs/SITEMAP.md`
5. `docs/DESIGN_GUIDELINES.md` dan `docs/DESIGN_BRIEF.md`
6. `docs/TECHNICAL_ARCHITECTURE.md`
7. `docs/DATABASE_DESIGN.md`
8. `docs/API_SPECIFICATION.md`
9. `docs/IMPLEMENTATION_PLAN.md`
10. `docs/TEST_PLAN.md`
11. `docs/DEPLOYMENT.md`
12. `AGENTS.md`

## Struktur proyek
- `apps/web` — React + TypeScript + Vite + Tailwind CSS.
- `apps/api` — Express + TypeScript (endpoint health, middleware, Prisma client).
- `prisma/schema.prisma` — model awal: Admin, Session, Category, Product, ProductImage, ProductSpecification, GalleryItem, BusinessSetting, PageContent.
- `docs/` — dokumentasi.

## Menjalankan proyek
Ringkasan cepat di bawah. Untuk setup lengkap di mesin/laptop baru (clone, Node, MySQL, `.env`, migration, troubleshooting) lihat **`docs/DEV_SETUP.md`**.

1. `npm install`
2. Salin `.env.example` ke `.env`, isi `DATABASE_URL` (MySQL/MariaDB) dan `ADMIN_EMAIL`/`ADMIN_PASSWORD`.
3. `npm run db:generate`
4. `npm run db:migrate` (lokal) atau `npx prisma migrate deploy` (Hostinger/shared, tanpa shadow database).
5. `npm run db:seed` (kategori, produk contoh, business settings, admin)
6. `npm run dev` — web `http://localhost:5173`, API `http://localhost:4000`
7. Perintah lain: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run sitemap`.

Tanpa MySQL, frontend tetap berjalan memakai **data contoh (fallback)** dan API mengembalikan `503 DATABASE_UNAVAILABLE` untuk endpoint data.

Jika memakai **Laragon**: Start All → buat database `pijar_konveksi` → set `DATABASE_URL="mysql://root@127.0.0.1:3306/pijar_konveksi"` → `npx prisma migrate deploy` → `npm run db:seed`.

## Admin
- URL: `http://localhost:5173/admin/login`
- Akun seed development: `admin@pijarkonveksi.local` / `AdminPijar123!` — **ganti sebelum production**.
- Dashboard menampilkan statistik.
- Produk: daftar, tambah, edit, arsipkan (termasuk ready stock & URL marketplace).
- Kategori: tambah, edit, hapus (hapus diblokir jika masih dipakai produk). Kategori baru langsung tampil di homepage.
- Galeri: tambah/edit/hapus item, nama klien/instansi, deskripsi, status draft/published.
- Upload gambar: file JPEG/PNG/WebP (maks. 5 MB) di form produk & galeri.
- Konten: editor **terpandu** (hero: pills/fakta/foto-video; layanan: intro + daftar layanan; halaman lain). Panduan: `docs/CONTENT_GUIDE.md`.
- Galeri beranda: animasi bergulir kanan→kiri (pause saat hover).
- Pengaturan: kontak, profil, dan **spesifikasi global** (bahan/ukuran/teknik/MOQ/estimasi produksi/foto panduan ukuran).
- Akun Admin: tambah, edit, nonaktifkan, hapus (guard admin terakhir & akun sendiri).
- Katalog publik: tab **Custom Order** dan **Ready Stock**.

## SEO & halaman sistem
- `npm run sitemap` — generate `apps/web/public/sitemap.xml` dari database.
- `robots.txt` — disallow `/admin`, mencantumkan sitemap.
- Halaman `/privacy`, `/404`, `/500`, dan ErrorBoundary tersedia.

## Aturan penting
- Dokumen ini adalah baseline, bukan fakta final tentang usaha.
- Jangan mengarang harga, alamat, kapasitas produksi, sertifikasi, testimoni, atau klaim kualitas.
- Harga produk ditampilkan sebagai "hubungi untuk penawaran"; harga final ditentukan setelah konsultasi spesifikasi dan kuantitas.
- MVP tidak mencakup checkout, pembayaran online, stok gudang, atau ERP.
- Semua perubahan kebutuhan harus dicatat pada changelog dan diselaraskan antar dokumen.
