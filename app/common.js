export const names = ["Jastip", "Rental", "Beranda"];
export const statuses = ["Tersedia", "Pre-Order", "Tidak Tersedia"];
export const stages = ["Menunggu", "Diproses", "Selesai", "Dibatalkan"];
export const money = (n) => "Rp" + Number(n).toLocaleString("id-ID");
export const dateID = () =>
  new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
export function photo(s) {
  return s?.startsWith("data:image/") || s?.startsWith("https://")
    ? s
    : "/" + (s || "logo.svg");
}
export function fallback(event) {
  const img = event.target;
  if (img.tagName === "IMG" && img.getAttribute("src") !== "/logo.svg")
    img.src = "/logo.svg";
}
export function catalog({
  products = [],
  rentals = [],
  ads = [],
  rentalads = [],
}) {
  const result = {
    product: [],
    banner: [],
    gallery: [],
    reviews: [],
    faq: [],
    campaign: [],
    group: [],
    steps: [],
  };
  for (const [service, rows] of [products, rentals].entries()) {
    for (const p of rows) {
      result.product.push({
        ...p,
        id: service + ":" + p.id,
        sku: p.id,
        service,
        rent: service === 1,
        variants: p.variants || [],
        image: p.image || "",
        color: p.color || (service ? "#efe9ff" : "#ffe8ef"),
      });
    }
  }
  for (const [service, rows] of [ads, rentalads].entries()) {
    for (const a of rows) {
      const kind = !a.section || a.section === "ads" ? "banner" : a.section;
      if (
        ![
          "banner",
          "gallery",
          "reviews",
          "faq",
          "campaign",
          "group",
          "steps",
        ].includes(kind)
      )
        continue;
      result[kind].push({
        ...a,
        id: service + ":" + a.id,
        sku: a.id,
        service:
          kind === "banner" && service === 0 && a.placement === "home"
            ? 2
            : service,
        link: /^https:\/\//.test(a.link) ? a.link : "",
      });
    }
  }
  for (const rows of Object.values(result))
    rows.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  result.steps.sort((a, b) => (a.order || 0) - (b.order || 0));
  return result;
}
