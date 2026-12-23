const slides = [
  [
    "Belanja Happy,",
    "Konser Anti Lowbat!",
    "Titip barang impian dan sewa powerbank buat konser favoritmu. Semua di satu tempat!",
  ],
  [
    "Titip Belanja,",
    "Terima Beres!",
    "Pilih produk ready stock atau pre-order. Belum ketemu yang kamu cari? Titip lewat request khusus.",
  ],
  [
    "Konser Seru,",
    "Baterai Aman!",
    "Pilih kapasitas powerbank, tanggal, dan durasi sewa. Cek estimasi biayanya sebelum chat admin.",
  ],
];
import Shop from "./shop";
import sample from "./sample.json";
import demo from "./demo.json";
import { catalog } from "./common";
export default async function Store({ mode = "home" }) {
  const api = process.env.RUST_API;
  const offline = !api && !process.env.VERCEL;
  const missing = [];
  async function read(key) {
    if (offline)
      return key === "products"
        ? sample.map((p, i) => ({ ...p, id: "sample-" + (i + 1) }))
        : demo[key] || [];
    try {
      if (!api) throw Error();
      const res = await fetch(api + "/" + key, {
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw Error();
      const rows = await res.json();
      return rows.filter((r) => !r.demo);
    } catch {
      missing.push(key);
      return [];
    }
  }
  const [products, rentals, ads, rentalads] = await Promise.all(
    ["products", "rentals", "ads", "rentalads"].map(read),
  );
  const data = catalog({ products, rentals, ads, rentalads });
  data.product = data.product.map((p) =>
    !p.rent && p.available === 0 && p.status === "Tersedia"
      ? { ...p, status: "Tidak Tersedia" }
      : p,
  );
  for (const [i, [name, subtitle, description]] of slides.entries()) {
    const service = (i + 2) % 3;
    if (!data.banner.some((r) => r.service === service))
      data.banner.push({
        service,
        name,
        subtitle,
        description,
        id: "intro-" + i,
      });
  }
  const phone =
    (process.env.WA_NUMBER || "").replace(/\D/g, "") || "6281310783182";
  return (
    <>
      {offline && (
        <p className="text-center p-2 bg-black text-white">
          Demo lokal • Data dan harga contoh
        </p>
      )}
      {missing.length > 0 && (
        <p className="text-center p-2 bg-pink-100" role="alert">
          Sebagian data toko belum dapat dimuat. Silakan muat ulang atau hubungi
          CS.
        </p>
      )}
      <Shop data={data} phone={phone} mode={mode} />
    </>
  );
}
