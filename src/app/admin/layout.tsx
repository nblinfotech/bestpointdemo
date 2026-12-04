import type { Metadata, Viewport } from "next";
import "../globals.css";
import { arabicFont, bodyFont, displayFont } from "@/lib/fonts";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: { default: "Admin · Bestpoint", template: "%s · Bestpoint Admin" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/** The admin panel is its own root layout: no shop header, footer or dark mode. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable} ${arabicFont.variable}`}>
      <body className="bg-[#f3f4f8] text-[#0e1430]">
        <AdminShell>{children}</AdminShell>
      </body>
    </html>
  );
}
