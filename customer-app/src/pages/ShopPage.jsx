/** Shop: beauty products from every salon, in stock for pickup. Category chips, promo banner, sort by distance or price. No delivery. */
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  LuSearch,
  LuX,
  LuPackage,
  LuShoppingCart,
  LuArrowRight,
  LuStore,
  LuWallet,
} from "react-icons/lu";
import { BsHandbagFill } from "react-icons/bs";
import { useApi } from "../lib/useApi.js";
import { useCart } from "../lib/cart.jsx";
import { useLocation2, nearest } from "../lib/location.jsx";
import { ProductCard } from "../components/ProductCard.jsx";
import { Empty, ErrorBox, Header, Page, cx } from "../components/ui.jsx";
import { LocationButton } from "./HomePage.jsx";
import shopBanner from "../assets/shop-banner.png";

/** Category chips. Products are matched by these words in their name, brand or category text. */
const CATS = [
  { id: "", label: "All" },
  {
    id: "hair",
    label: "Hair Care",
    re: /hair|shampoo|conditioner|serum|mask|keratin|oil/i,
  },
  {
    id: "skin",
    label: "Skin Care",
    re: /skin|face|facial|cream|cleanser|moistur|sunscreen|lotion|scrub/i,
  },
  {
    id: "makeup",
    label: "Makeup",
    re: /makeup|lipstick|foundation|kajal|eyeliner|mascara|compact|nail/i,
  },
  {
    id: "tools",
    label: "Tools",
    re: /dryer|brush|comb|straightener|trimmer|tool|clip|razor/i,
  },
];
const textOf = (p) =>
  [p.name, p.brand, p.category, p.categoryName, p.type]
    .filter(Boolean)
    .join(" ");

const TRUST = [
  { icon: LuStore, label: "Sold by salons" },
  { icon: BsHandbagFill, label: "Easy pick up" },
  { icon: LuWallet, label: "Pay at the shop" },
];

export default function ShopPage() {
  const loc = useLocation2();
  const { count } = useCart();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [query, setQuery] = useState(q);
  const [cat, setCat] = useState("");
  const sort = params.get("sort") ?? (loc.pos ? "near" : "name");
  useEffect(() => {
    const t = setTimeout(() => setQuery(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);
  useEffect(() => {
    const n = new URLSearchParams(params);
    if (query) n.set("q", query);
    else n.delete("q");
    if (n.toString() !== params.toString()) setParams(n, { replace: true });
  }, [query]); // eslint-disable-line react-hooks/exhaustive-deps
  const products = useApi(
    `/products${query ? `?q=${encodeURIComponent(query)}` : ""}`,
  );

  const rows = useMemo(() => {
    const re = CATS.find((c) => c.id === cat)?.re;
    const r = (products.data ?? [])
      .filter((p) => !re || re.test(textOf(p)))
      .map((p) => ({ p, near: nearest(loc.pos, p.branches) }));
    const by = {
      near: (a, b) => (a.near?.km ?? 1e9) - (b.near?.km ?? 1e9),
      low: (a, b) => Number(a.p.price) - Number(b.p.price),
      high: (a, b) => Number(b.p.price) - Number(a.p.price),
      name: (a, b) => a.p.name.localeCompare(b.p.name),
    }[sort === "near" && !loc.pos ? "name" : sort];
    return r.sort(by);
  }, [products.data, loc.pos, sort, cat]);

  const cartButton = (
    <Link
      to="/cart"
      aria-label={count ? `Cart, ${count} items` : "Cart"}
      className="relative rounded-full p-2 text-mauve hover:bg-petal"
    >
      <LuShoppingCart size={24} aria-hidden />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 min-w-[1.1rem] rounded-full bg-rose-500 px-1 text-center text-[10px] font-bold leading-[1.1rem] text-white ring-2 ring-cream">
          {count}
        </span>
      )}
    </Link>
  );

  return (
    <div className="with-tabbar min-h-screen">
      <Header title="Shop" back={false} right={cartButton} />
      <Page>
        {/* Category chips */}
        <div className="no-scrollbar -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <div
            className="flex w-max gap-2 md:w-auto md:flex-wrap"
            role="radiogroup"
            aria-label="Category"
          >
            {CATS.map((c) => (
              <button
                key={c.id}
                role="radio"
                aria-checked={cat === c.id}
                onClick={() => setCat(c.id)}
                className={cx(
                  "rounded-full px-4 py-2 text-sm font-semibold ring-1 transition",
                  cat === c.id
                    ? "bg-gradient-to-b from-mauve to-mauve-deep text-white shadow-wine ring-mauve"
                    : "bg-white text-ink ring-blush hover:bg-petal",
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Promo banner */}
        <section className="bg-wine shadow-soft relative mt-4 overflow-hidden rounded-[1.75rem] text-white">
          <img
            src={shopBanner}
            alt=""
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 h-full w-[80%] object-cover object-right [mask-image:linear-gradient(to_left,black_55%,transparent)] md:w-1/2"
          />
          <div className="relative max-w-[58%] px-5 py-6 md:max-w-md md:px-8 md:py-10">
            <h2 className="font-display text-[1.7rem] font-medium italic leading-[1.1] md:text-4xl">
              Salon-Grade
              <br />
              Hair Care
            </h2>
            <p className="mt-2 text-sm text-white/90">
              Nourish · Repair · Shine
            </p>
            <a
              href="#products"
              onClick={() => setCat("hair")}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#e0bd6a] to-gold px-4 py-2 text-sm font-bold text-mauve-deep shadow"
            >
              Shop now <LuArrowRight size={16} aria-hidden />
            </a>
          </div>
        </section>

        {/* Search, sort, location */}
        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative block flex-1">
            <span className="sr-only">Search products</span>
            <LuSearch
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
              aria-hidden
            />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Shampoo, serum, brand or salon"
              className="shadow-soft w-full rounded-full border border-blush bg-white py-3.5 pl-11 pr-10 outline-none focus:border-mauve focus:ring-2 focus:ring-mauve/20"
            />
            {q && (
              <button
                aria-label="Clear search"
                onClick={() => setQ("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:bg-petal"
              >
                <LuX />
              </button>
            )}
          </label>
          <select
            aria-label="Sort"
            value={sort}
            onChange={(e) => {
              const n = new URLSearchParams(params);
              n.set("sort", e.target.value);
              setParams(n, { replace: true });
            }}
            className="rounded-full border border-blush bg-white px-4 py-3 text-sm"
          >
            <option value="near" disabled={!loc.pos}>
              Nearest first{loc.pos ? "" : " (use location)"}
            </option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>
        <div className="mt-3">
          <LocationButton />
        </div>

        {/* Products */}
        <section id="products" className="scroll-mt-4">
          <div className="mb-3 mt-6 flex items-center gap-3">
            <h2 className="font-display text-2xl font-semibold">
              {cat ? CATS.find((c) => c.id === cat).label : "All products"}
            </h2>
            {!products.loading && (
              <span className="rounded-full bg-petal px-2.5 py-0.5 text-xs font-semibold text-mauve">
                {rows.length}
              </span>
            )}
          </div>
          {products.error && (
            <ErrorBox onRetry={products.reload}>{products.error}</ErrorBox>
          )}
          {products.loading ? (
            <div
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
              aria-busy="true"
            >
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[3/4] animate-pulse rounded-3xl bg-white/70"
                />
              ))}
            </div>
          ) : !rows.length ? (
            <Empty
              icon={LuPackage}
              title={query || cat ? "No products match" : "No products yet"}
              action={
                cat ? (
                  <button
                    onClick={() => setCat("")}
                    className="font-semibold text-mauve"
                  >
                    Show all products
                  </button>
                ) : null
              }
            >
              {query || cat
                ? "Try another name, brand or category."
                : "Products appear here when salons add them for pickup."}
            </Empty>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {rows.map(({ p, near }) => (
                <li key={p.id}>
                  <ProductCard
                    p={p}
                    km={near?.km ?? null}
                    salonName={
                      near
                        ? `${p.salon.name} · ${near.point.name}`
                        : p.salon.name
                    }
                    to={`/s/${p.salon.slug}/p/${p.id}${
                      near ? `?branch=${near.point.branchId}` : ""
                    }`}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* How it works */}
        <ul className="shadow-soft mt-8 grid grid-cols-3 gap-2 rounded-[1.75rem] bg-white p-3 ring-1 ring-blush">
          {TRUST.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex flex-col items-center gap-1.5 px-1 py-2 text-center text-xs font-semibold text-stone-700"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-petal text-mauve">
                <Icon size={20} aria-hidden />
              </span>
              {label}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-center text-xs text-stone-500">
          No home delivery yet. Collect from the salon that sells the product.
        </p>
      </Page>
    </div>
  );
}
