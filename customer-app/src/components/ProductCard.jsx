import { Link } from "react-router-dom";
import { LuNavigation, LuPackage, LuShoppingCart } from "react-icons/lu";
import { rupees } from "../lib/format.js";
import { imageUrl } from "../lib/media.js";
import { formatKm } from "../lib/location.jsx";

export const percentOff = (price, mrp) =>
  mrp && Number(mrp) > Number(price)
    ? Math.round((1 - Number(price) / Number(mrp)) * 100)
    : 0;

export function PriceLine({ price, mrp, size = "md" }) {
  const off = percentOff(price, mrp);
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span
        className={`num font-bold ${size === "lg" ? "text-2xl" : "text-lg"}`}
      >
        {rupees(price)}
      </span>
      {off > 0 && (
        <>
          <span className="num text-sm text-stone-400 line-through">
            {rupees(mrp)}
          </span>
          <span className="text-sm font-bold text-emerald-700">{off}% off</span>
        </>
      )}
    </p>
  );
}

/**
 * Product tile for grids: photo, brand, name, size, price, and (in the shop) which salon has it.
 * A round wine button opens the product page; pass `action` to replace it with your own control.
 */
export function ProductCard({ p, to, salonName, km, action, stockNote }) {
  const img = p.imageId ?? p.images?.[0]?.id;
  const off = percentOff(p.price, p.mrp);
  return (
    <div className="animate-rise shadow-soft group flex h-full flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-blush transition hover:-translate-y-0.5 hover:ring-mauve/30">
      <Link
        to={to}
        className="relative block aspect-square overflow-hidden bg-petal"
      >
        {img ? (
          <img
            src={imageUrl(img)}
            alt={p.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-mauve/40">
            <LuPackage size={48} aria-hidden />
          </span>
        )}
        {off > 0 && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-gradient-to-b from-mauve to-mauve-deep px-2.5 py-0.5 text-[11px] font-bold text-white shadow-wine">
            {off}% off
          </span>
        )}
        {km != null && (
          <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-bold shadow">
            <LuNavigation size={10} aria-hidden />
            {formatKm(km)}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-3.5">
        {p.brand && (
          <p className="truncate text-[11px] font-bold text-mauve">{p.brand}</p>
        )}
        <Link
          to={to}
          className="line-clamp-2 font-display text-base font-semibold leading-snug hover:text-mauve"
        >
          {p.name}
        </Link>
        {p.size && <p className="text-xs text-stone-500">{p.size}</p>}
        {salonName && (
          <p className="mt-0.5 truncate text-xs text-stone-500">
            at {salonName}
          </p>
        )}
        {stockNote}
        <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
          <PriceLine price={p.price} mrp={p.mrp} />
          {!action && (
            <Link
              to={to}
              aria-label={`View ${p.name}`}
              className="shadow-wine flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-mauve to-mauve-deep text-white transition hover:brightness-110"
            >
              <LuShoppingCart size={16} aria-hidden />
            </Link>
          )}
        </div>
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  );
}
