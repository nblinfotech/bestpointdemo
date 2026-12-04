"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, ExternalLink, Home, Inbox, LayoutGrid, LogOut, Megaphone, Menu, Package, Rocket, Store, X } from "lucide-react";
import { BpMark } from "@/components/ui/Wordmark";
import { cn } from "@/lib/cn";
import { useAdmin } from "./useAdmin";
import { Btn, ToastProvider } from "./ui";

const SESSION = "bp-admin-session";

export const adminNav = [
  { href: "/admin", label: "Home", icon: Home, short: "Home" },
  { href: "/admin/products", label: "Products", icon: Package, short: "Products" },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, short: "Enquiries" },
  { href: "/admin/homepage", label: "Homepage & offers", icon: Megaphone, short: "Homepage" },
  { href: "/admin/categories", label: "Categories", icon: LayoutGrid, short: "Categories" },
  { href: "/admin/settings", label: "Store details", icon: Store, short: "Store" },
  { href: "/admin/grow", label: "Grow your store", icon: Rocket, short: "Grow" },
] as const;

// Session flag lives in sessionStorage; read it as an external store so the
// server render (signed out) and the client agree without effects.
const sessionListeners = new Set<() => void>();
function readSession() {
  try {
    return sessionStorage.getItem(SESSION) === "1";
  } catch {
    return false;
  }
}
function setSession(on: boolean) {
  try {
    if (on) sessionStorage.setItem(SESSION, "1");
    else sessionStorage.removeItem(SESSION);
  } catch {
    /* ignore */
  }
  sessionListeners.forEach((l) => l());
}
const subscribeSession = (cb: () => void) => {
  sessionListeners.add(cb);
  return () => sessionListeners.delete(cb);
};
const useMounted = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

export function AdminShell({ children }: { children: ReactNode }) {
  const mounted = useMounted();
  const signedIn = useSyncExternalStore(subscribeSession, readSession, () => false);
  if (!mounted) return <div className="min-h-dvh bg-[#f3f4f8]" />;
  return <ToastProvider>{signedIn ? <Frame>{children}</Frame> : <SignIn />}</ToastProvider>;
}

function SignIn() {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (user.trim().toLowerCase() === "admin" && pass === "bestpoint") setSession(true);
    else setError("That username or password is not right. Check the demo details below.");
  };
  return (
    <div className="grid min-h-dvh place-items-center bg-[radial-gradient(ellipse_at_30%_0%,#dfe5ff,transparent_60%),#f3f4f8] p-4">
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-[24px] bg-white p-7 shadow-[0_30px_60px_-30px_rgb(14_20_48/0.35)] ring-1 ring-[#e3e6ee] md:p-9"
      >
        <div className="flex items-center gap-3">
          <span className="grid size-14 place-items-center rounded-[16px] bg-[#f3f4f8]">
            <BpMark className="h-9 w-auto" />
          </span>
          <div>
            <p className="font-display text-xl font-bold text-[#0e1430]">Bestpoint Admin</p>
            <p className="text-sm text-[#5b6480]">Manage your website</p>
          </div>
        </div>
        <h1 className="mt-8 font-display text-2xl font-bold text-[#0e1430]">Welcome back</h1>
        <p className="mt-1 text-[#4b5470]">Sign in to update products, offers and store details.</p>
        <div className="mt-6 grid gap-4">
          <label className="block">
            <span className="mb-1.5 block font-semibold text-[#0e1430]">Username</span>
            <input autoComplete="username" value={user} onChange={(e) => setUser(e.target.value)} className="w-full rounded-[12px] border border-[#d5d9e3] px-4 py-3.5 text-[1.05rem] outline-none focus:border-[#2440f0] focus:ring-4 focus:ring-[#2440f0]/15" />
          </label>
          <label className="block">
            <span className="mb-1.5 block font-semibold text-[#0e1430]">Password</span>
            <input type="password" autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} className="w-full rounded-[12px] border border-[#d5d9e3] px-4 py-3.5 text-[1.05rem] outline-none focus:border-[#2440f0] focus:ring-4 focus:ring-[#2440f0]/15" />
          </label>
          {error && (
            <p role="alert" className="rounded-[12px] bg-[#fdecec] px-4 py-3 text-sm text-[#b42318]">
              {error}
            </p>
          )}
          <Btn type="submit" size="lg" className="mt-1 w-full">
            Sign in
          </Btn>
        </div>
        <div className="mt-6 rounded-[14px] bg-[#fff8db] p-4 text-sm leading-relaxed text-[#5c4500]">
          <p className="font-semibold">Demo sign-in</p>
          <p>
            Username <b>admin</b>, password <b>bestpoint</b>. Personal accounts for each staff member come with the full version.
          </p>
        </div>
      </motion.form>
    </div>
  );
}

function Frame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const { data } = useAdmin();
  const newCount = data.enquiries.filter((e) => e.status === "new").length;
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const navList = (onPick?: () => void) => (
    <ul className="grid gap-1">
      {adminNav.map(({ href, label, icon: Icon }) => (
        <li key={href}>
          <Link
            href={href}
            onClick={onPick}
            aria-current={active(href) ? "page" : undefined}
            className={cn(
              "relative flex min-h-12 items-center gap-3 rounded-[12px] px-3.5 text-[1rem] font-semibold transition-colors",
              active(href) ? "bg-[#2440f0] text-white" : "text-[#2a3150] hover:bg-[#eef1ff]",
            )}
          >
            <Icon className="size-5 shrink-0" aria-hidden />
            <span className="flex-1">{label}</span>
            {href === "/admin/enquiries" && newCount > 0 && (
              <span className={cn("grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-bold", active(href) ? "bg-white text-[#2440f0]" : "bg-[#ffd31a] text-[#0e1430]")}>{newCount}</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="min-h-dvh bg-[#f3f4f8] text-[#0e1430]">
      {/* Sidebar (desktop) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[17rem] flex-col border-r border-[#e3e6ee] bg-white px-4 py-5 lg:flex">
        <Brand />
        <nav aria-label="Admin" className="mt-7 flex-1 overflow-y-auto">
          {navList()}
        </nav>
        <SidebarFooter />
      </aside>

      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-[#e3e6ee] bg-white/90 backdrop-blur-xl lg:ml-[17rem]">
        <div className="flex h-16 items-center gap-3 px-4 md:px-8">
          <button type="button" onClick={() => setDrawer(true)} aria-label="Open menu" className="grid size-11 place-items-center rounded-[12px] hover:bg-[#eef1ff] lg:hidden">
            <Menu className="size-6" aria-hidden />
          </button>
          <div className="lg:hidden">
            <Brand compact />
          </div>
          <p className="ml-auto hidden items-center gap-1.5 text-sm font-medium text-[#137a47] sm:flex">
            <CheckCircle2 className="size-4" aria-hidden /> All changes saved
          </p>
          <a href="/en" target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-[12px] bg-[#0e1430] px-4 font-display text-[0.92rem] font-semibold text-white hover:bg-[#1529b8] sm:ml-0">
            <ExternalLink className="size-4" aria-hidden />
            <span>View website</span>
          </a>
        </div>
      </header>

      <main className="px-4 pb-32 pt-6 md:px-8 md:pt-8 lg:ml-[17rem] lg:pb-16">
        <div className="mx-auto max-w-6xl">{children}</div>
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
                <Icon className="size-6" aria-hidden />
                {short}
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
          <motion.div className="fixed inset-0 z-50 bg-[#0e1430]/40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)}>
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Admin menu"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-[min(20rem,86vw)] flex-col bg-white px-4 py-5"
            >
              <div className="flex items-center justify-between">
                <Brand />
                <button type="button" onClick={() => setDrawer(false)} aria-label="Close menu" className="grid size-11 place-items-center rounded-[12px] hover:bg-[#eef1ff]">
                  <X className="size-6" aria-hidden />
                </button>
              </div>
              <nav aria-label="Admin" className="mt-6 flex-1 overflow-y-auto">
                {navList(() => setDrawer(false))}
              </nav>
              <SidebarFooter />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Brand({ compact }: { compact?: boolean }) {
  return (
    <Link href="/admin" className="flex items-center gap-2.5">
      <BpMark className="h-8 w-auto" />
      <span className="leading-tight">
        <span className="block font-display text-[1.05rem] font-bold text-[#A71580]">Bestpoint</span>
        {!compact && <span className="block text-xs font-medium text-[#5b6480]">Admin panel</span>}
      </span>
    </Link>
  );
}

function SidebarFooter() {
  return (
    <div className="mt-4 rounded-[14px] bg-[#f3f4f8] p-3">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-[#2440f0] font-display font-bold text-white">BP</span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">Store owner</p>
          <p className="truncate text-xs text-[#5b6480]">Demo account</p>
        </div>
        <button type="button" onClick={() => setSession(false)} aria-label="Sign out" title="Sign out" className="grid size-10 place-items-center rounded-[10px] text-[#5b6480] hover:bg-white hover:text-[#c62828]">
          <LogOut className="size-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
