import type { Metadata } from "next";
import EventDetail from "@/views/EventDetail";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/events", { title: "Event - KE Kingdom" });

export default function EventDetailRoute() {
  return <EventDetail />;
}
