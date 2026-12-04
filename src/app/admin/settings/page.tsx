import type { Metadata } from "next";
import { SettingsAdmin } from "@/components/admin/Settings";

export const metadata: Metadata = { title: "Store details" };

export default function Page() {
  return <SettingsAdmin />;
}
