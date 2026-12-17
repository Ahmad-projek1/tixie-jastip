import { useRef, useState } from "react";
import {
  Radio,
  ShoppingBag,
  BatteryCharging,
  ArrowUpRight,
  X,
} from "lucide-react";
const names = {
  campaign: "Campaign",
  steps: "Cara Order",
  reviews: "Testimoni",
  gallery: "Galeri",
  faq: "FAQ",
};
const picture = (x) => (x.image.includes(":") ? x.image : "/" + x.image);
export function Nav({ rent, group }) {
  return (
    <nav className="wrap links">
      <a className={!rent ? "selected" : ""} href="/">
        <ShoppingBag size={16} />
        Jastip
      </a>
      <a className={rent ? "selected" : ""} href="/rental">
        <BatteryCharging size={19} />
        Rental Powerbank
      </a>
      {Object.entries(names).map(([id, label]) => (
        <a key={id} href={"#" + id}>
          {label}
        </a>
      ))}
      <a href={group}>
        <Radio size={16} />
        Saluran WA
      </a>
    </nav>
  );
}
export function Info({ rent, content, group, invite }) {
  const [active, A] = useState(),
    d = useRef();
  return (
    <>
      {Object.entries(names).map(([id, label]) => {
        const rows = content.filter((x) => x.section === id);
        if (id === "steps") rows.sort((a, b) => a.order - b.order);
        return (
          <section className="blockInfo" key={id} id={id}>
            <h2>
              {id === "reviews" && !rent ? "Testimoni Jastip & Rental" : label}
            </h2>
            <div className={id === "faq" ? "space-y-3" : "infoGrid"}>
              {!rows.length && (
                <p className="text-sm opacity-75">
                  Belum ada {label.toLowerCase()}.
                </p>
              )}
              {rows.map((x, i) => {
                const key = String(x.rent) + x.id;
                if (id === "faq")
                  return (
                    <details key={key}>
                      <summary>{x.name}</summary>
                      <p>{x.description}</p>
                    </details>
                  );
                if (id === "gallery")
                  return (
                    <button
                      key={key}
                      className="text-left"
                      onClick={() => {
                        A(x);
                        d.current.showModal();
                      }}
                    >
                      <img loading="lazy" src={picture(x)} alt={x.name} />
                      <small>{x.demo ? "Foto contoh · Unsplash" : ""}</small>
                      <b>{x.name}</b>
                      <p>{x.description}</p>
                    </button>
                  );
                return (
                  <div key={key}>
                    {x.image && <img src={picture(x)} alt="" loading="lazy" />}
                    {id === "steps" && (
                      <span className="chip active mb-3">{i + 1}</span>
                    )}
                    {id === "reviews" && (
                      <small>
                        {x.rent ? "Rental Powerbank" : "Jastip"}
                        {x.demo ? " · Testimoni contoh" : ""}
                      </small>
                    )}
                    {x.demo && id === "campaign" && (
                      <small>Contoh campaign</small>
                    )}
                    <b>{x.name}</b>
                    <p>{x.description}</p>
                    {id === "campaign" && (
                      <a className="chip mt-4" href={x.link || "#katalog"}>
                        {x.link ? "Lihat detail" : "Lihat katalog"}{" "}
                        <ArrowUpRight size={14} />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
      <a href={group} className="primary mt-8">
        <Radio size={17} />
        {invite ? "Ikuti Saluran WhatsApp" : "Minta tautan saluran WhatsApp"}
      </a>
      <dialog
        ref={d}
        className="backdrop:bg-zinc-950/40 backdrop:backdrop-blur-sm bg-transparent p-0 m-auto max-w-lg w-[calc(100%-2rem)] rounded-3xl"
        onClick={(e) => {
          if (e.target === d.current) d.current.close();
        }}
      >
        <div className="rounded-3xl bg-white border border-pink-100 p-5 sm:p-6 w-full shadow-xl relative max-h-[90vh] overflow-y-auto">
          <button
            aria-label="Tutup foto"
            className="absolute top-3 right-3 min-w-[44px] min-h-[44px] flex items-center justify-center p-2.5 rounded-full hover:bg-pink-50 text-zinc-500 hover:text-zinc-900 transition-colors"
            onClick={() => d.current.close()}
          >
            <X size={20} />
          </button>
          {active && (
            <figure>
              <img
                className="w-full max-h-[65vh] object-contain rounded-2xl bg-pink-50/40"
                src={picture(active)}
                alt={active.name}
              />
              <figcaption className="pt-4 text-sm text-zinc-700 leading-relaxed">
                {active.demo && (
                  <small className="block text-xs text-zinc-500 mb-1">
                    Foto contoh · Unsplash
                  </small>
                )}
                <strong className="text-zinc-900">{active.name}</strong>{" "}
                {active.description}
              </figcaption>
            </figure>
          )}
        </div>
      </dialog>
    </>
  );
}
