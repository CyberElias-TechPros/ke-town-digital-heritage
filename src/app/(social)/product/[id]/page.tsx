import type { Metadata } from "next";
import Product from "@/views/Product";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/marketplace", { title: "Product - KE Kingdom" });

export default function ProductRoute() {
  return <Product />;
}
