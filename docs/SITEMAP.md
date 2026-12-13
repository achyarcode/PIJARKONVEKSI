# Sitemap

## Public website
| Path | Halaman | Tujuan | Akses |
|---|---|---|---|
| `/` | Homepage | Pengenalan usaha dan CTA | Public |
| `/about` | Tentang usaha | Profil dan informasi usaha | Public |
| `/services` | Layanan | Menjelaskan layanan custom apparel | Public |
| `/products` | Katalog | Daftar produk aktif | Public |
| `/products/:slug` | Detail produk | Spesifikasi dan CTA (custom/ready stock) | Public |
| `/ready-stock` | Ready Stock | Produk siap kirim + tautan marketplace | Public |
| `/gallery` | Galeri | Galeri hasil produksi | Public |
| `/contact` | Kontak | Kanal komunikasi | Public |
| `/privacy` | Kebijakan privasi | Informasi data & analitik | Public |

Halaman sistem:
- `404` — tidak ditemukan.
- `500` — kesalahan server.

Opsional setelah MVP:
- `/faq` — pertanyaan umum.
- `/articles` — artikel/edukasi.

## Admin
| Path | Halaman | Tujuan | Akses |
|---|---|---|---|
| `/admin/login` | Login | Autentikasi admin | Guest |
| `/admin` | Dashboard | Ringkasan pengelolaan | Admin |
| `/admin/products` | Produk | Daftar produk | Admin |
| `/admin/products/new` | Tambah produk | Membuat produk | Admin |
| `/admin/products/:id/edit` | Edit produk | Mengubah produk | Admin |
| `/admin/categories` | Kategori | Mengelola kategori | Admin |
| `/admin/gallery` | Galeri | Mengelola item galeri | Admin |
| `/admin/content` | Konten | Mengelola konten dasar | Admin |
| `/admin/settings` | Pengaturan | Kontak dan profil | Admin |
| `/admin/users` | Akun Admin | Mengelola akun admin | Admin |

## Navigation
Public navbar: Beranda, Tentang, Layanan, Katalog, Ready Stock, Galeri, Kontak.  
Admin sidebar: Dashboard, Produk, Kategori, Galeri, Konten, Pengaturan, Akun Admin, Logout.

Catatan: halaman detail produk menangani dua tipe penjualan — `CUSTOM_ORDER` (CTA WhatsApp) dan `READY_STOCK` (CTA marketplace). `/ready-stock` adalah daftar khusus produk siap kirim.

## Catatan routing
Path merupakan usulan. Jika framework atau router yang dipilih memiliki konvensi berbeda, pertahankan URL yang disepakati dan sesuaikan implementasi.
