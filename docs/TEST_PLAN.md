# Test Plan

## 1. Scope
Menguji alur publik, katalog, admin authentication, pengelolaan produk/kategori, validasi, responsive UI, dan keamanan dasar.

## 2. Test environment
- Local development.
- MySQL database khusus test/development.
- Browser: Chrome versi terkini dan minimal satu browser tambahan jika memungkinkan.
- Data: seed dummy, bukan data pelanggan/credential production.

## 3. Functional test cases
| ID | Scenario | Expected result | Status |
|---|---|---|---|
| TC-001 | Visitor membuka homepage | Homepage tampil tanpa login | Not run |
| TC-002 | Visitor membuka katalog | Produk PUBLISHED tampil | Not run |
| TC-003 | Visitor mencoba membuka produk DRAFT | Tidak ditemukan/404 | Not run |
| TC-004 | Visitor membuka detail produk valid | Informasi produk tampil | Not run |
| TC-005 | Visitor menekan CTA kontak | Link kontak terverifikasi terbuka | Not run |
| TC-006 | Admin login dengan credential valid | Session dibuat dan dashboard terbuka | Pass (0.8.0) |
| TC-007 | Login dengan password salah | Akses ditolak dengan pesan generik | Pass (unit) |
| TC-008 | Visitor membuka endpoint admin | 401/403 sesuai desain | Pass (0.8.0) |
| TC-009 | Admin membuat produk valid | Data tersimpan | Pass (0.9.0) |
| TC-010 | Admin membuat produk tanpa field wajib | Validasi menolak data | Pass (0.9.0) |
| TC-011 | Admin mengubah harga/deskripsi | Perubahan tersimpan dan tampil sesuai status | Pass (0.9.0) |
| TC-012 | Admin mengarsipkan produk | Produk tidak tampil publik | Pass (0.9.0) |
| TC-013 | Upload file tidak diizinkan | Upload ditolak | Pass (0.13.0) |
| TC-014 | Admin logout | Session berakhir | Pass (0.8.0) |
| TC-015 | Visitor membuka `/gallery` | Hanya item PUBLISHED tampil | Not run |
| TC-016 | Admin menerbitkan item galeri | Item tampil di galeri publik | Not run |
| TC-017 | Admin menyimpan item galeri sebagai DRAFT | Item tidak tampil publik | Not run |
| TC-018 | Admin membuat akun admin baru | Akun dapat login | Not run |
| TC-019 | Admin menonaktifkan akun aktif terakhir | Aksi ditolak | Not run |
| TC-020 | Visitor membuka URL tidak dikenal | Halaman 404 tampil | Not run |
| TC-021 | Login gagal berulang | Dibatasi rate limiting (429) | Not run |
| TC-022 | Pemeriksaan SEO | title/meta unik, sitemap.xml, robots.txt tersedia | Not run |
| TC-023 | Visitor membuka `/ready-stock` | Hanya ready stock PUBLISHED tampil | Not run |
| TC-024 | Ready stock berstatus habis | CTA marketplace nonaktif + label habis | Not run |
| TC-025 | Ready stock stok tersedia + URL valid | CTA membuka marketplace di tab baru | Not run |
| TC-026 | Ready stock tanpa URL marketplace | Tidak tampil sebagai dapat dibeli | Not run |
| TC-027 | Admin mengubah konten hero | Perubahan tampil di homepage | Not run |
| TC-028 | Admin menyembunyikan section | Section hilang dari halaman publik | Not run |
| TC-029 | Konten berisi script berbahaya | Ditolak/disanitasi | Not run |
| TC-030 | Admin membuat kategori valid | Kategori tersimpan | Pass (0.10.0) |
| TC-031 | Admin mengedit kategori | Perubahan tersimpan | Pass (0.10.0) |
| TC-032 | Admin menghapus kategori yang dipakai produk | Ditolak (409) | Pass (0.10.0) |
| TC-033 | Admin membuat item galeri | Item tersimpan | Pass (0.11.0) |
| TC-034 | Admin mengubah/menghapus item galeri | Perubahan tersimpan / item terhapus | Pass (0.11.0) |
| TC-035 | Admin mengubah konten hero | Perubahan tampil di homepage | Pass (0.11.0) |
| TC-036 | Admin menyembunyikan section | Section hilang dari publik | Pass (0.11.0) |
| TC-037 | Konten dengan URL `javascript:` | Ditolak (422) | Pass (0.11.0) |
| TC-038 | Admin mengubah pengaturan kontak/profil | Tampil di halaman publik | Pass (0.12.0) |
| TC-039 | Admin membuat akun admin | Akun tersimpan | Pass (0.12.0) |
| TC-040 | Admin menonaktifkan akun sendiri | Ditolak (409) | Pass (0.12.0) |
| TC-041 | Admin menghapus akun sendiri | Ditolak (409) | Pass (0.12.0) |
| TC-042 | Upload gambar valid | File tersimpan dan URL dapat diakses | Pass (0.13.0) |
| TC-043 | Upload file non-gambar | Ditolak (422) | Pass (0.13.0) |
| TC-044 | Gambar hasil upload tampil di web | Gambar termuat lintas origin | Pass (0.13.1) |
| TC-045 | Admin mengubah konten terpandu (galeri) | Perubahan tampil di homepage | Pass (0.14.0) |
| TC-046 | Galeri homepage beranimasi | Elemen marquee bergulir kanan→kiri | Pass (0.14.0) |
| TC-047 | Admin mengubah MOQ | Nilai baru tampil di beranda/layanan | Pass (0.15.0) |
| TC-048 | Admin mengubah bahan/ukuran/teknik | Nilai baru tampil di halaman publik | Pass (0.15.0) |
| TC-049 | robots.txt & sitemap.xml tersedia | File tersaji; sitemap memuat URL utama & produk | Pass (0.16.0) |
| TC-050 | Halaman kebijakan privasi | Halaman tampil dan tertaut di footer | Pass (0.16.0) |
| TC-051 | Halaman 500/ErrorBoundary | Halaman error tampil saat kegagalan | Pass (0.16.0) |
| TC-052 | Admin upload/ganti foto panduan ukuran | Gambar tampil di beranda/layanan/detail | Pass (0.17.0) |
| TC-053 | Deskripsi & nama klien galeri | Tampil di halaman galeri dan beranda | Pass (0.18.0) |
| TC-054 | Admin edit fakta & media hero | Tampil di homepage (gambar/video) | Pass (0.19.0) |
| TC-055 | Admin tambah kategori | Kategori muncul di publik | Pass (0.19.0) |
| TC-056 | Admin edit daftar layanan | Tampil di halaman Layanan | Pass (0.19.0) |
| TC-057 | Katalog custom vs ready stock | Produk terpisah di tab masing-masing | Pass (0.19.0) |

## 4. Quality checks
- Unit test untuk business rules dan validasi.
- Integration test untuk API dan database.
- E2E test untuk alur pengunjung dan admin.
- Responsive test untuk mobile/tablet/desktop.
- Accessibility check untuk keyboard, label, dan kontras.
- Security check untuk auth, authorization, upload, rate limiting, CSRF, dan input validation.
- SEO check untuk title/meta, heading, sitemap.xml, dan robots.txt.

## 5. Bug severity
- Critical: kebocoran data, bypass admin, kehilangan data besar.
- High: fitur utama tidak dapat digunakan.
- Medium: fungsi terganggu tetapi ada workaround.
- Low: masalah visual/copy kecil.

## 6. Release sign-off
- [ ] Semua test Must lulus.
- [ ] Tidak ada critical/high bug terbuka.
- [ ] Kontak dan konten disetujui pemilik.
- [ ] Admin access dan upload diuji.
- [ ] Backup dan restore sesuai kebutuhan.
- [ ] Stakeholder menyetujui rilis.
