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
  MessageCircle,
  ArrowDown,
  Flower,
} from "lucide-react";
const money = (x) => "Rp" + x.toLocaleString("id-ID");
const filters = ["Semua", "Tersedia", "Pre-Order", "Tidak Tersedia"];
const photo = (p) => (p.image.includes(":") ? p.image : "/" + p.image);
export default function Shop({ products, phone, ads, rent, content }) {
  const today = () =>
    new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  const [start, Start] = useState(""),
    [days, Days] = useState(1);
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
    Start(today());
    Days(1);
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
        "Halo Kak TIXIE'S! Saya ingin " +
          (rent
            ? "menyewa"
            : p.status === "Pre-Order"
              ? "pre-order"
              : "membeli") +
          " produk ini:",
        "Produk: " + p.name,
        v && "Varian: " + v,
        "Status: " + p.status,
        "Jumlah: " + n,
        rent && "Mulai sewa: " + start,
        rent && "Durasi: " + days + " hari",
        rent && "Tarif per unit per hari: " + money(p.price),
        "Subtotal: " + money(p.price * n * (rent ? days : 1)),
        rent
          ? "Mohon cek unit pada tanggal tersebut dan konfirmasi lokasi pengambilan."
          : "Bisa dibantu cek ketersediaan dan ongkirnya? Terima kasih!",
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
      <main className="wrap pb-16">
        <section className="hero relative overflow-hidden rounded-[26px] mt-7">
          {ad ? (
            <div className="grid sm:grid-cols-2 gap-5 items-center">
              <div className="min-w-0 break-words">
                <h1 style={{ fontSize: "clamp(30px,4vw,52px)" }}>{ad.name}</h1>
                <p className="my-4 max-w-full!">{ad.description}</p>
                <a className="primary" href={ad.link || "#katalog"}>
                  {ad.link ? "Lihat Promo" : "Lihat Katalog"}{" "}
                  <ArrowUpRight size={16} />
                </a>
              </div>
              <img
                src={photo(ad)}
                alt={ad.name}
                className="w-full h-56 object-contain rounded-xl"
              />
              {ads.length > 1 && (
                <div className="sm:col-span-2 flex justify-center gap-2">
                  {ads.map((x, i) => (
                    <button
                      key={x.id}
                      aria-label={"Iklan " + (i + 1)}
                      className={
                        "rounded-full h-3 " +
                        (slide === i ? "w-6 bg-black" : "w-3 bg-white")
                      }
                      onClick={() => setSlide(i)}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              {" "}
              <img
                className="art"
                src={rent ? "/rental.svg" : "/tixie.svg"}
                alt=""
              />
              <div className="relative z-10">
                <h1>
                  {rent ? "Sewa powerbank," : "Titip belanja,"}
                  <br />
                  <span>tanpa ribet!</span>
                </h1>
                <p className="my-4 text-sm md:text-base">
                  {rent
                    ? "Pilih kapasitas dan tanggal, lalu cek unit via WhatsApp."
                    : "Pilih produk favoritmu, langsung pesan lewat WhatsApp."}
                </p>
                <a className="primary" href="#katalog">
                  <ShoppingBag size={18} />
                  Lihat Katalog
                  <ArrowDown size={16} />
                </a>
              </div>
            </>
          )}{" "}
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
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 md:gap-x-6 gap-y-9">
            {list.map((p) => (
              <article key={p.id || p.image} className="relative">
                <button
                  className="w-full group text-left"
                  onClick={() => open(p)}
                >
                  <div className="pic" style={{ background: p.color }}>
                    <img
                      src={photo(p)}
                      alt={p.name}
                      className="group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className={"badge b" + filters.indexOf(p.status)}>
                      {p.status}
                    </span>
                  </div>
                  <h3 className="font-bold mt-3 text-sm md:text-base">
                    {p.name}
                  </h3>
                  <strong>
                    {money(p.price)}
                    {rent && " / hari"}
                  </strong>
                  {p.demo && <small className="px-2">Contoh tarif</small>}
                </button>
                <button
                  aria-label={"Favorit " + p.name}
                  aria-pressed={saved.includes(p.name)}
                  onClick={() => favorite(p)}
                  className="heart"
                >
                  <Heart
                    size={18}
                    fill={saved.includes(p.name) ? "#f5709f" : "none"}
                  />
                </button>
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
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="p-6 relative">
          <button
            className="heart"
            aria-label="Tutup"
            onClick={() => dialog.current.close()}
          >
            <X size={19} />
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
                <img
                  src={photo(item)}
                  alt=""
                  className="h-48 w-full object-contain rounded-2xl mb-4"
                  style={{ background: item.color }}
                />
                <small>{item.status}</small>
                <h2>{item.name}</h2>
                <strong>
                  {money(item.price)}
                  {rent && " / hari"}
                </strong>
                {item.status === "Pre-Order" && (
                  <button
                    className="block underline text-sm mt-3"
                    onClick={() => P(true)}
                  >
                    Ketentuan Pre-Order
                  </button>
                )}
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
                      <div className="manage grid gap-3 mt-4">
                        <label>
                          Mulai sewa
                          <input
                            type="date"
                            min={today()}
                            value={start}
                            onChange={(e) => Start(e.target.value)}
                          />
                        </label>
                        <label>
                          Durasi (hari)
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={days}
                            onChange={(e) =>
                              Days(
                                e.target.value === ""
                                  ? ""
                                  : Number(e.target.value),
                              )
                            }
                          />
                        </label>
                      </div>
                    )}
                    <div className="flex items-center gap-3 my-5">
                      Jumlah
                      <button
                        aria-label="Kurangi"
                        onClick={() => N(Math.max(n - 1, 1))}
                      >
                        <Minus size={17} />
                      </button>
                      {n}
                      <button aria-label="Tambah" onClick={() => N(n + 1)}>
                        <Plus size={17} />
                      </button>
                      <b className="ml-auto">
                        {money(item.price * n * (rent ? days : 1))}
                      </b>
                    </div>
                    <a
                      className="primary w-full justify-center"
                      href={
                        rent &&
                        (!start ||
                          start < today() ||
                          !Number.isInteger(days) ||
                          days < 1)
                          ? undefined
                          : buy(item)
                      }
                    >
                      <MessageCircle size={19} />
                      {rent
                        ? !start ||
                          start < today() ||
                          !Number.isInteger(days) ||
                          days < 1
                          ? "Periksa tanggal dan durasi"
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
