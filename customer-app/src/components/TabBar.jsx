import { NavLink } from "react-router-dom";
import {
  LuHouse,
  LuCalendarDays,
  LuShoppingBag,
  LuUser,
  LuSparkles,
} from "react-icons/lu";
import { useCart } from "../lib/cart.jsx";
import { cx } from "./ui.jsx";

const TABS = [
  { to: "/", label: "Home", icon: LuHouse, end: true },
  { to: "/shop", label: "Shop", icon: LuSparkles },
  { to: "/bookings", label: "Bookings", icon: LuCalendarDays },
  { to: "/orders", label: "Orders", icon: LuShoppingBag, cart: true },
  { to: "/profile", label: "Profile", icon: LuUser },
];

/** Floating bottom navigation on phones. The active tab is a wine pill (tablets and computers use the top navigation). */
export function TabBar() {
  const { count } = useCart();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-3 z-30 md:hidden"
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 0.5rem)" }}
    >
      <div className="shadow-soft mx-auto grid max-w-xl grid-cols-5 gap-1 rounded-[1.75rem] border border-blush/70 bg-white/95 p-1.5 backdrop-blur">
        {TABS.map(({ to, label, icon: Icon, end, cart }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cx(
                "relative flex flex-col items-center gap-0.5 rounded-2xl px-1 py-2 text-[11px] font-semibold transition-colors",
                isActive
                  ? "bg-gradient-to-b from-mauve to-mauve-deep text-white shadow-wine"
                  : "text-stone-500 hover:text-mauve",
              )
            }
          >
            <Icon size={21} aria-hidden />
            {label}
            {cart && count > 0 && (
              <span
                className="absolute right-3 top-0.5 min-w-[1.1rem] rounded-full bg-rose-500 px-1 text-center text-[10px] font-bold leading-[1.1rem] text-white ring-2 ring-white"
                aria-label={`${count} in cart`}
              >
                {count}
              </span>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
