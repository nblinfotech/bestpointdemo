import type { Metadata } from "next";
import { SecurityAdmin } from "@/components/admin/Security";

export const metadata: Metadata = { title: "Password & security" };

export default function Page() {
  return <SecurityAdmin />;
}
