# Database Design

## 1. Gambaran umum
- DBMS: MySQL
- ORM: Prisma
- Status: Approved untuk development; review sebelum migration pertama.
- Prinsip: relational data untuk admin, kategori, produk, foto, dan pengaturan usaha.

## 2. Entitas MVP
### Admin
- `id`: primary key.
- `name`: nama admin.
- `email`: unik.
- `passwordHash`: hash password (argon2/bcrypt).
- `isActive`: status akun.
- `createdAt`, `updatedAt`.

Model: **multi-admin tanpa role** — semua akun admin memiliki hak setara. Nonaktifkan akun lewat `isActive`, jangan hapus jika masih diperlukan untuk audit.

### Category
- `id`.
- `name`.
- `slug`: unik.
- `description`: nullable.
- `sortOrder`.
- `createdAt`, `updatedAt`.

### Product
- `id`.
- `categoryId`: foreign key.
- `name`.
- `slug`: unik.
- `shortDescription`.
- `description`.
- `priceType`: `FIXED`, `STARTING_FROM`, `RANGE`, `CONTACT_FOR_PRICE`.
- `priceMin`: nullable.
- `priceMax`: nullable.
- `currency`: default IDR.
- `saleMode`: `CUSTOM_ORDER`, `READY_STOCK`.
- `stockStatus`: `AVAILABLE`, `OUT_OF_STOCK` (relevan untuk ready stock).
- `marketplaceUrl`: nullable; wajib untuk ready stock yang dipublikasikan.
- `marketplaceName`: nullable (mis. Shopee/Tokopedia/TikTok Shop).
- `isFeatured`: default false (untuk produk unggulan di homepage).
- `status`: `DRAFT`, `PUBLISHED`, `ARCHIVED`.
- `createdAt`, `updatedAt`, `publishedAt`.

### ProductImage
- `id`.
- `productId`: foreign key.
- `imageUrl`.
- `altText`.
- `sortOrder`.
- `isPrimary`.
- `createdAt`, `updatedAt`.

### ProductSpecification
- `id`.
- `productId`: foreign key.
- `label`.
- `value`.
- `sortOrder`.

Spesifikasi dibuat sebagai pasangan label-value agar dapat menampung atribut berbeda per jenis produk. Jika kebutuhan berkembang menjadi filter spesifikasi terstruktur, evaluasi model data khusus.

### GalleryItem
- `id`.
- `title`: nullable.
- `clientName`: nullable (nama klien/instansi).
- `description`: nullable.
- `imageUrl`.
- `altText`.
- `productId`: nullable, foreign key opsional ke Product.
- `sortOrder`.
- `status`: `DRAFT`, `PUBLISHED`.
- `createdAt`, `updatedAt`.

### BusinessSetting
- `id`.
- `key`: unik.
- `value`: text.
- `updatedAt`.

Contoh key: `business_name`, `whatsapp_number`, `instagram_url`, `tiktok_url`, `email`, `address`, `operating_hours`, `closed_note`, `maps_query`, `product_materials`, `product_sizes`, `product_techniques`, `min_order_qty`, `production_estimates`, `size_chart_url`, `about_summary`. Jangan simpan secret di tabel ini.

### PageContent (konten tampilan)
- `id`.
- `pageKey` (mis. `home`, `about`, `services`, `contact`).
- `sectionKey` (mis. `hero`, `promo`, `featured`, `intro`).
- `contentJson`: teks, gambar, CTA, visibilitas/urutan section.
- `updatedAt`.

Contoh `home/hero`:
```json
{
  "eyebrow": "Konveksi & Custom Apparel",
  "title": "Wujudkan Kebutuhan Pakaian Anda Bersama Pijar Konveksi.",
  "description": "Layanan pembuatan pakaian berdasarkan pesanan...",
  "pills": ["Minimal order 100 pcs", "Sablon & bordir"],
  "primaryCta": { "label": "Konsultasi via WhatsApp", "url": "https://wa.me/6281216301667" },
  "secondaryCta": { "label": "Lihat Katalog", "url": "/products" }
}
```
Validasi: URL hanya `http`/`https` atau path internal; sanitasi teks; fallback default jika kosong.

### Session (store `express-session`)
Dikelola oleh session store MySQL (mis. `express-mysql-session` atau adapter berbasis Prisma).
- `sid`: session id.
- `data`: payload session (serialized).
- `expires`: waktu kedaluwarsa.

Jangan menyimpan data sensitif berlebihan di session; simpan hanya `adminId` dan metadata yang diperlukan.

## 3. Relasi
```mermaid
erDiagram
  CATEGORY ||--o{ PRODUCT : categorizes
  PRODUCT ||--o{ PRODUCT_IMAGE : has
  PRODUCT ||--o{ PRODUCT_SPECIFICATION : describes
  PRODUCT |o--o{ GALLERY_ITEM : optional_reference
```
Satu kategori dapat memiliki banyak produk. Satu produk dapat memiliki banyak gambar dan spesifikasi. Item galeri dapat merujuk produk secara opsional.

## 4. Aturan data
- Email admin unik.
- Slug produk dan kategori unik.
- Produk harus terkait kategori yang valid.
- Hanya produk PUBLISHED tampil pada publik.
- Hanya item galeri PUBLISHED tampil pada halaman galeri publik.
- Produk `READY_STOCK` wajib memiliki `marketplaceUrl` valid sebelum dipublikasikan; produk `CUSTOM_ORDER` tidak menampilkan CTA marketplace.
- `stockStatus` hanya `AVAILABLE`/`OUT_OF_STOCK`; tidak menyimpan kuantitas stok.
- `isFeatured` menentukan produk unggulan di homepage (opsional).
- Konten `PageContent` unik per `pageKey` + `sectionKey`; konten kosong memakai default.
- Harga disimpan sebagai integer dalam rupiah (hindari floating point untuk nominal uang).
- `priceMin`/`priceMax` harus konsisten dengan `priceType`; default `priceType` adalah `CONTACT_FOR_PRICE`.
- File gambar (produk/galeri) berada di storage lokal; database hanya menyimpan URL dan metadata.
- Penghapusan kategori yang masih digunakan produk harus ditolak atau produk dipindahkan dahulu.
- Minimal satu admin aktif harus selalu ada; cegah penonaktifan akun aktif terakhir.
- Pertimbangkan soft delete/archive agar data tidak hilang tidak sengaja.

## 5. Seed data
Gunakan data dummy yang jelas diberi label development. Kategori sesuai konfirmasi pemilik:
- Seragam.
- Kaos.
- Jaket.
- Kemeja.
- Celana.
- Trining (konfirmasi ejaan).

Seed produk custom: gunakan data contoh yang sudah ada. Untuk ready stock, **jangan mengarang link marketplace**; isi hanya setelah pemilik memberikan URL produk asli. Sampai saat itu, produk ready stock dapat disimpan `DRAFT` atau dengan CTA nonaktif.

Jangan gunakan harga, foto, atau klaim nyata tanpa persetujuan pemilik.

## 6. Migration dan backup
- Setiap perubahan schema melalui migration.
- Migration awal tersedia di `prisma/migrations/20261206000000_init`; migration ready stock & konten di `prisma/migrations/20261206114113_ready_stock_and_content`; seed di `prisma/seed.ts` (`npm run db:seed`).
- Migration awal sudah diterapkan pada MySQL lokal (Laragon) dan seed dijalankan saat development.
- Uji migration pada database development/staging.
- Backup database production secara terjadwal.
- Uji restore, bukan hanya memastikan file backup dibuat.
- **Backup folder upload** (gambar produk/galeri) bersama database, karena file tidak berada di database.
- Target awal (sesuaikan dengan kebijakan pemilik): RPO ≤ 24 jam (backup harian) dan RTO ≤ 8 jam untuk usaha skala kecil. Konfirmasi target final.
