/** My product orders (click and collect) with live status from the salon. */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LuArrowLeft,
  LuShoppingBag,
  LuShoppingCart,
  LuPackage,
  LuStore,
  LuShieldCheck,
  LuMapPin,
  LuPhone,
  LuCheck,
  LuNavigation,
} from "react-icons/lu";
import { api, errorMessage } from "../lib/api.js";
import { useApi } from "../lib/useApi.js";
import { directionsUrl } from "../lib/location.jsx";
import { useCart } from "../lib/cart.jsx";
import { ORDER_STATUS, ORDER_STEPS } from "../lib/constants.js";
import { rupees, shortDate } from "../lib/format.js";
import { useToast } from "../components/Toast.jsx";
import {
  Badge,
  Button,
  ErrorBox,
  Page,
  Sheet,
  Spinner,
  cx,
} from "../components/ui.jsx";
import ordersHero from "../assets/orders-hero.png";

function Steps({ status }) {
  const at = ORDER_STEPS.indexOf(status);
  return (
    <ol className="mt-3.5 grid grid-cols-4 gap-1" aria-label="Order progress">
      {ORDER_STEPS.map((s, i) => (
        <li key={s} className="flex flex-col items-center gap-1 text-center">
          <span
            className={cx(
              "flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold",
              i <= at
                ? "bg-gradient-to-b from-mauve to-mauve-deep text-white shadow-wine"
                : "bg-petal text-stone-400",
            )}
          >
            {i <= at ? <LuCheck size={13} aria-hidden /> : i + 1}
          </span>
          <span
            className={cx(
              "text-[11px] leading-tight",
              i <= at ? "font-semibold text-ink" : "text-stone-400",
            )}
          >
            {ORDER_STATUS[s].short}
          </span>
        </li>
      ))}
    </ol>
  );
}

export default function OrdersPage() {
  const nav = useNavigate();
  const list = useApi("/orders", { every: 60000 });
  const { count, total, cart } = useCart();
  const toast = useToast();
  const [cancel, setCancel] = useState(null);
  const [busy, setBusy] = useState(false);

  const goBack = () => (window.history.length > 1 ? nav(-1) : nav("/"));

  const doCancel = async () => {
    setBusy(true);
    try {
      await api.post(`/orders/${cancel.id}/cancel`, {});
      toast(`Order ${cancel.number} cancelled`);
      setCancel(null);
      list.reload();
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="with-tabbar min-h-screen">
      {/* Hero header matched to orders-hero.png */}
      <header className="bg-wine safe-top relative min-h-[18.5rem] overflow-hidden text-white sm:min-h-[20rem]">
        <img
          src={ordersHero}
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-mauve-deep/80 via-mauve-deep/40 to-transparent"
        />
        <div className="relative mx-auto max-w-3xl px-4 pb-12 pt-3 md:px-6 md:pt-8">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <button
                type="button"
                aria-label="Back"
                onClick={goBack}
                className="mt-1 rounded-full bg-white/15 p-2 text-white backdrop-blur transition hover:bg-white/25"
              >
                <LuArrowLeft size={20} />
              </button>
              <div>
                <h1 className="font-display text-3xl font-semibold leading-tight md:text-4xl">
                  My Orders
                </h1>
                <p className="mt-1 text-sm text-white/90">
                  Track your shop orders and pickups
                </p>
              </div>
            </div>

            <Link
              to="/cart"
              aria-label={count > 0 ? `Cart (${count} items)` : "Cart"}
              className="relative mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25"
            >
              <LuShoppingCart size={20} aria-hidden />
              {count > 0 && (
                <span className="absolute -right-1 -top-1 min-w-[1.2rem] rounded-full bg-rose-500 px-1 text-center text-[11px] font-bold leading-[1.2rem] text-white ring-2 ring-mauve-deep">
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <Page narrow className="relative z-10 -mt-7">
        {count > 0 && (
          <Link
            to="/cart"
            className="shadow-wine mb-4 flex items-center justify-between rounded-2xl bg-gradient-to-b from-mauve to-mauve-deep px-4 py-3.5 text-white transition hover:brightness-110"
          >
            <span className="flex items-center gap-2 text-sm font-semibold">
              <LuShoppingBag aria-hidden />
              Cart: {count} item{count === 1 ? "" : "s"} from {cart.salonName}
            </span>
            <span className="num text-sm font-semibold">{rupees(total)} →</span>
          </Link>
        )}

        {list.error && <ErrorBox onRetry={list.reload}>{list.error}</ErrorBox>}

        {list.loading ? (
          <Spinner />
        ) : !list.data?.length ? (
          <div className="shadow-soft rounded-[2rem] bg-white/95 p-6 text-center ring-1 ring-blush">
            <span className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-petal text-mauve ring-1 ring-blush/70">
              <LuPackage size={28} aria-hidden />
            </span>

            <h2 className="font-display text-2xl font-semibold text-mauve-deep">
              No orders yet
            </h2>
            <p className="mx-auto mt-1.5 max-w-xs text-sm text-stone-600">
              Order products from a salon and pick them up at the shop.
            </p>

            <div className="mx-auto mt-6 flex max-w-xs flex-col gap-3">
              <Link
                to="/shop"
                className="shadow-wine inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-mauve to-mauve-deep px-6 py-3.5 text-base font-semibold text-white transition hover:brightness-110"
              >
                <LuShoppingCart size={18} aria-hidden />
                Shop Products
              </Link>
              <Link
                to="/"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-base font-semibold text-ink ring-1 ring-blush transition hover:bg-petal"
              >
                <LuMapPin size={18} className="text-mauve" aria-hidden />
                Find a Salon
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-3 gap-2 border-t border-blush/70 pt-5 text-center">
              <div className="flex flex-col items-center gap-1.5">
                <LuPackage size={20} className="text-mauve" aria-hidden />
                <span className="text-[11px] font-semibold text-stone-600">
                  Easy Ordering
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <LuStore size={20} className="text-mauve" aria-hidden />
                <span className="text-[11px] font-semibold text-stone-600">
                  Salon Pickup
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <LuShieldCheck size={20} className="text-mauve" aria-hidden />
                <span className="text-[11px] font-semibold text-stone-600">
                  Secure &amp; Safe
                </span>
              </div>
            </div>
          </div>
        ) : (
          <ul className="space-y-3">
            {list.data.map((o) => {
              const st = ORDER_STATUS[o.status];
              return (
                <li
                  key={o.id}
                  className="animate-rise shadow-soft rounded-3xl bg-white p-5 ring-1 ring-blush"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-lg font-semibold leading-tight text-ink">
                        Order {o.number}
                      </p>
                      <Link
                        to={`/s/${o.salon.slug}`}
                        className="mt-0.5 block text-sm text-stone-600 transition hover:text-mauve"
                      >
                        <b className="text-ink">{o.salon.name}</b> ·{" "}
                        {o.branch.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {shortDate(o.createdAt)}
                      </p>
                    </div>
                    <Badge tone={st.tone}>{st.short}</Badge>
                  </div>

                  <ul className="mt-3 space-y-1 text-sm text-stone-700">
                    {o.lines.map((l) => (
                      <li key={l.itemId} className="flex justify-between gap-3">
                        <span>
                          {l.quantity} × {l.name}
                        </span>
                        <span className="num font-medium text-ink">
                          {rupees(Number(l.unitPrice) * l.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <p className="mt-2 flex justify-between border-t border-dashed border-blush pt-2 text-sm font-semibold text-ink">
                    <span>Estimate</span>
                    <span className="num">{rupees(o.itemsTotal)}</span>
                  </p>

                  {o.status === "CANCELLED" ? (
                    <p className="mt-3 rounded-2xl bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 ring-1 ring-rose-200/70">
                      {o.cancelledBy === "CUSTOMER"
                        ? "You cancelled this order"
                        : "Cancelled by the salon"}
                      {o.cancelReason ? `: ${o.cancelReason}` : ""}
                    </p>
                  ) : (
                    <Steps status={o.status} />
                  )}

                  {o.status === "READY" && (
                    <p className="mt-3 rounded-2xl bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900 ring-1 ring-emerald-200/70">
                      Ready for pickup at {o.branch.name}. Pay at the counter.
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-blush/70 pt-3.5">
                    {o.branch.phone && (
                      <a
                        href={`tel:${o.branch.phone}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-petal/60 px-3 py-2 text-xs font-semibold text-mauve ring-1 ring-blush transition hover:bg-petal"
                      >
                        <LuPhone size={13} aria-hidden />
                        Call Salon
                      </a>
                    )}
                    <a
                      href={directionsUrl({
                        lat: o.branch.latitude,
                        lng: o.branch.longitude,
                        query: `${o.salon.name} ${o.branch.address ?? ""}`,
                      })}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-petal/60 px-3 py-2 text-xs font-semibold text-mauve ring-1 ring-blush transition hover:bg-petal"
                    >
                      <LuNavigation size={13} aria-hidden />
                      Directions
                    </a>
                    {o.canCancel && (
                      <button
                        type="button"
                        onClick={() => setCancel(o)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3 py-2 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 transition hover:bg-rose-50"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Page>

      <Sheet
        open={!!cancel}
        onClose={() => setCancel(null)}
        title="Cancel this order?"
        footer={
          <>
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setCancel(null)}
            >
              Keep it
            </Button>
            <Button className="flex-1" disabled={busy} onClick={doCancel}>
              {busy ? "Cancelling…" : "Cancel order"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-stone-600">
          Order {cancel?.number} at {cancel?.salon.name}. The salon is told
          straight away.
        </p>
      </Sheet>
    </div>
  );
}
