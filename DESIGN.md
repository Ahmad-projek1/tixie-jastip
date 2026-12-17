# TIXIE'S — DESIGN SYSTEM & VISUAL GUIDELINES

_Direction Specification for AI Coding Agents & Designers (Anti-Slop Compliant)_

---

## 1. Brand Identity & Atmosphere

- **Brand Name:** TIXIE'S
- **Core Industry:** Multi-Service platform for Event/Concert Jastip (Merchandise) & Powerbank Rental.
- **Target Audience:** Concert-goers, K-Pop fans, young modern consumers (majority female/aesthetic-conscious, mobile-first).
- **Design Mood / Aesthetic:**
  - _Clean Aesthetic Chic, Soft Pink, Modern Minimalist with Deep High-Contrast Black Accents._
  - **Feel:** Friendly, trustworthy, curated, trendy, and lightning-fast.
  - **Strict Anti-Pattern (Anti-Slop):** DILARANG menggunakan generic AI gradient (seperti ungu-cyan Web3/crypto), DILARANG tombol glowing neon lebay, DILARANG background polos gelap hampa tanpa hirarki, dan DILARANG nested card bertumpuk-tumpuk (card di dalam card di dalam card).

---

## 2. Color Palette (Tailwind Tokens)

| Role                | Color Name           | Tailwind Class                        | Hex / Value           | Usage                                                   |
| :------------------ | :------------------- | :------------------------------------ | :-------------------- | :------------------------------------------------------ |
| **Primary Base**    | Soft Blush Pink      | `bg-pink-50` / `bg-rose-50/50`        | `#FDF2F8` / `#FFF1F2` | Subtle page background, light card highlights           |
| **Primary Accent**  | Chic Vibrant Pink    | `bg-pink-500` / `text-pink-600`       | `#EC4899` / `#DB2777` | Primary badges, active states, key CTAs                 |
| **Deep Contrast**   | Pitch Onyx Black     | `bg-zinc-900` / `text-zinc-950`       | `#18181B` / `#09090B` | Primary checkout buttons, dark pill badges, bold titles |
| **Surface**         | Pure Crisp White     | `bg-white`                            | `#FFFFFF`             | Card surfaces, modals, popovers                         |
| **Border / Stroke** | Hairline Rose Gray   | `border-zinc-200` / `border-pink-100` | `#E4E4E7` / `#FFE4E6` | Subtle dividers (1px solid, clean separation)           |
| **Text Primary**    | Deep Charcoal        | `text-zinc-900`                       | `#18181B`             | High legibility headings, prices, key labels            |
| **Text Secondary**  | Soft Slate Muted     | `text-zinc-500`                       | `#71717A`             | Metadata, helper texts, terms, subtitles                |
| **Rental Distinct** | Energy Amber/Emerald | `bg-amber-100` / `text-amber-800`     | Status chip           | Powerbank status ready/rented                           |

---

## 3. Typography & Hierarchy

- **Font Stack:** Clean Sans-Serif (`Inter`, `Plus Jakarta Sans`, atau Tailwind default sans).
- **Heading Rules:**
  - `H1` / Page Titles: `text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900`
  - Section Titles: `text-lg sm:text-xl font-bold tracking-tight text-zinc-900`
  - Product Titles: `text-sm sm:text-base font-semibold text-zinc-900 line-clamp-2`
  - Price Tags: `text-base sm:text-lg font-bold text-zinc-950 font-mono tracking-tight`
- **Rule (Anti-Slop Typography):** Hindari all-caps di teks panjang. Gunakan title case atau sentence case yang ramah manusia.

---

## 4. Component Standards

### A. Product Card (Jastip & Rental)

- Surface: `bg-white rounded-2xl border border-pink-100/70 p-3 shadow-sm hover:shadow-md transition-all duration-200`
- Image Container: Aspect ratio 1:1, `rounded-xl overflow-hidden bg-pink-50/40 relative`
- Badges: Pill-shaped (`rounded-full px-2.5 py-0.5 text-xs font-medium`), contoh: "Pre-Order", "Ready Stock", "10.000 mAh".
- Action Buttons: High contrast black button (`bg-zinc-900 hover:bg-zinc-800 text-white font-medium rounded-xl text-xs sm:text-sm py-2 px-3 flex items-center justify-center gap-1.5 active:scale-95 transition-all`).

### B. Mobile Bottom Navigation / Sticky Action (Mobile-First 360px - 430px)

- Target area sentuh (Touch Target) wajib minimal **44px x 44px**.
- Sticky WhatsApp order summary di mobile harus tipis, elegan, dengan backdrop blur:
  `bg-white/85 backdrop-blur-md border-t border-pink-100 p-3 sm:hidden`

### C. Placebo Control Prevention (Rule R-26)

- Setiap tombol search atau filter (Harga, Tanggal, Varian) **HARUS** langsung memfilter state data yang dirender. DILARANG membuat input search atau tombol filter hiasan tanpa fungsi logika.

---

## 5. Tone of Copywriting

- Santai, ramah, jujur, informatif khas customer service konser anak muda Jakarta/Indonesia.
- Dilarang kata-kata AI generik: _"Experience revolutionary logistics"_, _"Empower your journey"_.
- Gunakan copy manusiawi: _"Titip Merchandise Resmi & Sewa Powerbank Anti Lowbat Pas Konser."_
