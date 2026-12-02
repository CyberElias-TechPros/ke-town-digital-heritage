import type { Metadata } from "next";
import Visit from "@/views/Visit";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/visit", { title: "Plan Your Visit - KE Kingdom" });

export default function VisitRoute() {
  return <Visit />;
}
