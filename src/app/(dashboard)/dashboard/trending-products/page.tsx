import { redirect } from "next/navigation";

// Old link: the Top 10 lists now live on one page per marketplace.
export default function TrendingProductsPage() {
  redirect("/dashboard/amazon");
}
