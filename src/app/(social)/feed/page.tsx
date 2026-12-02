import type { Metadata } from "next";
import Feed from "@/views/Feed";
import { routeMetadata } from "@/lib/seo";

export const metadata: Metadata = routeMetadata("/feed", { title: "Community Feed" });

export default function FeedRoute() {
  return <Feed />;
}
