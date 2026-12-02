import type { Metadata } from "next";
import VirtualTours from "@/views/VirtualTours";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/virtual-tours", { title: "Virtual Tours - KE Kingdom" });

export default function VirtualToursRoute() {
  return <VirtualTours />;
}
