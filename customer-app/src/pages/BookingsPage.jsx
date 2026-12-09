/** My bookings across all salons: upcoming and past, with status from the salon. Refreshes every minute. */
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  LuArrowLeft,
  LuCalendarDays,
  LuCalendarCheck,
  LuClock,
  LuPhone,
  LuMapPin,
  LuRotateCcw,
  LuNavigation,
  LuScissors,
} from "react-icons/lu";
import { api, errorMessage } from "../lib/api.js";
import { useApi } from "../lib/useApi.js";
import { directionsUrl } from "../lib/location.jsx";
import { BOOKING_STATUS } from "../lib/constants.js";
import { minutes, when } from "../lib/format.js";
import { imageUrl } from "../lib/media.js";
import { useToast } from "../components/Toast.jsx";
import {
  Badge,
  Button,
  ErrorBox,
  Field,
  Page,
  Segmented,
  Sheet,
  Spinner,
} from "../components/ui.jsx";
import bookingsHero from "../assets/bookings-hero.png";
import bookingsEmpty from "../assets/bookings-empty.png";
import salonCover from "../assets/salon-cover.png";

const isUpcoming = (b) =>
  ["BOOKED", "CONFIRMED", "WAITING", "CHECKED_IN", "IN_SERVICE"].includes(
    b.status,
  ) && new Date(b.endsAt) > Date.now() - 3 * 3600000;

function BookingCard({ b, onCancel }) {
  const st = BOOKING_STATUS[b.status] ?? {
    label: b.status,
    short: b.status,
    tone: "stone",
  };
  const mins = Math.round((new Date(b.endsAt) - new Date(b.startsAt)) / 60000);
  const thumb = b.salon?.coverImageId
    ? imageUrl(b.salon.coverImageId)
    : salonCover;

  return (
    <li className="animate-rise shadow-soft rounded-3xl bg-white p-4 ring-1 ring-blush">
      <div className="flex gap-3">
        <Link
          to={`/s/${b.salon.slug}`}
          className="h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-petal ring-1 ring-blush/60"
        >
          <img
            src={thumb}
            alt={b.salon.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
              <LuCalendarDays
                size={14}
                className="shrink-0 text-mauve"
                aria-hidden
              />
              <span className="truncate">{when(b.startsAt)}</span>
            </p>
            <Badge tone={st.tone}>{st.short}</Badge>
          </div>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
            <LuClock size={12} className="shrink-0" aria-hidden />
            <span className="truncate">
              {minutes(mins)}
              {b.staffName ? ` · with ${b.staffName}` : ""}
            </span>
          </p>

          <p className="mt-1.5 line-clamp-1 text-sm font-bold text-ink">
            {b.services.map((x) => x.name).join(" + ")}
          </p>

          <Link
            to={`/s/${b.salon.slug}`}
            className="mt-0.5 flex items-center gap-1 text-xs font-medium text-stone-600 transition hover:text-mauve"
          >
            <LuMapPin size={12} className="shrink-0 text-mauve" aria-hidden />
            <span className="truncate">
              {b.salon.name}
              {b.branch?.name ? ` · ${b.branch.name}` : ""}
            </span>
          </Link>
        </div>
      </div>

      {b.status === "BOOKED" && (
        <p className="mt-3 flex items-start gap-2 rounded-2xl bg-amber-50/90 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200/70">
          <LuClock
            size={14}
            className="mt-0.5 shrink-0 text-amber-700"
            aria-hidden
          />
          <span>{st.label}. Your time is held for you.</span>
        </p>
      )}

      {b.cancelReason && (
        <p className="mt-3 rounded-2xl bg-rose-50 px-3 py-2 text-xs text-rose-800 ring-1 ring-rose-200/70">
          {b.cancelReason}
        </p>
      )}

      {b.notes && (
        <p className="mt-2 text-xs text-stone-500">Your note: “{b.notes}”</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {b.branch.phone && (
          <a
            href={`tel:${b.branch.phone}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-petal/60 px-3 py-2 text-xs font-semibold text-mauve ring-1 ring-blush transition hover:bg-petal"
          >
            <LuPhone size={13} aria-hidden />
            Call Salon
          </a>
        )}
        <a
          href={directionsUrl({
            lat: b.branch.latitude,
            lng: b.branch.longitude,
            query: `${b.salon.name} ${b.branch.address ?? ""}`,
          })}
          target="_blank"
          rel="noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-petal/60 px-3 py-2 text-xs font-semibold text-mauve ring-1 ring-blush transition hover:bg-petal"
        >
          <LuNavigation size={13} aria-hidden />
          Directions
        </a>
        {b.canCancel ? (
          <button
            type="button"
            onClick={() => onCancel(b)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3 py-2 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 transition hover:bg-rose-50"
          >
            Cancel
          </button>
        ) : (
          <Link
            to={`/s/${b.salon.slug}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-petal/60 px-3 py-2 text-xs font-semibold text-mauve ring-1 ring-blush transition hover:bg-petal"
          >
            <LuRotateCcw size={13} aria-hidden />
            Book Again
          </Link>
        )}
      </div>
    </li>
  );
}

export default function BookingsPage() {
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") ?? "upcoming";
  const toast = useToast();
  const list = useApi("/bookings", { every: 60000 });
  const [cancel, setCancel] = useState(null);
  const [busy, setBusy] = useState(false);

  const all = list.data ?? [];
  const upcoming = all
    .filter(isUpcoming)
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  const past = all.filter((b) => !isUpcoming(b));
  const shown = tab === "upcoming" ? upcoming : past;

  const goBack = () => (window.history.length > 1 ? nav(-1) : nav("/"));

  const doCancel = async () => {
    setBusy(true);
    try {
      await api.post(`/bookings/${cancel.b.id}/cancel`, {
        reason: cancel.reason.trim() || undefined,
      });
      toast("Booking cancelled");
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
      {/* Custom wine hero header anchored to the top of bookings-hero.png */}
      <header className="bg-wine safe-top relative overflow-hidden text-white">
        <img
          src={bookingsHero}
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-mauve-deep/85 via-mauve-deep/40 to-transparent"
        />
        <div className="relative mx-auto max-w-3xl px-4 pb-12 pt-3 md:px-6 md:pb-14 md:pt-8">
          <div className="flex items-start gap-3">
            <button
              type="button"
              aria-label="Back"
              onClick={goBack}
              className="mt-1 rounded-full bg-white/15 p-2 text-white backdrop-blur transition hover:bg-white/25"
            >
              <LuArrowLeft size={20} />
            </button>
            <div className="max-w-[65%]">
              <h1 className="font-display text-3xl font-semibold leading-tight md:text-4xl">
                My Bookings
              </h1>
              <p className="mt-1 text-sm text-white/90">
                Manage your salon appointments
              </p>
            </div>
          </div>
        </div>
      </header>

      <Page narrow className="relative z-10 -mt-7">
        <div className="mb-6">
          <Segmented
            label="Bookings filter"
            value={tab}
            onChange={(v) => setParams({ tab: v }, { replace: true })}
            options={[
              {
                value: "upcoming",
                label: `Upcoming${
                  upcoming.length ? ` (${upcoming.length})` : ""
                }`,
                icon: LuCalendarDays,
              },
              {
                value: "past",
                label: `Past${past.length ? ` (${past.length})` : ""}`,
                icon: LuClock,
              },
            ]}
          />
        </div>

        {list.error && <ErrorBox onRetry={list.reload}>{list.error}</ErrorBox>}

        {list.loading ? (
          <Spinner />
        ) : !shown.length ? (
          <>
            <div className="flex flex-col items-center px-2 pt-2 text-center">
              <img
                src={bookingsEmpty}
                alt=""
                aria-hidden
                className="mb-3 h-44 w-auto object-contain"
              />
              <h2 className="font-display text-2xl font-semibold text-mauve-deep">
                {tab === "upcoming"
                  ? "No upcoming bookings"
                  : "No past bookings yet"}
              </h2>
              <p className="mt-1.5 max-w-xs text-sm text-stone-600">
                {tab === "upcoming"
                  ? "Book a service and it will show here with the salon’s confirmation."
                  : "Your completed salon visits will appear here."}
              </p>
              <Link
                to="/"
                className="shadow-wine mt-6 inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-full bg-gradient-to-b from-mauve to-mauve-deep px-6 py-3.5 text-base font-semibold text-white transition hover:brightness-110"
              >
                <LuCalendarCheck size={18} aria-hidden />
                Book an Appointment
              </Link>
            </div>

            <section className="mt-8">
              <h3 className="mb-3 font-display text-lg font-semibold text-ink">
                Quick Actions
              </h3>
              <div className="grid grid-cols-3 gap-2.5">
                <Link
                  to="/"
                  className="shadow-soft flex flex-col items-center justify-center gap-2 rounded-2xl bg-white px-2 py-4 text-center text-xs font-semibold text-ink ring-1 ring-blush transition hover:bg-petal"
                >
                  <LuMapPin size={22} className="text-mauve" aria-hidden />
                  <span>Find a Salon</span>
                </Link>
                <Link
                  to="/#salons"
                  className="shadow-soft flex flex-col items-center justify-center gap-2 rounded-2xl bg-white px-2 py-4 text-center text-xs font-semibold text-ink ring-1 ring-blush transition hover:bg-petal"
                >
                  <LuScissors size={22} className="text-mauve" aria-hidden />
                  <span>Browse Services</span>
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    setParams(
                      { tab: tab === "upcoming" ? "past" : "upcoming" },
                      { replace: true },
                    )
                  }
                  className="shadow-soft flex flex-col items-center justify-center gap-2 rounded-2xl bg-white px-2 py-4 text-center text-xs font-semibold text-ink ring-1 ring-blush transition hover:bg-petal"
                >
                  <LuClock size={22} className="text-mauve" aria-hidden />
                  <span>
                    {tab === "upcoming"
                      ? "View Past Bookings"
                      : "View Upcoming"}
                  </span>
                </button>
              </div>
            </section>
          </>
        ) : (
          <ul className="space-y-3">
            {shown.map((b) => (
              <BookingCard
                key={b.id}
                b={b}
                onCancel={(x) => setCancel({ b: x, reason: "" })}
              />
            ))}
          </ul>
        )}
      </Page>

      <Sheet
        open={!!cancel}
        onClose={() => setCancel(null)}
        title="Cancel this booking?"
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
              {busy ? "Cancelling…" : "Cancel booking"}
            </Button>
          </>
        }
      >
        {cancel && (
          <>
            <p className="text-sm text-stone-600">
              {when(cancel.b.startsAt)} at {cancel.b.salon.name}. The salon is
              told straight away and the time is freed.
            </p>
            <Field
              className="mt-4"
              label="Reason (optional)"
              value={cancel.reason}
              maxLength={200}
              onChange={(e) => setCancel({ ...cancel, reason: e.target.value })}
            />
          </>
        )}
      </Sheet>
    </div>
  );
}
