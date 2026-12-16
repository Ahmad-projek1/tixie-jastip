import {ready} from "./ready";
export const dynamic="force-dynamic";
export const metadata = {
  title: "Kelola • TIXIE'S",
  robots: { index: false, follow: false },
};
export default function Layout({ children }) {
  if(!ready()) return <main className="wrap py-16"><h2>TIXIE&apos;S</h2><p className="my-5">Panel admin belum aktif. Koneksi server dan akses admin perlu dikonfigurasi.</p><a className="primary" href="/">Kembali ke toko</a></main>;
  return children;
}
