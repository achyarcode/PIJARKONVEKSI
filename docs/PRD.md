# PRD — Website Company Profile & Katalog Konveksi

## Metadata
- Product: Website Usaha Konveksi
- Versi: 0.19.0
- Status: Approved untuk development (editor hero fakta/foto/video, kategori & layanan dinamis, katalog custom/ready terpisah, SEO & halaman sistem)
- Platform: Web responsive
- Bahasa antarmuka: Bahasa Indonesia (awal)
- Dokumen pendukung: PROJECT_BRIEF, REQUIREMENTS, USER_FLOW, SITEMAP

## 1. Product overview
Website ini menjadi kanal resmi untuk memperkenalkan usaha konveksi/custom apparel. Pengunjung dapat memahami profil usaha, melihat layanan dan katalog produk, membaca spesifikasi, lalu menghubungi pengelola untuk konsultasi atau meminta penawaran.

Admin dashboard memungkinkan pengelola memperbarui informasi produk dan konten tanpa mengubah source code.

## 2. Problem statement
Informasi produk dan usaha berpotensi tersebar di media sosial atau percakapan pribadi. Calon pelanggan membutuhkan katalog terstruktur dan informasi yang konsisten. Pengelola membutuhkan satu tempat untuk memperbarui foto, spesifikasi, harga, dan konten.

Validasi: wawancarai pemilik usaha dan beberapa calon pelanggan; jangan menganggap asumsi ini sebagai hasil riset yang sudah terbukti.

## 3. Goals dan success metrics
| Goal | Metric | Target MVP |
|---|---|---|
| Informasi usaha mudah ditemukan | Bagian informasi utama tersedia | Semua konten wajib disetujui |
| Produk mudah dijelajahi | Katalog dan detail dapat dibuka | Semua test utama lulus |
| Admin mandiri mengelola katalog | CRUD produk berfungsi | Skenario CRUD lulus |
| Kontak mudah dilakukan | CTA kontak berfungsi | Nomor/link terverifikasi |

## 4. Personas
### Persona A — Calon pelanggan
- Tujuan: menemukan jasa/produk apparel yang sesuai.
- Kebutuhan: foto, jenis produk, spesifikasi, gambaran harga, cara konsultasi.
- Hambatan: tidak tahu pilihan bahan/teknik, harga bergantung kuantitas.
- Perangkat: kemungkinan besar ponsel; tetap dukung desktop.

### Persona B — Admin usaha
- Tujuan: memperbarui katalog dan informasi.
- Kebutuhan: form sederhana, upload gambar, status publikasi, validasi.
- Hambatan: tidak harus memiliki pengetahuan coding.
- Perangkat: laptop/desktop dan ponsel.

## 5. Scope
### MVP
Homepage, about, services, catalog, product detail, galeri hasil produksi, **ready stock dengan tautan marketplace**, contact, admin login (multi-admin tanpa role), CRUD products/categories/gallery, product images, business settings, **pengelolaan konten/tampilan per section**, halaman error 404/500, dan SEO dasar.

### Out of scope
Checkout/payment gateway di situs, customer account, order tracking, manajemen kuantitas stok, production management, automated quotation. Pembelian ready stock diselesaikan melalui marketplace.

## 6. User journeys
Rujuk `USER_FLOW.md`.

## 7. Feature specifications

### F-01 Homepage
- ID: FR-001
- Tujuan: memperkenalkan usaha dan mengarahkan pengunjung ke katalog/kontak.
- Elemen: navbar, hero, ringkasan layanan, kategori/produk pilihan, alasan memilih usaha (hanya klaim terverifikasi), CTA, footer.
- Acceptance criteria:
  - [ ] Homepage dapat dibuka tanpa login.
  - [ ] CTA menuju katalog dan kontak bekerja.
  - [ ] Konten dapat disesuaikan pada ukuran mobile.
  - [ ] Tidak ada klaim/foto placeholder yang tampil pada production.

### F-02 Profil usaha
- ID: FR-002
- Tujuan: menyampaikan informasi dan latar belakang usaha.
- Elemen: deskripsi, visi/misi jika tersedia, foto, lokasi/kontak jika disetujui.
- Acceptance criteria:
  - [ ] Informasi berasal dari konten yang disetujui.
  - [ ] Bagian kosong tidak menampilkan placeholder internal.

### F-03 Layanan
- ID: FR-003
- Layanan aktif (dikonfirmasi pemilik): Seragam Kerja/Perusahaan, Seragam Sekolah, Seragam Komunitas, Seragam Olahraga, Kaos Komunitas, Kaos Polo, Kaos Hoodie, Jaket, Kemeja, Celana, dan Trining.
- Kategori produk: Seragam, Kaos, Jaket, Kemeja, Celana, Trining.
- Acceptance criteria:
  - [ ] Pengunjung dapat membaca layanan yang aktif.
  - [ ] Informasi teknik produksi tidak diklaim jika belum tersedia/terverifikasi.

### F-04 Katalog dan detail produk
- ID: FR-004/FR-005
- Daftar produk menampilkan foto, nama, kategori, dan ringkasan.
- Detail menampilkan deskripsi, galeri, spesifikasi yang tersedia, model harga, dan CTA.
- Acceptance criteria:
  - [ ] Hanya produk PUBLISHED tampil.
  - [ ] Detail produk memiliki slug unik.
  - [ ] Spesifikasi yang tidak relevan tidak ditampilkan sebagai data kosong.
  - [ ] Harga diberi label yang menjelaskan sifatnya.
  - [ ] Default model harga `CONTACT_FOR_PRICE` menampilkan CTA konsultasi, bukan angka.

### F-05 Kontak
- ID: FR-006
- CTA dapat membuka WhatsApp dengan pesan awal yang sopan dan konteks produk jika berasal dari halaman detail.
- Nomor tujuan: 081216301667 (`https://wa.me/6281216301667`); email `pijar.konveksi80@gmail.com`; Instagram/TikTok `@pijarkonveksi_`.
- Acceptance criteria:
  - [ ] Nomor/link sudah diverifikasi pemilik.
  - [ ] Link bekerja pada perangkat mobile dan desktop.
  - [ ] Jika nomor belum dikonfirmasi, jangan gunakan nomor rekaan.

### F-06 Admin authentication
- ID: FR-009
- Admin login menggunakan credential yang dibuat secara aman.
- Tidak ada registrasi admin publik.
- Acceptance criteria:
  - [ ] Credential valid membuat session.
  - [ ] Credential salah menampilkan pesan generik.
  - [ ] Halaman dan API admin menolak pengguna tanpa session.
  - [ ] Logout mengakhiri session.

### F-07 Product management
- ID: FR-011/012/013/015/016
- Admin dapat membuat, membaca, mengubah, mengarsipkan/menghapus, mengunggah gambar, dan mengatur status produk.
- Acceptance criteria:
  - [ ] Validasi field wajib berjalan di server.
  - [ ] Slug unik.
  - [ ] Upload membatasi MIME type dan ukuran.
  - [ ] Produk draft tidak tampil di publik.
  - [ ] Perubahan published terlihat di katalog setelah berhasil disimpan.

### F-08 Category management
- ID: FR-014
- Admin dapat mengelola kategori dan slug.
- Acceptance criteria:
  - [ ] Nama dan slug kategori tervalidasi.
  - [ ] Kategori yang masih digunakan produk tidak bisa dihapus tanpa penanganan relasi.

### F-09 Business settings/content
- ID: FR-017/018
- Admin dapat mengubah kontak dan konten dasar yang disepakati.
- Acceptance criteria:
  - [ ] Perubahan tersimpan dan tampil di halaman terkait.
  - [ ] Input URL/nomor kontak divalidasi.
  - [ ] Perubahan konten tidak mengizinkan script berbahaya.

### F-10 Galeri hasil produksi
- ID: FR-019/FR-020
- Tujuan: menampilkan contoh hasil produksi untuk membangun kepercayaan.
- Elemen publik: grid/foto, judul dan deskripsi opsional, lightbox sederhana, empty state.
- Elemen admin: CRUD item galeri, upload gambar, urutan, status draft/published.
- Acceptance criteria:
  - [ ] Hanya item `PUBLISHED` tampil di `/gallery`.
  - [ ] Gambar memenuhi batas MIME type dan ukuran.
  - [ ] Alt text tersedia untuk setiap gambar.
  - [ ] Admin dapat mengatur urutan dan mempublikasikan/menyembunyikan item.
  - [ ] Galeri menampilkan empty state jika belum ada item.

### F-11 Admin account management
- ID: FR-021
- Model: multi-admin tanpa role (semua hak setara).
- Acceptance criteria:
  - [ ] Admin dapat membuat akun admin baru dengan email unik.
  - [ ] Password di-hash; tidak ada registrasi admin publik.
  - [ ] Admin dapat menonaktifkan akun lain (tidak dapat menonaktifkan akunnya sendiri jika hanya tersisa satu).
  - [ ] Aksi mengelola akun memerlukan session valid.

### F-12 Ready stock & tautan marketplace
- ID: FR-022/FR-023
- Tujuan: menampilkan produk siap kirim dan mengarahkan pembelian ke marketplace.
- Elemen publik: halaman ready stock, kartu produk, status tersedia/habis, tombol "Beli di Marketplace".
- Acceptance criteria:
  - [ ] Hanya produk `READY_STOCK` berstatus `PUBLISHED` tampil.
  - [ ] CTA marketplace hanya aktif jika URL valid dan stok `AVAILABLE`.
  - [ ] Stok `OUT_OF_STOCK` menampilkan label habis dan CTA nonaktif.
  - [ ] Link marketplace membuka tab baru dengan `rel="noreferrer"`.
  - [ ] Tidak ada checkout/pembayaran di situs.

### F-13 Admin content management
- ID: FR-024/FR-025
- Tujuan: admin dapat memperbarui tampilan halaman tanpa mengubah kode.
- Cakupan: hero, banner/CTA, teks section, visibilitas/urutan section, kontak, konten about/services.
- Acceptance criteria:
  - [ ] Perubahan konten tersimpan dan tampil di halaman terkait.
  - [ ] Konten kosong memakai nilai default (tidak merusak halaman).
  - [ ] Input dibersihkan dari script berbahaya; URL divalidasi.
  - [ ] Admin dapat menyembunyikan/menampilkan section yang diizinkan.
  - [ ] Hanya admin terautentikasi yang dapat mengubah konten.

## 8. UX requirements
- Mobile-first dan responsive.
- Navigasi utama ringkas.
- CTA konsultasi terlihat jelas.
- Katalog mudah dipindai.
- Admin form memiliki label, validasi, dan feedback.
- Sediakan loading, empty, success, dan error state.
- Halaman error 404 (tidak ditemukan) dan 500 (kesalahan server) yang ramah dan konsisten dengan brand.
- SEO dasar: title unik per halaman, meta description, heading hierarkis, `sitemap.xml`, dan `robots.txt`.
- Gambar dioptimalkan (format modern, ukuran responsif, `loading="lazy"`, dimensi eksplisit).

## 9. Data requirements
Rujuk `DATABASE_DESIGN.md`. Atribut spesifikasi produk harus fleksibel karena kebutuhan kaos, jaket, polo, dan seragam dapat berbeda. Galeri hasil produksi disimpan sebagai entitas terpisah dengan gambar di storage dan metadata/URL di database. Produk memiliki `saleMode` (`CUSTOM_ORDER`/`READY_STOCK`), `stockStatus` (untuk ready stock), serta `marketplaceUrl`/`marketplaceName`. Konten tampilan disimpan di `PageContent` per `pageKey`/`sectionKey`.

## 10. Technical constraints
Baseline React + TypeScript + Vite, Express + TypeScript, MySQL, Prisma, REST API. Autentikasi memakai `express-session` dengan session store di MySQL. Image storage memakai local disk di balik abstraksi storage. Hosting pada Hostinger Shared/Cloud (panel). Detail ada di `TECHNICAL_ARCHITECTURE.md`; validasi versi dan kompatibilitas sebelum implementasi.

## 11. Security/privacy
- Data admin bersifat privat.
- Tidak mengumpulkan data pelanggan pada MVP selain interaksi yang diarahkan ke kanal kontak eksternal.
- Password di-hash dengan argon2/bcrypt.
- Admin API dilindungi; semua endpoint admin memerlukan session valid.
- Login dibatasi rate limiting.
- Cookie session: HttpOnly, Secure di production, SameSite sesuai kebutuhan; perubahan data dilindungi CSRF.
- Upload divalidasi (MIME, ukuran, isi file) dan disimpan dengan nama acak.
- Secret hanya di environment variables.
- Jika analitik dipasang, gunakan yang minimal, tanpa cookie pelacakan invasif bila memungkinkan, dan ungkapkan di halaman kebijakan privasi.

## 12. Release criteria
- [ ] Seluruh fitur Must selesai (termasuk galeri, ready stock, dan halaman error).
- [ ] Test fungsional dan keamanan utama lulus.
- [ ] Konten dan kontak disetujui pemilik.
- [ ] Tampilan mobile dan desktop diperiksa.
- [ ] Admin dapat mengelola produk, galeri, akun admin, dan konten tampilan tanpa mengubah kode.
- [ ] Produk ready stock memiliki URL marketplace valid dan status stok benar.
- [ ] SEO dasar (title, meta, sitemap.xml, robots.txt) terpasang.
- [ ] Deployment di Hostinger dan backup diverifikasi.
