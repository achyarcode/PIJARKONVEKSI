# User Flow

## Aktor
1. Visitor/calon pelanggan.
2. Admin/pengelola.

## A. Visitor — menemukan produk dan konsultasi
1. Membuka homepage.
2. Membaca ringkasan usaha dan layanan.
3. Memilih menu katalog atau kategori.
4. Melihat daftar produk aktif.
5. Memilih produk.
6. Membaca deskripsi dan spesifikasi yang tersedia.
7. Menekan tombol konsultasi/WhatsApp.
8. Melanjutkan diskusi spesifikasi, kuantitas, dan penawaran melalui kanal usaha.

Alternative:
- Tidak ada produk: tampilkan empty state dan CTA kontak.
- Produk tidak ditemukan: tampilkan not-found.
- Harga tidak ditampilkan: jelaskan bahwa harga menyesuaikan spesifikasi/kuantitas dan arahkan ke konsultasi.
- WhatsApp belum dikonfigurasi: sembunyikan CTA atau gunakan kontak alternatif yang telah diverifikasi.

```mermaid
flowchart TD
 A[Homepage] --> B{Pilih kebutuhan}
 B --> C[Katalog]
 B --> D[Profil / Layanan]
 C --> E[Daftar produk]
 E --> F[Detail produk]
 F --> G[CTA konsultasi]
 G --> H[WhatsApp / kanal kontak]
```

## B. Admin — login dan mengelola produk
1. Admin membuka `/admin/login`.
2. Memasukkan email dan password.
3. Server memvalidasi credential.
4. Session dibuat jika valid.
5. Admin masuk dashboard.
6. Admin membuka menu produk.
7. Admin menambah atau mengedit data produk.
8. Admin mengisi spesifikasi, kategori, harga display, dan foto.
9. Admin menyimpan sebagai Draft atau Published.
10. Sistem memvalidasi dan menyimpan.
11. Produk Published tersedia pada website publik.

Alternative:
- Login salah: tampilkan pesan generik.
- Session habis: minta login kembali.
- Validasi gagal: tampilkan error per field.
- Upload gagal: pertahankan input form jika memungkinkan dan tampilkan pesan.
- Simpan gagal: jangan tampilkan notifikasi sukses.

```mermaid
flowchart TD
 A[Admin login] --> B{Credential valid?}
 B -- Tidak --> C[Pesan gagal]
 B -- Ya --> D[Dashboard]
 D --> E[Manajemen produk]
 E --> F[Tambah / Edit produk]
 F --> G{Simpan sebagai}
 G --> H[Draft]
 G --> I[Published]
 H --> J[Validasi dan simpan]
 I --> J
 J --> K[Data tersimpan]
 K --> L[Produk published tampil di publik]
```

## C. Admin — mengubah konten website
Login → Dashboard → Pengaturan/Konten → Edit field → Preview/review → Simpan → Verifikasi halaman publik.

## D. Visitor — melihat galeri hasil produksi
1. Membuka `/gallery` dari navbar, footer, atau homepage.
2. Melihat grid foto hasil produksi yang `PUBLISHED`.
3. Membuka foto (lightbox) untuk melihat detail bila tersedia.
4. Menekan CTA konsultasi jika tertarik.

Alternative:
- Galeri kosong: tampilkan empty state dan CTA kontak.
- Item berstatus `DRAFT` tidak ditampilkan.

## E. Admin — mengelola galeri
1. Admin membuka menu galeri.
2. Admin menambah item: upload gambar, isi judul/deskripsi/alt text.
3. Admin mengatur urutan dan status (`DRAFT`/`PUBLISHED`).
4. Admin menyimpan; item `PUBLISHED` tampil di `/gallery`.

## F. Admin — mengelola akun admin
1. Admin membuka menu akun admin.
2. Admin menambah admin baru (email unik + password).
3. Admin dapat menonaktifkan akun admin lain.
4. Tidak ada registrasi publik; hanya admin aktif yang dapat mengelola akun.

## G. Visitor — membeli produk ready stock
1. Membuka `/ready-stock` atau filter "Ready Stock" di katalog.
2. Melihat kartu produk dan status stok (tersedia/habis).
3. Membuka detail produk.
4. Menekan tombol **Beli di Marketplace** (hanya aktif jika stok tersedia dan URL valid).
5. Transaksi diselesaikan di marketplace (di luar situs).

Alternative:
- Stok habis: tampilkan label "Stok habis" dan nonaktifkan CTA.
- URL marketplace belum diisi: nonaktifkan CTA dan arahkan ke kontak.
- Produk custom: CTA WhatsApp, bukan marketplace.

## H. Admin — mengelola konten/tampilan
1. Login → menu Konten.
2. Pilih halaman dan section (hero, banner/CTA, layanan, about, kontak).
3. Edit teks/gambar, atur visibilitas/urutan section.
4. Simpan; sistem memvalidasi URL dan membersihkan input berbahaya.
5. Verifikasi perubahan di halaman publik.

## Catatan
Flow ini merupakan baseline. Sesuaikan dengan keputusan akhir tentang peran admin, publikasi konten, dan kanal kontak.
