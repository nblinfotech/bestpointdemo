"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Check, CheckCheck, MessageCircle, Phone, ShoppingBag, Cpu } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Enquiry, EnquiryStatus } from "@/lib/admin/storage";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { timeAgo, useAdmin } from "./useAdmin";
import { Btn, Field, PageHeader, Pill, useToast } from "./ui";

const tabs: { key: EnquiryStatus | "all"; label: string }[] = [
  { key: "new", label: "New" },
  { key: "replied", label: "Replied" },
  { key: "done", label: "Done" },
  { key: "all", label: "All" },
];

const statusPill: Record<EnquiryStatus, { tone: "amber" | "blue" | "green"; label: string }> = {
  new: { tone: "amber", label: "New" },
  replied: { tone: "blue", label: "Replied" },
  done: { tone: "green", label: "Done" },
};

const sourceIcon = { WhatsApp: MessageCircle, Cart: ShoppingBag, "PC build": Cpu, Call: Phone } as const;

const digits = (phone: string) => phone.replace(/[^0-9]/g, "");

export function EnquiriesAdmin() {
  const { data, save } = useAdmin();
  const toast = useToast();
  const [tab, setTab] = useState<EnquiryStatus | "all">("new");
  const [openId, setOpenId] = useState<string | null>(null);

  const list = [...data.enquiries].filter((e) => tab === "all" || e.status === tab).sort((a, b) => b.at - a.at);
  const open = data.enquiries.find((e) => e.id === openId) ?? null;
  const count = (k: EnquiryStatus) => data.enquiries.filter((e) => e.status === k).length;

  const setStatus = (e: Enquiry, status: EnquiryStatus) => {
    save((d) => ({ ...d, enquiries: d.enquiries.map((x) => (x.id === e.id ? { ...x, status } : x)) }), `Marked ${e.name}'s enquiry as ${statusPill[status].label.toLowerCase()}`);
    toast(`Marked as ${statusPill[status].label.toLowerCase()}`);
  };

  return (
    <>
      <PageHeader title="Enquiries" intro="Customers who messaged you from the website. Reply on WhatsApp, then mark them done so nothing gets missed." />

      <div className="mb-5 rounded-[14px] bg-[#fff8db] px-4 py-3 text-sm text-[#5c4500]">
        These are <b>sample enquiries</b> to show how the inbox works. With the full version, every WhatsApp, cart and PC build enquiry from the website lands here automatically.
      </div>

      <div role="tablist" aria-label="Enquiry status" className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={cn("flex min-h-11 shrink-0 items-center gap-2 rounded-full px-5 font-semibold transition-colors", tab === t.key ? "bg-[#0e1430] text-white" : "bg-white ring-1 ring-[#d5d9e3] hover:bg-[#eef1ff]")}
          >
            {t.label}
            {t.key !== "all" && <span className={cn("rounded-full px-2 text-xs tabular-nums", tab === t.key ? "bg-white/20" : "bg-[#eef0f4]")}>{count(t.key)}</span>}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <ul className={cn("grid content-start gap-2", open && "max-lg:hidden")}>
          {list.length === 0 && (
            <li className="rounded-[18px] border-2 border-dashed border-[#d5d9e3] p-10 text-center">
              <CheckCheck className="mx-auto size-8 text-[#1fa463]" aria-hidden />
              <p className="mt-2 font-display text-lg font-semibold">All caught up</p>
              <p className="text-[#5b6480]">Nothing here right now.</p>
            </li>
          )}
          {list.map((e) => {
            const Icon = sourceIcon[e.source];
            return (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(e.id)}
                  aria-current={openId === e.id}
                  className={cn("flex w-full items-start gap-3 rounded-[16px] bg-white p-4 text-left ring-1 transition", openId === e.id ? "ring-2 ring-[#2440f0]" : "ring-[#e3e6ee] hover:ring-[#2440f0]")}
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#eef1ff] font-display font-bold text-[#2440f0]">{e.name.charAt(0)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate font-semibold">{e.name}</span>
                      <Pill tone={statusPill[e.status].tone}>{statusPill[e.status].label}</Pill>
                    </span>
                    <span className="mt-0.5 block truncate text-[0.95rem]">{e.topic}</span>
                    <span className="mt-1 flex items-center gap-1.5 text-xs text-[#8a91a6]">
                      <Icon className="size-3.5" aria-hidden /> {e.source} · {timeAgo(e.at)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <AnimatePresence mode="wait">
          {open ? (
            <motion.div key={open.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="rounded-[18px] bg-white p-5 ring-1 ring-[#e3e6ee] md:p-6 lg:sticky lg:top-20 lg:self-start">
              <button type="button" onClick={() => setOpenId(null)} className="mb-3 inline-flex min-h-10 items-center gap-2 font-semibold text-[#2440f0] lg:hidden">
                <ArrowLeft className="size-4" aria-hidden /> Back to list
              </button>
              <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-full bg-[#eef1ff] font-display text-lg font-bold text-[#2440f0]">{open.name.charAt(0)}</span>
                <div>
                  <p className="font-display text-xl font-bold">{open.name}</p>
                  <p className="tabular-nums text-[#5b6480]" dir="ltr">
                    {open.phone}
                  </p>
                </div>
                <span className="ml-auto">
                  <Pill tone={statusPill[open.status].tone}>{statusPill[open.status].label}</Pill>
                </span>
              </div>
              <div className="mt-5 rounded-[14px] bg-[#f3f4f8] p-4">
                <p className="text-sm font-semibold text-[#5b6480]">
                  {open.topic} · via {open.source} · {timeAgo(open.at)}
                </p>
                <p className="mt-2 text-[1.05rem] leading-relaxed">“{open.message}”</p>
              </div>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <a
                  href={`https://wa.me/${digits(open.phone)}?text=${encodeURIComponent(`Hello ${open.name.split(" ")[0]}, thank you for contacting Best Point Electronics about ${open.topic}. `)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => open.status === "new" && setStatus(open, "replied")}
                  className="press inline-flex min-h-12 items-center justify-center gap-2 rounded-[12px] bg-[#1fa463] px-4 font-display font-semibold text-white hover:bg-[#178a52]"
                >
                  <WhatsAppIcon className="size-5" /> Reply on WhatsApp
                </a>
                <a href={`tel:+${digits(open.phone)}`} className="press inline-flex min-h-12 items-center justify-center gap-2 rounded-[12px] bg-white px-4 font-display font-semibold ring-1 ring-[#d5d9e3] hover:bg-[#f4f5f8]">
                  <Phone className="size-5" aria-hidden /> Call
                </a>
              </div>
              <div className="mt-5">
                <Field
                  label="Private note"
                  multiline
                  value={open.note}
                  placeholder="Only your team sees this. E.g. “Sent quote, follow up Sunday”."
                  onChange={(note) => save((d) => ({ ...d, enquiries: d.enquiries.map((x) => (x.id === open.id ? { ...x, note } : x)) }))}
                />
              </div>
              <div className="mt-5 flex flex-wrap gap-2 border-t border-[#eef0f4] pt-5">
                {open.status !== "replied" && (
                  <Btn tone="plain" onClick={() => setStatus(open, "replied")}>
                    <MessageCircle className="size-4" aria-hidden /> Mark replied
                  </Btn>
                )}
                {open.status !== "done" ? (
                  <Btn onClick={() => setStatus(open, "done")}>
                    <Check className="size-4" aria-hidden /> Mark done
                  </Btn>
                ) : (
                  <Btn tone="plain" onClick={() => setStatus(open, "new")}>
                    Move back to new
                  </Btn>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hidden place-items-center rounded-[18px] border-2 border-dashed border-[#d5d9e3] p-10 text-center text-[#5b6480] lg:grid">
              Choose an enquiry to read it and reply.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
