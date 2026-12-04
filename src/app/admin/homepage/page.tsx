import type { Metadata } from "next";
import { HomepageAdmin } from "@/components/admin/Homepage";

export const metadata: Metadata = { title: "Homepage & offers" };

export default function Page() {
  return <HomepageAdmin />;
}
