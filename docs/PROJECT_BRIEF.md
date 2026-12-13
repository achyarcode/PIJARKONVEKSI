# Project Brief — Website Usaha Konveksi

## Metadata
- Nama project: Website Company Profile & Katalog Konveksi
- Nama usaha/brand: **PIJAR KONVEKSI**
- Jenis usaha: Jasa konveksi/custom apparel berbasis pesanan
- Pemilik/stakeholder: Pijar Konveksi
- Penanggung jawab project: Pijar Konveksi
- Versi: 0.19.0
- Status: Approved untuk development (editor hero fakta/foto/video, kategori & layanan dinamis, katalog custom/ready terpisah, SEO & halaman sistem)

## Deskripsi resmi usaha
> Wujudkan Kebutuhan Pakaian Anda Bersama Pijar Konveksi.
>
> Kami menyediakan layanan pembuatan pakaian berdasarkan pesanan dan berbagai pilihan pakaian jadi dengan kualitas terbaik. Mulai dari kebutuhan seragam, pakaian komunitas, pakaian perusahaan, hingga produk fashion, kami siap menghadirkan hasil produksi yang sesuai dengan kebutuhan dan keinginan Anda.
>
> Kualitas, kenyamanan, dan kepuasan pelanggan adalah prioritas kami.

Teks ini disediakan pemilik usaha dan dipakai untuk homepage/About. Klaim kualitas mengikuti pernyataan pemilik.

## Kontak resmi
- WhatsApp: **081216301667** (`https://wa.me/6281216301667`).
- Instagram: **@pijarkonveksi_** (`https://instagram.com/pijarkonveksi_`).
- TikTok: **@pijarkonveksi_** (`https://tiktok.com/@pijarkonveksi_`).
- Email: **pijar.konveksi80@gmail.com**.

Kontak di atas disetujui untuk ditampilkan. Simpan sebagai `BusinessSetting` (`whatsapp_number`, `instagram_url`, `tiktok_url`, `email`).

## Lokasi dan jam operasional
- Alamat: **Perum Puri Astapada Indah 2 Blok A3, Jombang, Jawa Timur**.
- Tampilkan alamat publik: **ya**.
- Jam operasional: **Senin–Sabtu, 08.00–15.30**.
- Hari lainnya: **libur**.

Simpan sebagai `BusinessSetting` (`address`, `operating_hours`).

## Layanan
- Seragam Kerja/Perusahaan.
- Seragam Sekolah.
- Seragam Komunitas.
- Seragam Olahraga.
- Kaos Komunitas.
- Kaos Polo.
- Kaos Hoodie.
- Jaket.
- Kemeja.
- Celana.
- Trining.

## Kategori produk
- Seragam.
- Kaos.
- Jaket.
- Kemeja.
- Celana.
- Trining.

## Kebijakan harga
- Publik: **semua produk menampilkan "Hubungi untuk penawaran"** (`CONTACT_FOR_PRICE`), tanpa angka harga.
- Harga final ditentukan berdasarkan spesifikasi, bahan, teknik, dan kuantitas setelah konsultasi.
- Jangan menampilkan harga rekaan pada katalog.

## Spesifikasi dan ketentuan produksi
- Bahan: Cotton Combed 30s, Cotton Combed 24s, Combed Baby Tery, Flece, Drill, Kanvas, Taslan.
- Ukuran: S, M, L, XL, XXL, XXXL, XXXXL.
- Teknik: sablon, bordir.
- MOQ: 100 pcs.
- Warna: custom.
- Estimasi produksi (hari kerja):
  - Seragam: 7 hari.
  - Kaos: 5 hari.
  - Jaket: 14 hari.
  - Kemeja: 11 hari.
  - Trining: 11 hari.
  - Celana: 14 hari.

Nilai di atas disediakan pemilik dan dapat disimpan sebagai `ProductSpecification` (label-value) atau atribut produk. Estimasi produksi bersifat indikatif dan dikonfirmasi saat pemesanan. Ejaan istilah ("Trining", "Flece", "Combed Baby Tery") mengikuti penulisan pemilik.

## Status aset visual
- Logo: belum ada.
- Foto produk: belum ada.
- Foto galeri: belum ada.
- Warna brand: belum ditentukan.
- Font: belum ditentukan.

Gunakan placeholder netral saat development; jangan tampilkan placeholder ke production.

## Ringkasan
Project ini bertujuan membangun website resmi untuk memperkenalkan usaha konveksi kepada calon pelanggan. Website publik akan menampilkan profil usaha, layanan, kategori dan katalog produk, detail spesifikasi, galeri hasil produksi, serta informasi kontak.

Website dilengkapi admin dashboard agar pengelola dapat memperbarui produk, kategori, foto, informasi harga, layanan, dan konten website tanpa mengubah kode program.

Model usaha diasumsikan menerima pesanan custom apparel dengan harga yang dipengaruhi spesifikasi dan jumlah pesanan. Produksi dapat melibatkan mitra/vendor eksternal sesuai kebutuhan. Detail operasional ini perlu dikonfirmasi sebelum ditampilkan sebagai klaim publik.

## Latar belakang
Informasi usaha dan produk perlu disajikan dalam satu kanal yang mudah diakses. Calon pelanggan membutuhkan gambaran produk, opsi custom, spesifikasi, dan cara menghubungi usaha. Pengelola membutuhkan cara praktis memperbarui informasi tanpa meminta developer mengubah source code setiap kali ada perubahan.

## Model penjualan
- **Custom order**: konsultasi dan pemesanan melalui WhatsApp; harga berdasarkan spesifikasi dan kuantitas.
- **Ready stock**: produk siap kirim; pembelian diarahkan ke **tautan marketplace** (mis. Shopee/Tokopedia/TikTok Shop). Status hanya **tersedia/habis**, bukan kuantitas.
- **Tidak ada checkout/pembayaran di situs**; transaksi ready stock diselesaikan di marketplace.

## Tujuan
1. Menyediakan pusat informasi resmi usaha.
2. Memudahkan calon pelanggan menemukan kategori dan informasi produk.
3. Mengarahkan calon pelanggan ke kanal konsultasi/WhatsApp untuk custom order.
4. Memudahkan pembelian produk ready stock melalui tautan marketplace.
5. Memungkinkan admin mengelola katalog, konten, dan tampilan halaman secara mandiri.
6. Menyediakan fondasi yang dapat dikembangkan menjadi sistem quotation/pemesanan pada fase berikutnya.

## Target pengguna
### Pengunjung/calon pelanggan
Individu, komunitas, organisasi, kampus, atau bisnis yang membutuhkan apparel custom.

### Admin/pengelola
Pemilik atau staf yang diberi akses untuk mengelola produk, harga, foto, dan konten.

## Ruang lingkup MVP
### Termasuk
- Homepage dan profil usaha.
- Halaman layanan.
- Katalog dan detail produk.
- Informasi spesifikasi produk.
- Galeri hasil produksi.
- Halaman ready stock dengan tautan marketplace.
- Tombol konsultasi/WhatsApp untuk custom order.
- Admin login (multi-admin tanpa role).
- CRUD produk, kategori, dan galeri.
- Admin mengelola konten/tampilan halaman (section terstruktur).
- Pengelolaan gambar produk dan galeri.
- Pengelolaan konten dasar dan informasi kontak.
- Responsive layout.

### Tidak termasuk
- Checkout dan pembayaran online di situs (ready stock diarahkan ke marketplace).
- Keranjang belanja.
- Manajemen kuantitas stok (hanya status tersedia/habis).
- Pelacakan pesanan.
- Payroll, akuntansi, ERP, dan manajemen produksi.
- Customer account/registrasi pelanggan.
- Kalkulator quotation otomatis pada MVP.

## Indikator keberhasilan
| Indikator | Target awal | Cara mengukur |
|---|---|---|
| Informasi utama usaha tersedia | Semua bagian wajib terisi dan disetujui | Review stakeholder |
| Katalog dapat dikelola admin | CRUD produk berjalan | Uji skenario admin |
| Produk aktif tampil publik | Hanya produk published tampil | Integration test |
| Kontak dapat digunakan | CTA mengarah ke nomor/link benar | Uji perangkat |
| Tampilan responsif | Tidak ada layout rusak pada ukuran target | Browser testing |

## Data yang perlu diminta dari pemilik
Status per 0.3.0: brand, alamat, kontak, layanan, kategori, harga, dan spesifikasi sudah terisi. Yang belum: logo, foto, warna/font.
- Nama brand dan deskripsi resmi.
- Logo, warna brand, dan foto usaha.
- Alamat/lokasi (jika ingin dipublikasikan).
- Nomor WhatsApp, email, dan akun media sosial.
- Daftar layanan.
- Kategori produk dan foto yang boleh dipublikasikan.
- Foto hasil produksi untuk galeri.
- Data produk ready stock: nama, kategori, status tersedia/habis, link marketplace, dan nama marketplace.
- Konten tampilan yang ingin dikelola admin (hero, banner, section, kontak).
- Spesifikasi yang benar untuk setiap produk.
- Cara menampilkan harga: sudah diputuskan "hubungi untuk penawaran" (tanpa angka).
- Kebijakan minimum order, estimasi produksi, dan pembayaran jika ingin dicantumkan.

## Asumsi dan risiko
- Asumsi: calon pelanggan lebih sering meminta penawaran melalui WhatsApp daripada checkout mandiri.
- Asumsi: harga dapat berubah menurut bahan, teknik aplikasi, ukuran, dan kuantitas.
- Risiko: konten/foto produk belum tersedia.
- Risiko: harga publik dapat menimbulkan salah paham jika tidak diberi keterangan.
- Risiko: admin dapat mengunggah file berukuran besar atau format berbahaya; perlu validasi upload.
