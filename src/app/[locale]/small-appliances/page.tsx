import { CategoryPage, departmentMetadata } from "@/components/categories/CategoryPage";

export function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return departmentMetadata(params, "small");
}

export default function Page() {
  return <CategoryPage department="small" />;
}
