import type { Metadata } from "next";
import Chat from "@/views/Chat";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/messages", { title: "Conversation - KE Kingdom" });

export default function ChatRoute() {
  return <Chat />;
}
