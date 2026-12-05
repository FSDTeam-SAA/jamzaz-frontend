import { redirect } from "next/navigation";

// Old link: saved products are now called "My Products".
export default function WishlistPage() {
  redirect("/dashboard/my-products");
}
