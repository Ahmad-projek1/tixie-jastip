# TIXIE'S — TECHNICAL SKILLS & UTILITY STANDARDS

## 1. Allowed Dependencies & UI Stack

- **Icons:** `lucide-react` (Gunakan icon resmi: `ShoppingBag`, `BatteryCharging`, `Calendar`, `Search`, `Share2`, `CheckCircle2`, `MessageCircle`, `Sparkles`, `Clock`, `ArrowRight`).
- **Styling:** Tailwind CSS (Strictly no raw inline CSS `style={{...}}` kecuali background image dinamis).
- **Date Handling:** Native JavaScript `Date` (Zona waktu Indonesia Barat / WIB).

---

## 2. Standard Helper Functions (Must Use)

### A. Indonesian Rupiah Currency Formatter

Gunakan helper ini di semua tampilan harga katalog, subtotal, dan tagihan:

```javascript
export const formatIDR = (amount) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
};
```

---

### B. Rental Date Duration Calculator

Helper untuk menghitung durasi sewa powerbank (minimal 1 hari, anti nilai minus):

```javascript
export const calculateRentalDays = (startDateStr, endDateStr) => {
  if (!startDateStr || !endDateStr) return 1;

  const start = new Date(startDateStr);
  const end = new Date(endDateStr);

  // Set jam ke 00:00:00 untuk perbandingan hari murni
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  const diffTime = end.getTime() - start.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // Inklusif

  // Fail-safe: jika tanggal kembali lebih awal dari mulai, kunci minimal 1 hari
  return diffDays > 0 ? diffDays : 1;
};
```

---

### C. WhatsApp Message Encoding Helper

Helper untuk merapikan format pesan WhatsApp checkout:

```javascript
export const buildWhatsAppUrl = (phoneNumber, message) => {
  const cleanNumber = (phoneNumber || "").replace(/[^0-9]/g, "");
  const encodedText = encodeURIComponent(message.trim());
  return `https://wa.me/${cleanNumber}?text=${encodedText}`;
};
```

---

## 3. Formatting Rules for WhatsApp Templates

- Gunakan bullet points jelas (`- `).
- Hindari kalimat bertele-tele.
- Wajib menyertakan:
  1. Header Order (`*FORMAT PESANAN TIXIE'S*`).
  2. Jenis Layanan (`Jastip` atau `Powerbank Rental`).
  3. Rincian Item (Nama, Varian, Qty / Durasi Sewa).
  4. Total Estimasi Biaya.
  5. Nama Pemesan & Catatan Tambahan.
