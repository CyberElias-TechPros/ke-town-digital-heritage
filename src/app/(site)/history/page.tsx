import type { Metadata } from "next";
import History from "@/views/History";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/history", { title: "History & Origins - KE Kingdom" });

export default function HistoryRoute() {
  return <History />;
}
