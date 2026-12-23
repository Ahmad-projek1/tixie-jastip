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
export async function adminRequest(body, previous) {
  if (previous?.localPreview && body?.kind)
    return editPreview(previous.store, body);
  if (body?.kind === "order") {
    if (previous.unreadable)
      throw Error(
        "Pesanan di browser ini tidak bisa dibuka. Periksa konfigurasi admin.",
      );
    if ((localStorage.getItem(key) || "") !== previous.vault)
      throw Error("Pesanan berubah di tab lain. Muat ulang halaman.");
    const value = await call({ ...body, vault: previous.vault });
    localStorage.setItem(key, value.vault);
    return {
      ...previous,
      vault: value.vault,
      store: { ...previous.store, order: value.rows },
    };
  }
  if (body) await call(body.kind ? toRecord(body) : body);
  if (body?.action === "logout") return { store: null, setup: false };
  const data = await call();
  if (!data.products) return { setup: !!data.setup, store: null };
  const store = { ...catalog(data), order: [] };
  if (data.localPreview)
    return {
      store:
        JSON.parse(localStorage.getItem("tixies-local-admin") || "null") ||
        store,
      localPreview: true,
    };
  try {
    const vault = localStorage.getItem(key) || "";
    if (vault)
      store.order = (await call({ kind: "order", action: "load", vault })).rows;
    return { store, vault };
  } catch (error) {
    if (error.status === 401) throw error;
    return { store, unreadable: true };
  }
}
