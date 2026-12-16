import {ready} from "../ready";
import { cookies } from "next/headers";
import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
  randomUUID,
} from "node:crypto";
import fs from "node:fs";
const sessions = new Map(),
  attempts = [];
const file = ".admin-hash";
const json = (data, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const setup = () =>
  !process.env.ADMIN_PASSWORD &&
  process.env.ADMIN_SETUP === "local" &&
  !fs.existsSync(file);
const active = (id) => sessions.get(id) > Date.now();
export async function GET() {
  if(!ready()) return json({error:"Panel belum aktif."},503);
  const id = (await cookies()).get("tixieAdmin")?.value;
  if (!active(id)) return json({ setup: setup() });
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
  if(!ready()) return json({error:"Panel belum aktif."},503);
  if (req.headers.get("x-tixie") !== "1") return json({}, 403);
  const jar = await cookies(),
    id = jar.get("tixieAdmin")?.value;
  const { action, password, kind, record } = await req.json();
  if (action === "logout") {
    sessions.delete(id);
    jar.delete("tixieAdmin");
    return json({});
  }
  if (action === "login" || action === "setup") {
    while (attempts.length && attempts[0] < Date.now() - 60000)
      attempts.shift();
    if (attempts.length >= 8)
      return json({ error: "Coba lagi dalam satu menit." }, 429);
    attempts.push(Date.now());
    if (
      typeof password !== "string" ||
      password.length < 12 ||
      password.length > 128
    )
      return json({ error: "Gunakan 12–128 karakter." }, 400);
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
    const key = randomBytes(32).toString("hex");
    sessions.set(key, Date.now() + 8 * 3600000);
    jar.set("tixieAdmin", key, {
      httpOnly: true,
      secure: !req.nextUrl.hostname.includes("localhost"),
      sameSite: "lax",
      path: "/kelola",
      maxAge: 28800,
    });
    return json({});
  }
  if (!active(id))
    return json({ error: "Sesi berakhir. Muat ulang untuk masuk." }, 401);
  if (
    !["products", "ads", "rentals", "rentalads"].includes(kind) ||
    !["save", "delete"].includes(action)
  )
    return json({}, 400);
  const { id: sku, ...item } = record;
  if (action === "save") {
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
      ((optional && !item.image) ||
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
  return r.ok ? json({}) : json({ error: "Perubahan gagal disimpan." }, 502);
}
