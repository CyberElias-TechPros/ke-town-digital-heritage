import type { Metadata } from "next";
import Activity from "@/views/Activity";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/activity", { title: "Activity Feed - KE Kingdom" });

export default function ActivityRoute() {
  return <Activity />;
}
