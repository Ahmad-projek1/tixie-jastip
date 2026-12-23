"use client";
import { useEffect, useState } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  ArrowUpRight,
  LogOut,
  LockKeyhole,
  LayoutDashboard,
  ShoppingBag,
  BatteryCharging,
  Megaphone,
  MessageSquareHeart,
  MessageSquare,
  Search,
  CheckCircle2,
  PauseCircle,
  Moon,
  Sparkles,
  RotateCcw,
  Bell,
  Star,
  Menu,
  X,
} from "lucide-react";

const PREVIEW_STORAGE_KEY = "tixie-admin-preview-v1";
const STORE_STATUS_KEY = "tixie-store-open";

const formatIDR = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const photo = (s) => (s && s.includes(":") ? s : "/" + s);

const statusBadgeStyle = (status) => {
  if (status === "Tersedia")
    return "bg-emerald-50 text-emerald-800 border border-emerald-200";
  if (status === "Pre-Order") return "bg-pink-500 text-white";
  return "bg-zinc-100 text-zinc-600 border border-zinc-200";
};

function AdminThumb({ src, alt }) {
  const [broken, setBroken] = useState(false);
  if (broken || !src) {
    return (
      <div className="size-12 shrink-0 rounded-xl bg-pink-50 border border-pink-100 flex items-center justify-center text-pink-400">
        <ShoppingBag size={18} strokeWidth={1.5} />
      </div>
    );
  }
  return (
    <img
      src={photo(src)}
      alt={alt || ""}
      onError={() => setBroken(true)}
      className="size-12 shrink-0 rounded-xl bg-pink-50/50 border border-pink-100 object-contain"
    />
  );
}

const NAV_ITEMS = [
  { id: "overview", label: "Overview / Ringkasan", icon: LayoutDashboard },
  { id: "jastip", label: "Katalog Jastip", icon: ShoppingBag },
  { id: "rental", label: "Powerbank Rental", icon: BatteryCharging },
  { id: "promo", label: "Promo & Banner", icon: Megaphone },
  { id: "community", label: "Testimoni & FAQ", icon: MessageSquareHeart },
];

const SUB_SECTIONS = {
  promo: [
    { id: "ads", label: "Iklan Beranda" },
    { id: "campaign", label: "Campaign" },
    { id: "gallery", label: "Galeri" },
    { id: "group", label: "Saluran WA" },
  ],
  community: [
    { id: "reviews", label: "Testimoni" },
    { id: "faq", label: "FAQ" },
    { id: "steps", label: "Cara Order" },
  ],
};

const WEEKLY_TREND = [
  { day: "Sen", jastip: 62, rental: 38 },
  { day: "Sel", jastip: 75, rental: 45 },
  { day: "Rab", jastip: 58, rental: 52 },
  { day: "Kam", jastip: 84, rental: 64 },
  { day: "Jum", jastip: 92, rental: 78 },
  { day: "Sab", jastip: 100, rental: 90 },
  { day: "Min", jastip: 88, rental: 72 },
];

export default function Admin() {
  const [data, D] = useState(null);
  const [mainTab, setMainTab] = useState("overview");
  const [subKind, setSubKind] = useState("ads");
  const [promoScope, setPromoScope] = useState("jastip");
  const [edit, E] = useState(null);
  const [error, H] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, B] = useState(false);
  const [query, Q] = useState("");
  const [storeOpen, setStoreOpen] = useState(true);
  const [todayWib, setTodayWib] = useState("");
  const [greeting, setGreeting] = useState("Selamat Datang");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const savedStatus = localStorage.getItem(STORE_STATUS_KEY);
    if (savedStatus !== null) setStoreOpen(savedStatus === "open");
    const now = new Date();
    setTodayWib(
      new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
      }).format(now),
    );
    const hour = Number(
      new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        hour12: false,
        timeZone: "Asia/Jakarta",
      }).format(now),
    );
    if (hour < 11) setGreeting("Selamat Pagi");
    else if (hour < 15) setGreeting("Selamat Siang");
    else if (hour < 18) setGreeting("Selamat Sore");
    else setGreeting("Selamat Malam");
  }, []);

  function toggleStoreStatus() {
    const next = !storeOpen;
    setStoreOpen(next);
    localStorage.setItem(STORE_STATUS_KEY, next ? "open" : "rest");
  }

  const rent =
    mainTab === "rental" ||
    ((mainTab === "promo" || mainTab === "community") &&
      promoScope === "rental");
  const kind =
    mainTab === "jastip" || mainTab === "rental" || mainTab === "overview"
      ? "products"
      : subKind;

  const names = {
    products: mainTab === "rental" ? "Powerbank" : "Produk Jastip",
    ads: "Iklan Beranda",
    gallery: "Galeri",
    reviews: "Testimoni",
    steps: "Cara Order",
    campaign: "Campaign",
    faq: "FAQ",
    group: "Saluran WhatsApp",
  };

  const ad = kind !== "products";
  const label = names[kind];
  const apiKey = (k, isRent = rent) =>
    k === "products"
      ? isRent
        ? "rentals"
        : "products"
      : isRent
        ? "rentalads"
        : "ads";

  const list = (k, isRent = rent) =>
    (data?.[apiKey(k, isRent)] || []).filter(
      (x) => k === "products" || (x.section || "ads") === k,
    );

  async function load(ignorePreviewCache = false) {
    try {
      const r = await fetch("/kelola/api", { cache: "no-store" });
      const fetched = await r.json();
      if (fetched.localPreview && !ignorePreviewCache) {
        const cached = localStorage.getItem(PREVIEW_STORAGE_KEY);
        if (cached) {
          try {
            D({ ...JSON.parse(cached), localPreview: true });
            return;
          } catch {
            localStorage.removeItem(PREVIEW_STORAGE_KEY);
          }
        }
      }
      D(fetched);
    } catch {
      H("Data tidak dapat dimuat. Coba muat ulang.");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function send(action, extra = {}) {
    B(true);
    H("");
    setNotice("");
    try {
      if (data?.localPreview && (action === "save" || action === "delete")) {
        const targetKey = extra.kind || apiKey(kind);
        const currentList = [...(data[targetKey] || [])];
        const rec = extra.record;
        let nextList = currentList;
        if (action === "delete") {
          nextList = currentList.filter((item) => item.id !== rec.id);
        } else if (action === "save") {
          const itemWithId = {
            ...rec,
            id: rec.id || `local-${Date.now()}`,
            date: rec.date || new Date().toISOString(),
          };
          const idx = currentList.findIndex((item) => item.id === itemWithId.id);
          if (idx >= 0) {
            currentList[idx] = itemWithId;
            nextList = currentList;
          } else {
            nextList = [itemWithId, ...currentList];
          }
        }
        const nextData = { ...data, [targetKey]: nextList };
        D(nextData);
        localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(nextData));
        E(null);
        setNotice(
          action === "delete"
            ? "Data berhasil dihapus (Mode Local Preview)."
            : "Perubahan berhasil disimpan (Mode Local Preview).",
        );
        return;
      }

      const r = await fetch("/kelola/api", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-tixie": "1" },
        body: JSON.stringify({ action, kind: apiKey(kind), ...extra }),
      });
      if (!r.ok) {
        H((await r.json()).error || "Periksa kembali data.");
        return;
      }
      E(null);
      Q("");
      setNotice("Perubahan berhasil disimpan.");
      await load();
    } catch {
      H("Koneksi gagal. Coba lagi.");
    } finally {
      B(false);
    }
  }

  async function toggleStock(item, targetKey = apiKey("products")) {
    const nextStatus =
      item.status === "Tersedia" ? "Tidak Tersedia" : "Tersedia";
    await send("save", {
      kind: targetKey,
      record: {
        ...item,
        status: nextStatus,
        demo: false,
      },
    });
  }

  async function resetLocalPreview() {
    localStorage.removeItem(PREVIEW_STORAGE_KEY);
    setNotice("Data Local Preview dikembalikan ke default sample.json.");
    await load(true);
  }

  async function upload(file) {
    if (!file) return;
    B(true);
    H("");
    try {
      const img = await createImageBitmap(file),
        c = document.createElement("canvas"),
        ratio = Math.min(1, 1280 / Math.max(img.width, img.height));
      c.width = img.width * ratio;
      c.height = img.height * ratio;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      E({ ...edit, image: c.toDataURL("image/webp", 0.82) });
    } catch {
      H("Pilih file gambar yang valid.");
    } finally {
      B(false);
    }
  }

  const field = (key, title, props = {}) => (
    <label className="flex flex-col gap-1.5 text-xs font-medium text-zinc-700">
      <span>{title}</span>
      <input
        required
        value={edit[key] ?? ""}
        onChange={(e) => E({ ...edit, [key]: e.target.value })}
        className="min-h-[44px] rounded-xl border border-pink-200 bg-white px-3.5 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-pink-400"
        {...props}
      />
    </label>
  );

  const alertBox = error && (
    <p
      role="alert"
      className="rounded-xl bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 text-sm"
    >
      {error}
    </p>
  );

  if (!data) {
    return (
      <div className="min-h-screen bg-pink-50/30 flex items-center justify-center p-6 text-sm text-zinc-600">
        {alertBox || "Memuat dashboard admin…"}
      </div>
    );
  }

  if (!data.products) {
    return (
      <main className="min-h-screen bg-pink-50/30 grid place-items-center p-5">
        <form
          className="bg-white border border-pink-100 rounded-3xl p-6 sm:p-8 shadow-sm w-full max-w-sm space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.target),
              password = f.get("password");
            if (data.setup && password !== f.get("confirm"))
              return H("Kata sandi belum sama.");
            send(data.setup ? "setup" : "login", { password });
          }}
        >
          <div className="flex justify-between items-center">
            <a href="/" className="brand">
              TIXIE<span>&apos;S</span>
            </a>
            <LockKeyhole className="text-zinc-700" size={20} />
          </div>
          <h2 className="text-xl font-bold text-zinc-900">
            {data.setup ? "Buat kata sandi admin" : "Masuk sebagai admin"}
          </h2>
          {data.setup && (
            <p className="text-sm text-zinc-600">
              Siapkan akses pertama untuk toko ini. Gunakan minimal 12 karakter.
            </p>
          )}
          <label className="flex flex-col gap-1.5 text-xs font-medium text-zinc-700">
            <span>Kata sandi</span>
            <input
              name="password"
              type="password"
              minLength={12}
              maxLength={128}
              required
              autoComplete={data.setup ? "new-password" : "current-password"}
              className="min-h-[44px] rounded-xl border border-pink-200 px-3.5 text-sm text-zinc-900"
            />
          </label>
          {data.setup && (
            <label className="flex flex-col gap-1.5 text-xs font-medium text-zinc-700">
              <span>Ulangi kata sandi</span>
              <input
                type="password"
                name="confirm"
                required
                autoComplete="new-password"
                className="min-h-[44px] rounded-xl border border-pink-200 px-3.5 text-sm text-zinc-900"
              />
            </label>
          )}
          {alertBox}
          <button
            disabled={busy}
            className="w-full min-h-[44px] rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium transition-all"
          >
            {data.setup ? "Simpan dan masuk" : "Masuk"}
          </button>
        </form>
      </main>
    );
  }

  // Stat Computations
  const totalJastip = data.products?.length || 0;
  const readyJastip = (data.products || []).filter(
    (p) => p.status === "Tersedia",
  ).length;
  const poJastip = (data.products || []).filter(
    (p) => p.status === "Pre-Order",
  ).length;

  const totalRentals = data.rentals?.length || 0;
  const readyRentals = (data.rentals || []).filter(
    (p) => p.status === "Tersedia",
  ).length;
  const rentedOut = totalRentals - readyRentals;

  const totalReviews = [...(data.ads || []), ...(data.rentalads || [])].filter(
    (x) => x.section === "reviews",
  ).length;

  const rows = list(kind)
    .filter((x) => (x.name || "").toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  const switchTab = (tabId) => {
    setMainTab(tabId);
    if (tabId === "promo") setSubKind("ads");
    if (tabId === "community") setSubKind("reviews");
    E(null);
    Q("");
    H("");
    setNotice("");
    setMobileNavOpen(false);
  };

  const openNewProduct = (isRental) => {
    setMainTab(isRental ? "rental" : "jastip");
    E({
      name: "",
      date: new Date().toISOString(),
      image: "",
      price: "",
      color: "#ffe1ed",
      variants: "",
      status: "Tersedia",
    });
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full gap-6">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="size-10 rounded-xl bg-pink-500 text-white flex items-center justify-center shadow-xs">
              <ShoppingBag size={20} strokeWidth={2} />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-tight text-zinc-900">
                TIXIE&apos;S ADMIN
              </p>
              <p className="text-[11px] font-medium text-zinc-500">
                Jastip &amp; Rental
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-zinc-500 hover:bg-pink-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Main Navigation */}
        <nav className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = mainTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                className={
                  "w-full min-h-[44px] flex items-center gap-3 px-3.5 rounded-xl text-sm font-medium transition-all duration-200 " +
                  (active
                    ? "bg-zinc-900 text-white shadow-xs"
                    : "text-zinc-600 hover:bg-pink-50 hover:text-zinc-900")
                }
              >
                <Icon size={18} strokeWidth={1.75} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Sidebar: Store Operational Toggle & Profile */}
      <div className="space-y-3 pt-4 border-t border-pink-100">
        <button
          type="button"
          onClick={toggleStoreStatus}
          aria-pressed={storeOpen}
          className={
            "w-full min-h-[44px] flex items-center justify-between rounded-xl px-3.5 text-xs font-medium border transition-all duration-200 " +
            (storeOpen
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-amber-50 text-amber-800 border-amber-200")
          }
        >
          <span className="flex items-center gap-2">
            {storeOpen ? (
              <span className="size-2.5 rounded-full bg-emerald-500 animate-pulse" />
            ) : (
              <Moon size={14} className="text-amber-700" />
            )}
            {storeOpen ? "Toko Buka" : "Sedang Istirahat 🌙"}
          </span>
          <span className="text-[11px] underline">Ubah</span>
        </button>

        <div className="rounded-2xl bg-pink-50/60 border border-pink-100 p-3.5 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-bold shrink-0">
              KT
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-zinc-900 truncate">
                Admin Ka Tika
              </p>
              <p className="text-[11px] text-zinc-500">Owner</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <a
              href={mainTab === "rental" ? "/rental" : "/"}
              target="_blank"
              className="min-h-[38px] inline-flex items-center justify-center gap-1 rounded-lg bg-white border border-pink-100 text-[11px] font-medium text-zinc-700 hover:bg-pink-50 transition-colors"
            >
              Lihat Toko <ArrowUpRight size={13} />
            </a>
            {data.localPreview ? (
              <button
                type="button"
                onClick={resetLocalPreview}
                className="min-h-[38px] inline-flex items-center justify-center gap-1 rounded-lg bg-white border border-zinc-200 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
              >
                <RotateCcw size={12} /> Reset Demo
              </button>
            ) : (
              <button
                type="button"
                onClick={() => send("logout")}
                className="min-h-[38px] inline-flex items-center justify-center gap-1 rounded-lg bg-white border border-zinc-200 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
              >
                <LogOut size={12} /> Keluar
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-pink-50/30 flex text-zinc-900 overflow-x-hidden">
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden lg:flex w-64 lg:w-72 bg-white border-r border-pink-100 flex-col justify-between p-5 shrink-0 sticky top-0 h-screen overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-zinc-950/40 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full p-5 overflow-y-auto shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Canvas */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Header */}
        <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-pink-100 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              aria-label="Buka menu navigasi"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-pink-100 text-zinc-700 hover:bg-pink-50 shrink-0"
            >
              <Menu size={20} />
            </button>
            <label className="flex items-center gap-2.5 rounded-full border border-pink-100 bg-pink-50/40 px-4 min-h-[44px] w-full max-w-md">
              <Search size={16} className="text-zinc-400 shrink-0" />
              <input
                type="search"
                className="w-full bg-transparent outline-none text-sm text-zinc-900 placeholder:text-zinc-400"
                placeholder="Cari produk, transaksi, varian…"
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
            </label>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {data.localPreview && (
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-pink-50 border border-pink-200 px-3 py-1 text-xs font-medium text-pink-700">
                <Sparkles size={12} />
                Local Preview Mode
              </span>
            )}
            {todayWib && (
              <span className="hidden md:inline text-xs text-zinc-500 font-medium">
                {todayWib}
              </span>
            )}
            <button
              type="button"
              aria-label="Notifikasi"
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-pink-100 bg-white text-zinc-600 hover:bg-pink-50 transition-colors"
            >
              <Bell size={18} />
              <span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-pink-500" />
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {!storeOpen && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-900 flex items-center gap-2">
              <Moon size={16} className="shrink-0 text-amber-700" />
              <span>
                Status toko sedang istirahat: pelanggan diberi keterangan bahwa
                toko rehat sementara.
              </span>
            </div>
          )}

          {edit ? (
            <form
              className="bg-white border border-pink-100 rounded-3xl p-6 shadow-sm max-w-xl mx-auto space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                send("save", {
                  record: ad
                    ? {
                        ...edit,
                        section: kind,
                        demo:
                          ["gallery", "reviews"].includes(kind) && !!edit.demo,
                        order: Number(edit.order || 0),
                      }
                    : {
                        ...edit,
                        demo: false,
                        price: Number(edit.price),
                        variants: String(edit.variants || "")
                          .split(",")
                          .map((x) => x.trim())
                          .filter(Boolean),
                      },
                });
              }}
            >
              <h2 className="text-lg font-bold text-zinc-900">
                {rent ? "Rental · " : "Jastip · "}
                {edit.id ? "Edit" : "Tambah"} {label}
              </h2>
              {["gallery", "reviews"].includes(kind) && (
                <label className="flex items-center gap-2 text-sm text-zinc-700 min-h-[44px]">
                  <input
                    className="size-4 accent-pink-500"
                    type="checkbox"
                    checked={!!edit.demo}
                    onChange={(e) => E({ ...edit, demo: e.target.checked })}
                  />
                  <span>Tandai sebagai contoh</span>
                </label>
              )}
              {field(
                "name",
                {
                  faq: "Pertanyaan",
                  reviews: "Nama pelanggan",
                  gallery: "Judul foto",
                  steps: "Nama langkah",
                  group: "Nama saluran",
                }[kind] || (ad ? "Judul" : "Nama produk"),
                { maxLength: 90 },
              )}
              {ad ? (
                <>
                  {kind !== "group" && (
                    <label className="flex flex-col gap-1.5 text-xs font-medium text-zinc-700">
                      <span>
                        {kind === "faq"
                          ? "Jawaban"
                          : kind === "reviews"
                            ? "Isi testimoni"
                            : "Deskripsi"}
                      </span>
                      <textarea
                        maxLength={600}
                        rows={3}
                        required={kind !== "gallery"}
                        value={edit.description || ""}
                        onChange={(e) =>
                          E({ ...edit, description: e.target.value })
                        }
                        className="rounded-xl border border-pink-200 bg-white p-3 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-pink-400"
                      />
                    </label>
                  )}
                  {["ads", "campaign", "group"].includes(kind) &&
                    field(
                      "link",
                      kind === "group"
                        ? "Tautan saluran WhatsApp"
                        : "Tautan HTTPS (opsional)",
                      { type: "url", required: kind === "group" },
                    )}
                  {kind === "steps" &&
                    field("order", "Nomor langkah", { type: "number", min: 1 })}
                </>
              ) : (
                <>
                  {field("price", rent ? "Tarif per hari (Rp)" : "Harga (Rp)", {
                    type: "number",
                    min: 1,
                  })}
                  <label className="flex flex-col gap-1.5 text-xs font-medium text-zinc-700">
                    <span>Status</span>
                    <select
                      value={edit.status}
                      onChange={(e) => E({ ...edit, status: e.target.value })}
                      className="min-h-[44px] rounded-xl border border-pink-200 bg-white px-3 text-sm text-zinc-900"
                    >
                      {["Tersedia", "Tidak Tersedia", "Pre-Order"]
                        .filter((x) => !rent || x !== "Pre-Order")
                        .map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                    </select>
                  </label>
                  {field("variants", "Varian opsional, pisahkan dengan koma", {
                    required: false,
                    placeholder: rent
                      ? "10.000 mAh, Fast Charge 22.5W"
                      : "Pink, Hitam, Putih",
                  })}
                </>
              )}
              {!["group", "steps", "faq"].includes(kind) && (
                <>
                  <label className="flex flex-col gap-1.5 text-xs font-medium text-zinc-700">
                    <span>Unggah gambar</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => upload(e.target.files[0])}
                      className="text-xs text-zinc-600"
                    />
                  </label>
                  {field("image", "Atau gunakan URL gambar HTTPS", {
                    required:
                      !edit.image && !["reviews", "campaign"].includes(kind),
                    value: (edit.image || "").startsWith("https:")
                      ? edit.image
                      : "",
                    type: "url",
                    placeholder: edit.image
                      ? "Gambar sudah dipilih"
                      : "https://…",
                  })}
                  {edit.image && (
                    <img
                      src={photo(edit.image)}
                      className="h-32 mx-auto object-contain rounded-xl bg-pink-50/40 p-2"
                      alt="Pratinjau"
                    />
                  )}
                </>
              )}
              {alertBox}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  className="min-h-[44px] rounded-xl border border-zinc-200 px-5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                  onClick={() => {
                    E(null);
                    H("");
                  }}
                >
                  Batal
                </button>
                <button
                  disabled={busy}
                  className="min-h-[44px] rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white px-6 text-sm font-medium transition-all"
                >
                  Simpan
                </button>
              </div>
            </form>
          ) : mainTab === "overview" ? (
            <>
              {/* A. Welcome Banner */}
              <section className="bg-white border border-pink-100 rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-zinc-900">
                    {greeting}, Ka Tika! 🌸
                  </h1>
                  <p className="mt-1 text-sm text-zinc-500">
                    Berikut performa katalog jastip konser dan sewa powerbank
                    toko kamu hari ini.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openNewProduct(false)}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white px-5 text-sm font-medium active:scale-95 transition-all shrink-0"
                >
                  <Plus size={16} />
                  Tambah Jastip
                </button>
              </section>

              {/* B. Row 1 - 4 Rich Stat Cards */}
              <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-pink-100 rounded-3xl p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-500">
                      Total Produk Jastip
                    </span>
                    <ShoppingBag size={18} className="text-pink-500" />
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <p className="text-2xl font-extrabold text-zinc-900 font-mono tabular-nums">
                      {totalJastip}
                    </p>
                    <span className="rounded-full bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[11px] font-medium">
                      +12% tren
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">
                    {readyJastip} Ready · {poJastip} Pre-Order
                  </p>
                </div>

                <div className="bg-white border border-pink-100 rounded-3xl p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-500">
                      Unit Powerbank Rental
                    </span>
                    <BatteryCharging size={18} className="text-amber-600" />
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <p className="text-2xl font-extrabold text-zinc-900 font-mono tabular-nums">
                      {totalRentals}
                    </p>
                    <span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[11px] font-medium">
                      Status Baterai Siap
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">
                    {readyRentals} Ready · {rentedOut} Disewa
                  </p>
                </div>

                <div className="bg-white border border-pink-100 rounded-3xl p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-500">
                      Estimasi Order via WA
                    </span>
                    <MessageSquare size={18} className="text-zinc-700" />
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <p className="text-xl font-extrabold text-zinc-900 font-mono tabular-nums">
                      {formatIDR(4850000)}
                    </p>
                    <span className="rounded-full bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[11px] font-medium">
                      +8.4% bulan ini
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">
                    Akumulasi estimasi checkout WA
                  </p>
                </div>

                <div className="bg-white border border-pink-100 rounded-3xl p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-500">
                      Kepuasan &amp; Ulasan
                    </span>
                    <Star size={18} className="text-amber-500" />
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <p className="text-2xl font-extrabold text-zinc-900 font-mono tabular-nums">
                      4.9
                    </p>
                    <span className="text-xs text-zinc-500">/ 5.0</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">
                    {totalReviews} testimoni pelanggan aktif
                  </p>
                </div>
              </section>

              {/* C. Row 2 - Dual Widget (Visual Bar Chart & Quick Actions) */}
              <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="lg:col-span-2 bg-white border border-pink-100 rounded-3xl p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                    <div>
                      <h2 className="text-base font-bold text-zinc-900">
                        Tren Pesanan 7 Hari Terakhir
                      </h2>
                      <p className="text-xs text-zinc-500">
                        Perbandingan pesanan Jastip vs Rental Powerbank
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-zinc-600">
                      <span className="flex items-center gap-1.5">
                        <span className="size-2.5 rounded-sm bg-zinc-900" />
                        Jastip
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="size-2.5 rounded-sm bg-pink-400" />
                        Rental
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-44 pt-4 border-b border-pink-100 pb-2">
                    {WEEKLY_TREND.map((item) => (
                      <div
                        key={item.day}
                        className="flex flex-col items-center gap-2 h-full justify-end"
                      >
                        <div className="flex items-end gap-1 sm:gap-1.5 h-32 w-full justify-center">
                          <div
                            className="w-2.5 sm:w-3.5 rounded-t-md bg-zinc-900 transition-all duration-300"
                            style={{ height: `${item.jastip}%` }}
                            title={`Jastip ${item.day}: ${item.jastip}%`}
                          />
                          <div
                            className="w-2.5 sm:w-3.5 rounded-t-md bg-pink-400 transition-all duration-300"
                            style={{ height: `${item.rental}%` }}
                            title={`Rental ${item.day}: ${item.rental}%`}
                          />
                        </div>
                        <span className="text-[11px] font-medium text-zinc-500">
                          {item.day}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-pink-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between gap-4">
                  <div>
                    <h2 className="text-base font-bold text-zinc-900">
                      Aksi Cepat
                    </h2>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Pintasan kelola stok dan layanan toko
                    </p>
                  </div>
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => openNewProduct(false)}
                      className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs sm:text-sm font-medium transition-all"
                    >
                      <Plus size={16} />
                      Tambah Jastip Baru
                    </button>
                    <button
                      type="button"
                      onClick={() => openNewProduct(true)}
                      className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-zinc-900 border border-pink-200 text-xs sm:text-sm font-medium transition-all"
                    >
                      <Plus size={16} />
                      Tambah Powerbank
                    </button>
                    <a
                      href="/"
                      target="_blank"
                      className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-zinc-700 text-xs sm:text-sm font-medium transition-all"
                    >
                      <MessageSquare size={15} />
                      Buka Halaman Toko
                    </a>
                  </div>
                  <div className="rounded-2xl bg-pink-50/70 border border-pink-100 p-3 text-xs text-zinc-600">
                    <strong className="text-zinc-900 block mb-0.5">
                      Info Deposit Rental
                    </strong>
                    Semua penyewa wajib konfirmasi identitas &amp; jadwal
                    pengembalian via WA admin.
                  </div>
                </div>
              </section>

              {/* D. Row 3 - Ringkasan Produk Terbaru */}
              <section className="bg-white border border-pink-100 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-zinc-900">
                      Produk Jastip Terkini
                    </h2>
                    <p className="text-xs text-zinc-500">
                      {rows.length} produk cocok dengan pencarian saat ini
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => switchTab("jastip")}
                    className="text-xs font-medium text-pink-600 hover:underline"
                  >
                    Kelola semua →
                  </button>
                </div>
                {notice && (
                  <p className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 text-xs">
                    {notice}
                  </p>
                )}
                {!rows.length ? (
                  <p className="py-8 text-center text-sm text-zinc-500">
                    Belum ada produk di database. Klik{" "}
                    <button
                      type="button"
                      onClick={() => openNewProduct(false)}
                      className="font-medium text-pink-600 underline"
                    >
                      + Tambah Jastip
                    </button>{" "}
                    untuk memasukkan produk perdana!
                  </p>
                ) : (
                  <div className="divide-y divide-pink-100">
                    {rows.slice(0, 5).map((x) => (
                    <div
                      key={x.id || x.name}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center gap-3 justify-between"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <AdminThumb src={x.image} alt={x.name} />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <b className="text-sm font-semibold text-zinc-900 truncate">
                              {x.name}
                            </b>
                            <span
                              className={
                                "rounded-full px-2.5 py-0.5 text-[11px] font-medium " +
                                statusBadgeStyle(x.status)
                              }
                            >
                              {x.status}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-500 font-mono mt-0.5">
                            {formatIDR(x.price)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => toggleStock(x, "products")}
                          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-pink-100 bg-pink-50/60 hover:bg-pink-100/70 px-3 text-xs font-medium text-zinc-800"
                        >
                          {x.status === "Tersedia" ? (
                            <>
                              <CheckCircle2
                                size={15}
                                className="text-emerald-600"
                              />
                              <span>Ready</span>
                            </>
                          ) : (
                            <>
                              <PauseCircle
                                size={15}
                                className="text-zinc-500"
                              />
                              <span>Set Ready</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label={"Edit " + x.name}
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                          onClick={() => {
                            setMainTab("jastip");
                            E({
                              ...x,
                              variants: Array.isArray(x.variants)
                                ? x.variants.join(", ")
                                : x.variants || "",
                            });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <Pencil size={16} />
                        </button>
                      </div>
                    </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          ) : (
            <section className="bg-white border border-pink-100 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
              {/* Sub-section & scope selector for Banner Promo / Testimoni & FAQ */}
              {(mainTab === "promo" || mainTab === "community") && (
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-pink-100">
                  <div className="flex flex-wrap gap-2">
                    {SUB_SECTIONS[mainTab].map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          setSubKind(sub.id);
                          Q("");
                        }}
                        className={
                          "min-h-[40px] rounded-full px-3.5 text-xs font-medium transition-all " +
                          (subKind === sub.id
                            ? "bg-pink-500 text-white"
                            : "bg-white text-zinc-600 border border-pink-100 hover:bg-pink-50")
                        }
                      >
                        {sub.label} ({list(sub.id).length})
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 bg-pink-50/60 border border-pink-100 rounded-full p-1">
                    {["jastip", "rental"].map((scope) => (
                      <button
                        key={scope}
                        type="button"
                        onClick={() => setPromoScope(scope)}
                        className={
                          "rounded-full px-3 py-1 text-xs font-medium capitalize transition-all " +
                          (promoScope === scope
                            ? "bg-white text-zinc-900 shadow-xs"
                            : "text-zinc-500 hover:text-zinc-800")
                        }
                      >
                        {scope}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-zinc-900">
                  Kelola {label}
                </h2>
                {!(kind === "group" && list(kind).length > 0) && (
                  <button
                    type="button"
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white px-4 text-sm font-medium active:scale-95 transition-all"
                    onClick={() =>
                      E({
                        name: "",
                        date: new Date().toISOString(),
                        image: "",
                        ...(ad
                          ? {
                              description: "",
                              link: "",
                              order: list(kind).length + 1,
                            }
                          : {
                              price: "",
                              color: "#ffe1ed",
                              variants: "",
                              status: "Tersedia",
                            }),
                      })
                    }
                  >
                    <Plus size={16} />
                    Tambah {label}
                  </button>
                )}
              </div>

              {alertBox}
              {notice && (
                <p className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 text-xs sm:text-sm">
                  {notice}
                </p>
              )}

              {!rows.length ? (
                <p className="py-10 text-center text-sm text-zinc-500">
                  {kind === "ads" && !query
                    ? "Belum ada iklan. Banner bawaan tampil di beranda."
                    : !query
                      ? "Belum ada produk di database. Klik + Tambah untuk memasukkan produk perdana!"
                      : "Belum ada data yang sesuai."}
                </p>
              ) : (
                <div className="divide-y divide-pink-100">
                  {rows.map((x) => (
                    <div
                      key={x.id || x.name}
                      className="py-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {!["faq", "steps", "group"].includes(kind) && (
                          <AdminThumb src={x.image} alt={x.name} />
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <b className="text-sm sm:text-base font-semibold text-zinc-900 truncate">
                              {x.name}
                            </b>
                            {x.demo && (
                              <span className="rounded-full bg-zinc-100 text-zinc-600 px-2 py-0.5 text-[11px] font-medium">
                                Contoh
                              </span>
                            )}
                            {!ad && (
                              <span
                                className={
                                  "rounded-full px-2.5 py-0.5 text-[11px] font-medium " +
                                  statusBadgeStyle(x.status)
                                }
                              >
                                {x.status}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-500 mt-1 line-clamp-2 break-words">
                            {ad
                              ? x.description || x.link || "Tanpa deskripsi"
                              : `${formatIDR(x.price)}${rent ? " / hari" : ""}${
                                  Array.isArray(x.variants) && x.variants.length
                                    ? " · " + x.variants.join(", ")
                                    : ""
                                }`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                        {!ad && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => toggleStock(x)}
                            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-pink-100 bg-pink-50/60 hover:bg-pink-100/70 px-3 text-xs font-medium text-zinc-800 transition-colors"
                          >
                            {x.status === "Tersedia" ? (
                              <>
                                <CheckCircle2
                                  size={15}
                                  className="text-emerald-600"
                                />
                                <span>Ready</span>
                              </>
                            ) : (
                              <>
                                <PauseCircle
                                  size={15}
                                  className="text-zinc-500"
                                />
                                <span>Set Ready</span>
                              </>
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={"Edit " + x.name}
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-zinc-200 text-zinc-700 hover:bg-zinc-50 transition-colors"
                          onClick={() => {
                            E(
                              ad
                                ? x
                                : {
                                    ...x,
                                    variants: Array.isArray(x.variants)
                                      ? x.variants.join(", ")
                                      : x.variants || "",
                                  },
                            );
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          type="button"
                          aria-label={"Hapus " + x.name}
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 transition-colors"
                          disabled={busy}
                          onClick={() => {
                            if (confirm("Hapus " + x.name + " dari toko?"))
                              send("delete", { record: { id: x.id } });
                          }}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
