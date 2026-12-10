"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Check, Eye, Image as ImageIcon, Inbox, Package, PackagePlus, Percent, Phone, Sparkles, Star } from "lucide-react";
import { adIsLive } from "@/lib/admin/storage";
import { usingDefaultPassword } from "@/lib/admin/auth";
import { cn } from "@/lib/cn";
import { timeAgo, useAdmin } from "./useAdmin";
import { Card } from "./ui";

const DAY = 86_400_000;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export function Dashboard() {
  const { data } = useAdmin();
  const live = data.products.filter((p) => p.visible).length;
  const onOffer = data.products.filter((p) => p.visible && p.discount > 0 && p.price !== null).length;
  const featured = data.products.filter((p) => p.featured && p.visible).length;
  const fresh = data.enquiries.filter((e) => e.status === "new").length;
  const adsLive = data.ads.filter((a) => adIsLive(a)).length;
  const [ownPassword] = useState(() => !usingDefaultPassword());

  const steps = [
    { done: ownPassword, label: "Set your own password", href: "/admin/security" },
    { done: data.products.some((p) => p.images.some((src) => src.startsWith("data:") || src.startsWith("/media/"))), label: "Upload a product photo", href: "/admin/products" },
    { done: onOffer > 0, label: "Put a product on offer", href: "/admin/products" },
    { done: Boolean(data.settings.hours.en.trim()), label: "Add your opening hours", href: "/admin/settings" },
    { done: data.enquiries.every((e) => e.status !== "new"), label: "Reply to new enquiries", href: "/admin/enquiries" },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  const stats = [
    { label: "Products on the website", value: live, icon: Eye, href: "/admin/products", tone: "bg-[#e8ecff] text-[#2440f0]" },
    { label: "New enquiries", value: fresh, icon: Inbox, href: "/admin/enquiries", tone: "bg-[#fff3cf] text-[#8a5a00]" },
    { label: "Featured on homepage", value: featured, icon: Star, href: "/admin/products", tone: "bg-[#e3f6ec] text-[#137a47]" },
    { label: "Products on offer", value: onOffer, icon: Percent, href: "/admin/products?filter=offer", tone: "bg-[#fdecec] text-[#c62828]" },
  ];

  const actions = [
    { label: "Add a product", text: "Photo, name and price", icon: PackagePlus, href: "/admin/products?new=1" },
    { label: "Change prices", text: "Update or hide prices", icon: Package, href: "/admin/products" },
    { label: "Add an ad banner", text: "Promote an offer", icon: ImageIcon, href: "/admin/ads" },
    { label: "Update phone numbers", text: "WhatsApp, phone, email", icon: Phone, href: "/admin/settings" },
  ];

  return (
    <div className="grid gap-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-[26px] bg-[linear-gradient(125deg,#0b1028,#1529b8_65%,#2440f0)] p-6 text-white md:p-8">
        <div aria-hidden className="absolute -right-16 -top-24 size-72 rounded-full bg-[#ffd31a]/25 blur-[70px]" />
        <div aria-hidden className="absolute -bottom-24 left-1/3 size-72 rounded-full bg-[#4a63ff]/40 blur-[80px]" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-white/70">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
            <h1 className="mt-1 font-display text-[1.9rem] font-bold leading-tight md:text-[2.4rem]">{greeting()} 👋</h1>
            <p className="mt-1 text-[1.05rem] text-white/80">Here is what is happening with your website today.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/products?new=1" className="press inline-flex min-h-12 items-center gap-2 rounded-[14px] bg-[#ffd31a] px-5 font-display font-semibold text-[#0e1430] hover:bg-[#ffe066]">
              <PackagePlus className="size-5" aria-hidden /> Add a product
            </Link>
            <Link href="/admin/enquiries" className="press inline-flex min-h-12 items-center gap-2 rounded-[14px] bg-white/10 px-5 font-display font-semibold text-white ring-1 ring-white/20 hover:bg-white/15">
              <Inbox className="size-5" aria-hidden /> {fresh} new {fresh === 1 ? "enquiry" : "enquiries"}
            </Link>
          </div>
        </div>
        <p className="relative mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-white/85">
          <Sparkles className="size-4 text-[#ffd31a]" aria-hidden /> {adsLive} ad {adsLive === 1 ? "banner" : "banners"} showing · {data.announcement.enabled ? "offer bar on" : "offer bar off"}
        </p>
      </motion.div>

      {/* Stats */}
      <ul className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, href, tone }, i) => (
          <motion.li key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
            <Link href={href} className="press flex h-full flex-col gap-3 rounded-[18px] bg-white p-4 ring-1 ring-[#e3e6ee] transition-shadow hover:shadow-lg md:p-5">
              <span className={cn("grid size-11 place-items-center rounded-[12px]", tone)}>
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="font-display text-[2rem] font-bold leading-none tabular-nums">{value}</span>
              <span className="text-sm font-medium text-[#4b5470]">{label}</span>
            </Link>
          </motion.li>
        ))}
      </ul>

      {/* Quick actions */}
      <Card title="What would you like to do?">
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {actions.map(({ label, text, icon: Icon, href }) => (
            <li key={label}>
              <Link href={href} className="press group flex h-full items-center gap-3 rounded-[14px] border border-[#e3e6ee] p-4 transition-colors hover:border-[#2440f0] hover:bg-[#f6f7ff]">
                <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-[#2440f0] text-white">
                  <Icon className="size-6" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display font-semibold">{label}</span>
                  <span className="block text-sm text-[#5b6480]">{text}</span>
                </span>
                <ArrowRight className="size-5 text-[#9aa1b5] transition-transform group-hover:translate-x-0.5 group-hover:text-[#2440f0]" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <EnquiryChart enquiries={data.enquiries} />

        {/* Getting started */}
        <Card title="Getting started" hint="A short checklist to get the website ready for customers. Each step opens the right page.">
          <div className="mb-4 flex items-center gap-3">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#eef0f4]">
              <motion.div className="h-full rounded-full bg-[#1fa463]" initial={{ width: 0 }} animate={{ width: `${(doneCount / steps.length) * 100}%` }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} />
            </div>
            <span className="text-sm font-semibold tabular-nums text-[#4b5470]">
              {doneCount} of {steps.length}
            </span>
          </div>
          <ul className="grid gap-1">
            {steps.map((s) => (
              <li key={s.label}>
                <Link href={s.href} className="flex min-h-12 items-center gap-3 rounded-[12px] px-2 hover:bg-[#f6f7ff]">
                  <span className={cn("grid size-7 shrink-0 place-items-center rounded-full", s.done ? "bg-[#1fa463] text-white" : "ring-2 ring-[#c9cfdc]")}>{s.done && <Check className="size-4" strokeWidth={3} aria-hidden />}</span>
                  <span className={cn("flex-1", s.done && "text-[#8a91a6] line-through")}>{s.label}</span>
                  {!s.done && <ArrowRight className="size-4 text-[#9aa1b5]" aria-hidden />}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Latest enquiries">
          <ul className="divide-y divide-[#eef0f4]">
            {[...data.enquiries]
              .sort((a, b) => b.at - a.at)
              .slice(0, 4)
              .map((e) => (
                <li key={e.id}>
                  <Link href="/admin/enquiries" className="flex items-center gap-3 py-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#eef1ff] font-display font-bold text-[#2440f0]">{e.name.charAt(0)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{e.name}</span>
                      <span className="block truncate text-sm text-[#5b6480]">{e.topic}</span>
                    </span>
                    <span className="text-right text-xs text-[#8a91a6]">
                      {timeAgo(e.at)}
                      {e.status === "new" && <span className="mt-1 block font-semibold text-[#8a5a00]">New</span>}
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </Card>

        <Card title="Recent changes" hint="Everything changed in this panel is listed here, newest first.">
          <ul className="grid gap-3">
            {data.activity.slice(0, 6).map((a) => (
              <li key={a.id} className="flex gap-3">
                <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-[#2440f0]" />
                <span className="flex-1 text-[0.98rem]">
                  {a.text}
                  <span className="block text-xs text-[#8a91a6]">{timeAgo(a.at)}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

    </div>
  );
}

/** Enquiries per day for the last 14 days, counted from the inbox. */
function EnquiryChart({ enquiries }: { enquiries: { at: number }[] }) {
  const [now] = useState(() => Date.now());
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(now - (13 - i) * DAY);
    const start = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const value = enquiries.filter((e) => e.at >= start && e.at < start + DAY).length;
    return { label: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }), short: d.toLocaleDateString("en-GB", { weekday: "narrow" }), value };
  });
  const max = Math.max(1, ...days.map((d) => d.value));
  const total = days.reduce((n, d) => n + d.value, 0);
  const [hover, setHover] = useState<number | null>(null);
  const H = 160;

  return (
    <Card title="Enquiries, last 14 days" hint="WhatsApp, cart, PC build and phone enquiries per day, counted from your Enquiries inbox.">
      <div className="mb-4 flex items-end gap-3">
        <span className="font-display text-[2.2rem] font-bold leading-none tabular-nums">{total}</span>
        <span className="pb-1 text-sm text-[#5b6480]">enquiries in the last two weeks</span>
      </div>
      <div className="relative" onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${days.length * 40} ${H + 24}`} className="h-auto w-full" role="img" aria-label={`Enquiries per day over the last 14 days, ${total} in total`}>
          {[0.5, 1].map((t) => (
            <line key={t} x1="0" x2={days.length * 40} y1={H - H * t * 0.92} y2={H - H * t * 0.92} stroke="#eef0f4" strokeWidth="1" />
          ))}
          <line x1="0" x2={days.length * 40} y1={H} y2={H} stroke="#d5d9e3" strokeWidth="1" />
          {days.map((d, i) => {
            const h = (d.value / max) * H * 0.92;
            const x = i * 40 + 10;
            return (
              <g key={d.label} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={0} aria-label={`${d.label}: ${d.value} enquiries`} className="outline-none">
                <rect x={i * 40} y="0" width="40" height={H + 24} fill="transparent" />
                <motion.path
                  d={`M${x} ${H} L${x} ${H - h + 4} Q${x} ${H - h} ${x + 4} ${H - h} L${x + 16} ${H - h} Q${x + 20} ${H - h} ${x + 20} ${H - h + 4} L${x + 20} ${H} Z`}
                  fill={hover === null || hover === i ? "#2440f0" : "#b8c3fb"}
                  initial={{ opacity: 0, scaleY: 0 }}
                  animate={{ opacity: 1, scaleY: 1 }}
                  style={{ originY: 1, transformBox: "fill-box" }}
                  transition={{ delay: 0.03 * i, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                />
                <text x={x + 10} y={H + 18} textAnchor="middle" fontSize="11" fill="#8a91a6">
                  {d.short}
                </text>
              </g>
            );
          })}
        </svg>
        {hover !== null && (
          <div
            className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-[10px] bg-[#0e1430] px-3 py-2 text-sm text-white shadow-lg"
            style={{ left: `${((hover * 40 + 20) / (days.length * 40)) * 100}%` }}
          >
            <span className="block text-xs text-white/70">{days[hover].label}</span>
            <span className="font-semibold tabular-nums">{days[hover].value} enquiries</span>
          </div>
        )}
      </div>
    </Card>
  );
}
