import type { Metadata } from "next";
import Checkout from "@/views/Checkout";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/checkout", { title: "Checkout - KE Kingdom" });

export default function CheckoutRoute() {
  return <Checkout />;
}
