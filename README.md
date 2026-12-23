# TIXIE'S

## Preview
Node 22+, npm ci, npm run dev. Tanpa RUST_API, katalog memakai app/sample.json. Foto contoh dari DummyJSON, ilustrasi SVG lokal. Ganti seluruh data, hak penggunaan foto, tarif, varian, dan ketentuan PO sebelum rilis. Harga contoh sama untuk semua varian.

## Backend
Dari backend/, jalankan cargo run --release. Gunakan DATABASE_URL untuk PostgreSQL lokal lewat soket atau loopback saja (NoTls). Jalankan backend/schema.sql sekali pada database khusus, atau gunakan INIT_DEMO=1 hanya untuk inisialisasi lokal. Default bind 127.0.0.1:4200. GET /products mengembalikan daftar produk.

Untuk proyek Supabase baru dan kosong terapkan backend/supabase.sql. Jangan menjalankan schema.sql atau example.sql di produksi karena keduanya menyertakan data contoh. Tetapkan SUPABASE_URL tanpa garis miring akhir dan SUPABASE_SERVICE_KEY (secret key atau legacy service_role JWT) hanya di layanan Rust. Biarkan DATABASE_URL dan STORAGE_PUBLIC_URL tidak disetel. Rust mengunggah gambar baru ke bucket publik tixies-images lalu menyimpan URL. Hanya gunakan foto yang boleh dilihat publik. Mengganti atau menghapus entri tidak menghapus file lama secara otomatis. Nilai CATALOG_TOKEN harus sama pada Rust dan Next.js. Jangan mengaktifkan INIT_DEMO atau SEED_EXAMPLES di produksi.

## Vercel
Deploy backend secara terpisah pada layanan Rust HTTPS. Atur BIND sesuai port platform. Impor folder store sebagai proyek Next.js Vercel. Gunakan npm run build. Set RUST_API ke origin HTTPS backend tanpa garis miring akhir, WA_NUMBER ke nomor toko format 62 tanpa tanda +. Default WhatsApp toko 6281310783182. Pelanggan menekan Kirim sendiri.

## Notifikasi opsional
Endpoint POST /notify hanya untuk sistem admin tepercaya setelah pesanan dikonfirmasi. Tidak dipicu klik beli. Set ADMIN_TOKEN acak panjang, GRAPH_VERSION, WA_PHONE_ID, WA_TOKEN, WA_ADMIN (penerima yang menyetujui), WA_TEMPLATE (template Meta yang disetujui berbahasa id dengan satu parameter teks nomor pesanan). Kirim Authorization Bearer ADMIN_TOKEN dengan JSON {"reference":"TX-001"}. Status 202 berarti permintaan diterima API, bukan bukti pengiriman. Belum ada webhook untuk membaca pesan atau membuat pesanan otomatis. Jangan simpan rahasia pada kode frontend.

## Panel /kelola
Gunakan CATALOG_TOKEN acak yang sama di server Rust dan Next.js. Untuk Supabase terapkan juga backend/ads.sql. Gambar unggahan preview dikompresi sebagai WebP di PostgreSQL, URL HTTPS Supabase juga bisa digunakan. Untuk preview pribadi saja, ADMIN_SETUP=local mengizinkan pengunjung pertama membuat kata sandi. Hash disimpan di .admin-hash, jangan distribusikan. Sebelum publikasi, nonaktifkan ADMIN_SETUP dan atur ADMIN_PASSWORD melalui pengelola rahasia. Sesi memakai cookie bertanda tangan yang berlaku 8 jam. Batas percobaan masuk berlaku per instance. Jangan deploy file .admin-hash atau .env.local.

## Dua layanan
Jastip di / dan sewa harian di /rental. Jalankan juga backend/ads.sql untuk tabel rentals dan rentalads. Konten nonproduk disimpan berdasarkan section pada ads dan rentalads. Jalankan backend/example.sql sekali hanya untuk contoh, kosongkan SEED_EXAMPLES saat menjalankan layanan biasa. Pilih layanan di /kelola untuk mengelola data masing-masing. Saluran WA memakai tautan whatsapp.com/channel/ atau permintaan via chat admin. Tarif per unit per hari, tanggal berdasarkan WIB, tanpa penguncian stok otomatis. Ganti contoh produk, campaign, dan testimoni dengan data nyata sebelum publikasi.

## Rilis TIXIE'S 2.0

Beranda ada di /, katalog titip di /jastip, rental di /rental, dan dashboard di /kelola. Produksi membutuhkan RUST_API, CATALOG_TOKEN, dan ADMIN_PASSWORD. Gunakan WA_NUMBER untuk nomor tujuan WhatsApp. Jika API produksi bermasalah, toko memberi tahu pelanggan dan menawarkan kontak admin. Data contoh hanya digunakan di lingkungan lokal tanpa RUST_API. Kredensial preview lokal dan arsip Antigravity tidak ikut dirilis.

## Dashboard 3.0

Pesanan WhatsApp dicatat manual oleh admin. Data pesanan dan riwayat ada di PostgreSQL Supabase. Vercel memeriksa sesi admin dan meneruskan permintaan ke Rust melalui /admin/ledger. Hanya backend yang boleh memakai token katalog dan kunci Supabase.

- Buka /kelola dari browser lama. Jika tombol **Impor pesanan lama** muncul, jalankan sekali per browser dan domain yang menyimpan data versi 2. Catatan dengan ID sama dilewati. Catatan dengan referensi sama tetapi ID berbeda perlu diperiksa manual. Salinan lokal tidak dihapus. Jangan ganti CATALOG_TOKEN sebelum semua impor selesai.
- Dashboard mengecek revisi pesanan setiap 15 detik pada tab aktif serta saat kembali ke tab. Tombol **Sinkronkan** juga menyegarkan produk dan konten. Jika muncul konflik, tutup editor, sinkronkan, lalu ulangi perubahan pada data terbaru.
- Pilih produk dan isi stok awal agar stok dihitung otomatis. Tanpa stok awal, ketersediaan dikelola manual. Jastip memotong stok saat Diproses dan Selesai. Rental memakai kapasitas saat Diproses untuk rentang tanggal inklusif. Ubah ke Selesai saat unit kembali. Pembatalan atau pengarsipan melepas alokasi. Riwayat menyimpan salinan setiap perubahan pesanan.
- Omzet dan laba mengikuti tanggal pesanan dengan status Selesai. Laba mengurangi modal dan pengeluaran yang dicatat per transaksi. Pembayaran DP dan lunas dicatat terpisah. Riwayat menampilkan 80 perubahan terakhir dan menyediakan unduhan JSON seluruh catatan. Simpan cadangan secara privat.
- Instalasi baru membutuhkan backend/supabase.sql disusul backend/ledger.sql satu kali sebelum rilis Rust dan frontend. Migrasi ledger sudah diterapkan di proyek produksi TIXIE'S. Untuk PostgreSQL pengujian mandiri, siapkan tabel katalog dan role pengujian anon, authenticated, service_role terlebih dahulu. Jalankan backend/ledger.sql sebagai pemilik tabel. Mode frontend lokal tanpa RUST_API hanya untuk contoh, tanpa sinkronisasi maupun cadangan server.
