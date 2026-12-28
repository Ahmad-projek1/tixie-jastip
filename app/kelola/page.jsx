"use client";
import { useEffect, useState, useRef } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  Images,
  Image as Photo,
  MessagesSquare,
  Megaphone,
  MessageCircleQuestion,
  LogOut,
  ExternalLink,
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  Wallet,
  ChevronRight,
  PackageCheck,
  BatteryCharging,
  ArrowRight,
  ShieldCheck,
  ArrowLeft,
  Check,
  LockKeyhole,
  Eye,
  EyeOff,
  Menu,
  Moon,
} from "lucide-react";
import {
  CalendarRange,
  ChartColumn,
  History as HistoryIcon,
  ReceiptText,
  RefreshCw,
} from "lucide-react";
import { OrderFields, Calendar, Report, History, Invoice } from "./ledger";
import { mergeLedger, readLedger } from "./client";
import { adminRequest } from "./client";
import { ListOrdered, Radio } from "lucide-react";
import {
  fallback,
  money,
  photo,
  names,
  dateID,
  stages,
  statuses,
} from "../common";
import "./dashboard.css";
const menu = {
  overview: ["Ringkasan", LayoutDashboard],
  order: ["Pesanan", ClipboardList],
  calendar: ["Kalender", CalendarRange],
  report: ["Keuangan", ChartColumn],
  history: ["Riwayat", HistoryIcon],
  product: ["Produk", ShoppingBag],
  banner: ["Banner", Photo],
  campaign: ["Campaign", Megaphone],
  gallery: ["Galeri", Images],
  reviews: ["Testimoni", MessagesSquare],
  steps: ["Cara Order", ListOrdered],
  group: ["Saluran WA", Radio],
  faq: ["FAQ", MessageCircleQuestion],
};
const label = {
  product: "produk",
  order: "pesanan",
  banner: "banner",
  campaign: "campaign",
  gallery: "foto",
  reviews: "testimoni",
  steps: "langkah",
  group: "saluran",
  faq: "FAQ",
};
const dateLabel = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
function Brand() {
  return (
    <a className="logo" href="/">
      <img alt="" src="/logo.svg" />
      TIXIE'S<span>♥</span>
    </a>
  );
}
async function compress(file) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 10000000
  )
    throw Error("Pilih JPG, PNG atau WebP hingga 10 MB.");
  const img = await createImageBitmap(file);
  const ratio = Math.min(1, 1000 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = img.width * ratio;
  canvas.height = img.height * ratio;
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  const image = canvas.toDataURL("image/webp", 0.8);
  if (image.length > 840000)
    throw Error("Gambar terlalu besar. Pilih foto yang lebih kecil.");
  return image;
}
function Editor({ products, draft, close, save, busy, error }) {
  const { kind, initial, remove } = draft;
  const [row, set] = useState({
    ...(kind === "order"
      ? { quantity: 1, paid: 0, cost: 0, expense: 0, payment: "Belum bayar" }
      : {}),
    ...initial,
    variants: initial.variants?.join(", ") || "",
  });
  const [processing, wait] = useState(false),
    [problem, warn] = useState("");
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = "";
    };
  }, []);
  function update(k, value) {
    set((prev) => ({ ...prev, [k]: value }));
  }
  const title =
    (remove
      ? kind === "order"
        ? "Arsipkan "
        : "Hapus "
      : row.id
        ? "Edit "
        : "Tambah ") + label[kind];
  const product = kind === "product",
    order = kind === "order",
    banner = kind === "banner";
  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    warn("");
    wait(true);
    try {
      update("image", await compress(file));
    } catch (err) {
      warn(err.message || "Foto tidak bisa diproses.");
    } finally {
      wait(false);
    }
  }
  function field(k, name, type = "text", maxLength = 100) {
    return (
      <label>
        {name}
        <input
          type={type}
          required={k !== "subtitle"}
          maxLength={maxLength}
          min={type === "number" ? 1 : undefined}
          max={
            type === "date"
              ? dateID()
              : type === "number"
                ? 100000000000
                : undefined
          }
          value={row[k] ?? ""}
          onChange={(e) =>
            update(
              k,
              type === "number" ? Number(e.target.value) : e.target.value,
            )
          }
        />
      </label>
    );
  }
  return (
    <dialog ref={ref} onCancel={close} aria-label={title}>
      <form
        className="panel dashform"
        onSubmit={(e) => {
          e.preventDefault();
          save({
            action: remove ? "remove" : "save",
            kind,
            row: {
              ...row,
              variants: row.variants
                .split(",")
                .map((v) => v.trim())
                .filter(Boolean),
            },
          });
        }}
      >
        <div className="row">
          <h3>{title}</h3>
          <button
            type="button"
            aria-label="Tutup"
            className="round"
            onClick={close}
          >
            <X />
          </button>
        </div>
        {remove ? (
          <p>
            {order ? (
              <>
                Arsipkan <strong>{row.name}</strong>? Pesanan dikeluarkan dari
                perhitungan stok dan omzet. Kamu bisa memulihkannya di Riwayat.
              </>
            ) : (
              <>
                Hapus <strong>{row.name}</strong> dari toko? Data yang dihapus
                tidak bisa dikembalikan.
              </>
            )}
          </p>
        ) : (
          <>
            <label>
              Layanan
              <select
                disabled={!!row.id && kind !== "order"}
                value={row.service}
                onChange={(e) => {
                  update("service", Number(e.target.value));
                  if (order) {
                    update("productId", "");
                    update("productName", "");
                  }
                  if (product && row.status === "Pre-Order")
                    update("status", "Tersedia");
                }}
              >
                {names.slice(0, banner ? 3 : 2).map((s, i) => (
                  <option key={s} value={i}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            {field(
              "name",
              {
                product: "Nama produk",
                order: "Referensi pesanan",
                reviews: "Nama pelanggan",
                gallery: "Keterangan foto",
                faq: "Pertanyaan",
                banner: "Judul baris pertama",
              }[kind] || "Judul",
              "text",
              banner && !row.id ? 18 : 90,
            )}
            {banner && field("subtitle", "Judul baris kedua", "text", 20)}
            {order && (
              <OrderFields row={row} update={update} products={products} />
            )}
            {product && (
              <label>
                Stok awal / kapasitas unit
                <input
                  type="number"
                  placeholder="Kosongkan untuk stok manual"
                  min={0}
                  max={999999}
                  value={row.stock ?? ""}
                  onChange={(e) =>
                    update(
                      "stock",
                      e.target.value === "" ? null : Number(e.target.value),
                    )
                  }
                />
                <small>
                  Isi jumlah total sebelum dikurangi pesanan terkait.
                </small>
              </label>
            )}
            {(product || order) && (
              <>
                {field(
                  "price",
                  order
                    ? "Total pesanan (Rp)"
                    : row.service
                      ? "Tarif per hari (Rp)"
                      : "Harga (Rp)",
                  "number",
                )}
                <label>
                  Status
                  <select
                    value={row.status}
                    onChange={(e) => update("status", e.target.value)}
                  >
                    {(order
                      ? stages
                      : statuses.filter(
                          (x) => !row.service || x !== "Pre-Order",
                        )
                    ).map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
                {order ? (
                  field("date", "Tanggal pesanan", "date")
                ) : (
                  <label>
                    {row.service ? "Pilihan kabel" : "Varian produk"}{" "}
                    <small>• opsional</small>
                    <input
                      placeholder="Pisahkan dengan koma"
                      value={row.variants}
                      onChange={(e) => update("variants", e.target.value)}
                    />
                  </label>
                )}
              </>
            )}
            {kind === "steps" && field("order", "Nomor urut", "number")}
            {["campaign", "banner", "group"].includes(kind) && (
              <label>
                {kind === "group"
                  ? "Tautan saluran WhatsApp"
                  : "Tautan HTTPS (opsional)"}
                <input
                  type="url"
                  required={kind === "group"}
                  value={row.link || ""}
                  placeholder="https://"
                  onChange={(e) => update("link", e.target.value)}
                />
              </label>
            )}
            {["reviews", "faq", "campaign", "banner", "steps"].includes(
              kind,
            ) && (
              <label>
                {kind === "faq"
                  ? "Jawaban"
                  : kind === "reviews"
                    ? "Isi testimoni"
                    : "Deskripsi"}
                <textarea
                  required
                  maxLength={banner && !row.id ? 110 : 500}
                  rows={3}
                  value={row.description || ""}
                  onChange={(e) => update("description", e.target.value)}
                />
              </label>
            )}
            {["gallery", "product", "campaign", "banner"].includes(kind) && (
              <label>
                Foto {kind !== "gallery" && <small>• opsional</small>}
                <div className="row">
                  {row.image && (
                    <img className="mini thumb" src={photo(row.image)} alt="" />
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={upload}
                    disabled={processing}
                    required={kind === "gallery" && !row.image}
                  />
                </div>
              </label>
            )}
          </>
        )}
        {(error || problem) && <p role="alert">{problem || error}</p>}
        <div className="row">
          <button className="btn light" type="button" onClick={close}>
            Batal
          </button>
          <button
            className={"btn " + (remove ? "danger" : "dark")}
            disabled={busy || processing || !!problem}
          >
            {remove
              ? order
                ? "Arsipkan"
                : "Hapus"
              : processing
                ? "Memproses…"
                : busy
                  ? "Menyimpan…"
                  : "Simpan"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
function Login({ setup, send, busy, error }) {
  const [password, set] = useState(""),
    [again, confirm] = useState(""),
    [visible, toggle] = useState(false);
  return (
    <main className="entry">
      <div className="entryBox">
        <div className="entryArt">
          <Brand />
          <div>
            <h2>
              Ruang admin
              <i />
            </h2>
            <p>Jastip & Rental Powerbank</p>
          </div>
          <img src="/bunny.svg" alt="" />
        </div>
        <form
          className="dashform"
          onSubmit={(e) => {
            e.preventDefault();
            send({ action: setup ? "setup" : "login", password });
          }}
        >
          <span className="local">
            <LockKeyhole size={15} /> Admin TIXIE'S
          </span>
          <h3>{setup ? "Buat kata sandi admin" : "Masuk ke dashboard"}</h3>
          <p>
            {setup
              ? "Buat kata sandi untuk admin lokal."
              : "Gunakan kata sandi admin toko TIXIE'S."}
          </p>
          <label>
            Kata sandi
            <div className="relative">
              <input
                type={visible ? "text" : "password"}
                required
                autoComplete={setup ? "new-password" : "current-password"}
                minLength={setup ? 12 : 1}
                maxLength={128}
                value={password}
                onChange={(e) => set(e.target.value)}
                placeholder={setup ? "Minimal 12 karakter" : "Masukkan kata sandi"}
              />
              <button
                type="button"
                className="reveal"
                aria-label="Tampilkan atau sembunyikan kata sandi"
                onClick={() => toggle(!visible)}
              >
                {visible ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </label>
          {setup && (
            <label>
              Ulangi kata sandi
              <input
                required
                type={visible ? "text" : "password"}
                value={again}
                maxLength={128}
                autoComplete="new-password"
                onChange={(e) => confirm(e.target.value)}
              />
            </label>
          )}
          {setup && again && password !== again && (
            <p role="alert">Kata sandi belum sama.</p>
          )}
          {error && <p role="alert">{error}</p>}
          <button
            className="btn dark"
            disabled={busy || (setup && password !== again)}
          >
            {busy ? "Memeriksa…" : setup ? "Buat & masuk" : "Masuk"}{" "}
            <ArrowRight />
          </button>
          <a className="backHome" href="/">
            <ArrowLeft size={16} /> Kembali ke toko
          </a>
        </form>
      </div>
    </main>
  );
}
function Stat({ title, value, icon: Icon, tint, detail, onClick }) {
  return (
    <button className="dashCard stat" onClick={onClick}>
      <div className="row">
        <span className="sicon" style={{ background: tint }}>
          <Icon />
        </span>
        <ChevronRight size={17} />
      </div>
      <p>{title}</p>
      <strong>{value}</strong>
      <small>{detail}</small>
    </button>
  );
}
function Overview({ data, scope, edit, go }) {
  const active = (x) => scope < 0 || scope === x.service;
  const products = data.product
      .filter(active)
      .map((p) =>
        p.available === 0 && p.status === "Tersedia"
          ? { ...p, status: "Tidak Tersedia" }
          : p,
      ),
    orders = data.order
      .filter(active)
      .sort((a, b) => b.date.localeCompare(a.date));
  const stock = products.filter((p) => p.status === "Tersedia").length;
  const done = orders.filter((o) => o.status === "Selesai");
  const revenue = done.reduce((a, o) => a + o.price, 0);
  const slices = statuses.map(
    (s) => products.filter((p) => p.status === s).length,
  );
  const colors = ["#f95c99", "#ffc15d", "#b6a1ee"];
  const a = (100 * slices[0]) / (products.length || 1),
    b = (100 * (slices[0] + slices[1])) / (products.length || 1);
  return (
    <>
      <div className="dashHero">
        <div>
          <span className="local">
            <ShieldCheck size={16} /> Admin TIXIE'S
          </span>
          <h1>
            Halo, Admin! <i>♡</i>
          </h1>
          <p>Kelola produk, pesanan, dan konten Tixie di sini.</p>
          <button className="btn dark" onClick={() => edit("product")}>
            <Plus />
            Tambah produk
          </button>
        </div>
        <img src="/bunny.svg" alt="" />
      </div>
      <div className="stats">
        <Stat
          title="Total produk"
          value={products.length}
          icon={ShoppingBag}
          tint="#ffe1ee"
          detail={stock + " tersedia"}
          onClick={() => go("product")}
        />
        <Stat
          title="Pre-order"
          value={slices[1]}
          icon={PackageCheck}
          tint="#fff1cc"
          detail="Produk sistem PO"
          onClick={() => go("product", "Pre-Order")}
        />
        <Stat
          title="Pesanan"
          value={orders.length}
          icon={ClipboardList}
          tint="#eee5ff"
          detail={
            orders.filter(
              (o) => o.status === "Diproses" || o.status === "Menunggu",
            ).length + " belum selesai"
          }
          onClick={() => go("order")}
        />
        <Stat
          title="Omzet"
          value={money(revenue)}
          icon={Wallet}
          tint="#dbf8ef"
          detail={done.length + " pesanan selesai"}
          onClick={() => go("order", "Selesai")}
        />
      </div>
      <div className="dashCols">
        <section className="dashCard">
          <h3>Status produk</h3>
          <div className="donutBox">
            <div
              className="donut"
              style={{
                background: products.length
                  ? "conic-gradient(" +
                    colors[0] +
                    " 0 " +
                    a +
                    "%, " +
                    colors[1] +
                    " " +
                    a +
                    "% " +
                    b +
                    "%, " +
                    colors[2] +
                    " " +
                    b +
                    "% 100%)"
                  : "#f6e9ee",
              }}
            >
              <div>
                {products.length}
                <small>Produk</small>
              </div>
            </div>
            <div className="legend">
              {statuses.map((s, i) => (
                <button key={s} onClick={() => go("product", s)}>
                  <i style={{ background: colors[i] }} />
                  {s}
                  <b>{slices[i]}</b>
                </button>
              ))}
            </div>
          </div>
        </section>
        <section className="dashCard">
          <div className="row">
            <h3>Pesanan terbaru</h3>
            <button className="linkPink" onClick={() => go("order")}>
              Lihat semua
            </button>
          </div>
          {orders.length ? (
            orders.slice(0, 3).map((o) => (
              <button
                className="recent"
                key={o.id}
                onClick={() => edit("order", o)}
              >
                <span>
                  {o.name}
                  <small>
                    {names[o.service]} • {o.status}
                  </small>
                </span>
                {money(o.price)}
              </button>
            ))
          ) : (
            <div className="noOrders">
              <ClipboardList />
              <b>Belum ada pesanan</b>
              <button className="linkPink" onClick={() => edit("order")}>
                + Catat pesanan pertama
              </button>
            </div>
          )}
        </section>
      </div>
      <p className="note">
        Catat pesanan WhatsApp secara manual. Omzet dihitung dari total pesanan
        selesai untuk seluruh periode.
      </p>
    </>
  );
}
export default function Dashboard() {
  const [invoice, showInvoice] = useState(null);
  const [session, set] = useState(null),
    [busy, wait] = useState(false),
    [error, warn] = useState(""),
    [tab, select] = useState("overview"),
    [scope, filter] = useState(-1),
    [draft, change] = useState(null),
    [query, search] = useState(""),
    [status, limit] = useState(""),
    [message, tell] = useState(""),
    [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false),
    [storeStatus, setStoreStatus] = useState("open");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("tixie_store_status");
      if (saved === "rest" || saved === "open") setStoreStatus(saved);
    } catch {
      // ignore storage errors
    }
  }, []);
  function toggleStoreStatus() {
    const next = storeStatus === "open" ? "rest" : "open";
    setStoreStatus(next);
    try {
      localStorage.setItem("tixie_store_status", next);
    } catch {
      // ignore storage errors
    }
  }
  function setInvoiceFromLedger(rows) {
    showInvoice((current) =>
      current
        ? rows.find((x) => x.id === current.id && !x.archived) || null
        : null,
    );
  }
  async function send(body) {
    wait(true);
    warn("");
    try {
      const value = await adminRequest(body, session);
      set(value);
      change(null);
      if (body?.kind) {
        tell(
          body.action === "import"
            ? value.imported + " pesanan baru diimpor."
            : body.action === "remove" && body.kind === "order"
              ? "Pesanan diarsipkan."
              : body.action === "remove"
                ? "Data dihapus."
                : "Perubahan tersimpan.",
        );
        search("");
        limit("");
        if (scope >= 0 && body.row?.service !== scope) filter(-1);
      }
      if (body?.action === "logout") {
        set({ setup: false, store: null });
        change(null);
        showInvoice(null);
        go("overview");
        filter(-1);
        window.location.replace("/kelola");
        return;
      }
    } catch (err) {
      if (err.status === 401) {
        set({ setup: false, store: null });
        change(null);
      }
      warn(err.message || "Gagal terhubung. Coba lagi.");
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    send();
    const refresh = (e) => {
      if (e.persisted) location.reload();
    };
    window.addEventListener("pageshow", refresh);
    return () => window.removeEventListener("pageshow", refresh);
  }, []);
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => tell(""), 3000);
      return () => clearTimeout(t);
    }
  }, [message]);
  useEffect(() => {
    if (!session?.store || session.localPreview || busy) return;
    let canceled = false,
      reading = false;
    async function sync() {
      if (reading || document.hidden || canceled) return;
      reading = true;
      try {
        const result = await readLedger(session.revision);
        if (!canceled) {
          set((previous) =>
            previous === session ? mergeLedger(previous, result) : previous,
          );
          if (!result.unchanged) setInvoiceFromLedger(result.rows);
        }
      } catch (e) {
        if (!canceled) {
          if (e.status === 401) {
            set({ store: null, setup: false });
            change(null);
            showInvoice(null);
            warn("Sesi berakhir. Masuk kembali.");
          } else
            set((previous) =>
              previous === session
                ? { ...previous, syncError: true }
                : previous,
            );
        }
      } finally {
        reading = false;
      }
    }
    const timer = setInterval(sync, 15000);
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      canceled = true;
      clearInterval(timer);
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [session, busy]);
  function go(k, s = "") {
    if (k === "calendar") filter(1);
    else if (k === "history") filter(-1);
    else if (tab === "calendar") filter(-1);
    select(k);
    limit(s);
    search("");
    tell("");
    setIsMobileMenuOpen(false);
    window.scrollTo(0, 0);
  }
  function edit(
    kind,
    initial = {
      service: scope < 0 ? 0 : scope,
      status: kind === "order" ? stages[0] : statuses[0],
      date: kind === "order" ? dateID() : new Date().toISOString(),
    },
    remove = false,
  ) {
    warn("");
    change({ kind, initial, remove });
  }
  if (!session)
    return (
      <div className="entry">
        {error ? (
          <button className="btn dark" onClick={() => send()}>
            Coba lagi
          </button>
        ) : (
          "Membuka ruang admin…"
        )}
      </div>
    );
  if (!session.store)
    return (
      <Login setup={session.setup} send={send} error={error} busy={busy} />
    );
  const data = session.store;
  const list = (data[tab] || []).filter(
    (x) =>
      (scope < 0 || x.service === scope) &&
      (!status ||
        status ===
          (x.available === 0 && x.status === "Tersedia"
            ? "Tidak Tersedia"
            : x.status)) &&
      [x.name, x.invoice, x.productName]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  const hasLedger = session.revision != null || session.localPreview;
  const options = tab === "product" ? statuses : tab === "order" ? stages : [];
  const statusToggle = (
    <button
      type="button"
      onClick={toggleStoreStatus}
      aria-pressed={storeStatus === "open"}
      className={
        "w-full min-h-[44px] flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium border transition-all duration-200 mb-2 " +
        (storeStatus === "open"
          ? "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100/70"
          : "bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100/70")
      }
    >
      <span className="flex items-center gap-2">
        {storeStatus === "open" ? (
          "Toko Aktif Buka 🟢"
        ) : (
          <>
            <Moon size={14} className="text-amber-700" />
            <span>Toko Sedang Rehat 🌙</span>
          </>
        )}
      </span>
      <span className="text-[11px] underline">Ubah</span>
    </button>
  );
  return (
    <div className="dash" onErrorCapture={fallback}>
      {/* Mobile Header Top Bar */}
      <div className="lg:hidden sticky top-0 z-40 w-full col-span-full bg-white/95 backdrop-blur-sm border-b border-pink-100 px-3 py-2 flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label="Buka menu admin"
          onClick={() => setIsMobileMenuOpen(true)}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-zinc-700 hover:bg-pink-50 transition-colors"
        >
          <Menu size={22} />
        </button>
        <div className="flex items-center justify-center">
          <Brand />
        </div>
        <a
          href="/"
          className="min-h-[44px] inline-flex items-center gap-1 rounded-xl px-2.5 text-xs font-semibold text-pink-600 hover:bg-pink-50 transition-colors whitespace-nowrap"
        >
          Lihat toko <ExternalLink size={14} />
        </a>
      </div>

      {/* Mobile Slide-Over Drawer Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="bg-zinc-950/40 backdrop-blur-sm fixed inset-0 z-50 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Slide-Over Drawer Container */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menu navigasi admin"
        className={
          "lg:hidden fixed inset-y-0 left-0 w-72 max-w-[80vw] bg-white border-r border-pink-100 p-5 z-50 shadow-2xl flex flex-col justify-between overflow-y-auto transform transition-transform duration-300 ease-in-out " +
          (isMobileMenuOpen ? "translate-x-0" : "-translate-x-full")
        }
      >
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-pink-100 mb-3">
            <Brand />
            <button
              type="button"
              aria-label="Tutup menu admin"
              onClick={() => setIsMobileMenuOpen(false)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-zinc-500 hover:bg-pink-50 hover:text-zinc-900 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          <span className="navLabel block mb-2">MENU ADMIN</span>
          <div className="flex flex-col gap-1">
            {Object.entries(menu).map(([key, [name, Icon]]) => (
              <button
                key={key}
                type="button"
                aria-current={tab === key ? "page" : undefined}
                onClick={() => go(key)}
                className={
                  "w-full min-h-[44px] flex items-center gap-3 px-3 rounded-xl text-sm font-medium transition-colors text-left " +
                  (tab === key
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-700 hover:bg-pink-50")
                }
              >
                <Icon size={18} />
                {name}
              </button>
            ))}
          </div>
        </div>
        <div className="pt-4 mt-4 border-t border-pink-100 space-y-2">
          {statusToggle}
          <a
            href="/"
            className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-pink-100 text-sm font-medium text-zinc-700 hover:bg-pink-50"
          >
            <ExternalLink size={16} />
            Lihat toko
          </a>
          <button
            type="button"
            onClick={() => send({ action: "logout" })}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-rose-200 text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            <LogOut size={16} />
            Keluar
          </button>
        </div>
      </div>

      {/* Desktop Permanent Sidebar */}
      <aside className="hidden lg:flex flex-col">
        <Brand />
        <span className="navLabel">MENU ADMIN</span>
        <div className="sideLinks">
          {Object.entries(menu).map(([key, [name, Icon]]) => (
            <button
              key={key}
              aria-current={tab === key ? "page" : undefined}
              onClick={() => go(key)}
            >
              <Icon />
              {name}
            </button>
          ))}
        </div>
        <div className="sideActions">
          {statusToggle}
          <a href="/">
            <ExternalLink />
            Lihat toko
          </a>
          <button onClick={() => send({ action: "logout" })}>
            <LogOut />
            Keluar
          </button>
        </div>
      </aside>
      <main>
        {session.localPreview && (
          <p className="note">
            Mode lokal • Perubahan admin hanya tersimpan di browser ini.
          </p>
        )}
        <div className="dashTitle">
          <div>
            <small>Dashboard admin 3.0</small>
            <h2>{menu[tab][0]}</h2>
          </div>
          {!["calendar", "history"].includes(tab) && (
            <div className="scopes">
              {["Semua", "Jastip", "Rental"].map((s, i) => (
                <button
                  key={s}
                  aria-pressed={scope === i - 1}
                  onClick={() => {
                    filter(i - 1);
                    limit("");
                    search("");
                  }}
                >
                  {i === 1 ? (
                    <ShoppingBag />
                  ) : i === 2 ? (
                    <BatteryCharging />
                  ) : null}
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
        {!session.localPreview && (
          <div className="syncBar">
            <span className={session.syncError ? "offline3" : ""}>
              {session.syncError
                ? "Sinkronisasi terputus"
                : "Tersinkron • " +
                  new Date(session.synced).toLocaleTimeString("id-ID", {
                    timeZone: "Asia/Jakarta",
                  }) +
                  " WIB"}
            </span>
            <button disabled={busy} onClick={() => send()}>
              <RefreshCw size={14} />
              Sinkronkan
            </button>
          </div>
        )}
        {session.hasLegacy && (
          <div className="tip3 mb-4">
            <b>Catatan lama terdeteksi di browser ini</b>
            <p className="note mb-2">
              Impor ke akun admin agar perangkat lain bisa melihatnya. Salinan
              lama tetap disimpan. Pesanan dengan ID yang sama dilewati.
            </p>
            <button
              className="btn dark"
              disabled={busy}
              onClick={() => send({ kind: "order", action: "import" })}
            >
              Impor pesanan lama
            </button>
          </div>
        )}
        {session.syncError && (
          <p role="alert" className="mb-4">
            Periksa koneksi dan sinkronkan ulang.{" "}
            {session.synced
              ? "Angka di bawah adalah data terakhir yang berhasil dimuat."
              : "Transaksi belum dapat ditampilkan."}
          </p>
        )}
        {message && (
          <div className="dashNotice" role="status">
            <Check />
            {message}
          </div>
        )}
        {error && !draft && <p role="alert">{error}</p>}
        {!hasLedger &&
        ["overview", "report", "calendar", "history", "order"].includes(tab) ? (
          <section className="dashCard">
            Laporan ditunda sampai koneksi kembali. Produk dan konten masih bisa
            dikelola.
          </section>
        ) : tab === "calendar" ? (
          <Calendar data={data} edit={edit} />
        ) : tab === "report" ? (
          <Report
            rows={data.order.filter((r) => scope < 0 || r.service === scope)}
            invoice={showInvoice}
          />
        ) : tab === "history" ? (
          <History data={data} send={send} busy={busy} />
        ) : tab === "overview" ? (
          <Overview data={data} scope={scope} edit={edit} go={go} />
        ) : (
          <>
            <section className="dashCard">
              <div className="listBar">
                <label>
                  <Search />
                  <input
                    type="search"
                    placeholder={
                      tab === "order"
                        ? "Cari invoice atau pesanan…"
                        : "Cari " + label[tab] + "…"
                    }
                    aria-label="Cari data"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                </label>
                {options.length > 0 && (
                  <select
                    aria-label="Filter status"
                    value={status}
                    onChange={(e) => limit(e.target.value)}
                  >
                    <option value="">Semua status</option>
                    {options.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                )}
                <button className="btn dark" onClick={() => edit(tab)}>
                  <Plus />
                  Tambah {label[tab]}
                </button>
              </div>
              {tab === "order" && (
                <p className="note mb-4">
                  Masukkan total pesanan dari WhatsApp secara manual. Gunakan
                  referensi tanpa data pribadi. Hanya pesanan yang ditautkan ke
                  produk dengan stok terisi yang memengaruhi persediaan.
                </p>
              )}
              {!list.length && (
                <div className="empty">Belum ada data yang sesuai.</div>
              )}
              {list.map((row) => (
                <div className="record" key={row.id}>
                  {row.image && (
                    <img className="thumb" src={photo(row.image)} alt="" />
                  )}
                  <div className="recordTitle">
                    <b>{row.name}</b>
                    {tab === "order" && (
                      <small>
                        {row.invoice} • {row.payment}{" "}
                        {row.productName &&
                          " • " + row.productName + " × " + row.quantity}
                      </small>
                    )}
                    {tab === "product" && row.stock != null && (
                      <small>
                        Tersisa {row.available ?? row.stock} / {row.stock}
                        {row.rent ? " hari ini" : ""}
                      </small>
                    )}
                    <small>
                      {names[row.service]}
                      {tab === "order"
                        ? " • " + dateLabel(row.date)
                        : row.subtitle
                          ? " • " + row.subtitle
                          : row.variants?.length
                            ? " • " + row.variants.join(", ")
                            : ""}
                    </small>
                    {row.description && <small>{row.description}</small>}
                  </div>
                  {row.status && (
                    <div className="recordPrice">
                      <b>
                        {money(row.price)}
                        {row.rent ? " / hari" : ""}
                      </b>
                      <small>
                        {row.available === 0 && row.status === "Tersedia"
                          ? "Stok habis"
                          : row.status}
                      </small>
                    </div>
                  )}
                  <div className="flex gap-2 recordActions">
                    {tab === "order" && (
                      <button
                        className="round"
                        aria-label={"Invoice " + row.name}
                        title="Lihat invoice"
                        onClick={() => showInvoice(row)}
                      >
                        <ReceiptText />
                      </button>
                    )}
                    <button
                      aria-label={"Edit " + row.name}
                      className="round"
                      onClick={() => edit(tab, row)}
                    >
                      <Pencil />
                    </button>
                    <button
                      className="round"
                      aria-label={"Hapus " + row.name}
                      onClick={() => edit(tab, row, true)}
                    >
                      <Trash2 />
                    </button>
                  </div>
                </div>
              ))}
            </section>
          </>
        )}
      </main>
      {invoice && <Invoice row={invoice} close={() => showInvoice(null)} />}
      {draft && (
        <Editor
          products={data.product}
          draft={draft}
          busy={busy}
          error={error}
          close={() => {
            change(null);
            warn("");
          }}
          save={send}
        />
      )}
    </div>
  );
}
