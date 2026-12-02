import type { Metadata } from "next";
import Orders from "@/views/Orders";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/orders", { title: "My Orders - KE Kingdom" });

export default function OrdersRoute() {
  return <Orders />;
}
