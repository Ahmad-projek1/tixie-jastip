import Store from "../store";
export const dynamic = "force-dynamic";
export const metadata = { title: "Katalog Jastip | TIXIE'S" };
export default function Page() {
  return <Store mode="jastip" />;
}
