export function ready() {
  return Boolean(process.env.RUST_API && process.env.CATALOG_TOKEN &&
    (process.env.ADMIN_PASSWORD || (!process.env.VERCEL && process.env.ADMIN_SETUP === "local")));
}
