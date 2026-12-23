import { catalog } from "../common";
const key = "tixies-order-v1";
async function call(body) {
  const r = await fetch(
    "/kelola/api",
    body
      ? {
          method: "POST",
          headers: { "content-type": "application/json", "x-tixie": "1" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  const result = await r.json().catch(() => ({}));
  if (!r.ok)
    throw Object.assign(
      Error(result.error || "Gagal mengakses toko. Coba lagi."),
      { status: r.status },
    );
  return result;
}
function toRecord({ kind, row, action }) {
  const { id, sku, rent, service, ...item } = row;
  const product = kind === "product",
    rental = service === 1;
  const table = product
    ? rental
      ? "rentals"
      : "products"
    : rental
      ? "rentalads"
      : "ads";
  const record = {
    ...item,
    id: sku,
    image: item.image || "",
    date: item.date || new Date().toISOString(),
  };
  if (!product) {
    record.section = kind === "banner" ? "ads" : kind;
    record.description = record.description || "";
    if (kind === "banner")
      record.placement = service === 2 ? "home" : "service";
  }
  return {
    kind: table,
    record,
    action: action === "remove" ? "delete" : "save",
  };
}
function editPreview(store, body) {
  const { kind, row, action } = body;
  const records = store[kind].filter((x) => x.id !== row.id);
  if (action !== "remove")
    records.unshift({
      ...row,
      id: row.id || crypto.randomUUID(),
      rent: row.service === 1,
      image: row.image || "",
      date: row.date || new Date().toISOString(),
    });
  const next = { ...store, [kind]: records };
  localStorage.setItem("tixies-local-admin", JSON.stringify(next));
  return { localPreview: true, store: next };
}
function legacy() {
  try {
    const vault = localStorage.getItem(key);
    return vault && localStorage.getItem(key + "-migrated") !== vault
      ? vault
      : null;
  } catch {
    return null;
  }
}
export function mergeLedger(session, ledger) {
  const next = { ...session, synced: Date.now(), syncError: false };
  if (ledger.unchanged) return next;
  if (!Array.isArray(ledger.rows)) throw Error("Data transaksi tidak lengkap.");
  const order = ledger.rows.filter((r) => !r.archived);
  const product = session.store.product.map((p) => {
    if (p.stock == null) return p;
    const today = new Date(Date.now() + 25200000).toISOString().slice(0, 10);
    const used = order
      .filter(
        (r) =>
          r.productId === p.id &&
          (p.rent
            ? r.status === "Diproses" && r.start <= today && today <= r.end
            : ["Diproses", "Selesai"].includes(r.status)),
      )
      .reduce((n, r) => n + r.quantity, 0);
    return { ...p, available: Math.max(0, p.stock - used) };
  });
  return {
    ...next,
    revision: ledger.revision,
    imported: ledger.imported,
    store: {
      ...session.store,
      order,
      product,
      archive: ledger.rows.filter((r) => r.archived),
      events: ledger.events,
    },
  };
}
export const readLedger = (since) =>
  call({ kind: "order", action: "load", since });
export const backup = () => call({ kind: "order", action: "backup" });
export async function adminRequest(body, previous) {
  if (previous?.localPreview && body?.kind)
    return editPreview(previous.store, body);
  if (body?.kind === "order") {
    const importing = body.action === "import";
    const vault = importing ? legacy() : undefined;
    if (importing && !vault) throw Error("Tidak ada data lama untuk diimpor.");
    const result = await call({ ...body, vault });
    if (importing) {
      try {
        localStorage.setItem(key + "-migrated", vault);
      } catch {
        /* UUID transaksi mencegah impor ulang. */
      }
    }
    return {
      ...mergeLedger(previous, result),
      hasLegacy: importing ? false : previous.hasLegacy,
    };
  }
  if (body) await call(body.kind ? toRecord(body) : body);
  if (body?.action === "logout") return { store: null, setup: false };
  const data = await call();
  if (!data.products) return { setup: !!data.setup, store: null };
  const store = { ...catalog(data), order: [], archive: [], events: [] };
  if (data.localPreview)
    return {
      store: {
        ...store,
        ...JSON.parse(localStorage.getItem("tixies-local-admin") || "null"),
      },
      localPreview: true,
    };
  const base = { store, hasLegacy: !!legacy() };
  try {
    return mergeLedger(base, await readLedger());
  } catch (error) {
    if (error.status === 401) throw error;
    return { ...base, syncError: true };
  }
}
