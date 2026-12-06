import type { Metadata } from "next";
import { AdsAdmin } from "@/components/admin/Ads";

export const metadata: Metadata = { title: "Ad banners" };

export default function Page() {
  return <AdsAdmin />;
}
