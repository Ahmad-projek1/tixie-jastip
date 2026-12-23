"use client";
import { useState, useRef, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Printer,
  Download,
  FileSpreadsheet,
  RotateCcw,
  X,
  CalendarDays,
  ArrowRight,
} from "lucide-react";
import { dateID, money, names } from "../common";
import { backup } from "./client";
const day = (d) => new Date(d + "T00:00:00Z");
const show = (
  d,
  options = { day: "numeric", month: "short", year: "numeric" },
) => day(d).toLocaleDateString("id-ID", { ...options, timeZone: "UTC" });
const add = (d, n) =>
  new Date(+day(d) + n * 86400000).toISOString().slice(0, 10);
const sum = (rows, field) => rows.reduce((n, r) => n + (r[field] || 0), 0);
function download(name, content, type) {
  const link = document.createElement("a"),
    url = URL.createObjectURL(new Blob([content], { type }));
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function exportCSV(rows) {
  const lines = [
    [
      "Invoice",
      "Layanan",
      "Tanggal",
      "Referensi",
      "Produk",
      "Jumlah",
      "Mulai",
      "Akhir",
      "Status",
      "Pembayaran",
      "Dibayar",
      "Total",
      "Modal",
      "Pengeluaran",
      "Laba pesanan selesai",
    ],
    ...rows.map((r) => [
      r.invoice,
      names[r.service],
      r.date,
      r.name,
      r.productName,
      r.quantity,
      r.start,
      r.end,
      r.status,
      r.payment,
      r.paid,
      r.price,
      r.cost,
      r.expense,
      r.status === "Selesai" ? r.price - r.cost - r.expense : "",
    ]),
  ];
  const safe = (value) => {
    const s = String(value ?? "");
    return (
      '"' +
      (typeof value === "string" && /^[\s]*[=+@-]/.test(s) ? "'" : "") +
      s.replaceAll('"', '""') +
      '"'
    );
  };
  download(
    "Tixie-" + dateID() + ".csv",
    "\ufeff" + lines.map((r) => r.map(safe).join(";")).join("\r\n"),
    "text/csv;charset=utf-8",
  );
}
export function OrderFields({ row, update, products }) {
  const options = products.filter((x) => x.service === row.service);
  const p = options.find((x) => x.id === row.productId);
  const days =
    row.service && row.start && row.end
      ? 1 + (day(row.end) - day(row.start)) / 86400000
      : 1;
  const total = p && days > 0 ? p.price * (row.quantity || 1) * days : 0;
  function number(key, title, min = 0, max = 100000000000) {
    return (
      <label>
        {title}
        <input
          type="number"
          required
          min={min}
          max={max}
          value={row[key] ?? min}
          onChange={(e) =>
            update(key, e.target.value === "" ? "" : Number(e.target.value))
          }
        />
      </label>
    );
  }
  return (
    <>
      <label>
        Produk terkait
        <select
          value={row.productId || ""}
          onChange={(e) => {
            const next = options.find((x) => x.id === e.target.value);
            update("productId", next?.id || "");
            update("productName", next?.name || "");
          }}
        >
          <option value="">Manual • tanpa perubahan stok</option>
          {row.productId && !p && (
            <option value={row.productId}>
              {row.productName} (diarsipkan)
            </option>
          )}
          {options.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
      </label>
      {number("quantity", "Jumlah unit", 1, 9999)}
      {row.service === 1 && (
        <div className="pair">
          <label>
            Mulai sewa
            <input
              type="date"
              required
              value={row.start || ""}
              onChange={(e) => {
                update("start", e.target.value);
                if (!row.end || e.target.value > row.end)
                  update("end", e.target.value);
              }}
            />
          </label>
          <label>
            Hari terakhir
            <input
              type="date"
              required
              min={row.start}
              value={row.end || ""}
              onChange={(e) => update("end", e.target.value)}
            />
          </label>
        </div>
      )}
      {!!p && (
        <div className="tip3">
          <p>
            {p.stock == null
              ? "Produk ini belum punya batas stok."
              : row.service
                ? "Unit terpakai selama pesanan diproses pada tanggal sewa."
                : "Stok berkurang untuk pesanan diproses dan selesai."}
          </p>
          {!!total && (
            <button
              type="button"
              className="linkPink"
              onClick={() => update("price", total)}
            >
              Gunakan total {money(total)} →
            </button>
          )}
        </div>
      )}
      <label>
        Pembayaran
        <select
          value={row.payment || "Belum bayar"}
          onChange={(e) => update("payment", e.target.value)}
        >
          {["Belum bayar", "DP", "Lunas", "Belum dicatat"].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      {row.payment === "DP" && number("paid", "DP diterima (Rp)", 1)}
      <div className="pair">
        {number("cost", "Modal (Rp)")}
        {number("expense", "Pengeluaran (Rp)")}
      </div>
    </>
  );
}
export function Invoice({ row, close }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog ref={ref} className="invoice3" onCancel={close}>
      <div className="panel">
        <div className="row">
          <div className="logo">
            <img src="/logo.svg" alt="" />
            TIXIE'S
          </div>
          <button aria-label="Tutup" className="round" onClick={close}>
            <X />
          </button>
        </div>
        <h3 className="mt-6">Invoice {row.invoice}</h3>
        <p>
          {show(row.date)} • {names[row.service]} • {row.status}
        </p>
        <div className="bill3">
          <b>{row.name}</b>
          <p>
            {row.productName || names[row.service]} × {row.quantity || 1}
          </p>
          {row.start && (
            <p>
              {show(row.start)} – {show(row.end)}
            </p>
          )}
        </div>
        <div className="row">
          <b>Total</b>
          <h4>{money(row.price)}</h4>
        </div>
        <div className="row my-3">
          Pembayaran<b>{row.payment || "Belum dicatat"}</b>
        </div>
        {row.payment !== "Belum dicatat" && (
          <>
            <div className="row">
              Dibayar<b>{money(row.paid || 0)}</b>
            </div>
            {row.status !== "Dibatalkan" && (
              <div className="row mt-3">
                Sisa tagihan<b>{money(row.price - (row.paid || 0))}</b>
              </div>
            )}
          </>
        )}
        <button className="btn dark w-full mt-6" onClick={() => window.print()}>
          <Printer />
          Cetak / Simpan PDF
        </button>
      </div>
    </dialog>
  );
}
function periodRange(mode, d) {
  if (mode === "Hari") return [d, d];
  if (mode === "Minggu") {
    const first = add(d, -((day(d).getUTCDay() + 6) % 7));
    return [first, add(first, 6)];
  }
  if (mode === "Tahun")
    return [d.slice(0, 4) + "-01-01", d.slice(0, 4) + "-12-31"];
  const first = d.slice(0, 7) + "-01";
  return [first, add(add(first, 32).slice(0, 7) + "-01", -1)];
}
export function Report({ rows, invoice }) {
  const [mode, choose] = useState("Bulan"),
    [d, set] = useState(dateID());
  const [first, last] = periodRange(mode, d),
    list = rows
      .filter((x) => first <= x.date && x.date <= last)
      .sort((a, b) => b.date.localeCompare(a.date));
  const done = list.filter((x) => x.status === "Selesai");
  const sales = sum(done, "price"),
    cost = sum(done, "cost"),
    expense = sum(done, "expense");
  const points = [];
  for (let cursor = first; cursor <= last; cursor = add(cursor, 1)) {
    const key = mode === "Tahun" ? cursor.slice(0, 7) : cursor;
    if (points.at(-1)?.key === key) continue;
    points.push({
      key,
      label:
        mode === "Tahun" ? show(cursor, { month: "short" }) : cursor.slice(-2),
      total: sum(
        done.filter((x) => x.date.startsWith(key)),
        "price",
      ),
    });
  }
  const max = Math.max(...points.map((x) => x.total), 1);
  return (
    <div id="report3" className="ledger3">
      <div className="row controls3">
        <select
          aria-label="Periode laporan"
          value={mode}
          onChange={(e) => choose(e.target.value)}
        >
          {["Hari", "Minggu", "Bulan", "Tahun"].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <input
          aria-label="Tanggal acuan"
          type="date"
          value={d}
          onChange={(e) => {
            if (e.target.value && e.target.value.length === 10)
              set(e.target.value);
          }}
        />
        <button className="btn light" onClick={() => exportCSV(list)}>
          <FileSpreadsheet />
          CSV Excel
        </button>
        <button className="btn dark" onClick={() => window.print()}>
          <Printer />
          PDF
        </button>
      </div>
      <section className="dashCard">
        <h3>
          {show(first)}
          {first !== last && " – " + show(last)}
        </h3>
        <p className="note mt-2">
          Berdasarkan tanggal pesanan • {done.length} selesai dari {list.length}{" "}
          pesanan
        </p>
        <div className="figures3">
          {[
            ["Omzet", sales],
            ["Modal", cost],
            ["Pengeluaran", expense],
            ["Laba", sales - cost - expense],
          ].map(([title, x]) => (
            <div key={title}>
              <small>{title}</small>
              <b>{money(x)}</b>
            </div>
          ))}
        </div>
        <h4>Grafik omzet</h4>
        <div className="plot3">
          {points.map((x) => (
            <div title={x.key + " • " + money(x.total)} key={x.key}>
              <i
                style={{ height: Math.max(2, (104 * x.total) / max) + "px" }}
              />
              <small>{x.label}</small>
            </div>
          ))}
        </div>
        <p className="note mt-3">
          Laba dihitung dari omzet pesanan selesai dikurangi modal dan
          pengeluaran yang dicatat pada pesanan tersebut. Pembayaran dihitung
          terpisah.
        </p>
      </section>
      <section className="dashCard">
        <div className="row">
          <h3>Rincian transaksi</h3>
          <small>
            Diterima{" "}
            {money(
              sum(
                list.filter((x) => x.status !== "Dibatalkan"),
                "paid",
              ),
            )}
          </small>
        </div>
        {!list.length && (
          <p className="note mt-4">Belum ada pesanan pada periode ini.</p>
        )}
        {list.map((x) => (
          <button key={x.id} className="recent" onClick={() => invoice(x)}>
            <span>
              {x.invoice} • {x.name}
              <small>
                {show(x.date)} • {names[x.service]} • {x.status} • {x.payment}
              </small>
            </span>
            {money(x.price)}
          </button>
        ))}
      </section>
    </div>
  );
}
export function Calendar({ data, edit }) {
  const [selected, pick] = useState(dateID()),
    [first, last] = periodRange("Bulan", selected);
  const orders = data.order.filter(
    (r) => r.service === 1 && r.status !== "Dibatalkan",
  );
  const entries = (d) => orders.filter((r) => r.start <= d && d <= r.end);
  const selectedRows = entries(selected);
  const unscheduled = orders.filter((x) => !x.start);
  return (
    <div className="ledger3">
      <section className="dashCard">
        <div className="row">
          <button
            className="round"
            aria-label="Bulan sebelumnya"
            onClick={() => pick(add(first, -1))}
          >
            <ChevronLeft />
          </button>
          <h3>{show(first, { month: "long", year: "numeric" })}</h3>
          <button
            className="round"
            aria-label="Bulan berikutnya"
            onClick={() => pick(add(last, 1))}
          >
            <ChevronRight />
          </button>
        </div>
        <div className="week3">
          {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((s) => (
            <small key={s}>{s}</small>
          ))}
          {Array.from({ length: (day(first).getUTCDay() + 6) % 7 }, (_, i) => (
            <span key={"sp" + i} />
          ))}
          {Array.from({ length: Number(last.slice(-2)) }, (_, i) => {
            const date = add(first, i),
              n = entries(date).length;
            return (
              <button
                key={date}
                aria-pressed={date === selected}
                onClick={() => pick(date)}
              >
                {i + 1}
                {!!n && (
                  <small>
                    {n} <span>sewa</span>
                  </small>
                )}
              </button>
            );
          })}
        </div>
        <button className="linkPink" onClick={() => pick(dateID())}>
          Hari ini
        </button>
      </section>
      <section className="dashCard">
        <div className="row">
          <h3>{show(selected)}</h3>
          <button
            className="linkPink"
            onClick={() =>
              edit("order", {
                service: 1,
                date: dateID(),
                status: "Menunggu",
                start: selected,
                end: selected,
              })
            }
          >
            + Catat sewa
          </button>
        </div>
        <p className="note my-3">
          Stok terpakai hanya saat status Diproses. Tandai Selesai saat unit
          kembali.
        </p>
        {data.product
          .filter((p) => p.rent && p.stock != null)
          .map((p) => (
            <p className="note" key={p.id}>
              {p.name} •{" "}
              {p.stock -
                sum(
                  selectedRows.filter(
                    (x) => x.status === "Diproses" && x.productId === p.id,
                  ),
                  "quantity",
                )}{" "}
              dari {p.stock} unit tersisa
            </p>
          ))}
        {!selectedRows.length && (
          <p className="empty mt-4">Tidak ada jadwal sewa pada tanggal ini.</p>
        )}
        {selectedRows.map((r) => (
          <button
            className="recent"
            key={r.id}
            onClick={() => edit("order", r)}
          >
            <span>
              {r.invoice} • {r.name}
              <small>
                {r.productName} × {r.quantity} • {r.status}
              </small>
              <small>
                {show(r.start)} – {show(r.end)}
              </small>
            </span>
            <ArrowRight />
          </button>
        ))}
        {unscheduled.length > 0 && (
          <h4 className="mt-5">Perlu dilengkapi tanggalnya</h4>
        )}
        {unscheduled.map((x) => (
          <button
            className="recent"
            key={x.id}
            onClick={() => edit("order", x)}
          >
            {x.name}
            <CalendarDays />
          </button>
        ))}
      </section>
    </div>
  );
}
export function History({ data, send, busy }) {
  const [error, set] = useState("");
  async function save() {
    try {
      const result = await backup();
      download(
        "Tixie-backup-" + dateID() + ".json",
        JSON.stringify(result, null, 2),
        "application/json",
      );
      set("");
    } catch {
      set("Cadangan belum bisa diunduh. Coba lagi.");
    }
  }
  return (
    <div className="ledger3">
      <section className="dashCard">
        <div className="row">
          <h3>Arsip pesanan</h3>
          <button className="linkPink" onClick={save}>
            <Download size={16} /> Cadangan JSON
          </button>
        </div>
        <p className="note my-3">
          Cadangan berisi semua transaksi, arsip, dan riwayat. Simpan berkas di
          tempat privat.
        </p>
        {error && <p role="alert">{error}</p>}
        {!data.archive.length && <p>Belum ada pesanan yang diarsipkan.</p>}
        {data.archive.map((x) => (
          <button
            className="recent"
            key={x.id}
            disabled={busy}
            onClick={() => {
              if (
                confirm("Pulihkan pesanan dan hitung kembali omzet serta stok?")
              )
                send({ kind: "order", action: "restore", row: x });
            }}
          >
            <span>
              {x.invoice} • {x.name}
              <small>
                {x.status} • {money(x.price)}
              </small>
            </span>
            <b className="linkPink">
              <RotateCcw size={16} /> Pulihkan
            </b>
          </button>
        ))}
      </section>
      <section className="dashCard">
        <h3>Aktivitas transaksi</h3>
        <p className="note my-3">80 perubahan terbaru • WIB</p>
        {!data.events.length && <p>Belum ada perubahan.</p>}
        {data.events.map((e) => (
          <div className="recent" key={e.revision}>
            <span>
              {e.action} • {e.invoice} • {e.snapshot.name}
              <small>
                {new Date(e.changed_at).toLocaleString("id-ID", {
                  timeZone: "Asia/Jakarta",
                })}{" "}
                • {e.snapshot.status} • {e.snapshot.payment}
              </small>
            </span>
            {money(e.snapshot.price)}
          </div>
        ))}
      </section>
    </div>
  );
}
