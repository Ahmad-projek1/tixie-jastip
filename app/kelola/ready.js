export function isLocalPreview() {
  return (
    !process.env.VERCEL &&
    !process.env.RUST_API &&
    (process.env.ADMIN_SETUP === "local" ||
      process.env.NODE_ENV !== "production")
  );
}

export function requiresAuth() {
  return Boolean(
    !isLocalPreview() ||
    process.env.ADMIN_PASSWORD ||
    process.env.ADMIN_SETUP === "local",
  );
}

export function ready() {
  if (isLocalPreview()) return true;
  return Boolean(
    process.env.RUST_API &&
    process.env.CATALOG_TOKEN &&
    (process.env.ADMIN_PASSWORD ||
      (!process.env.VERCEL && process.env.ADMIN_SETUP === "local")),
  );
}
