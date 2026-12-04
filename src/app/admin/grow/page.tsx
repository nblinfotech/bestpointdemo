import type { Metadata } from "next";
import { GrowAdmin } from "@/components/admin/Grow";

export const metadata: Metadata = { title: "Grow your store" };

export default function Page() {
  return <GrowAdmin />;
}
