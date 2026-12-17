# TIXIE'S — SYSTEM ARCHITECTURE & DATA FLOW

## 1. High-Level Architecture

Pelanggan (Mobile/Desktop Browser)
│
▼
Next.js App Router (Hosted on Vercel)
│
├── Mode Standalone (Lokal/Fallback) ──> app/sample.json
│
└── Mode Production ──> Rust REST API (Axum / Railway)
│
┌──────────┴──────────┐
▼ ▼
PostgreSQL DB Supabase Storage
(Supabase) (Bucket: tixies-images)

## 2. Data Flow & Checkout Strategy

- **Order Generation:** Frontend mengompilasi item belanjaan (produk, varian, qty, total harga / durasi rental) menjadi URI Encoded String.
- **Checkout Action:** Browser membuka `https://wa.me/{WA_NUMBER}?text={PAYLOAD}`.
- **Fail-Safe Mechanism:** Jika environment `RUST_API` kosong atau gagal terkoneksi, UI Next.js membaca data statis dari `app/sample.json` sehingga web tidak pernah blank/crash di sisi user.

## 3. Database Schema Overview

- `products`: id, title, price, category, image_url, is_po, variants, stock, description.
- `rentals`: id, name, capacity, daily_rate, image_url, available_units, specs.
- `ads`: id, title, type (banner/promo/faq/testimoni), content, image_url, active.
- `rentalads`: id, title, type, content, image_url, active.
