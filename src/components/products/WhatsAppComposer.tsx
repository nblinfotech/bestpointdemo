"use client";

import { useId, useState } from "react";
import { generalEnquiryMessage, whatsappLink } from "@/config/site";
import { getCategories } from "@/data/catalog";
import { useLocale } from "@/components/layout/LocaleProvider";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

/** Builds a WhatsApp message from a topic and an optional note. */
export function WhatsAppComposer() {
  const { locale, dict } = useLocale();
  const [topic, setTopic] = useState("");
  const [note, setNote] = useState("");
  const tId = useId();
  const nId = useId();
  const cats = getCategories();
  const topicName = cats.find((c) => c.key === topic)?.name[locale];
  const message = `${generalEnquiryMessage(locale, topicName)}${note.trim() ? `\n\n${note.trim()}` : ""}`;

  return (
    <form
      className="grid gap-5 rounded-[20px] bg-ink p-6 text-enamel md:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
      }}
    >
      <h2 className="display text-[1.49rem]">{dict.contact.formTitle}</h2>
      <div className="grid gap-2">
        <label htmlFor={tId} className="text-sm text-enamel/70">
          {dict.contact.topic}
        </label>
        <select id={tId} value={topic} onChange={(e) => setTopic(e.target.value)} className="h-12 rounded-[4px] bg-enamel/10 px-3 text-enamel outline-none [&>option]:text-ink">
          <option value="">{dict.contact.general}</option>
          {cats.map((c) => (
            <option key={c.key} value={c.key}>
              {c.name[locale]}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-2">
        <label htmlFor={nId} className="text-sm text-enamel/70">
          {dict.contact.message}
        </label>
        <textarea
          id={nId}
          rows={4}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={dict.contact.messagePlaceholder}
          className="rounded-[4px] bg-enamel/10 p-3 text-enamel outline-none placeholder:text-enamel/40"
        />
      </div>
      <p className="whitespace-pre-line rounded-[4px] border border-enamel/15 p-3 text-sm text-enamel/75">{message}</p>
      <button type="submit" className="btn btn-signal w-fit">
        <WhatsAppIcon className="size-5" />
        {dict.contact.send}
      </button>
    </form>
  );
}
