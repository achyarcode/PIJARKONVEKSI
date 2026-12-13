# API Specification — REST

## Konvensi
- Base path: `/api`
- Format: JSON.
- Auth admin: session cookie via `express-session` + MySQL store (HttpOnly; Secure di production; SameSite=lax/ketat sesuai kebutuhan).
- Semua endpoint admin memerlukan session valid; tanpa session → `401`.
- Rate limiting pada login; percobaan berlebih → `429`.
- Mutasi admin (`POST`/`PATCH`/`DELETE`) wajib menyertakan header `x-csrf-token` yang diperoleh dari respons login/`me`; jika tidak valid → `403`.
- Error response konsisten:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Periksa kembali data yang dikirim.",
    "details": []
  }
}
```

### Format respons sukses
- Single resource: `{ "data": { ... } }`
- List: `{ "data": [ ... ], "pagination": { "page": 1, "limit": 12, "total": 100, "totalPages": 9 } }`
- Mutasi: `{ "data": { ... } }` dengan status sesuai aksi.

### Status code
| Kode | Penggunaan |
|---|---|
| 200 | GET/PATCH berhasil |
| 201 | Resource baru dibuat (POST) |
| 204 | Berhasil tanpa body (mis. DELETE/arsip) |
| 400 | Request tidak valid (format) |
| 401 | Belum autentikasi / session habis |
| 403 | Terautentikasi tapi tidak diizinkan |
| 404 | Resource tidak ditemukan |
| 409 | Konflik (mis. slug/email duplikat) |
| 422 | Validasi field gagal (`VALIDATION_ERROR`) |
| 429 | Rate limit terlampaui |
| 500 | Kesalahan server (pesan generik) |

### Pagination
- Default `page=1`, `limit=12`, maksimum `limit=48`.
- Query angka tidak valid → `400`.

## Status implementasi (0.19.0)
- **Sudah diimplementasikan:** `GET /api/health`; publik: `/api/products` (filter `saleMode`, field ready stock), `/api/products/:slug`, `/api/categories` (**semua kategori**), `/api/content/:pageKey`, `/api/gallery`, `/api/business-settings/public`; admin: auth login/logout/me, dashboard, CRUD produk, CRUD kategori, CRUD galeri, CRUD konten, pengaturan, akun admin, dan upload gambar.
- **Belum:** penghapusan otomatis file lama saat gambar diganti.
- Mutasi admin dilindungi CSRF (`x-csrf-token`) dan session; tanpa sesi → `401`, tanpa token → `403`.
- Bila database belum tersedia, endpoint data mengembalikan `503` dengan `code: "DATABASE_UNAVAILABLE"`.
- Produk publik hanya `PUBLISHED`; response menyertakan `category`, `images`, `specifications`, `saleMode`, `stockStatus`, `marketplaceUrl`, `marketplaceName`, `isFeatured`.
- Tidak ada endpoint checkout/pembayaran; pembelian ready stock melalui `marketplaceUrl`.

## Public endpoints
### GET `/api/products`
Daftar produk published.
Query opsional: `category`, `saleMode` (`CUSTOM_ORDER`/`READY_STOCK`), `search`, `page`, `limit`.
Response: `data`, `pagination`. Item menyertakan `saleMode`, `stockStatus`, `marketplaceUrl`, `marketplaceName`, `isFeatured`, `category`, `images`, `specifications`.

### GET `/api/products/:slug`
Detail produk published berdasarkan slug.

### GET `/api/categories`
Daftar **semua** kategori yang dikelola admin (termasuk kategori yang belum memiliki produk), untuk ditampilkan di homepage/katalog.

### GET `/api/content/:pageKey`
Konten tampilan publik per halaman (mis. `home`, `about`). Response berisi daftar section (`sectionKey`, `contentJson`). Jika kosong, frontend memakai default.

### GET `/api/gallery`
Daftar item galeri berstatus `PUBLISHED`.
Query opsional: `page`, `limit`.
Response: `data`, `pagination`.

### GET `/api/business-settings/public`
Hanya mengembalikan field pengaturan yang memang boleh dipublikasikan.

## Authentication endpoints
### POST `/api/admin/auth/login`
Body: `{ "email": "...", "password": "..." }`
Validasi credential dan buat session aman. Response: `{ "data": { "admin": { ... }, "csrfToken": "..." } }`. Rate limiting per IP + per akun; percobaan berlebih → `429`. Pesan gagal bersifat generik (tidak membocorkan email terdaftar atau tidak).

### POST `/api/admin/auth/logout`
Mengakhiri session.

### GET `/api/admin/auth/me`
Mengembalikan profil admin yang sedang login beserta `csrfToken`: `{ "data": { "admin": { ... }, "csrfToken": "..." } }`.

## Admin dashboard endpoint
### GET `/api/admin/dashboard`
Memerlukan session admin. Mengembalikan statistik: jumlah produk, published, custom, ready stock, kategori, galeri, konten, dan pengaturan.

## Admin product endpoints
| Method | Path | Tujuan |
|---|---|---|
| GET | `/api/admin/products` | Daftar semua produk |
| POST | `/api/admin/products` | Membuat produk |
| GET | `/api/admin/products/:id` | Detail produk untuk admin |
| PATCH | `/api/admin/products/:id` | Mengubah produk |
| DELETE | `/api/admin/products/:id` | Mengarsipkan/menghapus sesuai kebijakan |

## Admin category endpoints
| Method | Path | Tujuan |
|---|---|---|
| GET | `/api/admin/categories` | Daftar kategori |
| POST | `/api/admin/categories` | Membuat kategori |
| PATCH | `/api/admin/categories/:id` | Mengubah kategori |
| DELETE | `/api/admin/categories/:id` | Menghapus jika aman |

## Admin gallery endpoints
| Method | Path | Tujuan |
|---|---|---|
| GET | `/api/admin/gallery` | Daftar semua item galeri |
| POST | `/api/admin/gallery` | Membuat item galeri |
| GET | `/api/admin/gallery/:id` | Detail item galeri |
| PATCH | `/api/admin/gallery/:id` | Mengubah item/status/urutan |
| DELETE | `/api/admin/gallery/:id` | Menghapus item galeri |

## Admin user endpoints (multi-admin tanpa role)
| Method | Path | Tujuan |
|---|---|---|
| GET | `/api/admin/users` | Daftar akun admin |
| POST | `/api/admin/users` | Membuat akun admin (email unik) |
| PATCH | `/api/admin/users/:id` | Mengubah nama/status/password |
| DELETE | `/api/admin/users/:id` | Menghapus/nonaktifkan akun (cegah akun aktif terakhir) |

Tidak ada endpoint registrasi admin publik.

## Admin content/settings endpoints
| Method | Path | Tujuan |
|---|---|---|
| GET | `/api/admin/settings` | Membaca pengaturan |
| PATCH | `/api/admin/settings` | Memperbarui pengaturan |
| GET | `/api/admin/content` | Membaca konten |
| PATCH | `/api/admin/content` | Memperbarui konten |

## Upload
Storage: local disk di balik `StorageService` (sesuai Hostinger Shared/Cloud).

### POST `/api/admin/uploads`
- Content-Type: `multipart/form-data`, field `file`.
- Batas ukuran: 5 MB (sesuaikan `UPLOAD_MAX_SIZE`).
- MIME diizinkan: `image/jpeg`, `image/png`, `image/webp` (validasi header/MIME sebenarnya + magic bytes, bukan hanya ekstensi).
- Nama file diacak (UUID) + ekstensi sesuai tipe terdeteksi.
- Disimpan di `STORAGE_LOCAL_DIR` (di luar source control), diakses publik via `PUBLIC_BASE_URL`.
- Response: `{ "data": { "url": "...", "width": 0, "height": 0, "mime": "image/webp", "size": 0 } }`.
- Menolak file non-gambar/kosong → `422`.
- Kebijakan penggantian: saat gambar produk/galeri diganti, hapus file lama setelah transaksi berhasil.
- Pertimbangkan pembersihan EXIF dan pembuatan thumbnail ukuran responsif.

## Catatan
Endpoint ini adalah rancangan awal, bukan kontrak final. Samakan request/response, pagination, status code, dan validasi dengan implementasi serta test.
