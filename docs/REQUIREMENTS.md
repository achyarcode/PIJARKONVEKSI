# Requirements — Website Konveksi

## 1. Aktor
- Visitor: pengunjung tanpa login.
- Admin: pengguna internal yang telah diautentikasi.

## 2. Functional requirements
| ID | Aktor | Kebutuhan/fungsi | Prioritas | Status |
|---|---|---|---|---|
| FR-001 | Visitor | Melihat homepage dan ringkasan usaha | Must | Approved |
| FR-002 | Visitor | Melihat profil dan informasi usaha | Must | Approved |
| FR-003 | Visitor | Melihat daftar layanan | Must | Approved |
| FR-004 | Visitor | Melihat katalog produk aktif | Must | Approved |
| FR-005 | Visitor | Melihat detail dan spesifikasi produk | Must | Approved |
| FR-006 | Visitor | Menghubungi usaha melalui CTA kontak/WhatsApp | Must | Approved |
| FR-007 | Visitor | Menjelajahi produk berdasarkan kategori | Should | Approved |
| FR-008 | Visitor | Mencari produk berdasarkan nama | Could | Approved |
| FR-009 | Admin | Login dan logout | Must | Approved |
| FR-010 | Admin | Melihat ringkasan dashboard | Should | Approved |
| FR-011 | Admin | Membuat produk | Must | Approved |
| FR-012 | Admin | Mengubah produk | Must | Approved |
| FR-013 | Admin | Mengarsipkan/menghapus produk sesuai aturan | Must | Approved |
| FR-014 | Admin | Mengelola kategori | Must | Approved |
| FR-015 | Admin | Mengunggah dan mengelola foto produk | Must | Approved |
| FR-016 | Admin | Mengatur status draft/published | Must | Approved |
| FR-017 | Admin | Mengubah informasi kontak dan profil usaha | Should | Approved |
| FR-018 | Admin | Mengelola konten homepage/layanan | Could | Approved |
| FR-019 | Visitor | Melihat galeri hasil produksi | Must | Approved |
| FR-020 | Admin | Mengelola galeri hasil produksi (CRUD + status) | Must | Approved |
| FR-021 | Admin | Mengelola akun admin lain (multi-admin tanpa role) | Should | Approved |
| FR-022 | Visitor | Melihat produk ready stock | Must | Approved |
| FR-023 | Visitor | Membeli produk ready stock via tautan marketplace | Must | Approved |
| FR-024 | Admin | Mengelola konten/tampilan halaman per section | Must | Approved |
| FR-025 | Admin | Mengatur visibilitas/urutan section | Should | Approved |

## 3. Non-functional requirements
| ID | Kategori | Persyaratan | Verifikasi |
|---|---|---|---|
| NFR-001 | Security | Route dan API admin wajib terproteksi | Security test |
| NFR-002 | Security | Password tidak disimpan dalam plain text | Review database |
| NFR-003 | Responsive | Mendukung mobile, tablet, desktop | Browser test |
| NFR-004 | Usability | Navigasi dan CTA mudah ditemukan | Uji pengguna |
| NFR-005 | Performance | Gambar dioptimalkan dan halaman tidak memuat asset berlebihan | Performance audit |
| NFR-006 | Maintainability | TypeScript strict dan struktur modular | Code review |
| NFR-007 | Reliability | Error API ditangani dengan respons konsisten | Integration test |
| NFR-008 | Accessibility | Form memiliki label dan kontrol dapat dioperasikan dengan keyboard | Accessibility review |
| NFR-009 | SEO | Halaman publik memiliki title, meta description, heading hierarkis, dan sitemap.xml/robots.txt | SEO review |
| NFR-010 | Privacy | Tidak mengumpulkan data pribadi pelanggan pada MVP; analitik (jika ada) minimal dan diungkapkan | Privacy review |
| NFR-011 | Security | Login admin dibatasi rate limiting dan percobaan gagal dicatat | Security test |

## 4. Business rules
| ID | Aturan |
|---|---|
| BR-001 | Hanya produk berstatus `PUBLISHED` yang boleh tampil pada katalog publik. |
| BR-002 | Produk harus memiliki nama, slug, kategori, dan status sebelum dipublikasikan. |
| BR-003 | Harga boleh kosong jika model harga adalah `CONTACT_FOR_PRICE`. |
| BR-004 | Jika harga ditampilkan, harus ada keterangan apakah harga tetap, mulai dari, atau indikatif. |
| BR-005 | Harga custom tidak boleh dianggap final tanpa spesifikasi dan kuantitas yang disepakati. |
| BR-006 | Pengunjung tidak dapat mengakses fungsi pengelolaan data. |
| BR-007 | Penghapusan kategori tidak boleh membuat produk kehilangan relasi; tentukan aturan reassign atau blokir penghapusan. |
| BR-008 | Admin tidak boleh mempublikasikan klaim usaha yang belum dikonfirmasi pemilik. |
| BR-009 | Hanya item galeri berstatus `PUBLISHED` yang boleh tampil pada halaman galeri publik. |
| BR-010 | Pada MVP, semua produk menggunakan model harga `CONTACT_FOR_PRICE`; katalog publik tidak menampilkan angka harga. |
| BR-011 | Setiap akun admin memiliki email unik; tidak ada role, semua admin memiliki hak setara. |
| BR-012 | Produk ready stock wajib memiliki URL marketplace yang valid (`http`/`https`) sebelum dipublikasikan. |
| BR-013 | Status stok `AVAILABLE`/`OUT_OF_STOCK` mengontrol CTA marketplace; saat habis, CTA dinonaktifkan. |
| BR-014 | Tidak ada checkout/pembayaran di situs; pembelian ready stock diselesaikan di marketplace. |
| BR-015 | Custom order diarahkan ke WhatsApp; tidak ada form pemesanan otomatis. |
| BR-016 | Konten tampilan dikelola admin per section; jika kosong, gunakan konten default. |

## 5. Data produk yang disarankan
- Nama produk.
- Slug.
- Kategori.
- Deskripsi singkat dan lengkap.
- Foto utama dan foto tambahan.
- Material/bahan (opsional sesuai produk).
- Warna/varian.
- Gramasi (jika relevan).
- Pilihan ukuran.
- Teknik sablon/bordir (jika relevan).
- Model/cutting.
- Label/kemasan (jika relevan).
- Model harga: `CONTACT_FOR_PRICE` pada MVP; struktur tetap mendukung harga tetap/mulai dari/rentang untuk fase berikutnya.
- Tipe penjualan: `CUSTOM_ORDER` atau `READY_STOCK`.
- Status stok (ready stock): `AVAILABLE` atau `OUT_OF_STOCK`.
- Nama marketplace dan URL produk marketplace (untuk ready stock).
- Produk unggulan (opsional, untuk homepage).
- Status publikasi.

Tidak semua atribut wajib untuk semua kategori. Form admin sebaiknya mendukung atribut opsional dan spesifikasi yang relevan per produk.

Nilai spesifikasi dan ketentuan produksi yang sudah dikonfirmasi pemilik tercatat di `PROJECT_BRIEF.md` (bahan, ukuran, teknik, MOQ 100 pcs, warna custom, estimasi produksi per kategori). Simpan sebagai `ProductSpecification` agar fleksibel.

### Data galeri hasil produksi
- Judul dan deskripsi (opsional).
- Gambar dan alt text.
- Urutan tampil (`sortOrder`).
- Status publikasi (`DRAFT`/`PUBLISHED`).
- Keterangan hubungan ke produk/kategori (opsional).

## 6. Out of scope versi pertama
Checkout/pembayaran di situs, akun pelanggan, tracking pesanan, manajemen kuantitas stok (hanya status tersedia/habis), perencanaan produksi, dan quotation otomatis. Pembelian ready stock diselesaikan melalui marketplace.

## 7. Pertanyaan terbuka
| Pertanyaan | Status |
|---|---|
| Apakah nama brand final? | Diputuskan: PIJAR KONVEKSI |
| Nomor WhatsApp dan media sosial resmi? | Diputuskan: WA 081216301667; IG/TikTok @pijarkonveksi_; email pijar.konveksi80@gmail.com |
| Cara menampilkan harga per produk? | Diputuskan: semua produk "hubungi untuk penawaran" (`CONTACT_FOR_PRICE`) |
| Apakah admin hanya satu atau multi-admin? | Diputuskan: multi-admin tanpa role |
| Apakah perlu galeri hasil produksi pada MVP? | Diputuskan: masuk MVP |
| Apakah paket Hostinger mendukung Node.js? | Terverifikasi: Premium Web Hosting mendukung Node.js/Express (long-running), MySQL/MariaDB 10.5, dan SSL. Tanpa WebSocket inbound, port kustom, Docker, Redis; request maks. 120 detik (tugas panjang via cron). |
| Apakah email/SMTP tersedia untuk notifikasi admin? | Perlu keputusan |
| Marketplace mana yang dipakai (Shopee/Tokopedia/TikTok Shop)? | Perlu keputusan |
| Data produk ready stock dan link marketplace? | Perlu data pemilik |
| Section tampilan mana saja yang boleh diedit admin? | Perlu keputusan |
