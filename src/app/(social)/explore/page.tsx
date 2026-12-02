import type { Metadata } from "next";
import Explore from "@/views/Explore";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/explore", { title: "Explore - KE Kingdom" });

export default function ExploreRoute() {
  return <Explore />;
}
