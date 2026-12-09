/** Profile: your details, the salons that know your number (visits, wallet, membership, bills), sign out. */
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  LuPencil,
  LuLogOut,
  LuWallet,
  LuCrown,
  LuReceipt,
  LuStore,
  LuChevronDown,
  LuCalendarDays,
  LuShoppingBag,
  LuInfo,
  LuChevronRight,
} from "react-icons/lu";
import { useAuth } from "../lib/auth.jsx";
import { useApi } from "../lib/useApi.js";
import { errorMessage } from "../lib/api.js";
import { initials, rupees, shortDate } from "../lib/format.js";
import { useToast } from "../components/Toast.jsx";
import {
  Badge,
  Button,
  Empty,
  ErrorBox,
  Field,
  Page,
  Sheet,
  Spinner,
  cx,
} from "../components/ui.jsx";
import logoMark from "../assets/logo-mark.png";
import profileHero from "../assets/profile-hero.png";

function EditSheet({ open, onClose }) {
  const { account, updateProfile } = useAuth();
  const toast = useToast();
  const [f, setF] = useState(() => ({
    name: account?.name ?? "",
    email: account?.email ?? "",
    gender: account?.gender ?? "",
    birthday: account?.birthday ?? "",
  }));
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      await updateProfile({
        name: f.name.trim(),
        email: f.email.trim(),
        gender: f.gender,
        birthday: f.birthday,
      });
      toast("Profile saved");
      onClose();
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Your details"
      footer={
        <Button
          size="lg"
          className="flex-1"
          disabled={busy || f.name.trim().length < 2}
          onClick={save}
        >
          {busy ? "Saving…" : "Save"}
        </Button>
      }
    >
      <div className="space-y-3">
        <Field
          label="Name"
          value={f.name}
          maxLength={60}
          onChange={(e) => setF({ ...f, name: e.target.value })}
          autoComplete="name"
        />
        <Field
          label="Email (optional)"
          type="email"
          value={f.email}
          onChange={(e) => setF({ ...f, email: e.target.value })}
          autoComplete="email"
        />
        <div className="grid grid-cols-2 gap-3">
          <Field
            as="select"
            label="Gender (optional)"
            value={f.gender}
            onChange={(e) => setF({ ...f, gender: e.target.value })}
          >
            <option value="">Prefer not to say</option>
            <option value="FEMALE">Female</option>
            <option value="MALE">Male</option>
            <option value="OTHER">Other</option>
          </Field>
          <Field
            label="Birthday (optional)"
            type="date"
            value={f.birthday}
            max={new Date().toISOString().slice(0, 10)}
            onChange={(e) => setF({ ...f, birthday: e.target.value })}
          />
        </div>
        <p className="text-xs text-stone-500">
          Your mobile number is how you sign in, so it can't be changed here.
        </p>
      </div>
    </Sheet>
  );
}

function SalonRow({ s }) {
  const [open, setOpen] = useState(false);

  return (
    <li className="animate-rise shadow-soft overflow-hidden rounded-3xl bg-white/95 ring-1 ring-blush backdrop-blur-sm">
      <button
        type="button"
        className="flex w-full items-center gap-3 p-4 text-left transition hover:bg-petal/30"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-petal text-mauve ring-1 ring-blush/60">
          <LuStore size={20} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-base font-semibold text-ink">
            {s.salon.name}
          </span>
          <span className="block text-xs text-stone-500">
            {s.visits} visit{s.visits === 1 ? "" : "s"}
            {s.lastVisitAt ? ` · last ${shortDate(s.lastVisitAt)}` : ""}
          </span>
        </span>
        <LuChevronDown
          size={18}
          className={cx(
            "shrink-0 text-stone-400 transition-transform",
            open && "rotate-180 text-mauve",
          )}
          aria-hidden
        />
      </button>

      {open && (
        <div className="space-y-3 border-t border-blush/70 px-4 pb-4 pt-3 text-sm">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex items-center gap-2.5 rounded-2xl bg-petal/60 p-3 ring-1 ring-blush/60">
              <LuWallet size={18} className="shrink-0 text-mauve" aria-hidden />
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-stone-500">
                  Wallet balance
                </p>
                <p className="num truncate text-sm font-bold text-ink">
                  {rupees(s.walletBalance)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-2xl bg-amber-50/70 p-3 ring-1 ring-amber-200/50">
              <LuShoppingBag
                size={18}
                className="shrink-0 text-amber-700"
                aria-hidden
              />
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-stone-500">
                  Total spent
                </p>
                <p className="num truncate text-sm font-bold text-ink">
                  {rupees(s.lifetimeSpend)}
                </p>
              </div>
            </div>
          </div>

          {s.membership && (
            <div className="grid grid-cols-2 divide-x divide-blush/70 rounded-2xl bg-cream/70 py-2.5 ring-1 ring-blush/60">
              <div className="flex items-start gap-2 px-3">
                <LuCrown
                  size={18}
                  className="mt-0.5 shrink-0 text-mauve"
                  aria-hidden
                />
                <div className="min-w-0">
                  <p className="text-[11px] text-stone-500">Membership</p>
                  <p className="text-xs font-bold leading-snug text-ink">
                    {s.membership.name}
                  </p>
                  {s.membership.discountPercent > 0 && (
                    <p className="text-[11px] font-semibold text-mauve">
                      {s.membership.discountPercent}% off
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-2 px-3">
                <LuCalendarDays
                  size={18}
                  className="mt-0.5 shrink-0 text-mauve"
                  aria-hidden
                />
                <div className="min-w-0">
                  <p className="text-[11px] text-stone-500">Valid till</p>
                  <p className="text-xs font-bold leading-snug text-ink">
                    {shortDate(s.membership.endsAt)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {s.recentBills.length > 0 && (
            <div className="pt-1">
              <div className="mb-1.5 flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-stone-600">
                  <LuReceipt size={14} className="text-mauve" aria-hidden />
                  Recent Bills
                </p>
                {s.salon.inApp && (
                  <Link
                    to={`/s/${s.salon.slug}`}
                    className="inline-flex items-center gap-0.5 text-xs font-semibold text-mauve hover:underline"
                  >
                    Open salon <LuChevronRight size={14} aria-hidden />
                  </Link>
                )}
              </div>
              <ul className="divide-y divide-blush/70">
                {s.recentBills.map((b) => (
                  <li
                    key={b.number}
                    className="flex items-center justify-between gap-2 py-2"
                  >
                    <div>
                      <p className="num text-xs font-semibold text-ink">
                        {b.number}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {shortDate(b.issuedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {Number(b.due) > 0 && (
                        <Badge tone="amber">{rupees(b.due)} due</Badge>
                      )}
                      <span className="num text-sm font-bold text-ink">
                        {rupees(b.total)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {s.salon.inApp && s.recentBills.length === 0 && (
            <Link
              to={`/s/${s.salon.slug}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-mauve hover:underline"
            >
              Open salon <LuChevronRight size={14} aria-hidden />
            </Link>
          )}
        </div>
      )}
    </li>
  );
}

export default function ProfilePage() {
  const { account, signOut } = useAuth();
  const salons = useApi("/my-salons");
  const [edit, setEdit] = useState(false);
  const [confirmOut, setConfirmOut] = useState(false);

  const phone = account?.phone
    ? `+91 ${account.phone.slice(0, 5)} ${account.phone.slice(5)}`
    : "";

  return (
    <div className="with-tabbar relative flex min-h-screen flex-col overflow-x-hidden">
      {/* Mobile full-screen artwork (top silhouette + bottom spa stones & towel) */}
      <img
        src={profileHero}
        alt=""
        aria-hidden
        className="pointer-events-none fixed inset-0 h-full w-full object-cover object-top md:hidden"
      />

      {/* Header (transparent over mobile full-screen art; wine banner on desktop) */}
      <header className="safe-top relative z-10 overflow-hidden text-white md:bg-wine">
        <img
          src={profileHero}
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover object-top md:block"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-mauve-deep/80 via-mauve-deep/35 to-transparent md:block"
        />
        <div className="relative mx-auto max-w-3xl px-4 pb-12 pt-4 md:px-6 md:pb-20 md:pt-8">
          <div className="mb-4 flex items-center gap-2 md:hidden">
            <img src={logoMark} alt="" className="h-9 w-9 object-contain" />
            <span className="leading-none">
              <span className="block font-display text-base font-semibold tracking-wide">
                SALORA GLAM
              </span>
              <span className="mt-0.5 block text-[9px] tracking-[0.25em] text-white/80">
                SALON &amp; SPA
              </span>
            </span>
          </div>

          <h1 className="font-display text-3xl font-semibold leading-tight md:text-4xl">
            Profile
          </h1>
          <p className="mt-1 text-sm text-white/90">
            Manage your account &amp; salon details
          </p>
        </div>
      </header>

      <Page
        narrow
        className="relative z-10 -mt-6 flex flex-1 flex-col space-y-5 md:-mt-10"
      >
        {/* Account summary card */}
        <section className="shadow-soft flex items-center gap-4 rounded-[1.75rem] bg-gradient-to-br from-white via-white to-amber-50/80 p-4 ring-1 ring-blush">
          <span className="shadow-wine flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-mauve to-mauve-deep font-display text-2xl font-semibold text-white">
            {initials(account?.name ?? "")}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-lg font-bold text-ink">
              {account?.name}
            </p>
            {phone && (
              <p className="num text-sm font-medium text-stone-700">{phone}</p>
            )}
            {account?.email && (
              <p className="truncate text-xs text-stone-500">{account.email}</p>
            )}
          </div>
          <button
            type="button"
            aria-label="Edit your details"
            onClick={() => setEdit(true)}
            className="shadow-wine flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-mauve to-mauve-deep text-white transition hover:brightness-110"
          >
            <LuPencil size={16} aria-hidden />
          </button>
        </section>

        {/* My Salons */}
        <section>
          <h2 className="mb-3 font-display text-[#fcede6] text-xl font-semibold">
            My Salons
          </h2>
          {salons.error && (
            <ErrorBox onRetry={salons.reload}>{salons.error}</ErrorBox>
          )}
          {salons.loading ? (
            <Spinner />
          ) : !salons.data?.length ? (
            <div className="shadow-soft rounded-3xl bg-white/95 ring-1 ring-blush backdrop-blur-sm">
              <Empty icon={LuStore} title="No salon visits yet">
                Salons where you've booked or been billed with this number show
                here, with your visits, wallet and bills.
              </Empty>
            </div>
          ) : (
            <ul className="space-y-3">
              {salons.data.map((s) => (
                <SalonRow key={s.salon.slug} s={s} />
              ))}
            </ul>
          )}
        </section>

        {/* Privacy note */}
        <p className="flex items-start gap-2.5 rounded-2xl bg-white/65 p-3.5 text-xs leading-relaxed text-stone-600 ring-1 ring-blush/60 backdrop-blur-[2px]">
          <LuInfo
            size={16}
            className="mt-0.5 shrink-0 text-mauve"
            aria-hidden
          />
          Salons see your name and mobile number when you book or order with
          them. They keep their own records of your visits.
        </p>

        {/* Sign Out pinned toward bottom so the spa stones show cleanly above it */}
        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={() => setConfirmOut(true)}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-white/90 py-3.5 text-sm font-semibold text-mauve ring-1 ring-mauve/40 backdrop-blur-sm transition hover:bg-petal"
          >
            <LuLogOut size={17} aria-hidden />
            Sign Out
          </button>
        </div>
      </Page>

      {edit && <EditSheet open onClose={() => setEdit(false)} />}

      <Sheet
        open={confirmOut}
        onClose={() => setConfirmOut(false)}
        title="Sign out?"
        footer={
          <>
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setConfirmOut(false)}
            >
              Stay signed in
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                setConfirmOut(false);
                signOut();
              }}
            >
              Sign out
            </Button>
          </>
        }
      >
        <p className="text-sm text-stone-600">
          You can sign in again any time with your mobile number.
        </p>
      </Sheet>
    </div>
  );
}
