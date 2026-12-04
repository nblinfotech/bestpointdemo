import type { Metadata } from "next";
import { ProductsAdmin } from "@/components/admin/Products";

export const metadata: Metadata = { title: "Products" };

export default function Page() {
  return <ProductsAdmin />;
}
