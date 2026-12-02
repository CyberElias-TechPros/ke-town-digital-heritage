import type { Metadata } from "next";
import Timeline from "@/views/Timeline";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/timeline", { title: "Historical Timeline - KE Kingdom" });

export default function TimelineRoute() {
  return <Timeline />;
}
