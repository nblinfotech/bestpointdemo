import type { Metadata } from "next";
import { TextsAdmin } from "@/components/admin/Texts";

export const metadata: Metadata = { title: "Website text" };

export default function Page() {
  return <TextsAdmin />;
}
