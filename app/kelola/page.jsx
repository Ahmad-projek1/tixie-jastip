"use client";
import { useEffect, useState } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  ArrowUpRight,
  LogOut,
  LockKeyhole,
} from "lucide-react";
const photo = (s) => (s.includes(":") ? s : "/" + s);
export default function Admin() {
  const [data, D] = useState(),
    [kind, K] = useState("products"),
    [edit, E] = useState(),
    [error, H] = useState(""),
    [busy, B] = useState(false),
    [query, Q] = useState("");
  const [rent, R] = useState(false);
  const names = {
    products: rent ? "Powerbank" : "Produk",
    ads: "Iklan Beranda",
    gallery: "Galeri",
    reviews: "Testimoni",
    steps: "Cara Order",
    campaign: "Campaign",
    faq: "FAQ",
    group: "Saluran WhatsApp",
  };
  const ad = kind !== "products",
    label = names[kind],
    apiKey = (k) =>
      k === "products"
        ? rent
          ? "rentals"
          : "products"
        : rent
          ? "rentalads"
          : "ads";
  const list = (k) =>
    data[apiKey(k)].filter(
      (x) => k === "products" || (x.section || "ads") === k,
    );
  async function load() {
    try {
      const r = await fetch("/kelola/api", { cache: "no-store" });
      D(await r.json());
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
    try {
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
      await load();
    } catch {
      H("Koneksi gagal. Coba lagi.");
    } finally {
      B(false);
    }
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
    <label>
      {title}
      <input
        required
        value={edit[key] ?? ""}
        onChange={(e) => E({ ...edit, [key]: e.target.value })}
        {...props}
      />
    </label>
  );
  const alert = error && (
    <p role="alert" className="text-red-700">
      {error}
    </p>
  );
  if (!data) return <center className="p-12">{alert || "Memuat…"}</center>;
  if (!data.products)
    return (
      <main className="manage min-h-screen grid place-items-center p-5">
        <form
          className="panel max-w-sm"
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
            <LockKeyhole />
          </div>
          <h2>
            {data.setup ? "Buat kata sandi admin" : "Masuk sebagai admin"}
          </h2>
          {data.setup && (
            <p>
              Siapkan akses pertama untuk toko ini. Gunakan minimal 12 karakter.
            </p>
          )}
          <label>
            Kata sandi
            <input
              name="password"
              type="password"
              minLength={12}
              maxLength={128}
              required
              autoComplete={data.setup ? "new-password" : "current-password"}
            />
          </label>
          {data.setup && (
            <label>
              Ulangi kata sandi
              <input
                type="password"
                name="confirm"
                required
                autoComplete="new-password"
              />
            </label>
          )}
          {alert}
          <button disabled={busy} className="primary justify-center">
            {data.setup ? "Simpan dan masuk" : "Masuk"}
          </button>
        </form>
      </main>
    );
  const rows = list(kind)
    .filter((x) => x.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <main className="manage wrap max-w-5xl pb-14">
      <div className="flex items-center justify-between py-6 gap-3 flex-wrap">
        <a href="/" className="brand">
          TIXIE<span>&apos;S</span>
        </a>
        <a
          href={rent ? "/rental" : "/"}
          target="_blank"
          className="flex items-center gap-1 ml-auto"
        >
          Lihat toko <ArrowUpRight size={16} />
        </a>
        <button className="chip" onClick={() => send("logout")}>
          <LogOut size={15} />
          Keluar
        </button>
      </div>
      {edit ? (
        <form
          className="panel max-w-xl mx-auto"
          onSubmit={(e) => {
            e.preventDefault();
            send("save", {
              record: ad
                ? {
                    ...edit,
                    section: kind,
                    demo: ["gallery", "reviews"].includes(kind) && !!edit.demo,
                    order: Number(edit.order || 0),
                  }
                : {
                    ...edit,
                    demo: false,
                    price: Number(edit.price),
                    variants: edit.variants
                      .split(",")
                      .map((x) => x.trim())
                      .filter(Boolean),
                  },
            });
          }}
        >
          <h2>
            {rent ? "Rental · " : "Jastip · "}
            {edit.id ? "Edit" : "Tambah"} {label}
          </h2>
          {["gallery", "reviews"].includes(kind) && (
            <label style={{ display: "flex", alignItems: "center" }}>
              <input
                style={{ width: 18 }}
                type="checkbox"
                checked={!!edit.demo}
                onChange={(e) => E({ ...edit, demo: e.target.checked })}
              />
              Tandai sebagai contoh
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
                <label>
                  {kind === "faq"
                    ? "Jawaban"
                    : kind === "reviews"
                      ? "Isi testimoni"
                      : "Deskripsi"}
                  <textarea
                    maxLength={600}
                    required={kind !== "gallery"}
                    value={edit.description}
                    onChange={(e) =>
                      E({ ...edit, description: e.target.value })
                    }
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
              <label>
                Status
                <select
                  value={edit.status}
                  onChange={(e) => E({ ...edit, status: e.target.value })}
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
                placeholder: "Pink, Hitam, Putih",
              })}
            </>
          )}
          {!["group", "steps", "faq"].includes(kind) && (
            <>
              {" "}
              <label>
                Unggah gambar
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => upload(e.target.files[0])}
                />
              </label>
              {field("image", "Atau gunakan URL gambar HTTPS", {
                required:
                  !edit.image && !["reviews", "campaign"].includes(kind),
                value: edit.image.startsWith("https:") ? edit.image : "",
                type: "url",
                placeholder: edit.image ? "Gambar sudah dipilih" : "https://…",
              })}
              {edit.image && (
                <img
                  src={photo(edit.image)}
                  className="h-32 mx-auto object-contain"
                  alt="Pratinjau"
                />
              )}
            </>
          )}{" "}
          {alert}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              className="chip"
              onClick={() => {
                E(null);
                H("");
              }}
            >
              Batal
            </button>
            <button className="primary" disabled={busy}>
              Simpan
            </button>
          </div>
        </form>
      ) : (
        <>
          <h1 style={{ fontSize: 36 }}>Kelola toko</h1>
          <div className="grid grid-cols-2 gap-2 mt-6">
            {["1 · Jastip", "2 · Rental Powerbank"].map((x, i) => (
              <button
                key={x}
                className={
                  "chip justify-center " + (rent === !!i ? "active" : "")
                }
                onClick={() => {
                  R(!!i);
                  K("products");
                  Q("");
                  H("");
                }}
              >
                {x}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 my-6">
            {Object.keys(names).map((k, i) => (
              <button
                className={"chip " + (kind === k ? "active" : "")}
                key={k}
                onClick={() => {
                  K(k);
                  Q("");
                  H("");
                }}
              >
                {names[k]} ({list(k).length})
              </button>
            ))}
          </div>
          {rent && kind === "products" && (
            <p className="mb-4 text-sm">
              Unit contoh hanya terlihat di admin. Edit dan simpan untuk
              menayangkan unit dengan tarif per hari Anda.
            </p>
          )}
          <section className="panel">
            <div className="flex justify-between flex-wrap gap-3 items-center">
              <input
                type="search"
                className="max-w-xs"
                placeholder={"Cari " + label.toLowerCase()}
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
              <button
                hidden={kind === "group" && list(kind).length > 0}
                style={
                  kind === "group" && list(kind).length
                    ? { display: "none" }
                    : {}
                }
                className="primary"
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
            </div>
            {alert}
            {!rows.length && (
              <p className="py-8 text-center">
                {kind === "ads" && !query
                  ? "Belum ada iklan. Banner bawaan tampil di beranda."
                  : "Belum ada data yang sesuai."}
              </p>
            )}
            {rows.map((x) => (
              <div
                key={x.id}
                className="flex gap-3 items-center pt-4 border-t border-pink-100"
              >
                {x.image && (
                  <img
                    src={photo(x.image)}
                    alt=""
                    className="size-14 rounded-xl bg-pink-50 object-contain"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <b className="block break-words">
                    {x.name} {x.demo ? "· Contoh" : ""}
                  </b>
                  <p className="text-xs mt-1 text-gray-600 break-all">
                    {ad
                      ? x.description || x.link
                      : x.status + " · Rp" + x.price.toLocaleString("id-ID")}
                  </p>
                </div>
                <button
                  aria-label={"Edit " + x.name}
                  onClick={() => {
                    E(ad ? x : { ...x, variants: x.variants.join(", ") });
                    window.scrollTo(0, 0);
                  }}
                >
                  <Pencil size={18} />
                </button>
                <button
                  aria-label={"Hapus " + x.name}
                  className="text-rose-700"
                  disabled={busy}
                  onClick={() => {
                    if (confirm("Hapus " + x.name + " dari toko?"))
                      send("delete", { record: { id: x.id } });
                  }}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
