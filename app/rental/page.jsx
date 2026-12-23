import Store from "../store";
export const dynamic = "force-dynamic";
export const metadata = { title: "Rental Powerbank | TIXIE'S" };
export default function Page() {
  return <Store mode="rental" />;
}
