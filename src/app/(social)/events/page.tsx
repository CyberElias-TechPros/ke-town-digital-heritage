import type { Metadata } from "next";
import Events from "@/views/Events";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/events", { title: "Events - KE Kingdom" });

export default function EventsRoute() {
  return <Events />;
}
