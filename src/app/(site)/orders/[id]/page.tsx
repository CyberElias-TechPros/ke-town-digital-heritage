import type { Metadata } from "next";
import OrderDetail from "@/views/OrderDetail";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/orders", { title: "Order - KE Kingdom" });

export default function OrderDetailRoute() {
  return <OrderDetail />;
}
