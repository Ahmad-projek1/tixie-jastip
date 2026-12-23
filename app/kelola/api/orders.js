import {
  createCipheriv,
  createDecipheriv,
  hkdfSync,
  randomBytes,
  randomUUID,
} from "node:crypto";
import { stages, dateID } from "../../common";
function key() {
  return hkdfSync(
    "sha256",
    process.env.CATALOG_TOKEN,
    "tixies",
    "browser-ledger-v1",
    32,
  );
}
function seal(rows) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([
    cipher.update(JSON.stringify(rows), "utf8"),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64");
}
function open(value) {
  if (!value) return [];
  const buf = Buffer.from(value, "base64");
  const decipher = createDecipheriv("aes-256-gcm", key(), buf.subarray(0, 12));
  decipher.setAuthTag(buf.subarray(12, 28));
  return JSON.parse(
    Buffer.concat([
      decipher.update(buf.subarray(28)),
      decipher.final(),
    ]).toString("utf8"),
  );
}
// Only the signed-in admin can open a device's private order records.
export function orders({ action, vault, row }, json) {
  let rows;
  try {
    rows = open(vault);
  } catch {
    return json(
      {
        error:
          "Data pesanan perangkat ini tidak dapat dibuka. Katalog masih bisa dikelola.",
      },
      422,
    );
  }
  if (action === "load") return json({ rows });
  if (!row || !["save", "remove"].includes(action))
    return json({ error: "Permintaan tidak valid." }, 400);
  const i = rows.findIndex((r) => r.id === row.id);
  if ((row.id || action === "remove") && i < 0)
    return json({ error: "Pesanan tidak ditemukan." }, 404);
  if (action === "remove") rows.splice(i, 1);
  else {
    const { service, status, date, name, price } = row;
    if (
      ![0, 1].includes(service) ||
      !stages.includes(status) ||
      !/^\d{4}-\d\d-\d\d$/.test(date) ||
      !Number.isFinite(Date.parse(date)) ||
      date > dateID() ||
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 100 ||
      !Number.isSafeInteger(price) ||
      price < 1 ||
      price > 100000000000
    )
      return json({ error: "Periksa isian pesanan." }, 400);
    const item = {
      id: row.id || randomUUID(),
      name: name.trim(),
      date,
      status,
      service,
      price,
    };
    if (i < 0) rows.unshift(item);
    else rows[i] = item;
  }
  const next = seal(rows);
  if (next.length > 2500000)
    return json({ error: "Penyimpanan pesanan penuh." }, 413);
  return json({ vault: next, rows });
}
