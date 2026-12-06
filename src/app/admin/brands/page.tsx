import type { Metadata } from "next";
import { BrandsAdmin } from "@/components/admin/Brands";

export const metadata: Metadata = { title: "Brands" };

export default function Page() {
  return <BrandsAdmin />;
}
