"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Award,
  CheckCircle2,
  ChevronsLeft,
  ExternalLink,
  Eye,
  EyeOff,
  Home,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  LayoutGrid,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  Package,
  Rocket,
  ShieldAlert,
  Store,
  X,
} from "lucide-react";
import { BpMark } from "@/components/ui/Wordmark";
import { cn } from "@/lib/cn";
import { currentUser, lockedFor, signIn, usingDefaultPassword } from "@/lib/admin/auth";
import { useAdmin } from "./useAdmin";
import { Btn, ToastProvider } from "./ui";
import { asset } from "@/lib/asset";

const SESSION = "bp-admin-session";
const NAV_KEY = "bp-admin-nav";
/** Signed out after this long without any activity. */
const IDLE_MS = 30 * 60_000;

export const adminNav = [
  { href: "/admin", label: "Home", icon: Home, short: "Home" },
  { href: "/admin/products", label: "Products", icon: Package, short: "Products" },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, short: "Enquiries" },
  { href: "/admin/ads", label: "Ad banners", icon: ImageIcon, short: "Ads" },
  { href: "/admin/brands", label: "Brands", icon: Award, short: "Brands" },
  { href: "/admin/homepage", label: "Homepage & offers", icon: Megaphone, short: "Homepage" },
  { href: "/admin/categories", label: "Categories", icon: LayoutGrid, short: "Categories" },
  { href: "/admin/settings", label: "Store details", icon: Store, short: "Store" },
  { href: "/admin/security", label: "Password & security", icon: KeyRound, short: "Security" },
  { href: "/admin/grow", label: "Grow your store", icon: Rocket, short: "Grow" },
] as const;

/* ── Small external stores (session, sidebar) ─────────── */

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
/** Re-read sign-in details after they change (e.g. a new password). */
export const refreshAuth = notify;
export const subscribeAuth = (cb: () => void) => subscribe(cb);
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

function readSession() {
  try {
    return Number(sessionStorage.getItem(SESSION) ?? 0) > Date.now();
  } catch {
    return false;
  }
}
export function setSession(on: boolean) {
  try {
    if (on) sessionStorage.setItem(SESSION, String(Date.now() + IDLE_MS));
    else sessionStorage.removeItem(SESSION);
  } catch {
    /* ignore */
  }
  notify();
}
function readCollapsed() {
  try {
    return localStorage.getItem(NAV_KEY) === "collapsed";
  } catch {
    return false;
  }
}
function setCollapsed(v: boolean) {
  try {
    localStorage.setItem(NAV_KEY, v ? "collapsed" : "open");
  } catch {
    /* ignore */
  }
  notify();
}

const useMounted = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

export function AdminShell({ children }: { children: ReactNode }) {
  const mounted = useMounted();
  const signedIn = useSyncExternalStore(subscribe, readSession, () => false);
  if (!mounted) return <div className="min-h-dvh bg-[#f3f4f8]" />;
  return <ToastProvider>{signedIn ? <Frame>{children}</Frame> : <SignIn />}</ToastProvider>;
}

/* ── Sign in ──────────────────────────────────────────── */

function SignIn() {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(() => lockedFor());

  useEffect(() => {
    if (!wait) return;
    const t = window.setInterval(() => setWait(lockedFor()), 1000);
    return () => window.clearInterval(t);
  }, [wait]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || wait) return;
    setBusy(true);
    setError("");
    const r = await signIn(user, pass);
    setBusy(false);
    if (r.ok) return setSession(true);
    if (r.reason === "locked") {
      setWait(r.seconds);
      setError("Too many tries. For your security, sign-in is paused for a minute.");
    } else {
      setError(r.triesLeft <= 2 ? `That username or password is not right. ${r.triesLeft} ${r.triesLeft === 1 ? "try" : "tries"} left before a short pause.` : "That username or password is not right.");
    }
  };

  const inputCls = "w-full rounded-[14px] border border-[#d5d9e3] bg-white px-4 py-3.5 text-[1.05rem] outline-none transition focus:border-[#2440f0] focus:ring-4 focus:ring-[#2440f0]/15";

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-[#0b1028] p-12 text-white lg:flex lg:flex-col">
        <div aria-hidden className="absolute -left-32 -top-32 size-[34rem] rounded-full bg-[#2440f0]/40 blur-[120px]" />
        <div aria-hidden className="absolute -bottom-40 right-0 size-[28rem] rounded-full bg-[#ffd31a]/20 blur-[120px]" />
        <div className="relative flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-[14px] bg-white">
            <BpMark className="h-8 w-auto" />
          </span>
          <span className="font-display text-xl font-bold">Bestpoint</span>
        </div>
        <div className="relative mt-auto max-w-md">
          <p className="font-display text-[2.6rem] font-bold leading-[1.08]">Run your shop&apos;s website from one place.</p>
          <ul className="mt-8 grid gap-3 text-white/80">
            {["Add products and photos in minutes", "Post offers and ad banners", "Reply to customer enquiries"].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <CheckCircle2 className="size-5 text-[#ffd31a]" aria-hidden /> {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative mt-12 text-sm text-white/50">
          Admin panel by <span className="font-display font-semibold tracking-[0.16em] text-white/80">AVRQO</span>
        </p>
      </div>

      {/* Form */}
      <div className="grid place-items-center bg-[radial-gradient(ellipse_at_70%_0%,#e3e8ff,transparent_55%),#f3f4f8] p-4">
        <motion.form onSubmit={submit} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md rounded-[26px] bg-white p-7 shadow-[0_30px_70px_-30px_rgb(14_20_48/0.35)] ring-1 ring-[#e3e6ee] md:p-9">
          <div className="flex items-center gap-3 lg:hidden">
            <span className="grid size-12 place-items-center rounded-[14px] bg-[#f3f4f8]">
              <BpMark className="h-8 w-auto" />
            </span>
            <span className="font-display text-xl font-bold">Bestpoint</span>
          </div>
          <span className="mt-6 grid size-12 place-items-center rounded-[14px] bg-[#eef1ff] text-[#2440f0] lg:mt-0">
            <Lock className="size-6" aria-hidden />
          </span>
          <h1 className="mt-5 font-display text-[1.75rem] font-bold text-[#0e1430]">Welcome back</h1>
          <p className="mt-1 text-[#4b5470]">Sign in to manage your website.</p>
          <div className="mt-7 grid gap-4">
            <label className="block">
              <span className="mb-1.5 block font-semibold text-[#0e1430]">Username</span>
              <input autoComplete="username" autoCapitalize="none" spellCheck={false} value={user} onChange={(e) => setUser(e.target.value)} className={inputCls} />
            </label>
            <label className="block">
              <span className="mb-1.5 block font-semibold text-[#0e1430]">Password</span>
              <span className="relative block">
                <input type={show ? "text" : "password"} autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} className={cn(inputCls, "pr-14")} />
                <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-[10px] text-[#5b6480] hover:bg-[#f3f4f8]">
                  {show ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
                </button>
              </span>
            </label>
            {error && (
              <p role="alert" className="rounded-[12px] bg-[#fdecec] px-4 py-3 text-sm text-[#b42318]">
                {error}
              </p>
            )}
            <Btn type="submit" size="lg" className="mt-1 w-full" disabled={busy || wait > 0}>
              {wait > 0 ? `Try again in ${wait}s` : busy ? "Checking…" : "Sign in"}
            </Btn>
          </div>
          <p className="mt-6 text-center text-sm text-[#5b6480]">Forgot your password? Contact AVRQO support to reset it.</p>
        </motion.form>
      </div>
    </div>
  );
}

/* ── Frame ────────────────────────────────────────────── */

function Frame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const collapsed = useSyncExternalStore(subscribe, readCollapsed, () => false);
  const { data } = useAdmin();
  const newCount = data.enquiries.filter((e) => e.status === "new").length;
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const defaultPw = useSyncExternalStore(subscribe, usingDefaultPassword, () => false);

  // Keep the session alive while in use; sign out after 30 idle minutes.
  useEffect(() => {
    let last = 0;
    const bump = () => {
      const now = Date.now();
      if (now - last > 30_000) {
        last = now;
        if (readSession()) setSession(true);
      }
    };
    const check = window.setInterval(() => !readSession() && notify(), 30_000);
    ["pointerdown", "keydown", "scroll"].forEach((ev) => window.addEventListener(ev, bump, { passive: true }));
    return () => {
      window.clearInterval(check);
      ["pointerdown", "keydown", "scroll"].forEach((ev) => window.removeEventListener(ev, bump));
    };
  }, []);

  const navList = (mini?: boolean, onPick?: () => void) => (
    <ul className="grid gap-1">
      {adminNav.map(({ href, label, icon: Icon }) => {
        const on = active(href);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onPick}
              title={mini ? label : undefined}
              aria-label={mini ? label : undefined}
              aria-current={on ? "page" : undefined}
              className={cn(
                "group relative flex min-h-12 items-center gap-3 rounded-[14px] text-[0.98rem] font-semibold transition-colors",
                mini ? "justify-center px-0" : "px-3.5",
                on ? "bg-white text-[#0e1430] shadow-[0_8px_20px_-10px_rgb(0_0_0/0.6)]" : "text-white/70 hover:bg-white/[0.07] hover:text-white",
              )}
            >
              {on && <motion.span layoutId={mini ? "nav-dot-mini" : "nav-dot"} className="absolute -left-4 top-1/2 h-7 w-1.5 -translate-y-1/2 rounded-r-full bg-[#ffd31a]" />}
              <Icon className={cn("size-5 shrink-0", on && "text-[#2440f0]")} aria-hidden />
              {!mini && <span className="flex-1 truncate">{label}</span>}
              {href === "/admin/enquiries" && newCount > 0 && (
                <span className={cn("grid h-5 min-w-5 place-items-center rounded-full bg-[#ffd31a] px-1.5 text-[0.7rem] font-bold text-[#0e1430]", mini && "absolute right-1.5 top-1.5")}>{newCount}</span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  const width = collapsed ? 88 : 280;

  return (
    <div className="min-h-dvh bg-[#f3f4f8] text-[#0e1430]" style={{ ["--nav-w" as string]: `${width}px` }}>
      {/* Sidebar (desktop) */}
      <motion.aside
        initial={false}
        animate={{ width }}
        transition={{ type: "spring", stiffness: 380, damping: 40 }}
        className="fixed inset-y-0 left-0 z-40 hidden flex-col overflow-hidden bg-[linear-gradient(180deg,#0b1028,#101a4d)] px-4 py-5 text-white lg:flex"
      >
        <div aria-hidden className="pointer-events-none absolute -left-20 top-1/3 size-60 rounded-full bg-[#2440f0]/30 blur-[80px]" />
        <Brand mini={collapsed} />
        <nav aria-label="Admin" className="relative mt-8 flex-1 overflow-y-auto overflow-x-hidden">
          {navList(collapsed)}
        </nav>
        <SidebarFooter mini={collapsed} />
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand menu" : "Collapse menu"}
          aria-expanded={!collapsed}
          title={collapsed ? "Expand menu" : "Collapse menu"}
          className="relative mt-3 flex min-h-11 items-center justify-center gap-2 rounded-[12px] text-sm font-semibold text-white/60 hover:bg-white/[0.07] hover:text-white"
        >
          <ChevronsLeft className={cn("size-5 transition-transform", collapsed && "rotate-180")} aria-hidden />
          {!collapsed && "Collapse"}
        </button>
      </motion.aside>

      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-[#e3e6ee] bg-white/85 backdrop-blur-xl transition-[margin] duration-300 lg:ml-[var(--nav-w)]">
        <div className="flex h-16 items-center gap-3 px-4 md:px-8">
          <button type="button" onClick={() => setDrawer(true)} aria-label="Open menu" className="grid size-11 place-items-center rounded-[12px] hover:bg-[#eef1ff] lg:hidden">
            <Menu className="size-6" aria-hidden />
          </button>
          <Link href="/admin" className="flex items-center gap-2 lg:hidden">
            <BpMark className="h-7 w-auto" />
            <span className="font-display font-bold text-[#A71580]">Bestpoint</span>
          </Link>
          <p className="ml-auto hidden items-center gap-1.5 rounded-full bg-[#e3f6ec] px-3 py-1 text-sm font-medium text-[#137a47] sm:flex">
            <CheckCircle2 className="size-4" aria-hidden /> All changes saved
          </p>
          <a href={asset("/en")} target="_blank" rel="noopener noreferrer" className="press ml-auto inline-flex min-h-11 items-center gap-2 rounded-[12px] bg-[#0e1430] px-4 font-display text-[0.92rem] font-semibold text-white hover:bg-[#1529b8] sm:ml-0">
            <ExternalLink className="size-4" aria-hidden />
            <span>View website</span>
          </a>
        </div>
      </header>

      <main className="px-4 pb-32 pt-6 transition-[margin] duration-300 md:px-8 md:pt-8 lg:ml-[var(--nav-w)] lg:pb-16">
        <div className="mx-auto max-w-6xl">
          {defaultPw && pathname !== "/admin/security" && (
            <Link href="/admin/security" className="mb-6 flex items-center gap-3 rounded-[16px] bg-[#fff3cf] p-4 text-[#5c4500] ring-1 ring-[#f2d98a] hover:bg-[#ffeeb8]">
              <ShieldAlert className="size-6 shrink-0" aria-hidden />
              <span className="flex-1">
                <b>Set your own password.</b> You are still using the first-time password. Tap here to change it.
              </span>
            </Link>
          )}
          {children}
        </div>
        <p className="mx-auto mt-14 max-w-6xl text-center text-xs text-[#8a91a6]">
          Admin panel by <span className="font-display font-semibold tracking-[0.16em] text-[#4b5470]">AVRQO</span>
        </p>
      </main>

      {/* Bottom tabs (phones and tablets) */}
      <nav aria-label="Admin shortcuts" className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e3e6ee] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <ul className="grid grid-cols-4">
          {adminNav.slice(0, 3).map(({ href, short, icon: Icon }) => (
            <li key={href}>
              <Link href={href} aria-current={active(href) ? "page" : undefined} className={cn("relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold", active(href) ? "text-[#2440f0]" : "text-[#5b6480]")}>
                {active(href) && <motion.span layoutId="tab-pill" className="absolute inset-x-5 top-1.5 h-9 rounded-full bg-[#eef1ff]" />}
                <Icon className="relative size-6" aria-hidden />
                <span className="relative">{short}</span>
                {href === "/admin/enquiries" && newCount > 0 && <span className="absolute right-[calc(50%-1.4rem)] top-2 grid size-5 place-items-center rounded-full bg-[#ffd31a] text-[0.68rem] font-bold text-[#0e1430]">{newCount}</span>}
              </Link>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => setDrawer(true)} className="flex h-16 w-full flex-col items-center justify-center gap-1 text-xs font-semibold text-[#5b6480]">
              <Menu className="size-6" aria-hidden />
              More
            </button>
          </li>
        </ul>
      </nav>

      {/* Drawer (phones and tablets) */}
      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-50 bg-[#0e1430]/50 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)}>
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Admin menu"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-[min(20rem,86vw)] flex-col bg-[linear-gradient(180deg,#0b1028,#101a4d)] px-4 py-5 text-white"
            >
              <div className="flex items-center justify-between">
                <Brand />
                <button type="button" onClick={() => setDrawer(false)} aria-label="Close menu" className="grid size-11 place-items-center rounded-[12px] hover:bg-white/10">
                  <X className="size-6" aria-hidden />
                </button>
              </div>
              <nav aria-label="Admin" className="mt-6 flex-1 overflow-y-auto pl-4">
                {navList(false, () => setDrawer(false))}
              </nav>
              <SidebarFooter />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Brand({ mini }: { mini?: boolean }) {
  return (
    <Link href="/admin" className={cn("relative flex items-center gap-2.5", mini && "justify-center")}>
      <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-white">
        <BpMark className="h-7 w-auto" />
      </span>
      {!mini && (
        <span className="leading-tight">
          <span className="block font-display text-[1.08rem] font-bold">Bestpoint</span>
          <span className="block text-xs font-medium text-white/55">Admin panel</span>
        </span>
      )}
    </Link>
  );
}

function SidebarFooter({ mini }: { mini?: boolean }) {
  const user = useSyncExternalStore(subscribe, currentUser, () => "admin");
  return (
    <div className={cn("relative mt-4 rounded-[16px] bg-white/[0.07] p-2.5", mini && "p-1.5")}>
      <div className={cn("flex items-center gap-3", mini && "flex-col gap-1.5")}>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#ffd31a] font-display font-bold uppercase text-[#0e1430]">{user.slice(0, 2)}</span>
        {!mini && (
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{user}</p>
            <p className="truncate text-xs text-white/55">Administrator</p>
          </div>
        )}
        <button type="button" onClick={() => setSession(false)} aria-label="Sign out" title="Sign out" className="grid size-10 place-items-center rounded-[10px] text-white/60 hover:bg-white/10 hover:text-[#ff8a8a]">
          <LogOut className="size-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
