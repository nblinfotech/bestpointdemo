"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowUp, Pencil } from "lucide-react";
import { cn } from "@/lib/cn";
import type { AdminCategory } from "@/lib/admin/storage";
import { useAdmin } from "./useAdmin";
import { BiField, Btn, PageHeader, Switch, useToast } from "./ui";
import { asset } from "@/lib/asset";

export function CategoriesAdmin() {
  const { data, save } = useAdmin();
  const [editing, setEditing] = useState<string | null>(null);

  const move = (i: number, dir: -1 | 1) =>
    save((d) => {
      const list = [...d.categories];
      const [item] = list.splice(i, 1);
      list.splice(i + dir, 0, item);
      return { ...d, categories: list };
    }, `Moved “${data.categories[i].name.en}” ${dir < 0 ? "up" : "down"}`);

  return (
    <>
      <PageHeader title="Categories" intro="The departments customers browse, like Laptops or Gaming. Rename them, change the order or hide a whole department." />
      <ol className="grid gap-3">
        {data.categories.map((c, i) => {
          const count = data.products.filter((p) => p.category === c.key).length;
          return (
            <li key={c.key} className={cn("overflow-hidden rounded-[18px] bg-white ring-1 ring-[#e3e6ee]", !c.visible && "opacity-75")}>
              <div className="flex flex-wrap items-center gap-3 p-3 md:p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset(c.cover)} alt="" className="size-16 shrink-0 rounded-[12px] bg-[#eef0f4] object-contain p-1.5" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[1.1rem] font-semibold">{c.name.en}</p>
                  <p className="text-sm text-[#5b6480]">
                    <Link href={`/admin/products`} className="underline-offset-2 hover:underline">
                      {count} products
                    </Link>{" "}
                    · {c.visible ? "Shown on website" : "Hidden"}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${c.name.en} up`} className="grid size-10 place-items-center rounded-[10px] hover:bg-[#f3f4f8] disabled:opacity-30">
                    <ArrowUp className="size-5" aria-hidden />
                  </button>
                  <button type="button" disabled={i === data.categories.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${c.name.en} down`} className="grid size-10 place-items-center rounded-[10px] hover:bg-[#f3f4f8] disabled:opacity-30">
                    <ArrowDown className="size-5" aria-hidden />
                  </button>
                  <Switch checked={c.visible} label={`Show ${c.name.en}`} onChange={(visible) => save((d) => ({ ...d, categories: d.categories.map((x) => (x.key === c.key ? { ...x, visible } : x)) }), `${visible ? "Showed" : "Hid"} the “${c.name.en}” department`)} />
                  <Btn tone="plain" className="ml-1 min-h-10 px-3" onClick={() => setEditing(editing === c.key ? null : c.key)} aria-expanded={editing === c.key}>
                    <Pencil className="size-4" aria-hidden /> Rename
                  </Btn>
                </div>
              </div>
              <AnimatePresence initial={false}>
                {editing === c.key && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                    <EditCategory category={c} onDone={() => setEditing(null)} />
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>
    </>
  );
}

function EditCategory({ category, onDone }: { category: AdminCategory; onDone: () => void }) {
  const { save } = useAdmin();
  const toast = useToast();
  const [draft, setDraft] = useState(category);
  return (
    <div className="grid gap-4 border-t border-[#eef0f4] bg-[#fafbfc] p-4">
      <BiField label="Name" value={draft.name} onChange={(name) => setDraft({ ...draft, name })} />
      <BiField label="Short description" multiline value={draft.blurb} onChange={(blurb) => setDraft({ ...draft, blurb })} help="Shown on the homepage department panels." />
      <div className="flex gap-2">
        <Btn
          onClick={() => {
            save((d) => ({ ...d, categories: d.categories.map((x) => (x.key === category.key ? draft : x)) }), `Renamed “${category.name.en}” to “${draft.name.en}”`);
            toast("Category saved");
            onDone();
          }}
        >
          Save
        </Btn>
        <Btn tone="plain" onClick={onDone}>
          Cancel
        </Btn>
      </div>
    </div>
  );
}
