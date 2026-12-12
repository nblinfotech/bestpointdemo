"use client";

import { useState } from "react";
import { MapPin, MessageCircle, Phone, RotateCcw } from "lucide-react";
import { FacebookIcon as Facebook, InstagramIcon as Instagram } from "@/components/ui/SocialLinks";
import type { AddressParts, Bi, StoreSettings } from "@/lib/admin/storage";
import { originalAddress, useAdmin } from "./useAdmin";
import { BiField, Btn, Card, Confirm, Field, PageHeader, useToast } from "./ui";

export function SettingsAdmin() {
  const { data, save, reset } = useAdmin();
  const toast = useToast();
  const [s, setS] = useState<StoreSettings>(() => ({ ...data.settings, addressParts: data.settings.addressParts ?? originalAddress(), mapsLink: data.settings.mapsLink ?? "" }));
  const [confirmReset, setConfirmReset] = useState(false);
  const dirty = JSON.stringify(s) !== JSON.stringify({ ...data.settings, addressParts: data.settings.addressParts ?? originalAddress(), mapsLink: data.settings.mapsLink ?? "" });
  const parts = s.addressParts ?? originalAddress();
  const setPart = (k: keyof AddressParts, v: Bi) => set({ addressParts: { ...parts, [k]: v } });
  const set = (change: Partial<StoreSettings>) => setS((x) => ({ ...x, ...change }));

  return (
    <>
      <PageHeader
        title="Store details"
        intro="Phone numbers, WhatsApp, address and opening hours. Changes show on the website straight away."
        action={
          <Btn
            size="lg"
            disabled={!dirty}
            onClick={() => {
              save((d) => ({ ...d, settings: s }), "Updated store details");
              toast("Store details saved");
            }}
          >
            {dirty ? "Save changes" : "Saved"}
          </Btn>
        }
      />

      <div className="grid gap-6">
        <Card title="WhatsApp" hint="Customers tap the WhatsApp buttons to message these numbers. PC build enquiries go to their own number.">
          <div className="grid gap-4 md:grid-cols-2">
            <IconField icon={MessageCircle}>
              <Field label="Main WhatsApp number" inputMode="tel" dir="ltr" value={s.whatsapp} onChange={(whatsapp) => set({ whatsapp })} help="For products and general questions." />
            </IconField>
            <IconField icon={MessageCircle}>
              <Field label="PC builds WhatsApp number" inputMode="tel" dir="ltr" value={s.pcWhatsapp} onChange={(pcWhatsapp) => set({ pcWhatsapp })} help="For “Assemble your PC” and gaming PCs." />
            </IconField>
          </div>
        </Card>

        <Card title="Phone and email">
          <div className="grid gap-4 md:grid-cols-3">
            <IconField icon={Phone}>
              <Field label="Shop phone" inputMode="tel" dir="ltr" value={s.phone} onChange={(phone) => set({ phone })} />
            </IconField>
            <IconField icon={Phone}>
              <Field label="Mobile" inputMode="tel" dir="ltr" value={s.mobile} onChange={(mobile) => set({ mobile })} />
            </IconField>
            <Field label="Email" type="email" dir="ltr" value={s.email} onChange={(email) => set({ email })} />
          </div>
        </Card>

        <Card title="Store name" hint="Shown in WhatsApp messages, search results and the contact page.">
          <BiField label="Store name" value={s.storeName} onChange={(storeName) => set({ storeName })} />
        </Card>

        <Card title="Address" hint="Shown in the footer, the contact page, the menu and to Google. The map follows the address.">
          <div className="grid gap-4">
            <IconField icon={MapPin}>
              <div className="grid gap-4">
                <BiField label="Building and shop" value={parts.building} onChange={(v) => setPart("building", v)} help="For example: Sheikh Amna Building, Shop No. 1" />
                <BiField label="Landmark" value={parts.landmark} onChange={(v) => setPart("landmark", v)} help="For example: Opposite Al Hashemi Hotel" />
                <BiField label="Street" value={parts.street} onChange={(v) => setPart("street", v)} />
                <div className="grid gap-4 md:grid-cols-2">
                  <BiField label="Area" value={parts.area} onChange={(v) => setPart("area", v)} />
                  <BiField label="City" value={parts.city} onChange={(v) => setPart("city", v)} />
                </div>
              </div>
            </IconField>
            <Field
              label="Google Maps link (optional)"
              dir="ltr"
              value={s.mapsLink ?? ""}
              onChange={(mapsLink) => set({ mapsLink })}
              help="Paste the “Share” link of your shop from Google Maps for the “Get directions” buttons. Leave empty to use the address."
            />
          </div>
        </Card>

        <Card title="Opening hours">
          <BiField label="Opening hours" multiline value={s.hours} onChange={(hours) => set({ hours })} help="For example: Saturday to Thursday 10am – 10pm, Friday 4pm – 10pm. Shown in the footer and on the contact page. Leave empty to hide." />
        </Card>

        <Card title="Social media">
          <div className="grid gap-4 md:grid-cols-2">
            <IconField icon={Instagram}>
              <Field label="Instagram link" dir="ltr" value={s.instagram} onChange={(instagram) => set({ instagram })} />
            </IconField>
            <IconField icon={Facebook}>
              <Field label="Facebook link" dir="ltr" value={s.facebook} onChange={(facebook) => set({ facebook })} />
            </IconField>
          </div>
        </Card>

        <Card title="Start again" hint="Puts every product, slide, banner and setting in this panel back to the original website content.">
          <div className="flex flex-wrap items-center gap-4">
            <p className="flex-1 text-[#4b5470]">Undo everything changed in this admin panel.</p>
            <Btn tone="danger" onClick={() => setConfirmReset(true)}>
              <RotateCcw className="size-4" aria-hidden /> Reset all content
            </Btn>
          </div>
        </Card>
      </div>

      <Confirm
        open={confirmReset}
        title="Reset all content?"
        text="All products, slides, banners, offers and store details in this panel go back to the original website content. This cannot be undone."
        confirmLabel="Reset everything"
        onConfirm={() => {
          void reset().then((ok) => {
            if (!ok) return toast("The content was not reset. Please try again.", { tone: "warn" });
            toast("Everything is back to the original content");
            window.setTimeout(() => window.location.reload(), 600);
          });
        }}
        onClose={() => setConfirmReset(false)}
      />
    </>
  );
}

function IconField({ icon: Icon, children }: { icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="mt-8 grid size-10 shrink-0 place-items-center rounded-[10px] bg-[#eef1ff] text-[#2440f0]">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
