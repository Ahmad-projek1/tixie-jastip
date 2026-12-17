# TIXIE'S — RULES & DIRECTIVES FOR AI CODING AGENTS

_Mandatory Standards for Antigravity, Claude Code, Codex, and OpenCode (Anti-Slop Compliant)_

---

## 1. Core Operating Principles

- **One Session, One Milestone:** Selesaikan tugas secara bertahap dan modular. Dilarang merombak seluruh arsitektur sekaligus tanpa instruksi.
- **Fail-Safe Fallback Principle:** Arsitektur frontend Next.js mendukung fallback lokal ke `app/sample.json` jika environment `RUST_API` tidak didefinisikan. Dilarang merusak logic fallback ini.
- **Zero Breaking Changes:** Dilarang mengubah struktur database (`products`, `rentals`, `ads`, `rentalads`) atau nama field JSON tanpa izin eksplisit.

---

## 2. Anti-Slop Code Rules (Quality Assurance)

1. **No Placebo Controls (R-26):**
   - Setiap form, search bar, dropdown varian, dan tombol WA order harus memiliki fungsionalitas nyata dan state-driven. Dilarang membuat tombol atau input hiasan yang tidak berefek apa-apa.
2. **No Swallowed Errors:**
   - Dilarang membuat blok `catch (err) {}` yang kosong atau sekadar `console.log`. Wajib berikan visual feedback (Toast / Alert / UI State) jika terjadi error fetch atau image gagal dimuat.
3. **Defensive Image Handling:**
   - Karena gambar produk di-load dari Supabase Storage atau URL eksternal, wajib gunakan fallback image placeholder (SVG cantik atau box pink berlogo Tixie's) jika gambar 404/broken.
4. **No Robotic Comments:**
   - Hapus komentar usang seperti `// This component renders the navbar`. Tulis komentar hanya pada kalkulasi bisnis penting (misal: perhitungan tarif sewa berbasis hari kalender WIB).
5. **No Nested Container Clutter:**
   - Hindari card di dalam card bertumpuk. Gunakan whitespace, padding rapi, dan garis pemisah tipis (`border-pink-100`) untuk menyusun hirarki konten.

---

## 3. Tech Stack & Environment Guardrails

- **Framework:** Next.js (App Router, JavaScript/JSX).
- **Styling:** Tailwind CSS (patuhi token warna di `DESIGN.md`).
- **Icons:** `lucide-react` (konsisten stroke-width 1.5 atau 2, ukuran 16px - 20px).
- **Target Routes:**
  - `/` : Landing page & Katalog Jastip.
  - `/rental` : Katalog & Booking Powerbank Rental.
  - `/kelola` : Admin Panel CRUD.
- **WhatsApp Integration:** Checkout WA wajib mengompilasi rincian pesanan (Nama Produk/Varian/Durasi/Total Harga) ke format URL encoded yang rapi untuk dikirim ke `process.env.WA_NUMBER`.

---

## 4. Verification Checklist Before Reporting Done

Setiap kali selesai mengubah kode:

- [ ] Apakah layout tampil rapi di layar HP (360px - 430px) tanpa horizontal scrollbar bocor?
- [ ] Apakah fungsi kalkulator harga/sewa menghitung angka dengan benar?
- [ ] Apakah tidak ada error kompilasi terminal atau error Next.js hydration di browser console?
- [ ] Apakah `DESIGN.md` telah ditaati?

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
