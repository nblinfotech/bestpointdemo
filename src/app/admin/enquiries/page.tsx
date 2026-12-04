import type { Metadata } from "next";
import { EnquiriesAdmin } from "@/components/admin/Enquiries";

export const metadata: Metadata = { title: "Enquiries" };

export default function Page() {
  return <EnquiriesAdmin />;
}
