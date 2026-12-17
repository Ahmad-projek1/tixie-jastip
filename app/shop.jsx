"use client";
import { Nav, Info } from "./info";
import { useState, useEffect, useRef } from "react";
import {
  Heart,
  Headset,
  LockKeyhole,
  Search,
  ScrollText,
  ArrowUpRight,
  ArrowDownUp,
  ChevronDown,
  X,
  Plus,
  Minus,
  ShoppingBag,
  BatteryCharging,
  MessageCircle,
  ArrowDown,
  Flower,
} from "lucide-react";
const formatIDR = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

// Hitung durasi sewa berbasis hari kalender (inklusif, minimal 1 hari)
const calculateRentalDays = (startDateStr, endDateStr) => {
  if (!startDateStr || !endDateStr) return 1;
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  const diffTime = end.getTime() - start.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return diffDays > 0 ? diffDays : 1;
};
const filters = ["Semua", "Tersedia", "Pre-Order", "Tidak Tersedia"];
const photo = (p) => (p.image.includes(":") ? p.image : "/" + p.image);
const statusBadgeClass = (status) => {
  if (status === "Tersedia")
    return "bg-emerald-50 text-emerald-800 border border-emerald-200";
  if (status === "Pre-Order")
    return "bg-pink-500 text-white";
  return "bg-zinc-100 text-zinc-600 border border-zinc-200";
};

function ProductImage({ src, alt, className = "" }) {
  const [broken, setBroken] = useState(false);
  if (broken || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-pink-50 text-pink-400 select-none ${className}`}
        aria-label={alt || "Gambar produk"}
      >
        <ShoppingBag size={28} strokeWidth={1.5} />
        <span className="text-[11px] font-medium text-pink-500 mt-1">
          TIXIE&apos;S
        </span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setBroken(true)}
      className={className}
    />
  );
}
export default function Shop({ products, phone, ads, rent, content }) {
  const today = () =>
    new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  const [start, Start] = useState(""),
    [end, End] = useState("");
  const rentalDays = rent ? calculateRentalDays(start, end) : 1;
  const invite = content.find(
    (x) =>
      x.section === "group" &&
      /^https:\/\/(www\.)?whatsapp\.com\/channel\//.test(x.link),
  )?.link;
  const group =
    invite ||
    wa(
      "Halo Kak, boleh minta tautan saluran WhatsApp " +
        (rent ? "Rental Powerbank" : "Jastip") +
        "?",
    );
  const storage = rent ? "tixie-rental" : "tixie";
  const termsTitle = rent ? "Ketentuan Sewa" : "Ketentuan Pre-Order";

  const [slide, setSlide] = useState(0);
  const ad = [...ads].sort((a, b) => b.date.localeCompare(a.date))[slide];
  useEffect(() => {
    if (ads.length < 2) return;
    const timer = setInterval(
      () => setSlide((s) => (s + 1) % ads.length),
      6500,
    );
    return () => clearInterval(timer);
  }, [ads.length]);
  const [q, Q] = useState(""),
    [tab, T] = useState("Semua"),
    [sort, S] = useState("Terbaru"),
    [saved, F] = useState([]),
    [item, I] = useState(null),
    [v, V] = useState(""),
    [n, N] = useState(1),
    [terms, P] = useState(false);
  const dialog = useRef();
  useEffect(() => {
    F(JSON.parse(localStorage.getItem(storage) || "[]"));
  }, []);
  function favorite(p) {
    const next = saved.includes(p.name)
      ? saved.filter((x) => x !== p.name)
      : [...saved, p.name];
    F(next);
    localStorage.setItem(storage, JSON.stringify(next));
  }
  function open(p) {
    const t = today();
    Start(t);
    End(t);
    I(p);
    P(!p);
    V(p?.variants[0] || "");
    N(1);
    dialog.current.showModal();
  }
  function wa(message) {
    return "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
  }
  const list = products
    .filter(
      (p) =>
        (tab === "Semua" ||
          (tab === "Favorit" ? saved.includes(p.name) : p.status === tab)) &&
        p.name.toLowerCase().includes(q.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === "Terbaru"
        ? b.date.localeCompare(a.date)
        : sort === "Terlama"
          ? a.date.localeCompare(b.date)
          : sort === "Termurah"
            ? a.price - b.price
            : b.price - a.price,
    );
  const buy = (p) =>
    wa(
      [
        "*FORMAT PESANAN TIXIE'S*",
        "- Layanan: " + (rent ? "Powerbank Rental" : "Jastip"),
        "- Produk: " + p.name,
        v && "- Varian/Spesifikasi: " + v,
        "- Status: " + p.status,
        "- Jumlah Unit: " + n,
        rent && "- Tanggal Mulai: " + start,
        rent && "- Tanggal Selesai: " + end,
        rent && "- Durasi Sewa: " + rentalDays + " hari",
        rent && "- Tarif per Hari: " + formatIDR(p.price),
        "- Estimasi Total: " + formatIDR(p.price * n * rentalDays),
        rent
          ? "\nMohon cek ketersediaan unit pada tanggal tersebut dan konfirmasi lokasi pengambilan."
          : "\nBisa dibantu cek ketersediaan dan ongkirnya? Terima kasih!",
      ]
        .filter(Boolean)
        .join("\n"),
    );
  return (
    <>
      <header className="border-b border-[#faedf1]">
        <div className="wrap flex items-center justify-between gap-3 md:gap-7 flex-wrap py-4 md:py-5">
          <a href="/" className="brand flex items-center">
            <svg viewBox="0 0 50 50" width="44">
              <path
                d="M12 20C-2 -1 19 -6 21 16H28C32 -6 51 1 38 21C54 40 34 47 24 46S-3 38 12 20Z"
                fill="#ffb2cd"
                stroke="#de5686"
                strokeWidth="2.5"
              />
              <path
                d="M17 30v2m15-2v2m-11 3q3 4 6 0"
                stroke="#602d42"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            TIXIE<span>&apos;S</span>
          </a>
          <div className="flex items-center gap-3 md:gap-5 flex-1 min-w-0 max-md:basis-full max-md:order-3">
            <label className="flex items-center gap-3 bg-[#fcf9fa] rounded-full px-5 h-11 flex-1 min-w-0 border border-[#f0e6ea]">
              <Search size={19} color="#a38e98" />
              <input
                className="w-full outline-none text-sm"
                type="search"
                placeholder="Cari produk favoritmu..."
                value={q}
                onChange={(e) => Q(e.target.value)}
              />
            </label>
            <button
              onClick={() => open(null)}
              className="flex gap-2 items-center text-sm font-semibold"
            >
              <ScrollText size={19} />{" "}
              <span className="hidden lg:inline">{termsTitle}</span>
              <span className="lg:hidden">{rent ? "Sewa" : "Info PO"}</span>
            </button>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={wa(
                "Halo Kak TIXIE'S! Saya ingin bertanya tentang layanan " +
                  (rent ? "rental powerbank" : "jastip"),
              )}
              className="cs"
            >
              <Headset size={19} />
              <span className="hidden sm:inline">Customer Service</span>
              <span className="sm:hidden">CS</span>
            </a>
            <a
              href="/kelola"
              className="cs border border-pink-300"
              style={{ background: "#fff7fb", color: "#23171e" }}
            >
              <LockKeyhole size={16} aria-hidden="true" /> Admin
            </a>
          </div>
        </div>
      </header>
      <Nav rent={rent} group={group} />
      <main className="wrap pb-16 overflow-x-hidden">
        <section className="relative overflow-hidden rounded-2xl bg-pink-50 border border-pink-100 p-6 sm:p-10 mt-6">
          {ad ? (
            <div className="grid sm:grid-cols-2 gap-6 items-center">
              <div className="min-w-0 break-words">
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-zinc-900">
                  {ad.name}
                </h1>
                <p className="my-3 text-sm sm:text-base text-zinc-600 leading-relaxed">
                  {ad.description}
                </p>
                <a
                  className="inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white font-medium rounded-xl text-sm px-5 min-h-[44px] active:scale-95 transition-all"
                  href={ad.link || "#katalog"}
                >
                  {ad.link ? "Lihat Promo" : "Lihat Katalog"}
                  <ArrowUpRight size={16} strokeWidth={1.75} />
                </a>
              </div>
              <div className="rounded-xl overflow-hidden bg-white/80 border border-pink-100 p-3">
                <ProductImage
                  src={photo(ad)}
                  alt={ad.name}
                  className="w-full h-52 sm:h-60 object-contain rounded-lg"
                />
              </div>
              {ads.length > 1 && (
                <div className="sm:col-span-2 flex justify-center gap-2 pt-1">
                  {ads.map((x, i) => (
                    <button
                      key={x.id}
                      aria-label={"Iklan " + (i + 1)}
                      className={
                        "rounded-full h-2.5 transition-all " +
                        (slide === i ? "w-6 bg-zinc-900" : "w-2.5 bg-pink-200")
                      }
                      onClick={() => setSlide(i)}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-6 items-center">
              <div className="relative z-10 min-w-0">
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-zinc-900">
                  {rent ? "Sewa powerbank," : "Titip belanja,"}
                  <br />
                  <span className="text-pink-600">tanpa ribet</span>
                </h1>
                <p className="my-3 text-sm sm:text-base text-zinc-600 leading-relaxed">
                  {rent
                    ? "Pilih kapasitas dan tanggal, lalu cek unit via WhatsApp."
                    : "Titip merchandise resmi & sewa powerbank anti lowbat pas konser."}
                </p>
                <a
                  className="inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white font-medium rounded-xl text-sm px-5 min-h-[44px] active:scale-95 transition-all"
                  href="#katalog"
                >
                  <ShoppingBag size={18} strokeWidth={1.75} />
                  Lihat Katalog
                  <ArrowDown size={16} strokeWidth={1.75} />
                </a>
              </div>
              <div className="hidden sm:flex justify-end">
                <img
                  className="w-64 h-48 object-contain"
                  src={rent ? "/rental.svg" : "/tixie.svg"}
                  alt=""
                />
              </div>
            </div>
          )}
        </section>
        <section id="katalog" className="pt-9">
          <div className="flex items-center justify-between">
            <h2 className="flex gap-2 items-center">
              {rent ? "Rental Powerbank" : "Katalog Produk"}{" "}
              <Flower color="#ef82aa" fill="#ffc5db" size={25} />
            </h2>
            <label className="sort">
              <ArrowDownUp size={16} />
              <select
                aria-label="Urutkan"
                value={sort}
                onChange={(e) => S(e.target.value)}
              >
                {["Terbaru", "Terlama", "Termurah", "Termahal"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <ChevronDown size={15} />
            </label>
          </div>
          <div className="flex gap-2 md:gap-3 flex-wrap my-5">
            {[
              ...filters.filter((f) => !rent || f !== "Pre-Order"),
              "Favorit",
            ].map((x) => (
              <button
                key={x}
                className={"chip " + (tab === x ? "active" : "")}
                onClick={() => T(x)}
              >
                {x === "Favorit" && <Heart size={15} />}
                {x}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {list.map((p) => (
              <article
                key={p.id || p.image}
                className="relative bg-white rounded-2xl border border-pink-100/70 p-3 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col"
              >
                <div
                  className="aspect-square rounded-xl overflow-hidden bg-pink-50/40 relative cursor-pointer group"
                  onClick={() => open(p)}
                >
                  <ProductImage
                    src={photo(p)}
                    alt={p.name}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                  <span
                    className={
                      "absolute top-2 left-2 rounded-full px-2.5 py-0.5 text-xs font-medium " +
                      statusBadgeClass(p.status)
                    }
                  >
                    {p.status}
                  </span>
                </div>
                <button
                  aria-label={"Favorit " + p.name}
                  aria-pressed={saved.includes(p.name)}
                  onClick={() => favorite(p)}
                  className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/90 border border-pink-100 text-zinc-700 hover:text-pink-600 transition-colors"
                >
                  <Heart
                    size={18}
                    strokeWidth={1.75}
                    fill={saved.includes(p.name) ? "#EC4899" : "none"}
                    className={saved.includes(p.name) ? "text-pink-500" : ""}
                  />
                </button>
                <div className="mt-3 flex-1 flex flex-col">
                  <h3 className="text-sm sm:text-base font-semibold text-zinc-900 line-clamp-2">
                    {p.name}
                  </h3>
                  {rent && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[11px] font-medium">
                        <BatteryCharging size={12} strokeWidth={2} />
                        {p.variants?.[0] || "10.000 mAh"}
                      </span>
                    </div>
                  )}
                  <div className="mt-1.5 flex items-baseline gap-1.5">
                    <strong className="text-base sm:text-lg font-bold text-zinc-950 font-mono tracking-tight tabular-nums">
                      {formatIDR(p.price)}
                    </strong>
                    {rent && (
                      <span className="text-xs text-zinc-500">/ hari</span>
                    )}
                  </div>
                  {p.demo && (
                    <small className="text-xs text-zinc-500 mt-0.5">
                      Contoh tarif
                    </small>
                  )}
                  <button
                    onClick={() => open(p)}
                    className="mt-3 w-full bg-zinc-900 hover:bg-zinc-800 text-white font-medium rounded-xl text-xs sm:text-sm min-h-[44px] px-3 flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                  >
                    <ShoppingBag size={15} strokeWidth={1.75} />
                    {p.status === "Tidak Tersedia"
                      ? "Lihat Detail"
                      : "Beli / Detail"}
                  </button>
                </div>
              </article>
            ))}
          </div>
          {!products.length && rent ? (
            <div className="text-center py-10">
              <p className="mb-4">
                Daftar powerbank dan tarif sewa sedang disiapkan.
              </p>
              <a
                className="primary"
                href={wa(
                  "Halo Kak, boleh minta daftar powerbank dan tarif sewanya?",
                )}
              >
                Tanya tarif via WhatsApp
              </a>
            </div>
          ) : (
            !list.length && (
              <div className="text-center py-12">
                {tab === "Favorit" && !q
                  ? "Ketuk ikon hati untuk menyimpan produk."
                  : "Produk tidak ditemukan."}
                <button
                  className="block mx-auto mt-4 underline"
                  onClick={() => {
                    T("Semua");
                    Q("");
                  }}
                >
                  Tampilkan semua
                </button>
              </div>
            )
          )}
        </section>
        <Info content={content} rent={rent} invite={invite} group={group} />
      </main>
      <footer>
        <div className="wrap">
          <div className="grid gap-7 sm:grid-cols-3 py-10">
            <div>
              <a className="brand" href="#">
                TIXIE<span>&apos;S</span>
              </a>
              <p>{rent ? "Sewa powerbank" : "Titip belanja"}, tanpa ribet!</p>
            </div>
            <nav className="grid justify-items-start gap-3">
              <b>{rent ? "Sewa" : "Belanja"}</b>
              <a href={group}>Saluran WhatsApp</a>
              <a
                href="#katalog"
                onClick={() => {
                  T("Semua");
                  Q("");
                }}
              >
                Katalog Produk
              </a>
              <button onClick={() => open(null)}>{termsTitle}</button>
            </nav>
            <div>
              <b>Customer Service</b>
              <a
                className="mt-3 flex items-center gap-2 w-fit"
                href={wa(
                  "Halo Kak TIXIE'S! Saya ingin bertanya tentang layanan " +
                    (rent ? "rental powerbank" : "jastip"),
                )}
              >
                <MessageCircle size={18} />
                {phone
                  .replace(/^62/, "0")
                  .replace(/^(....)(....)(.*)$/, "$1-$2-$3")}
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
          <div className="border-t border-white/15 py-5 flex items-center justify-between text-xs">
            © {new Date().getFullYear()} TIXIE'S
            <a href="#">Kembali ke atas ↑</a>
          </div>
        </div>
      </footer>
      <dialog
        ref={dialog}
        className="backdrop:bg-zinc-950/40 backdrop:backdrop-blur-sm bg-transparent p-0 m-auto max-w-lg w-[calc(100%-2rem)] rounded-3xl"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="rounded-3xl bg-white border border-pink-100 p-5 sm:p-7 w-full shadow-xl relative max-h-[90vh] overflow-y-auto">
          <button
            className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center p-2.5 rounded-full hover:bg-pink-50 text-zinc-500 hover:text-zinc-900 transition-colors"
            aria-label="Tutup"
            onClick={() => dialog.current.close()}
          >
            <X size={20} />
          </button>
          {terms ? (
            <>
              <h2>{termsTitle}</h2>
              <div className="grid gap-4 my-5 text-sm leading-6">
                {rent ? (
                  <p>
                    Tarif dihitung per unit per hari. Hubungi admin untuk
                    memastikan tanggal, lokasi pengambilan, dan waktu
                    pengembalian. Pesanan berlaku setelah konfirmasi admin.
                  </p>
                ) : (
                  <>
                    <p>
                      Produk pre-order dibelikan setelah admin mengonfirmasi
                      stok, harga, dan pembayaran melalui WhatsApp.
                    </p>
                    <p>
                      Estimasi tiba 2–4 minggu setelah penutupan PO. Pengiriman
                      dan proses bea cukai bisa memengaruhi jadwal.
                    </p>
                    <p>
                      Harga belum termasuk ongkir lokal. Pesanan yang sudah
                      dibelikan tidak dapat dibatalkan. Jika barang habis,
                      pembayaran dikembalikan penuh.
                    </p>
                  </>
                )}
              </div>
              {item ? (
                <button className="primary" onClick={() => P(false)}>
                  Kembali ke produk
                </button>
              ) : (
                <a
                  className="primary"
                  href={wa(
                    "Halo Kak, saya ingin bertanya tentang " + termsTitle,
                  )}
                >
                  Tanya admin
                </a>
              )}
            </>
          ) : (
            item && (
              <>
                <div className="aspect-square max-h-60 w-full rounded-2xl overflow-hidden bg-pink-50/40 border border-pink-100 mb-4 flex items-center justify-center">
                  <ProductImage
                    src={photo(item)}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span
                    className={
                      "rounded-full px-2.5 py-0.5 text-xs font-medium " +
                      statusBadgeClass(item.status)
                    }
                  >
                    {item.status}
                  </span>
                  {rent && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-xs font-medium">
                      <BatteryCharging size={12} strokeWidth={2} />
                      {item.variants?.[0] || "10.000 mAh"}
                    </span>
                  )}
                </div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900">
                  {item.name}
                </h2>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <strong className="text-lg sm:text-xl font-bold text-zinc-950 font-mono tracking-tight tabular-nums">
                    {formatIDR(item.price)}
                  </strong>
                  {rent && <span className="text-xs text-zinc-500">/ hari</span>}
                </div>
                {item.description && (
                  <p className="mt-3 text-sm text-zinc-600 leading-relaxed">
                    {item.description}
                  </p>
                )}
                <div className="mt-4 rounded-xl bg-pink-50/70 border border-pink-100 p-3 text-xs text-zinc-700 leading-relaxed">
                  {rent ? (
                    <>
                      <strong className="block text-zinc-900 mb-0.5">
                        Ketentuan Deposit &amp; Pengembalian Unit
                      </strong>
                      Wajib menyertakan identitas/deposit sesuai konfirmasi admin.
                      Unit dikembalikan dalam kondisi baik sesuai jadwal yang
                      disepakati.
                    </>
                  ) : (
                    <>
                      <strong className="block text-zinc-900 mb-0.5">
                        Ketentuan PO &amp; Estimasi Pengiriman
                      </strong>
                      Estimasi tiba 2–4 minggu setelah penutupan PO. Harga belum
                      termasuk ongkir lokal.{" "}
                      {item.status === "Pre-Order" && (
                        <button
                          className="underline font-medium text-pink-600 ml-1"
                          onClick={() => P(true)}
                        >
                          Baca selengkapnya
                        </button>
                      )}
                    </>
                  )}
                </div>
                {item.status !== "Tidak Tersedia" && (
                  <>
                    {item.variants.length > 0 && (
                      <div className="flex items-center gap-2 mt-4">
                        Varian{" "}
                        {item.variants.map((x) => (
                          <button
                            key={x}
                            className={"chip " + (x === v ? "active" : "")}
                            onClick={() => V(x)}
                          >
                            {x}
                          </button>
                        ))}
                      </div>
                    )}
                    {rent && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 bg-pink-50/60 border border-pink-100 rounded-xl p-3">
                        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700">
                          Mulai sewa
                          <input
                            type="date"
                            min={today()}
                            value={start}
                            onChange={(e) => {
                              const nextStart = e.target.value;
                              Start(nextStart);
                              if (!end || end < nextStart) {
                                End(nextStart);
                              }
                            }}
                            className="min-h-[44px] rounded-lg border border-pink-200 bg-white px-3 text-sm text-zinc-900"
                          />
                        </label>
                        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700">
                          Selesai sewa
                          <input
                            type="date"
                            min={start || today()}
                            value={end}
                            onChange={(e) => {
                              const nextEnd = e.target.value;
                              End(nextEnd < start ? start : nextEnd);
                            }}
                            className="min-h-[44px] rounded-lg border border-pink-200 bg-white px-3 text-sm text-zinc-900"
                          />
                        </label>
                        <div className="sm:col-span-2 flex items-center justify-between text-xs text-zinc-600 pt-1">
                          <span>Durasi sewa (inklusif)</span>
                          <span className="font-semibold text-zinc-900 font-mono">
                            {rentalDays} hari
                          </span>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-3 my-5">
                      Jumlah
                      <button
                        aria-label="Kurangi"
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border border-pink-100"
                        onClick={() => N(Math.max(n - 1, 1))}
                      >
                        <Minus size={17} />
                      </button>
                      <span className="font-mono font-semibold">{n}</span>
                      <button
                        aria-label="Tambah"
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border border-pink-100"
                        onClick={() => N(n + 1)}
                      >
                        <Plus size={17} />
                      </button>
                      <b className="ml-auto font-mono tabular-nums text-zinc-950">
                        {formatIDR(item.price * n * rentalDays)}
                      </b>
                    </div>
                    <a
                      className="inline-flex items-center justify-center gap-2 w-full bg-zinc-900 hover:bg-zinc-800 text-white font-medium rounded-xl text-sm min-h-[44px] px-4 active:scale-95 transition-all"
                      href={
                        rent && (!start || !end || start < today())
                          ? undefined
                          : buy(item)
                      }
                    >
                      <MessageCircle size={19} />
                      {rent
                        ? !start || !end || start < today()
                          ? "Periksa tanggal sewa"
                          : "Sewa via WhatsApp"
                        : "Beli via WhatsApp"}
                      <ArrowUpRight size={18} />
                    </a>
                  </>
                )}
                {item.status === "Tidak Tersedia" && (
                  <a
                    className="primary mt-5 w-full justify-center"
                    href={wa(
                      "Halo Kak, kapan " + item.name + " tersedia lagi?",
                    )}
                  >
                    Tanya stok ke admin
                  </a>
                )}
              </>
            )
          )}
        </div>
      </dialog>
    </>
  );
}
