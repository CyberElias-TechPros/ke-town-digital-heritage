import type { Metadata } from "next";
import Seller from "@/views/Seller";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/seller", { title: "Seller Dashboard - KE Kingdom" });

export default function SellerRoute() {
  return <Seller />;
}
