"use client";

import { motion } from "motion/react";
import { BarChart3, Bell, Boxes, Check, CreditCard, FileText, Globe2, Languages, ShieldCheck, Sparkles, Star, Tag, Truck, Users, Wand2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { useAdmin } from "./useAdmin";
import { PageHeader, Pill, useToast } from "./ui";

/** Features of the full version, presented so the store can choose what it wants next. */
const features = [
  { key: "payments", icon: CreditCard, title: "Online payments", text: "Customers pay by card, Apple Pay or Tabby instalments right on the website. Cart enquiries become real orders.", tag: "Recommended" },
  { key: "orders", icon: Truck, title: "Orders and delivery tracking", text: "See every order, print delivery notes, and send customers a tracking link on WhatsApp." },
  { key: "stock", icon: Boxes, title: "Live stock levels", text: "Stock goes down automatically when something sells. Get a warning before a popular item runs out." },
  { key: "leads", icon: Bell, title: "Instant enquiry alerts", text: "Every website enquiry appears in this inbox and pings your phone, so no customer waits." },
  { key: "reports", icon: BarChart3, title: "Sales and visitor reports", text: "Which products people look at, what they ask about, and what sells, in simple charts." },
  { key: "offers", icon: Tag, title: "Offers and discount codes", text: "Run a weekend sale, set a discount code, or show “was / now” prices with a start and end date." },
  { key: "staff", icon: Users, title: "Staff accounts", text: "Give each team member their own login. Choose who can change prices and who can only reply to enquiries." },
  { key: "quotes", icon: FileText, title: "Quotations and invoices", text: "Send a branded PDF quotation for a PC build or office order in one tap, with VAT worked out." },
  { key: "reviews", icon: Star, title: "Google reviews on the website", text: "Show your best Google reviews and ask happy customers for a review after a sale." },
  { key: "ai-cutout", icon: Wand2, title: "AI background removal for any photo", text: "Clean, see-through backgrounds even for photos taken on a busy shop counter, done automatically on upload." },
  { key: "translate", icon: Languages, title: "Automatic Arabic translation", text: "Write in English and get a ready Arabic version to check, for every product and page." },
  { key: "b2b", icon: Globe2, title: "Export and wholesale portal", text: "A private price list for trade customers in Oman, Qatar, Africa and beyond, with bulk enquiry forms." },
  { key: "backup", icon: ShieldCheck, title: "Daily backups and security", text: "Your content is saved in the cloud every day and protected with secure sign-in." },
] as const;

export function GrowAdmin() {
  const { data, save } = useAdmin();
  const toast = useToast();
  const picked = new Set(data.wishlist);

  const toggle = (key: string, title: string) => {
    const on = !picked.has(key);
    save((d) => ({ ...d, wishlist: on ? [...d.wishlist, key] : d.wishlist.filter((k) => k !== key) }), on ? `Added “${title}” to the wish list` : `Removed “${title}” from the wish list`);
    toast(on ? `“${title}” added to your wish list` : "Removed from your wish list");
  };

  return (
    <>
      <PageHeader title="Grow your store" intro="Your website can do much more. Tap “I want this” on the features you would like next, and share the list with your developer." />

      <div className="mb-6 overflow-hidden rounded-[22px] bg-[linear-gradient(120deg,#0e1430,#1529b8_60%,#2440f0)] p-6 text-white md:p-8">
        <div className="flex flex-wrap items-center gap-5">
          <span className="grid size-14 place-items-center rounded-[16px] bg-[#ffd31a] text-[#0e1430]">
            <Sparkles className="size-7" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-2xl font-bold">Turn enquiries into sales</p>
            <p className="mt-1 max-w-2xl text-white/80">The full version connects this panel to a secure online system, so changes go live for every customer instantly and orders can be paid online.</p>
          </div>
          <div className="rounded-[14px] bg-white/10 px-4 py-3 text-center">
            <p className="font-display text-3xl font-bold tabular-nums">{picked.size}</p>
            <p className="text-sm text-white/75">on your wish list</p>
          </div>
        </div>
      </div>

      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {features.map((f, i) => {
          const on = picked.has(f.key);
          const Icon = f.icon;
          return (
            <motion.li key={f.key} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * i }} className={cn("flex flex-col rounded-[18px] bg-white p-5 ring-1 transition-shadow", on ? "ring-2 ring-[#1fa463]" : "ring-[#e3e6ee] hover:shadow-lg")}>
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-12 place-items-center rounded-[14px] bg-[#eef1ff] text-[#2440f0]">
                  <Icon className="size-6" aria-hidden />
                </span>
                {"tag" in f && <Pill tone="amber">{f.tag}</Pill>}
              </div>
              <p className="mt-4 font-display text-[1.12rem] font-semibold">{f.title}</p>
              <p className="mt-1 flex-1 text-[0.97rem] leading-relaxed text-[#4b5470]">{f.text}</p>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => toggle(f.key, f.title)}
                className={cn("press mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-[12px] font-display font-semibold transition-colors", on ? "bg-[#1fa463] text-white" : "bg-[#f3f4f8] text-[#0e1430] hover:bg-[#eef1ff]")}
              >
                {on ? (
                  <>
                    <Check className="size-4" strokeWidth={3} aria-hidden /> On your wish list
                  </>
                ) : (
                  "I want this"
                )}
              </button>
            </motion.li>
          );
        })}
      </ul>
      <p className="mt-6 text-center text-sm text-[#5b6480]">
        Built and supported by <span className="font-display font-semibold tracking-[0.16em] text-[#0e1430]">AVRQO</span>
      </p>
    </>
  );
}
