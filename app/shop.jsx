"use client";
import { useEffect, useState, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  ShoppingBag,
  ShoppingCart,
  Search,
  Headset,
  ShieldUser,
  X,
  Plus,
  Minus,
  Trash2,
  Zap,
  MessageCircle,
  House,
  BatteryCharging,
  SlidersHorizontal,
  Star,
  ArrowUp,
  MoonStar,
} from "lucide-react";
import { Sticker } from "./art";
import { photo, fallback } from "./common";
const services = ["Jastip", "Rental Powerbank"];
const shortcuts = [
  "Saluran WA",
  "Cara Order",
  "Campaign",
  "Testimoni",
  "Galeri",
  "FAQ",
];
const contact = (phone) => (text) =>
  "https://wa.me/" +
  phone +
  "?text=" +
  encodeURIComponent("Halo, TIXIE'S! " + text);

const rp = (n) => "Rp" + n.toLocaleString("id-ID");
const today = () =>
  new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const subtotal = ({ p, qty, days }) => p.price * qty * days;
const sum = (rows) => rows.reduce((total, r) => total + subtotal(r), 0);
const endDate = (date, days) => {
  const last = new Date(
    Date.parse(date + "T00:00:00Z") + (days - 1) * 86400000,
  );
  return Number.isFinite(last.getTime()) ? last.toISOString().slice(0, 10) : "";
};
const order = (wa, rows) =>
  wa(
    "Aku ingin konfirmasi pesanan ini.\n\n" +
      rows
        .map(({ p, qty, variant, date, days }, i) =>
          [
            `${i + 1}. [${p.rent ? "Rental" : p.status === "Pre-Order" ? "Pre-Order" : "Jastip"}] ${p.name}`,
            variant && `${p.rent ? "Kabel" : "Varian"}: ${variant}`,
            "Jumlah: " + qty,
            p.rent &&
              "Tanggal: " +
                date +
                " s.d. " +
                endDate(date, days) +
                " • " +
                days +
                " hari",
            "Subtotal: " + rp(subtotal({ p, qty, days })),
          ]
            .filter(Boolean)
            .join("\n"),
        )
        .join("\n\n") +
      "\n\nEstimasi total: " +
      rp(sum(rows)) +
      "\nMohon cek ketersediaan dan harga akhirnya, ya. Terima kasih!",
  );
const rentalTerms =
  "Konfirmasikan stok, kabel, deposit, lokasi pengambilan, dan batas pengembalian dengan admin sebelum membayar. Tarif dihitung per hari termasuk tanggal mulai dan hari terakhir. Pengiriman pesan belum mengunci unit.";
const po =
  "Pre-order diproses setelah admin mengonfirmasi stok, harga akhir, dan pembayaran. Estimasi tiba mengikuti jadwal pemasok. Tanyakan batas pemesanan serta ketentuan pembatalan sebelum membayar.";
const texts = [
  [
    "Pilih produk",
    "Cek label stok atau pre-order. Pilih varian dan jumlah yang kamu mau.",
    "Konfirmasi ke admin",
    "Tekan Pesan via WhatsApp, periksa isi pesannya, lalu kirim.",
    "Tunggu kabar",
    "Admin akan mengonfirmasi ketersediaan, ongkir, dan cara pembayaran.",
  ],
  [
    "Pilih powerbank",
    "Cek kapasitas dan pilih kabel yang cocok dengan HP kamu.",
    "Atur jadwal",
    "Tentukan tanggal mulai, durasi, dan jumlah unit untuk melihat estimasi sewa.",
    "Konfirmasi via WhatsApp",
    "Sepakati ketersediaan, biaya, serta waktu pengambilan dan pengembalian bersama admin.",
  ],
];
function useSaved(key) {
  const [blocked, block] = useState(false),
    [value, set] = useState([]),
    [ready, init] = useState(false);
  useEffect(() => {
    try {
      const rows = JSON.parse(localStorage.getItem("tixies-" + key));
      set(Array.isArray(rows) ? rows : []);
    } catch {
      block(true);
    }
    init(true);
  }, [key]);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("tixies-" + key, JSON.stringify(value));
      } catch {
        block(true);
      }
  }, [key, ready, value]);
  return [value, set, blocked];
}
function Logo() {
  return (
    <a href="/" className="logo">
      <img alt="" src="/logo.svg" />
      TIXIE'S<span>♥</span>
    </a>
  );
}
function Tag({ p }) {
  return (
    <span
      className={
        "tag " +
        (p.status === "Tersedia"
          ? "green"
          : p.status === "Pre-Order"
            ? "peach"
            : "gray")
      }
    >
      {p.status}
    </span>
  );
}
function Counter({ n, set, label }) {
  return (
    <div className="counter">
      <button
        aria-label={"Kurangi " + label}
        disabled={n === 1}
        onClick={() => set(n - 1)}
      >
        <Minus />
      </button>
      {n}
      <button
        aria-label={"Tambah " + label}
        disabled={n >= 99}
        onClick={() => set(n + 1)}
      >
        <Plus />
      </button>
    </div>
  );
}
function WA({ href, children, disabled = false, resting = false, onRestClick }) {
  if (resting && !disabled) {
    return (
      <button
        type="button"
        onClick={onRestClick}
        className="btn bg-zinc-700! hover:bg-zinc-600! text-white"
      >
        <MoonStar size={16} />
        {children} · Toko Sedang Rehat
      </button>
    );
  }
  return (
    <a
      className="btn dark"
      href={disabled ? undefined : href}
      aria-disabled={disabled}
      target="_blank"
      rel="noreferrer"
    >
      <MessageCircle />
      {children}
      <ArrowUpRight />
    </a>
  );
}
function Dialog({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    let d = ref.current;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={title}
    >
      <div className="panel">
        <div className="flex justify-between items-center gap-2 mb-5">
          <h3>{title}</h3>
          <button className="round" onClick={close} aria-label="Tutup">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function Product({ p, add, wa, resting = false, onRestClick }) {
  let [qty, Q] = useState(1),
    [days, D] = useState(1),
    [date, T] = useState(""),
    [variant, V] = useState(p.variants[0] || "");
  let row = { p, qty, variant, days, date },
    ok = p.rent
      ? date >= today()
      : p.status === "Pre-Order" || p.available == null || qty <= p.available;
  return (
    <div className="flow">
      <div className="flex items-center gap-4">
        <img
          className="thumb"
          src={photo(p.image)}
          style={{ background: p.color }}
          alt=""
        />
        <div>
          <Tag p={p} />
          <h4 className="my-2">{p.name}</h4>
          <b>
            {rp(p.price)}
            {p.rent ? " / hari" : ""}
          </b>
        </div>
      </div>
      {p.status === "Tidak Tersedia" ? (
        <WA
          href={wa("Kapan " + p.name + " tersedia lagi?")}
          resting={resting}
          onRestClick={onRestClick}
        >
          Tanya ketersediaan
        </WA>
      ) : (
        <>
          {p.variants.length > 0 && (
            <div>
              <b>{p.rent ? "Jenis kabel" : "Varian"}</b>
              <div className="flex gap-2 mt-2 flex-wrap">
                {p.variants.map((v) => (
                  <button
                    key={v}
                    className={"chip " + (v === variant ? "active" : "")}
                    onClick={() => V(v)}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          )}
          {p.rent && (
            <>
              <label>
                Tanggal mulai sewa
                <input
                  type="date"
                  aria-label="Tanggal mulai sewa"
                  min={today()}
                  value={date}
                  onChange={(e) => T(e.target.value)}
                />
              </label>
              {date && date >= today() && (
                <label>
                  Hari terakhir sewa
                  <input
                    type="date"
                    min={date}
                    max={endDate(date, 99)}
                    value={endDate(date, days)}
                    onChange={(e) => {
                      const delta =
                        (Date.parse(e.target.value) - Date.parse(date)) /
                        86400000;
                      if (delta >= 0 && delta < 99) D(delta + 1);
                    }}
                  />
                </label>
              )}
              <div className="row">
                Durasi (hari)
                <Counter n={days} set={D} label="durasi" />
              </div>
            </>
          )}
          <div className="row">
            Jumlah {p.rent ? "unit" : "produk"}
            <Counter n={qty} set={Q} label="jumlah" />
          </div>
          {p.available != null && (
            <p className="note">
              Tersisa {p.available} unit
              {p.rent ? " hari ini. Tanyakan jadwal lain ke admin." : "."}
            </p>
          )}
          {p.rent && (
            <details>
              <summary>Ketentuan sewa</summary>
              <p>{rentalTerms}</p>
            </details>
          )}
          {p.status === "Pre-Order" && (
            <details>
              <summary>Ketentuan pre-order</summary>
              <p>{po}</p>
            </details>
          )}
          <div className="row border-t border-pink-100 pt-4">
            Estimasi total <h4>{rp(subtotal(row))}</h4>
          </div>
          <p className="note">
            {ok
              ? p.rent
                ? "Jadwal dan ketersediaan unit dikonfirmasi admin."
                : "Belum termasuk ongkir. Harga akhir dikonfirmasi admin."
              : p.rent
                ? "Pilih tanggal mulai hari ini atau setelahnya."
                : "Jumlah melebihi stok yang tersedia."}
          </p>
          <div className="flex gap-2">
            <button
              className="btn pale"
              disabled={!ok}
              onClick={() => add(row)}
              aria-label="Tambah ke keranjang"
            >
              <ShoppingCart />
              <Plus size={15} />
            </button>
            <WA
              disabled={!ok}
              href={ok ? order(wa, [row]) : undefined}
              resting={resting}
              onRestClick={onRestClick}
            >
              {p.rent ? "Sewa" : "Pesan"} via WhatsApp
            </WA>
          </div>
        </>
      )}
    </div>
  );
}
function Hero({ start, open, slides }) {
  const target = start === 0 ? 2 : start - 1;
  const [pos, I] = useState(
    Math.max(
      0,
      slides.findIndex((x) => x.service === target),
    ),
  );
  if (!slides.length) return null;
  const s = slides[pos],
    i = (s.service + 1) % 3;
  return (
    <section className={"hero slide" + i} aria-label="Pilihan layanan">
      <div className="clouds" />
      <div className="art">
        <img className="decor" alt="" src="/doodles.svg" />
        <img
          className={s.image ? "customArt" : "bunny"}
          src={s.image ? photo(s.image) : "/bunny.svg"}
          alt=""
        />
      </div>
      <div className="copy" key={s.id}>
        <div className="eyebrow">
          <span>♥</span> Your Shopping & Concert Bestie
        </div>
        <h1 className={s.name.length > 18 ? "longTitle" : ""}>
          {s.name}
          <br />
          <em>{s.subtitle}</em>
        </h1>
        <p>{s.description}</p>
        <div className="actions">
          <a
            className="btn dark"
            href={
              s.link ||
              (i
                ? i === start
                  ? "#katalog"
                  : i === 1
                    ? "/jastip#katalog"
                    : "/rental#katalog"
                : "/jastip")
            }
          >
            {i === 2 ? <BatteryCharging /> : <ShoppingBag />}
            {s.link
              ? "Lihat promo"
              : i === 2
                ? "Pilih Powerbank"
                : i
                  ? "Lihat Produk"
                  : "Titip Belanja"}
          </a>
          {i ? (
            <button
              className="btn light"
              onClick={() =>
                i === 2 ? open("Cara Order", 1) : open("Request Jastip")
              }
            >
              {i === 1 ? "Request Jastip" : "Cara Order"}
              <ArrowRight />
            </button>
          ) : (
            <a className="btn light" href="/rental">
              <Zap fill="#ffdc6c" />
              Sewa Powerbank
            </a>
          )}
        </div>
      </div>
      {slides.length > 1 && (
        <>
          <div className="dots">
            {slides.map((_, j) => (
              <button
                key={j}
                aria-label={"Banner " + (j + 1)}
                aria-current={pos === j}
                onClick={() => I(j)}
              />
            ))}
          </div>
          <div className="arrows">
            {[ChevronLeft, ChevronRight].map((Icon, j) => (
              <button
                className="round"
                key={j}
                onClick={() =>
                  I((pos + (j ? 1 : -1) + slides.length) % slides.length)
                }
                aria-label={j ? "Banner berikutnya" : "Banner sebelumnya"}
              >
                <Icon />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
export default function Shop({ mode, data, phone }) {
  const wa = contact(phone),
    cs = wa("Aku mau tanya tentang layanan TIXIE'S.");
  const all = data.product,
    items = all.filter((x) => !x.rent),
    rent = all.filter((x) => x.rent);
  const home = mode === "home",
    rental = mode === "rental",
    svc = Number(rental);
  const [modal, M] = useState(""),
    [info, F] = useState(false),
    [service, S] = useState(svc),
    [type, B] = useState(svc),
    [filter, L] = useState("Semua"),
    [sort, O] = useState("Terbaru"),
    [query, U] = useState(""),
    [search, K] = useState(""),
    [img, G] = useState(null),
    [product, P] = useState(null),
    [request, R] = useState("");
  const [saved, save, saveError] = useSaved("favorites"),
    [cart, setCart, cartError] = useSaved("cart");
  const update = (rows) =>
    setCart(
      rows.map((row) => ({
        ...row,
        p: {
          ...row.p,
          image: row.p.image.startsWith("data:") ? "logo.svg" : row.p.image,
        },
      })),
    );
  const open = (m, override) => {
    F(false);
    B(override ?? (home ? service : svc));
    M(m);
    K("");
  };
  const show = (p) => {
    P(p);
    open("Detail " + (p.rent ? "sewa" : "produk"));
  };
  const toggle = (p) =>
    save(
      saved.includes(p.id) ? saved.filter((x) => x !== p.id) : [p.id, ...saved],
    );
  function add(row) {
    const match = (r) =>
      ["date", "variant", "days"].every((k) => r[k] === row[k]) &&
      row.p.id === r.p.id;
    update(
      cart.some(match)
        ? cart.map((r) => (match(r) ? { ...r, qty: r.qty + row.qty } : r))
        : [...cart, row],
    );
    open("Keranjang");
  }
  const content = (section) =>
    data[section].filter((x) => home || x.service === svc);
  const channel = data.group.find(
    (x) =>
      x.service === type &&
      /^https:\/\/(www\.)?whatsapp\.com\/channel\//.test(x.link),
  );
  const steps = data.steps.filter((x) => x.service === type);
  const promos = data.campaign.filter((x) => x.service === type);
  const reviews = content("reviews"),
    gallery = content("gallery");
  const faq = [
    ...content("faq"),
    ...(!rental ? [{ name: "Apa ketentuan pre-order?", description: po }] : []),
    {
      name: "Apakah perlu membuat akun?",
      description:
        "Tidak. Pilih produk, cek rincian, lalu kirim pesan yang sudah disiapkan ke WhatsApp admin.",
    },
  ];
  const catalogue = (service ? rent : items)
    .filter(
      (p) =>
        (filter === "Semua" || filter === p.status) &&
        p.name.toLowerCase().includes(query.toLowerCase().trim()),
    )
    .sort((a, b) =>
      sort === "Termurah"
        ? a.price - b.price
        : sort === "Termahal"
          ? b.price - a.price
          : (sort === "Terbaru" ? 1 : -1) *
            (b.date || "").localeCompare(a.date || ""),
    );
  const results = all.filter((p) =>
    modal === "Favorit"
      ? saved.includes(p.id)
      : p.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const nav = [
    ["Beranda", "/", House],
    ["Jastip", "/jastip", ShoppingBag],
    ["Rental Powerbank", "/rental", BatteryCharging],
  ];
  const navLinks = nav.map(([name, url, Icon], i) => (
    <a
      key={name}
      className={i === (home ? 0 : svc + 1) ? "current" : ""}
      href={url}
    >
      <Icon />
      {name}
    </a>
  ));
  const shortcutsClick = (s) => {
    F(false);
    M("");
    if (shortcuts.slice(3).includes(s) && document.getElementById(s))
      document.getElementById(s)?.scrollIntoView();
    else open(s);
  };
  const tools = shortcuts.map((s, i) =>
    (i === 3 && !reviews.length) || (i === 4 && !gallery.length) ? null : (
      <button key={s} onClick={() => shortcutsClick(s)}>
        <Sticker id={i} />
        {s}
      </button>
    ),
  );
  const fave = (p) => (
    <button
      className={"round " + (saved.includes(p.id) ? "liked" : "")}
      onClick={() => toggle(p)}
      aria-label={"Favorit " + p.name}
      aria-pressed={saved.includes(p.id)}
    >
      <Heart />
    </button>
  );
  const tabs = (active, set) => (
    <div className="tabs">
      {services.map((name, i) => (
        <button
          key={name}
          className={active === i ? "active" : ""}
          onClick={() => set(i)}
        >
          {i ? <Zap /> : <ShoppingBag />}
          {name}
        </button>
      ))}
    </div>
  );
  const badges = cart.reduce((a, r) => a + r.qty, 0);
  const bag = (
    <button
      className="icon"
      aria-label="Keranjang"
      onClick={() => open("Keranjang")}
    >
      <ShoppingCart />
      {badges > 0 && <sup>{badges}</sup>}
    </button>
  );
  const favButton = (
    <button
      className="icon"
      aria-label="Favorit"
      onClick={() => open("Favorit")}
    >
      <Heart />
      {saved.length > 0 && <sup>{saved.length}</sup>}
    </button>
  );
  const stale = cart.some((r) => {
    const p = all.find((p) => p.id === (r.p.id || r.p.image));
    return (
      !p ||
      p.status === "Tidak Tersedia" ||
      (!p.rent &&
        p.status !== "Pre-Order" &&
        p.available != null &&
        cart.filter((x) => x.p.id === p.id).reduce((n, x) => n + x.qty, 0) >
          p.available) ||
      p.price !== r.p.price ||
      p.name !== r.p.name ||
      p.status !== r.p.status ||
      (r.variant ? !p.variants.includes(r.variant) : p.variants.length > 0) ||
      (p.rent && r.date < today())
    );
  });
  const [storeStatus, setStoreStatus] = useState("open");
  const isStoreResting = storeStatus === "rest";
  const [restModalOpen, setRestModalOpen] = useState(false);
  const [restModalVisible, setRestModalVisible] = useState(false);
  const [restModalReason, setRestModalReason] = useState("visit");

  useEffect(() => {
    const readStatus = () => {
      try {
        const s = localStorage.getItem("tixie_store_status");
        const isRest = s === "rest";
        setStoreStatus(isRest ? "rest" : "open");
        if (isRest && !sessionStorage.getItem("tixie_rest_dismissed")) {
          setRestModalReason("visit");
          setRestModalOpen(true);
          requestAnimationFrame(() => setRestModalVisible(true));
        } else if (!isRest) {
          setRestModalOpen(false);
          setRestModalVisible(false);
        }
      } catch {
        setStoreStatus("open");
      }
    };
    readStatus();
    window.addEventListener("storage", readStatus);
    return () => window.removeEventListener("storage", readStatus);
  }, []);

  function triggerRestOrderModal() {
    M("");
    setRestModalReason("order");
    setRestModalOpen(true);
    requestAnimationFrame(() => setRestModalVisible(true));
  }

  function dismissRestModal() {
    try {
      sessionStorage.setItem("tixie_rest_dismissed", "1");
    } catch {
      // ignore storage errors
    }
    setRestModalVisible(false);
    setTimeout(() => setRestModalOpen(false), 250);
  }

  return (
    <div onErrorCapture={fallback}>
      {restModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rest-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) dismissRestModal();
          }}
          className={
            "fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-sm flex items-center justify-center p-4 transition-opacity duration-300 ease-out " +
            (restModalVisible ? "opacity-100" : "opacity-0")
          }
        >
          <div
            className={
              "bg-white rounded-3xl border border-pink-100 shadow-2xl max-w-md w-full p-6 sm:p-8 text-center relative overflow-hidden transform transition-all duration-300 ease-out " +
              (restModalVisible
                ? "scale-100 opacity-100"
                : "scale-95 opacity-0")
            }
          >
            <button
              type="button"
              aria-label="Tutup pemberitahuan toko rehat"
              onClick={dismissRestModal}
              className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-zinc-500 hover:bg-pink-50 hover:text-zinc-900 transition-colors"
            >
              <X size={20} />
            </button>
            <div className="bg-pink-50 border border-pink-100 w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-5">
              <MoonStar size={28} className="text-pink-600 animate-pulse" />
            </div>
            <h2
              id="rest-modal-title"
              className="text-xl sm:text-2xl font-extrabold text-zinc-900"
            >
              {restModalReason === "order"
                ? "Maaf, Orderan Lagi Ditutup Sebentar 🌙"
                : "TIXIE'S Sedang Istirahat Sejenak 🌙"}
            </h2>
            <p className="mt-3 text-sm text-zinc-600 leading-relaxed">
              {restModalReason === "order"
                ? "Saat ini toko sedang istirahat sehingga pemesanan via WhatsApp belum bisa diproses. Kamu tetap bisa simpan favorit atau cek katalog dulu sampai toko buka kembali ya!"
                : "Halo Bestie! Tim kami lagi rehat sebentar biar makin fit buat nemenin konser kamu berikutnya. Kamu tetap bisa cek katalog & hitung estimasi harga, pesanannya akan diproses pas toko kembali buka ya!"}
            </p>
            <button
              type="button"
              onClick={dismissRestModal}
              className="mt-6 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl min-h-[44px] w-full font-medium active:scale-95 transition-all"
            >
              Oke, Tetap Lihat Katalog
            </button>
          </div>
        </div>
      )}
      {(saveError || cartError) && (
        <p role="alert">
          Browser tidak bisa menyimpan favorit atau keranjang. Perubahan hanya
          berlaku di halaman ini.
        </p>
      )}
      <header>
        <div className="wrap top">
          <Logo />
          <nav>
            {navLinks}
            <div className="relative">
              <button
                className="more"
                aria-expanded={info}
                onClick={() => F(!info)}
              >
                Info <ChevronDown size={15} />
              </button>
              {info && (
                <>
                  <button
                    aria-label="Tutup info"
                    className="fixed inset-0"
                    onClick={() => F(false)}
                  />
                  <div className="dropdown">{tools}</div>
                </>
              )}
            </div>
          </nav>
          <div className="utilities">
            {storeStatus === "rest" && (
              <button
                type="button"
                onClick={() => {
                  setRestModalOpen(true);
                  requestAnimationFrame(() => setRestModalVisible(true));
                }}
                className="inline-flex items-center gap-1 rounded-full bg-pink-50 border border-pink-200 text-pink-700 px-2.5 py-1 text-xs font-medium hover:bg-pink-100 transition-colors whitespace-nowrap"
              >
                🌙 Sedang Rehat
              </button>
            )}
            <button
              className="icon"
              aria-label="Cari"
              onClick={() => open("Cari produk")}
            >
              <Search />
            </button>
            {favButton}
            {bag}
            <span className="sep" />
            <a
              className="cs btn dark"
              target="_blank"
              rel="noreferrer"
              href={cs}
            >
              <Headset />
              CS
            </a>
            <a className="btn admin" href="/kelola">
              <ShieldUser />
              Admin
            </a>
          </div>
        </div>
      </header>
      <main className="wrap">
        <Hero slides={data.banner} start={home ? 0 : svc + 1} open={open} />
        <section className="shortcuts" aria-label="Pintasan">
          {tools}
        </section>
        <section className="blockSection" id="katalog">
          <div className="heading">
            <h2>
              {home
                ? "Pilihan Tixie"
                : rental
                  ? "Sewa Powerbank"
                  : "Katalog Jastip"}
              <i />
            </h2>
            {home ? (
              <a href={service ? "/rental#katalog" : "/jastip#katalog"}>
                Lihat semua <ArrowRight />
              </a>
            ) : (
              <button
                onClick={() => open(rental ? "Cara Order" : "Request Jastip")}
              >
                {rental ? "Cara sewa" : "Request Jastip"} <ArrowUpRight />
              </button>
            )}
          </div>
          {home ? (
            tabs(service, S)
          ) : (
            <div className="filters">
              <div className="flex flex-wrap gap-2">
                {[
                  "Semua",
                  "Tersedia",
                  ...(!rental ? ["Pre-Order"] : []),
                  "Tidak Tersedia",
                ].map((t) => (
                  <button
                    key={t}
                    className={"chip " + (t === filter ? "active" : "")}
                    onClick={() => L(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="searchbar">
                <label>
                  <Search />
                  <input
                    type="search"
                    placeholder="Cari produk..."
                    aria-label="Cari di katalog"
                    value={query}
                    onChange={(e) => U(e.target.value)}
                  />
                </label>
                <label>
                  <SlidersHorizontal />
                  <select
                    aria-label="Urutkan"
                    value={sort}
                    onChange={(e) => O(e.target.value)}
                  >
                    {["Terbaru", "Terlama", "Termurah", "Termahal"].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          )}
          <div className="products">
            {catalogue.slice(0, home ? 4 : undefined).map((p) => (
              <article className="product" key={p.id}>
                <button onClick={() => show(p)}>
                  <div className="productImage" style={{ background: p.color }}>
                    <Tag p={p} />
                    <img src={photo(p.image)} alt="" />
                  </div>
                  <h4>{p.name}</h4>
                  <div className="price">
                    {rp(p.price)}
                    {p.rent && <small> / hari</small>}
                    <span>
                      <ArrowUpRight />
                    </span>
                  </div>
                </button>
                {fave(p)}
              </article>
            ))}
          </div>
          {!(service ? rent : items).length ? (
            <div className="empty noStock">
              <div>
                <h4>
                  {service
                    ? "Butuh powerbank untuk acara?"
                    : "Ada barang yang ingin dititip?"}
                </h4>
                <p>
                  {service
                    ? "Tanyakan ketersediaan unit dan tarif sesuai tanggal acaramu."
                    : "Kirim nama atau tautan barang agar admin bisa mengecek harga dan stok."}
                </p>
              </div>
              {service ? (
                <WA
                  href={wa(
                    "Boleh cek tarif dan ketersediaan powerbank untuk tanggal …?",
                  )}
                >
                  Tanya sewa
                </WA>
              ) : (
                <button
                  className="btn dark"
                  onClick={() => open("Request Jastip")}
                >
                  Request Jastip <ArrowRight />
                </button>
              )}
            </div>
          ) : (
            !catalogue.length && (
              <div className="empty">
                Produk belum ditemukan.{" "}
                <button
                  onClick={() => {
                    L("Semua");
                    U("");
                  }}
                >
                  Reset filter
                </button>
              </div>
            )
          )}
          <p className="note mt-4">
            {service ? (
              <button onClick={() => open("Ketentuan sewa")}>
                Ketentuan sewa
              </button>
            ) : (
              <button onClick={() => open("Ketentuan pre-order")}>
                Ketentuan pre-order
              </button>
            )}
          </p>
        </section>
        {!!reviews.length && (
          <section className="blockSection" id="Testimoni">
            <div className="heading">
              <h2>
                Cerita Bestie
                <i />
              </h2>
              {reviews.some((x) => x.demo) && <small>Contoh testimoni</small>}
            </div>
            <div className="reviews">
              {reviews.map((r) => (
                <article key={r.id}>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} fill="#ffd870" size={16} />
                    ))}
                  </div>
                  <p>“{r.description}”</p>
                  <b>
                    {r.name} • {services[r.service]}
                  </b>
                </article>
              ))}
            </div>
          </section>
        )}
        {!!gallery.length && (
          <section className="blockSection" id="Galeri">
            <div className="heading">
              <h2>
                Galeri Tixie
                <i />
              </h2>
            </div>
            <div className="gallery">
              {gallery.map((g) => (
                <button
                  key={g.id}
                  onClick={() => {
                    G(g);
                    open("Galeri");
                  }}
                >
                  <img loading="lazy" src={photo(g.image)} alt="" />
                  {g.name}
                </button>
              ))}
            </div>
          </section>
        )}
        <section className="blockSection faq" id="FAQ">
          <h2>
            Sering ditanyakan
            <i />
          </h2>
          <div>
            {faq.map((q) => (
              <details key={q.id || q.name}>
                <summary>{q.name}</summary>
                <p>{q.description}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <Logo />
          <span>© TIXIE'S • Jastip & Rental Powerbank</span>
          <a href={cs} target="_blank" rel="noreferrer">
            <Headset />
            {phone === "6281310783182" ? "0813-1078-3182" : "+" + phone}
          </a>
          <button
            aria-label="Kembali ke atas"
            className="round"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <ArrowUp />
          </button>
        </div>
      </footer>
      <div className="bottom">
        {navLinks}
        <button onClick={() => open("Favorit")}>
          <Heart />
          Favorit
        </button>
        <button aria-label="Keranjang" onClick={() => open("Keranjang")}>
          <ShoppingCart />
          Keranjang{badges > 0 && <sup>{badges}</sup>}
        </button>
      </div>
      {modal && (
        <Dialog key={modal} title={modal} close={() => M("")}>
          {modal.startsWith("Detail") && (
            <Product
              wa={wa}
              p={product}
              add={add}
              resting={isStoreResting}
              onRestClick={triggerRestOrderModal}
            />
          )}
          {modal === "Keranjang" &&
            (cart.length ? (
              <div className="flow">
                {cart.map(({ p, qty, variant, days, date }, idx) => (
                  <div key={idx} className="row">
                    <img
                      className="thumb mini"
                      src={photo(p.image)}
                      alt=""
                      style={{ background: p.color }}
                    />
                    <div className="grow">
                      <b>{p.name}</b>
                      <p className="note">
                        {variant} × {qty}
                        {p.rent && " • " + date + " • " + days + " hari"}
                      </p>
                      <b>{rp(p.price * qty * days)}</b>
                    </div>
                    <button
                      className="round"
                      aria-label={"Hapus " + p.name}
                      onClick={() => update(cart.filter((_, i) => i !== idx))}
                    >
                      <Trash2 />
                    </button>
                  </div>
                ))}
                <div className="row">
                  Estimasi total<h4>{rp(sum(cart))}</h4>
                </div>
                <p className="note">
                  {stale
                    ? "Produk berubah, tidak tersedia, atau tanggal sewa sudah lewat. Hapus dan pilih ulang item tersebut."
                    : "Konfirmasi harga akhir ke admin melalui WhatsApp."}
                </p>
                <WA
                  disabled={stale}
                  href={order(wa, cart)}
                  resting={isStoreResting}
                  onRestClick={triggerRestOrderModal}
                >
                  Pesan via WhatsApp
                </WA>
                <button onClick={() => M("")}>Lanjut belanja</button>
              </div>
            ) : (
              <div className="empty">
                Keranjangmu masih kosong.{" "}
                <button onClick={() => shortcutsClickCatalog()}>
                  Lihat katalog
                </button>
              </div>
            ))}
          {["Favorit", "Cari produk"].includes(modal) && (
            <div className="flow">
              {modal === "Cari produk" && (
                <input
                  autoFocus
                  type="search"
                  aria-label="Kata kunci"
                  placeholder="Cari jastip atau powerbank..."
                  value={search}
                  onChange={(e) => K(e.target.value)}
                />
              )}
              {results.map((p) => (
                <div key={p.id} className="row">
                  <button
                    className="flex grow gap-3 items-center text-left"
                    onClick={() => show(p)}
                  >
                    <img
                      className="thumb mini"
                      src={photo(p.image)}
                      alt=""
                      style={{ background: p.color }}
                    />
                    <div>
                      {p.name}
                      <p className="note">
                        {rp(p.price)}
                        {p.rent ? " / hari" : ""} • {p.status}
                      </p>
                    </div>
                  </button>
                  {fave(p)}
                </div>
              ))}
              {!results.length &&
                (modal === "Favorit" ? (
                  <p>
                    Tekan ikon hati di produk untuk menyimpannya di perangkat
                    ini.
                  </p>
                ) : (
                  <>
                    <p>Belum ada produk yang cocok.</p>
                    <button
                      className="btn dark"
                      onClick={() => {
                        R(search);
                        open("Request Jastip");
                      }}
                    >
                      Request Jastip
                    </button>
                  </>
                ))}
            </div>
          )}
          {modal === "Request Jastip" && (
            <div className="flow">
              <label>
                Barang apa yang ingin dititip?
                <textarea
                  value={request}
                  onChange={(e) => R(e.target.value)}
                  placeholder="Nama barang, varian, jumlah, atau link produk"
                  rows={4}
                />
              </label>
              <WA
                href={wa(
                  "Aku mau request jastip untuk " +
                    request +
                    ". Boleh info estimasi harga dan waktunya?",
                )}
                disabled={!request.trim()}
              >
                Tanya admin
              </WA>
            </div>
          )}
          {modal === "Galeri" && (
            <div className="flow">
              <img
                className="rounded-2xl w-full max-h-[55dvh] object-contain"
                src={photo(img.image)}
                alt={img.name}
              />
              <div className="row">
                <button
                  aria-label="Sebelumnya"
                  className="round"
                  onClick={() =>
                    G(
                      gallery[
                        (gallery.indexOf(img) + gallery.length - 1) %
                          gallery.length
                      ],
                    )
                  }
                >
                  <ChevronLeft />
                </button>
                {img.name}
                <button
                  aria-label="Selanjutnya"
                  className="round"
                  onClick={() =>
                    G(gallery[(gallery.indexOf(img) + 1) % gallery.length])
                  }
                >
                  <ChevronRight />
                </button>
              </div>
            </div>
          )}
          {["Cara Order", "Saluran WA", "Campaign"].includes(modal) && (
            <div className="flow">
              {(home || type !== svc) && tabs(type, B)}
              {modal === "Cara Order" && (
                <>
                  {steps.length
                    ? steps.map((x, i) => (
                        <div key={x.id}>
                          <h4>
                            {i + 1}. {x.name}
                          </h4>
                          <p>{x.description}</p>
                        </div>
                      ))
                    : [0, 2, 4].map((n, i) => (
                        <div key={n}>
                          <h4>
                            {i + 1}. {texts[type][n]}
                          </h4>
                          <p>{texts[type][n + 1]}</p>
                        </div>
                      ))}
                  <a
                    className="btn dark"
                    href={type ? "/rental#katalog" : "/jastip#katalog"}
                    onClick={() => M("")}
                  >
                    Pilih produk <ArrowRight />
                  </a>
                </>
              )}
              {modal === "Saluran WA" && channel && (
                <WA href={channel.link}>Ikuti saluran {services[type]}</WA>
              )}
              {modal === "Saluran WA" && !channel && (
                <>
                  <p>
                    Ikuti kabar {services[type]} dari TIXIE'S. Tautan saluran
                    belum tersedia. Kamu bisa meminta tautannya lewat admin.
                  </p>
                  <WA
                    href={wa(
                      "Boleh minta link saluran WhatsApp " +
                        services[type] +
                        "?",
                    )}
                  >
                    Minta link saluran
                  </WA>
                </>
              )}
              {modal === "Campaign" && (
                <>
                  {promos.length ? (
                    promos.map((row) => (
                      <div key={row.id} className="grid gap-2">
                        {row.image && (
                          <img
                            src={photo(row.image)}
                            className="rounded-2xl w-full object-cover h-40"
                            alt=""
                          />
                        )}
                        <h4>{row.name}</h4>
                        <p>{row.description}</p>
                        {row.link && (
                          <a
                            className="btn dark"
                            href={row.link}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Buka campaign <ArrowUpRight />
                          </a>
                        )}
                      </div>
                    ))
                  ) : (
                    <p>Belum ada campaign aktif.</p>
                  )}
                  {type ? (
                    <a
                      href="/rental#katalog"
                      onClick={() => M("")}
                      className="btn dark"
                    >
                      Lihat powerbank
                    </a>
                  ) : (
                    <button
                      className="btn dark"
                      onClick={() => open("Request Jastip")}
                    >
                      Request Jastip
                    </button>
                  )}
                </>
              )}
            </div>
          )}
          {modal === "Ketentuan sewa" && <p>{rentalTerms}</p>}
          {modal === "Ketentuan pre-order" && <p>{po}</p>}
        </Dialog>
      )}
    </div>
  );
  function shortcutsClickCatalog() {
    M("");
    document.getElementById("katalog")?.scrollIntoView();
  }
}
