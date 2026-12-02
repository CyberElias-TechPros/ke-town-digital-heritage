import type { Metadata } from "next";
import Messages from "@/views/Messages";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/messages", { title: "Messages - KE Kingdom" });

export default function MessagesRoute() {
  return <Messages />;
}
