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

Produk serta konten dikelola melalui API Rust yang sudah ada. Pesanan WhatsApp dicatat secara manual. Catatan tersebut disimpan terenkripsi di browser admin untuk domain yang sedang digunakan. Gunakan referensi tanpa data pribadi. Hanya admin yang sudah masuk bisa membuka catatan lewat server. Catatan tidak disinkronkan lintas perangkat atau domain. Penghapusan data browser atau penggantian CATALOG_TOKEN dapat menyebabkan catatan tidak bisa diakses. Omzet hanya menghitung pesanan selesai yang tersedia di perangkat itu.
