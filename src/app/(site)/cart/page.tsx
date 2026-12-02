import type { Metadata } from "next";
import Cart from "@/views/Cart";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/cart", { title: "Shopping Cart - KE Kingdom" });

export default function CartRoute() {
  return <Cart />;
}
