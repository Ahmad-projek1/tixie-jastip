# TIXIE'S — PRODUCT REQUIREMENT DOCUMENT (PRD)

## 1. Background & Vision

TIXIE'S adalah platform multi-layanan berbasis web yang mengintegrasikan dua lini bisnis dalam satu atap:

1. **Jastip (Jasa Titip):** Pembelian merchandise resmi konser/event, fashion, dan barang titipan khusus.
2. **Powerbank Rental:** Penyewaan unit powerbank berkapasitas tinggi berbasis tarif sewa harian (WIB).

## 2. Target Persona

- **Concert & Festival Goers:** Anak muda / penonton konser musik yang butuh merchandise resmi tanpa antre panjang dan butuh daya baterai HP seharian saat event berlangsung.
- **Karakter:** Mobile-first, menyukai visual estetik, butuh proses cepat langsung ke chat WhatsApp.

## 3. Core Feature Scope

### A. Jastip Module (`/`)

- Katalog produk dengan filter kategori, pencarian real-time, dan pengurutan (harga/tanggal).
- Status produk: Ready Stock & Pre-Order (PO).
- Pemilihan varian (ukuran, warna, tipe).
- Form kuantitas & kalkulasi subtotal otomatis.
- Tombol aksi order yang langsung menyusun template pesan WhatsApp terstruktur.

### B. Powerbank Rental Module (`/rental`)

- Katalog powerbank dengan kapasitas (mAh) dan spesifikasi port.
- Tarif sewa harian (flat per hari).
- Pemilih tanggal mulai dan tanggal selesai sewa.
- Kalkulasi otomatis total durasi hari & total biaya sewa.
- Ketentuan jaminan / deposit sewa.
- Tombol aksi reservasi via WhatsApp.

### C. Admin Module (`/kelola`)

- Autentikasi berbasis password / signed cookies.
- CRUD Produk Jastip & Tarif Rental.
- Pengelolaan banner campaign, galeri dokumentasi, FAQ, dan testimoni.

## 4. Out of Scope (Tahap Saat Ini)

- Payment Gateway otomatis (Midtrans/Xendit) — transaksi masih via konfirmasi manual admin WA.
- Sistem tracking resi kurir otomatis.
