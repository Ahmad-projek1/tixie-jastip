import { orders } from "./orders";
import { ready, isLocalPreview } from "../ready";
import sample from "../../sample.json";
import demo from "../../demo.json";
import { cookies } from "next/headers";
import {
  randomBytes,
  createHmac,
  scryptSync,
  timingSafeEqual,
  randomUUID,
} from "node:crypto";
import fs from "node:fs";
const attempts = [];
const file = ".admin-hash";
const json = (data, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const setup = () =>
  !process.env.VERCEL &&
  !process.env.ADMIN_PASSWORD &&
  process.env.ADMIN_SETUP === "local" &&
  !fs.existsSync(file);
// The signed cookie can be checked by any Vercel instance.
function sign(payload) {
  return createHmac(
    "sha256",
    process.env.CATALOG_TOKEN || process.env.ADMIN_PASSWORD || "local",
  )
    .update("tixies/admin/v1:")
    .update(process.env.ADMIN_PASSWORD || "local")
    .update(":" + payload)
    .digest("hex");
}
function active(id) {
  if (!id || !/^\d{13}\.[a-f0-9]{32}\.[a-f0-9]{64}$/.test(id)) return false;
  const [expires, nonce, mac] = id.split(".");
  return (
    Number(expires) > Date.now() &&
    timingSafeEqual(Buffer.from(mac), Buffer.from(sign(expires + "." + nonce)))
  );
}
const localRentals = [
  {
    id: "rental-demo-1",
    name: "Anker PowerCore 10.000 mAh PD",
    price: 35000,
    status: "Tersedia",
    variants: ["10.000 mAh", "Fast Charge 22.5W"],
    image: "193.png",
    date: "2026-05-25",
    color: "#fce5eb",
    demo: true,
  },
  {
    id: "rental-demo-2",
    name: "Baseus Bipow 20.000 mAh",
    price: 50000,
    status: "Tersedia",
    variants: ["20.000 mAh", "USB-C PD 20W"],
    image: "174.png",
    date: "2026-05-24",
    color: "#e5f3f7",
    demo: true,
  },
];

export async function GET() {
  if (!ready()) return json({ error: "Panel belum aktif." }, 503);
  const id = (await cookies()).get("tixieAdmin")?.value;
  if (!active(id)) return json({ setup: setup() });
  if (isLocalPreview()) {
    return json({
      localPreview: true,
      products: sample.map((p, i) => ({ ...p, id: p.id || `sample-${i + 1}` })),
      ads: demo.ads || [],
      rentals: demo.rentals?.length ? demo.rentals : localRentals,
      rentalads: demo.rentalads || [],
    });
  }
  const [products, ads, rentals, rentalads] = await Promise.all(
    ["products", "ads", "rentals", "rentalads"].map(async (k) => {
      const r = await fetch(process.env.RUST_API + "/" + k, {
        cache: "no-store",
      });
      if (!r.ok) throw Error();
      return r.json();
    }),
  );
  return json({ products, ads, rentals, rentalads });
}
export async function POST(req) {
  if (!ready()) return json({ error: "Panel belum aktif." }, 503);
  if (req.headers.get("x-tixie") !== "1") return json({}, 403);
  const jar = await cookies(),
    id = jar.get("tixieAdmin")?.value;
  const input = await req.json().catch(() => null);
  if (!input) return json({}, 400);
  const { action, password, kind, record } = input;
  if (action === "logout") {
    const secure =
      !!process.env.VERCEL ||
      req.headers.get("x-forwarded-proto") === "https"
        ? "; Secure"
        : "";
    const headers = new Headers({ "Cache-Control": "no-store" });
    headers.append(
      "Set-Cookie",
      `tixieAdmin=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax${secure}`,
    );
    headers.append(
      "Set-Cookie",
      `tixieAdmin=; Path=/kelola; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax${secure}`,
    );
    return Response.json({}, { status: 200, headers });
  }
  if (action === "login" || action === "setup") {
    while (attempts.length && attempts[0] < Date.now() - 60000)
      attempts.shift();
    if (attempts.length >= 8)
      return json({ error: "Coba lagi dalam satu menit." }, 429);
    attempts.push(Date.now());
    const minLength = action === "setup" ? 12 : 1;
    if (
      typeof password !== "string" ||
      password.length < minLength ||
      password.length > 128
    )
      return json(
        {
          error:
            action === "setup"
              ? "Gunakan 12–128 karakter."
              : "Masukkan kata sandi.",
        },
        400,
      );
    if (action === "setup" && setup()) {
      const salt = randomBytes(16).toString("hex");
      fs.writeFileSync(
        file,
        salt + ":" + scryptSync(password, salt, 64).toString("hex"),
        { flag: "wx", mode: 0o600 },
      );
    }
    let ok = false;
    if (process.env.ADMIN_PASSWORD)
      ok = process.env.ADMIN_PASSWORD === password;
    else if (fs.existsSync(file)) {
      const [salt, hash] = fs.readFileSync(file, "utf8").split(":");
      ok = timingSafeEqual(
        scryptSync(password, salt, 64),
        Buffer.from(hash, "hex"),
      );
    }
    if (!ok)
      return json(
        { error: "Kata sandi salah atau akun belum disiapkan." },
        401,
      );
    const payload =
      Date.now() + 8 * 3600000 + "." + randomBytes(16).toString("hex");
    const key = payload + "." + sign(payload);
    jar.set("tixieAdmin", key, {
      httpOnly: true,
      secure:
        !!process.env.VERCEL ||
        req.headers.get("x-forwarded-proto") === "https",
      sameSite: "lax",
      path: "/",
      maxAge: 28800,
    });
    return json({});
  }
  if (!active(id))
    return json({ error: "Sesi berakhir. Muat ulang untuk masuk." }, 401);
  if (isLocalPreview()) {
    return json({ ok: true, localPreview: true });
  }
  if (kind === "order") return orders(input, json);
  if (
    !["products", "ads", "rentals", "rentalads"].includes(kind) ||
    !["save", "delete"].includes(action)
  )
    return json({}, 400);
  if (!record || typeof record !== "object") return json({}, 400);
  const { id: sku, ...item } = record;
  if (action === "save") {
    delete item.available;
    if (
      item.stock != null &&
      (!Number.isSafeInteger(item.stock) ||
        item.stock < 0 ||
        item.stock > 999999)
    )
      return json(
        { error: "Stok harus berupa bilangan bulat antara 0 dan 999.999." },
        400,
      );
    const section = item.section || "ads";
    const optional =
      kind.endsWith("ads") &&
      ["reviews", "steps", "faq", "campaign", "group"].includes(section);
    if (
      section === "group" &&
      !/^https:\/\/(www\.)?whatsapp\.com\/channel\/[a-zA-Z0-9_-]+\/?(\?.*)?$/.test(
        item.link,
      )
    )
      return json({ error: "Gunakan https://whatsapp.com/channel/..." }, 400);
    if (kind === "rentals" && item.status === "Pre-Order") return json({}, 400);
    const valid =
      typeof item.name === "string" &&
      item.name.trim() &&
      item.name.length <= 90 &&
      typeof item.image === "string" &&
      (((optional ||
        kind === "products" ||
        kind === "rentals" ||
        section === "ads") &&
        !item.image) ||
        /^(https:\/\/|data:image\/(png|webp|jpeg);base64,|[\w-]+\.(png|jpg|webp)$)/.test(
          item.image,
        )) &&
      item.image.length < 1400000 &&
      typeof item.date === "string";
    const details = kind.endsWith("ads")
      ? typeof item.description === "string" &&
        (!item.link || /^https:\/\//.test(item.link))
      : Number.isSafeInteger(item.price) &&
        item.price > 0 &&
        Array.isArray(item.variants) &&
        item.variants.every((v) => typeof v === "string") &&
        ["Pre-Order", "Tersedia", "Tidak Tersedia"].includes(item.status);
    if (!valid || !details)
      return json(
        { error: "Periksa data, harga, gambar, dan tautan HTTPS." },
        400,
      );
  }
  const r = await fetch(process.env.RUST_API + "/" + kind, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + process.env.CATALOG_TOKEN,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id: sku || randomUUID(),
      item,
      delete: action === "delete",
    }),
  });
  if (r.status === 409)
    return json(
      {
        error:
          "Ada pesanan terkait. Periksa stok atau selesaikan pesanan sebelum menghapus produk.",
      },
      409,
    );
  return r.ok ? json({}) : json({ error: "Perubahan gagal disimpan." }, 502);
}
