/** Home: wine hero, search, quick links, salon types, salons sorted by distance, products near you. */
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  LuSearch,
  LuX,
  LuStore,
  LuShoppingBag,
  LuMapPin,
  LuLoaderCircle,
  LuArrowRight,
  LuCalendarDays,
  LuPackage,
  LuScissors,
  LuFlower2,
  LuUser,
  LuLeaf,
  LuSparkles,
} from "react-icons/lu";
import { useApi } from "../lib/useApi.js";
import { useAuth } from "../lib/auth.jsx";
import { useCart } from "../lib/cart.jsx";
import { useLocation2, nearest, formatKm } from "../lib/location.jsx";
import { CATEGORIES } from "../lib/constants.js";
import { initials, rupees } from "../lib/format.js";
import { SalonCard } from "../components/SalonCard.jsx";
import { ProductCard } from "../components/ProductCard.jsx";
import { Empty, ErrorBox, Page, cx } from "../components/ui.jsx";
import logoMark from "../assets/logo-mark.png";
import heroWide from "../assets/hero-wide.png";
import heroTall from "../assets/hero-tall.png";

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

const TYPE_ICONS = {
  "": LuSparkles,
  UNISEX_SALON: LuScissors,
  WOMENS_PARLOUR: LuFlower2,
  MENS_SALON: LuUser,
  SPA: LuLeaf,
  SPA_SALON: LuSparkles,
};
const QUICK = [
  { to: "#salons", label: "Salon", icon: LuStore, active: true },
  { to: "/shop", label: "Shop", icon: LuShoppingBag },
  { to: "/bookings", label: "Bookings", icon: LuCalendarDays },
  { to: "/orders", label: "Orders", icon: LuPackage },
];

/** "Use my location" button with its states (shared with the Shop page). */
export function LocationButton({ compact }) {
  const loc = useLocation2();
  const msg = {
    denied: "Location is blocked. Allow it for this site/app in settings.",
    error: "Couldn’t get your location. Try again.",
    unsupported: "This device can’t share its location.",
  }[loc.status];
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={loc.request}
        disabled={loc.status === "locating"}
        className={cx(
          "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition",
          loc.pos
            ? "bg-white text-mauve ring-mauve/40"
            : "bg-gradient-to-b from-mauve to-mauve-deep text-white shadow-wine ring-mauve",
        )}
      >
        {loc.status === "locating" ? (
          <LuLoaderCircle className="animate-spin" aria-hidden />
        ) : (
          <LuMapPin aria-hidden />
        )}
        {loc.status === "locating"
          ? "Finding you…"
          : loc.pos
          ? "Update my location"
          : "Use my current location"}
      </button>
      {loc.pos && !compact && (
        <span className="text-xs text-stone-500">
          Showing distance from you
          {loc.pos.accuracy ? ` (±${loc.pos.accuracy} m)` : ""} ·{" "}
          <button onClick={loc.clear} className="font-semibold underline">
            Forget
          </button>
        </span>
      )}
      {msg && (
        <span role="alert" className="text-xs text-rose-700">
          {msg}
        </span>
      )}
    </div>
  );
}

export default function HomePage() {
  const { account } = useAuth();
  const { count, total } = useCart();
  const loc = useLocation2();
  const [params, setParams] = useSearchParams();
  const category = params.get("type") ?? "";
  const city = params.get("city") ?? "";
  const sort = params.get("sort") ?? (loc.pos ? "near" : "name");
  const [q, setQ] = useState(params.get("q") ?? "");
  const [query, setQuery] = useState(q);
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

  const set = (k, v) => {
    const n = new URLSearchParams(params);
    if (v) n.set(k, v);
    else n.delete(k);
    setParams(n, { replace: true });
  };
  const url = `/salons?${new URLSearchParams(
    Object.entries({ q: query, category, city }).filter(([, v]) => v),
  )}`;
  const salons = useApi(url);
  const allSalons = useApi("/salons");
  const products = useApi("/products");
  const cities = useMemo(
    () => [...new Set((allSalons.data ?? []).flatMap((s) => s.cities))].sort(),
    [allSalons.data],
  );

  const list = useMemo(() => {
    const rows = (salons.data ?? []).map((s) => ({
      s,
      km: nearest(loc.pos, s.points)?.km ?? null,
    }));
    if (sort === "near" && loc.pos)
      rows.sort((a, b) => (a.km ?? 1e9) - (b.km ?? 1e9));
    return rows;
  }, [salons.data, loc.pos, sort]);
  const nearbyProducts = useMemo(() => {
    const rows = (products.data ?? []).map((p) => ({
      p,
      km: nearest(loc.pos, p.branches)?.km ?? null,
    }));
    if (loc.pos) rows.sort((a, b) => (a.km ?? 1e9) - (b.km ?? 1e9));
    return rows.slice(0, 8);
  }, [products.data, loc.pos]);

  const first = account?.name?.split(" ")[0];

  return (
    <div className="with-tabbar min-h-screen">
      {/* Hero */}
      <section className="bg-wine safe-top relative overflow-hidden text-white">
        <picture>
          <source media="(min-width: 768px)" srcSet={heroWide} />
          <img
            src={heroTall}
            alt=""
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[75%_top] md:object-right"
          />
        </picture>
        <Page className="relative flex min-h-[21rem] flex-col pb-16 pt-4 md:min-h-[27rem] md:pb-24 md:pt-14">
          <div className="flex items-center justify-between md:hidden">
            <span className="flex items-center gap-2">
              <img src={logoMark} alt="" className="h-10 w-10 object-contain" />
              <span className="leading-none">
                <span className="block font-display text-lg font-semibold tracking-wide">
                  SALORA GLAM
                </span>
                <span className="mt-0.5 block text-[10px] tracking-[0.25em] text-white/80">
                  SALON &amp; SPA
                </span>
              </span>
            </span>
            {account ? (
              <Link
                to="/profile"
                aria-label="Profile"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-sm font-bold text-mauve"
              >
                {initials(account.name)}
              </Link>
            ) : (
              <Link
                to="/login"
                className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-mauve"
              >
                Sign in
              </Link>
            )}
          </div>
          <div className="mt-auto max-w-[62%] pt-8 md:max-w-xl md:pt-0">
            {first && (
              <p className="mb-1 text-sm font-medium text-white/85 md:text-base">
                {greeting()}, {first}
              </p>
            )}
            <h1 className="font-display text-[2.1rem] font-medium italic leading-[1.05] md:text-6xl">
              Beauty
              <br />
              Care &amp;
              <br />
              Wellness
            </h1>
            <p className="mt-2 text-sm text-white/90 md:mt-4 md:text-lg">
              Salon · Spa · Hair · Skin
            </p>
            <p className="mt-2 hidden max-w-md text-white/80 md:block">
              See real prices, book a free time, order products and collect them
              at the shop.
            </p>
          </div>
        </Page>
      </section>

      {/* Search overlaps the hero */}
      <Page className="relative z-10 -mt-7">
        <label className="relative block max-w-3xl">
          <span className="sr-only">Search salons</span>
          <LuSearch
            className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-stone-400"
            aria-hidden
          />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search salon, service or area"
            className="shadow-soft w-full rounded-full border border-blush bg-white py-4 pl-12 pr-12 outline-none focus:border-mauve focus:ring-2 focus:ring-mauve/20 md:text-lg"
          />
          {q && (
            <button
              aria-label="Clear search"
              onClick={() => setQ("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:bg-petal"
            >
              <LuX />
            </button>
          )}
        </label>

        {/* Quick links */}
        <nav
          aria-label="Quick links"
          className="shadow-soft mt-4 grid grid-cols-4 gap-2 rounded-[1.75rem] bg-white/80 p-2.5 ring-1 ring-blush md:max-w-3xl"
        >
          {QUICK.map(({ to, label, icon: Icon, active }) => {
            const cls = cx(
              "flex flex-col items-center gap-1.5 rounded-2xl px-1 py-3 text-xs font-semibold transition",
              active
                ? "bg-gradient-to-b from-mauve to-mauve-deep text-white shadow-wine"
                : "bg-white text-ink ring-1 ring-blush hover:bg-petal",
            );
            return to.startsWith("#") ? (
              <a key={to} href={to} className={cls}>
                <Icon size={24} aria-hidden />
                {label}
              </a>
            ) : (
              <Link key={to} to={to} className={cls}>
                <Icon size={24} aria-hidden />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-4">
          <LocationButton />
        </div>

        {/* Salon types */}
        <section className="mt-7" id="salons">
          <h2 className="mb-3 font-display text-2xl font-semibold">
            Explore salons
          </h2>
          <div className="no-scrollbar -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
            <div
              className="flex w-max gap-3 md:w-auto md:flex-wrap"
              role="radiogroup"
              aria-label="Salon type"
            >
              {CATEGORIES.map((c) => {
                const Icon = TYPE_ICONS[c.value] ?? LuSparkles;
                const on = category === c.value;
                return (
                  <button
                    key={c.value}
                    role="radio"
                    aria-checked={on}
                    onClick={() => set("type", c.value)}
                    className="flex w-[4.75rem] flex-col items-center gap-1.5 text-center"
                  >
                    <span
                      className={cx(
                        "flex h-14 w-14 items-center justify-center rounded-2xl ring-1 transition",
                        on
                          ? "bg-gradient-to-b from-mauve to-mauve-deep text-white shadow-wine ring-mauve"
                          : "bg-white text-mauve ring-blush",
                      )}
                    >
                      <Icon size={24} aria-hidden />
                    </span>
                    <span
                      className={cx(
                        "text-xs font-semibold leading-tight",
                        on ? "text-mauve" : "text-stone-700",
                      )}
                    >
                      {c.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Salons */}
        <div className="mb-3 mt-6 flex flex-wrap items-center gap-3 text-sm">
          <h2 className="font-display text-2xl font-semibold">
            {sort === "near" && loc.pos ? "Top salons near you" : "Salons"}
          </h2>
          {salons.data && (
            <p className="font-medium text-stone-500">{salons.data.length}</p>
          )}
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {cities.length > 1 && (
              <select
                aria-label="City"
                value={city}
                onChange={(e) => set("city", e.target.value)}
                className="rounded-full border border-blush bg-white px-3 py-1.5 text-sm"
              >
                <option value="">All cities</option>
                {cities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            )}
            <select
              aria-label="Sort"
              value={sort}
              onChange={(e) => set("sort", e.target.value)}
              className="rounded-full border border-blush bg-white px-3 py-1.5 text-sm"
            >
              <option value="near" disabled={!loc.pos}>
                Nearest first{loc.pos ? "" : " (use location)"}
              </option>
              <option value="name">A–Z</option>
            </select>
          </div>
        </div>
        {salons.error && (
          <ErrorBox onRetry={salons.reload}>{salons.error}</ErrorBox>
        )}
        {salons.loading ? (
          <div
            className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3"
            aria-busy="true"
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-3xl bg-white/70 md:h-72"
              />
            ))}
          </div>
        ) : salons.data && !salons.data.length ? (
          <Empty
            icon={LuStore}
            title="No salons found"
            action={
              query || category || city ? (
                <button
                  onClick={() => {
                    setQ("");
                    setParams({}, { replace: true });
                  }}
                  className="font-semibold text-mauve"
                >
                  Clear filters
                </button>
              ) : null
            }
          >
            {query || category || city
              ? "Try another name, service or area."
              : "Salons will appear here as they join Salora Glam."}
          </Empty>
        ) : (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
            {list.map(({ s, km }) => (
              <li key={s.slug}>
                <SalonCard s={s} km={km} />
              </li>
            ))}
          </ul>
        )}

        {/* Products */}
        {nearbyProducts.length > 0 && (
          <section className="mt-12">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold">
                  {loc.pos ? "Products near you" : "Shop salon products"}
                </h2>
                <p className="text-sm text-stone-500">
                  Order now, pick up at the shop and pay there. No delivery.
                </p>
              </div>
              <Link
                to="/shop"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-mauve"
              >
                View all <LuArrowRight aria-hidden />
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {nearbyProducts.map(({ p, km }) => (
                <li key={p.id}>
                  <ProductCard
                    p={p}
                    km={km}
                    salonName={p.salon.name}
                    to={`/s/${p.salon.slug}/p/${p.id}`}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
      </Page>

      {count > 0 && (
        <Link
          to="/cart"
          className="animate-rise shadow-wine fixed inset-x-4 z-20 mx-auto flex max-w-xl items-center justify-between rounded-2xl bg-gradient-to-b from-mauve to-mauve-deep px-5 py-3.5 text-white md:hidden"
          style={{ bottom: "calc(env(safe-area-inset-bottom) + 5.75rem)" }}
        >
          <span className="flex items-center gap-2 font-semibold">
            <LuShoppingBag aria-hidden />
            {count} item{count === 1 ? "" : "s"} · {rupees(total)}
          </span>
          <span className="text-sm font-semibold">View cart →</span>
        </Link>
      )}
      {loc.pos && list[0]?.km != null && (
        <span className="sr-only">
          Nearest salon is {formatKm(list[0].km)} away
        </span>
      )}
    </div>
  );
}
