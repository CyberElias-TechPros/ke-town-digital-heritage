import type { Metadata } from "next";
import CreateEvent from "@/views/CreateEvent";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/events", { title: "Create an Event - KE Kingdom" });

export default function CreateEventRoute() {
  return <CreateEvent />;
}
