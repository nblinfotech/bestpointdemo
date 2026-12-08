"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { showHeader } from "@/lib/events";
import { asset } from "@/lib/asset";

/**
 * Enquiry cart. Items live in this browser only (localStorage) until a
 * payment gateway is added; the drawer sends the whole cart as one WhatsApp
 * enquiry. A product item stores its slug so its name follows the language.
 */
export type CartItem = {
  key: string;
  kind: "product" | "build";
  slug?: string;
  /** Builds keep the text they were created with. */
  name?: string;
  details?: string[];
  image?: string;
  qty: number;
  line: "general" | "pc";
};

type Flyer = { id: number; src?: string; x: number; y: number };

type Ctx = {
  items: CartItem[];
  count: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (item: Omit<CartItem, "qty">, from?: HTMLElement | null) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  /** Increments on every add, so badges can pop. */
  pulse: number;
};

const CartContext = createContext<Ctx | null>(null);
const STORAGE = "bp-cart-v1";
const EMPTY: CartItem[] = [];

// A tiny store over localStorage, shared across tabs. Storage can be blocked,
// so every access is guarded and the cart simply lives in memory then.
let cache: CartItem[] | null = null;
const listeners = new Set<() => void>();
function read(): CartItem[] {
  if (cache === null) {
    try {
      cache = JSON.parse(localStorage.getItem(STORAGE) ?? "[]") as CartItem[];
    } catch {
      cache = [];
    }
  }
  return cache;
}
function write(next: CartItem[]) {
  cache = next;
  try {
    localStorage.setItem(STORAGE, JSON.stringify(next));
  } catch {
    /* kept in memory for this visit */
  }
  listeners.forEach((l) => l());
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}
const setItems = (fn: (prev: CartItem[]) => CartItem[]) => write(fn(read()));

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(0);
  const [flyers, setFlyers] = useState<Flyer[]>([]);
  const flyId = useRef(0);

  const add = useCallback<Ctx["add"]>((item, from) => {
    setItems((prev) => {
      const hit = prev.find((p) => p.key === item.key);
      if (hit) return prev.map((p) => (p.key === item.key ? { ...p, qty: p.qty + 1 } : p));
      return [...prev, { ...item, qty: 1 }];
    });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (from && !reduced) {
      const r = from.getBoundingClientRect();
      setFlyers((f) => [...f, { id: ++flyId.current, src: item.image, x: r.left + r.width / 2, y: r.top + r.height / 2 }]);
    } else {
      setPulse((p) => p + 1);
    }
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) => (qty <= 0 ? prev.filter((p) => p.key !== key) : prev.map((p) => (p.key === key ? { ...p, qty: Math.min(99, qty) } : p))));
  }, []);
  const remove = useCallback((key: string) => setItems((prev) => prev.filter((p) => p.key !== key)), []);
  const clear = useCallback(() => write([]), []);

  const value = useMemo<Ctx>(
    () => ({ items, count: items.reduce((n, i) => n + i.qty, 0), open, setOpen, add, setQty, remove, clear, pulse }),
    [items, open, add, setQty, remove, clear, pulse],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[120]">
        <AnimatePresence>
          {flyers.map((f) => (
            <FlyToCart
              key={f.id}
              flyer={f}
              onDone={() => {
                setFlyers((all) => all.filter((x) => x.id !== f.id));
                setPulse((p) => p + 1);
              }}
            />
          ))}
        </AnimatePresence>
      </div>
    </CartContext.Provider>
  );
}

/**
 * The cart icon to land on: the tab bar on phones, the header elsewhere.
 * The header may be tucked away while scrolling, so it is called back and
 * the flight aims at where its icon will be.
 */
function cartTarget() {
  showHeader();
  const shown = Array.from(document.querySelectorAll<HTMLElement>("[data-cart-target]")).find((e) => e.getClientRects().length > 0);
  if (!shown) return { x: window.innerWidth - 40, y: 40 };
  const r = shown.getBoundingClientRect();
  const inHeader = Boolean(shown.closest("header"));
  const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) * 16 || 76;
  return { x: r.left + r.width / 2, y: inHeader ? headerH / 2 : r.top + r.height / 2 };
}

/** A small product chip arcs from the button into the cart, then the cart pops. */
function FlyToCart({ flyer, onDone }: { flyer: Flyer; onDone: () => void }) {
  const [to] = useState(cartTarget);
  // Up to the header: a curve that swings out sideways first. Down to the
  // tab bar: a small hop up before dropping in. Never leaves the screen.
  const goingUp = to.y < flyer.y;
  const midX = goingUp ? flyer.x + (to.x - flyer.x) * 0.2 : flyer.x + (to.x - flyer.x) * 0.5;
  const midY = Math.max(24, goingUp ? to.y + (flyer.y - to.y) * 0.3 : flyer.y - 90);
  return (
    <motion.div
      className="absolute left-0 top-0 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center overflow-hidden rounded-full bg-white shadow-[0_12px_30px_-8px_rgb(7_11_31/0.55)] ring-2 ring-signal"
      initial={{ x: flyer.x, y: flyer.y, scale: 0.4, opacity: 0 }}
      animate={{ x: [flyer.x, midX, to.x], y: [flyer.y, midY, to.y], scale: [0.4, 1, 0.25], opacity: [0, 1, 0.9] }}
      transition={{ duration: 0.8, ease: [0.45, 0, 0.2, 1], times: [0, 0.45, 1] }}
      onAnimationComplete={onDone}
    >
      {flyer.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={asset(flyer.src)} alt="" className="size-[85%] object-contain" />
      ) : (
        <span className="size-3 rounded-full bg-signal" />
      )}
    </motion.div>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
