import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/nunito";
import "./style.css";
export const metadata = {
  icons: { icon: "/logo.svg" },
  title: "TIXIE'S | Jastip & Rental Powerbank",
};
export default function Layout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
