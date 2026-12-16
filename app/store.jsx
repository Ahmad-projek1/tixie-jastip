import Shop from "./shop";
import sample from "./sample.json";
export default async function Store({ rent = false }) {
  const api = process.env.RUST_API;
  async function read(key) {
    if (!api) return key === "products" ? sample : [];
    const r = await fetch(api + "/" + key, { cache: "no-store" });
    if (!r.ok) throw Error("Data toko tidak tersedia");
    return r.json();
  }
  const [products, all, other] = await Promise.all([
    read(rent ? "rentals" : "products"),
    read(rent ? "rentalads" : "ads"),
    rent ? [] : read("rentalads"),
  ]);
  const content = all
    .filter((x) => x.section && x.section !== "ads")
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((x) => ({ ...x, rent }));
  content.push(
    ...other
      .filter((x) => x.section === "reviews")
      .map((x) => ({ ...x, rent: true })),
  );
  return (
    <Shop
      products={rent ? products.filter((x) => !x.demo) : products}
      ads={all.filter((x) => !x.section || x.section === "ads")}
      rent={rent}
      content={content}
      phone={process.env.WA_NUMBER || "6281310783182"}
    />
  );
}
