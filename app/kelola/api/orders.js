import { createDecipheriv, hkdfSync, randomUUID } from "node:crypto";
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
function validDate(d) {
  return (
    typeof d === "string" &&
    /^\d{4}-\d\d-\d\d$/.test(d) &&
    Number.isFinite(Date.parse(d)) &&
    new Date(d).toISOString().slice(0, 10) === d
  );
}
function assert(ok, message) {
  if (!ok) throw new Error(message);
}
function normalize(row, legacy = false) {
  const {
    name,
    date,
    status,
    service,
    price,
    quantity = 1,
    paid = 0,
    cost = 0,
    expense = 0,
    productId = "",
    productName = "",
  } = row;
  const payment = legacy ? "Belum dicatat" : row.payment;
  assert(
    [0, 1].includes(service) &&
      stages.includes(status) &&
      validDate(date) &&
      date <= dateID() &&
      typeof name === "string" &&
      name.trim() &&
      name.length <= 100,
    "Periksa referensi, layanan, status, dan tanggal pesanan.",
  );
  assert(
    [price, cost, expense, paid].every(
      (n) => Number.isSafeInteger(n) && n >= 0 && n <= 100000000000,
    ) && price > 0,
    "Periksa total, biaya dan pembayaran.",
  );
  assert(
    ["Belum dicatat", "Belum bayar", "DP", "Lunas"].includes(payment),
    "Pilih status pembayaran.",
  );
  assert(
    payment !== "DP" || (paid > 0 && paid < price),
    "DP harus lebih dari nol dan kurang dari total pesanan.",
  );
  assert(
    Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= 9999,
    "Jumlah harus antara 1 dan 9.999.",
  );
  assert(
    !productId ||
      new RegExp("^" + service + ":[A-Za-z0-9._-]+$").test(productId),
    "Pilih produk sesuai layanan.",
  );
  assert(
    typeof productName === "string" && productName.length <= 150,
    "Periksa nama produk.",
  );
  const result = {
    ...identity(row),
    name: name.trim(),
    date,
    status,
    service,
    price,
    quantity,
    payment,
    paid: payment === "Lunas" ? price : payment === "DP" ? paid : 0,
    cost,
    expense,
    productId,
    productName,
  };
  if (service === 1 && !legacy) {
    assert(
      validDate(row.start) && validDate(row.end) && row.start <= row.end,
      "Tentukan tanggal mulai dan akhir sewa.",
    );
    result.start = row.start;
    result.end = row.end;
  }
  return result;
}
function identity(row) {
  const id = row.id || randomUUID(),
    version = row.version ?? 0;
  assert(
    /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id) &&
      Number.isSafeInteger(version) &&
      version >= 0,
    "Muat ulang pesanan sebelum melanjutkan.",
  );
  return { id, version };
}
export async function orders(input, json) {
  const { action, vault, row, since } = input;
  const payload = { action };
  if (
    !["load", "import", "save", "remove", "restore", "backup"].includes(action)
  )
    return json({ error: "Tindakan tidak valid." }, 400);
  if ((vault || (row?.id && !row.version)) && action !== "import")
    return json(
      {
        error:
          "Versi dashboard berubah. Muat ulang untuk mengimpor catatan perangkat.",
      },
      409,
    );
  if (action === "load" && Number.isSafeInteger(since)) payload.since = since;
  if (action === "import") {
    try {
      payload.rows = open(vault).map((row) => normalize(row, true));
    } catch {
      return json(
        {
          error:
            "Catatan lama tidak bisa dibaca. Salinan di browser tetap utuh.",
        },
        422,
      );
    }
  } else if (["save", "remove", "restore"].includes(action)) {
    if (!row || (row.id && !row.version))
      return json({ error: "Muat ulang sebelum mengubah pesanan." }, 409);
    try {
      payload.row = action === "save" ? normalize(row) : identity(row);
    } catch (error) {
      return json({ error: error.message }, 400);
    }
  }
  try {
    const response = await fetch(process.env.RUST_API + "/admin/ledger", {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(22000),
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + process.env.CATALOG_TOKEN,
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw Error();
    const result = await response.json();
    return result.error ? json(result, 409) : json(result);
  } catch {
    return json(
      {
        error:
          "Data pesanan tidak dapat dimuat. Periksa koneksi dan sinkronkan ulang.",
      },
      503,
    );
  }
}
