import type { Metadata } from "next";
import Marketplace from "@/views/Marketplace";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/marketplace", { title: "Artisan Marketplace - KE Kingdom" });

export default function MarketplaceRoute() {
  return <Marketplace />;
}
